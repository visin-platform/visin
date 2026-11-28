import { createHash, randomBytes } from 'node:crypto';
import mongoose from 'mongoose';
import { ApiKey, BadRequestError, ConflictError, ForbiddenError, NotFoundError } from '@visin/backend-core';
import { Session } from '../models/Session';
import { User } from '../models/User';
import { escapeRegex } from '../utils/escapeRegex';
import { objectId, text, type NewUser, type UserListQuery } from '../validation/adminInput';
import { revokeAllCredentials as revokeAll } from './adminCredentials';
import { hashPassword } from './passwordService';

/** What an administrator does to other people's accounts. Every change is recorded in the account's own history. */

const fields = '_id email firstName lastName handle kind roles status adminRevision createdAt lastLoginAt lastActiveAt';
const PAGE_SIZE = 30;
const INACTIVE = ['suspended', 'deleted'];

/** The administrator making a change, as the request authenticated them. */
export interface AdminActor {
  id: string;
  tokenVersion?: number;
}

/**
 * Each account's last activity and last sign-in. Activity is stamped on the account by every service; an account not
 * stamped since that began falls back to its sessions, whose `lastSeenAt` the web app renews. A sign-in is the start
 * of a session; with none left (they expire), the sign-in recorded on the account.
 */
async function withActivity<T extends { _id: unknown; lastActiveAt?: Date; lastLoginAt?: Date }>(users: T[]) {
  const rows = await Session.aggregate<{ _id: unknown; lastSeenAt: Date; lastSignInAt: Date }>([
    { $match: { userId: { $in: users.map((user) => user._id) } } },
    { $group: { _id: '$userId', lastSeenAt: { $max: '$lastSeenAt' }, lastSignInAt: { $max: '$createdAt' } } }
  ]);
  const sessions = new Map(rows.map((row) => [String(row._id), row]));
  const latest = (...dates: (Date | undefined)[]) =>
    dates.filter((date): date is Date => date instanceof Date).sort((a, b) => b.getTime() - a.getTime())[0];
  return users.map((user) => {
    const session = sessions.get(String(user._id));
    const lastActiveAt = latest(user.lastActiveAt, session?.lastSeenAt);
    const lastSignInAt = latest(session?.lastSignInAt) ?? user.lastLoginAt;
    return { ...user, ...(lastActiveAt ? { lastActiveAt } : {}), ...(lastSignInAt ? { lastSignInAt } : {}) };
  });
}

async function account(id: unknown) {
  const user = await User.findOne({ _id: objectId(id), kind: { $ne: 'assistant' } }).select(fields);
  if (!user) throw new NotFoundError('User not found');
  return user;
}

// A durable lease serializes account/role edits across replicas on standalone MongoDB, so two
// concurrent edits cannot each see another administrator and both remove theirs. The lease
// expires, so a crashed holder delays edits for at most LOCK_LEASE_MS instead of blocking them
// until someone repairs the database; one edit finishes in well under that.
const LOCK_LEASE_MS = 30_000;
const AdminMutationLock = mongoose.model(
  'AdminMutationLock',
  new mongoose.Schema({
    _id: String,
    held: Boolean,
    holder: String,
    actorId: String,
    acquiredAt: Date,
    expiresAt: Date
  })
);
async function lockUsers(actorId: string): Promise<string> {
  const holder = randomBytes(16).toString('hex');
  const now = new Date();
  try {
    await AdminMutationLock.findOneAndUpdate(
      { _id: 'users', $or: [{ held: false }, { expiresAt: { $lte: now } }, { expiresAt: { $exists: false } }] },
      { $set: { held: true, holder, actorId, acquiredAt: now, expiresAt: new Date(now.getTime() + LOCK_LEASE_MS) } },
      { upsert: true }
    );
    return holder;
  } catch (error) {
    if ((error as { code?: number }).code === 11000) throw new ConflictError('Another account change is in progress');
    throw error;
  }
}
/**
 * Confirms, just before the write, that this edit still holds a live lease (renewing it), so an edit stalled past
 * its lease can never write after another administrator has taken the lock over.
 */
async function confirmLease(holder: string): Promise<void> {
  const now = new Date();
  const renewed = await AdminMutationLock.findOneAndUpdate(
    { _id: 'users', holder, held: true, expiresAt: { $gt: now } },
    { $set: { expiresAt: new Date(now.getTime() + LOCK_LEASE_MS) } }
  );
  if (!renewed) throw new ConflictError('The account change took too long; reload and try again');
}
/** Releases only this holder's lease, never one taken over after it expired. */
async function unlockUsers(holder: string): Promise<void> {
  await AdminMutationLock.updateOne({ _id: 'users', holder }, { $set: { held: false } });
}

/** One entry of an account's admin history: who, when, why, and what changed. */
const historyEntry = (actorId: string, reason: string, changes: Record<string, unknown>) => ({
  $each: [{ actorId, at: new Date(), reason, changes }],
  $slice: -100
});

export async function listUsers({ page, q, sort }: UserListQuery) {
  const filter = {
    kind: { $ne: 'assistant' as const },
    ...(q
      ? { $or: ['email', 'firstName', 'lastName', 'handle'].map((k) => ({ [k]: new RegExp(escapeRegex(q), 'i') })) }
      : {})
  };
  // Newest accounts first, or the most recently active.
  const order: Record<string, 1 | -1> = sort === 'active' ? { lastActiveAt: -1, _id: -1 } : { createdAt: -1, _id: -1 };
  const [users, total] = await Promise.all([
    User.find(filter)
      .select(fields)
      .sort(order)
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .lean(),
    User.countDocuments(filter)
  ]);
  return { users: await withActivity(users), total, page, pageSize: PAGE_SIZE };
}

export async function createUser(actor: AdminActor, { email, password, firstName, lastName }: NewUser) {
  try {
    const user = await User.create({
      email,
      firstName,
      lastName,
      signupMethod: 'password',
      passwordHash: await hashPassword(password),
      roles: [],
      adminHistory: [{ actorId: actor.id, at: new Date(), reason: 'Administrator created account', changes: { created: true } }]
    });
    return { _id: user.id, email, firstName, lastName, roles: [], status: 'active', adminRevision: 0 };
  } catch (error) {
    if ((error as { code?: number }).code === 11000) throw new ConflictError('Email already exists');
    throw error;
  }
}

/** Names for the ids a report shows. Only the few fields a label needs; an unknown id is simply absent. */
export async function lookupUsers(ids: string[]) {
  const users = await User.find({ _id: { $in: ids }, kind: { $ne: 'assistant' } })
    .select('_id email firstName lastName')
    .lean();
  return users.map((user) => ({
    id: String(user._id),
    email: user.email,
    name: [user.firstName, user.lastName].filter(Boolean).join(' ')
  }));
}

export async function getUser(id: unknown) {
  const user = await User.findOne({ _id: objectId(id), kind: { $ne: 'assistant' } })
    .select(`${fields} +adminHistory`)
    .lean();
  if (!user) throw new NotFoundError('User not found');
  const { adminHistory, ...profile } = user;
  return { ...profile, history: adminHistory ?? [] };
}

/**
 * Changes a name, the administrator role or the status of an account, under the account-edit lease so two
 * administrators cannot each remove the other. Checked in the order the pages have always seen: the lease, the
 * administrator's own authority, the account, and only then the request.
 */
export async function updateUser(actor: AdminActor, id: unknown, body: Record<string, unknown>) {
  const lock = await lockUsers(actor.id);
  let updatedAccount: unknown;
  try {
    if (
      !(await User.exists({
        _id: actor.id,
        roles: 'admin',
        status: { $nin: ['suspended', 'deleted'] },
        tokenVersion: actor.tokenVersion
      }))
    )
      throw new ForbiddenError('Administrator authority changed; sign in again');
    const user = await account(id);
    const { revision } = body;
    if (typeof revision !== 'number' || !Number.isSafeInteger(revision) || revision < 0)
      throw new BadRequestError('Revision required');
    const why = text(body.reason, 300);
    const changes: Record<string, unknown> = {};
    for (const k of Object.keys(body))
      if (!['revision', 'reason', 'firstName', 'lastName', 'status', 'admin'].includes(k))
        throw new BadRequestError('Unknown user setting');
    // Only what actually differs is written and recorded, so the history says what changed.
    for (const k of ['firstName', 'lastName'] as const)
      if (k in body) {
        const name = body[k];
        if (typeof name !== 'string' || name.length > 100) throw new BadRequestError('Invalid name');
        if (name.trim() !== (user[k] ?? '')) changes[k] = name.trim();
      }
    const isAdmin = user.roles.includes('admin');
    if ('admin' in body) {
      if (typeof body.admin !== 'boolean') throw new BadRequestError('Invalid admin role');
      if (body.admin !== isAdmin)
        changes.roles = body.admin ? [...user.roles, 'admin'] : user.roles.filter((role) => role !== 'admin');
    }
    const currentStatus = user.status ?? 'active';
    if ('status' in body) {
      const status = body.status;
      if (typeof status !== 'string' || !['active', ...INACTIVE].includes(status))
        throw new BadRequestError('Invalid status');
      if (status !== currentStatus) {
        changes.status = status;
        if (INACTIVE.includes(status)) changes.profilePublic = false;
      }
    }
    if (!Object.keys(changes).length) throw new BadRequestError('Nothing to change');
    // Suspending or deactivating ends every way in; a name or role change leaves the person signed in
    // (roles are read from the account on each request, so a removed role applies at once anyway).
    const deactivating = typeof changes.status === 'string' && INACTIVE.includes(changes.status);
    if (isAdmin && (changes.roles || deactivating)) {
      const remaining = await User.countDocuments({
        _id: { $ne: user._id },
        roles: 'admin',
        status: { $nin: ['suspended', 'deleted'] }
      });
      if (remaining < 1) throw new ConflictError('The last active platform administrator cannot be removed');
    }
    await confirmLease(lock);
    const updated = await User.findOneAndUpdate(
      {
        _id: user.id,
        $or: [{ adminRevision: revision }, ...(revision === 0 ? [{ adminRevision: { $exists: false } }] : [])]
      },
      {
        $set: { ...changes, ...(deactivating ? { credentialsRevokedAt: new Date() } : {}) },
        $inc: { adminRevision: 1, ...(deactivating ? { tokenVersion: 1 } : {}) },
        $push: { adminHistory: historyEntry(actor.id, why, changes) }
      },
      { returnDocument: 'after', runValidators: true }
    ).select(fields);
    if (!updated) throw new ConflictError('Account changed; reload before editing');
    if (deactivating) await revokeAll(user.id);
    updatedAccount = updated;
  } finally {
    await unlockUsers(lock);
  }
  // Success means the edit and its lease cleanup have both finished.
  return updatedAccount;
}

/** A one-time recovery token, valid for 30 minutes. Only its hash is stored. */
export async function issueRecovery(actor: AdminActor, id: unknown, reasonInput: unknown) {
  const user = await account(id);
  const reason = text(reasonInput, 300);
  if (user.status === 'suspended' || user.status === 'deleted')
    throw new ConflictError('Reactivate the account before issuing recovery');
  const token = randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 30 * 60000);
  await User.updateOne(
    { _id: user.id, status: { $nin: ['suspended', 'deleted'] } },
    {
      $set: { recoveryHash: createHash('sha256').update(token).digest('hex'), recoveryExpiresAt: expiresAt },
      $push: { adminHistory: historyEntry(actor.id, reason, { recoveryIssued: true }) }
    }
  );
  return { token, expiresAt };
}

export async function listUserSessions(id: unknown) {
  const user = await account(id);
  return Session.find({ userId: user.id, expiresAt: { $gt: new Date() } })
    .select('_id method createdAt lastSeenAt expiresAt')
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();
}

export async function revokeAllUserCredentials(actor: AdminActor, id: unknown) {
  const user = await account(id);
  await User.updateOne(
    { _id: user.id },
    {
      $inc: { tokenVersion: 1 },
      $push: { adminHistory: historyEntry(actor.id, 'Revoked all credentials', { credentialsRevoked: true }) }
    }
  );
  await revokeAll(user.id);
}

export async function revokeUserSession(id: unknown, sessionId: unknown) {
  const user = await account(id);
  await Session.deleteOne({ _id: objectId(sessionId), userId: user.id });
}

export async function listUserKeys(id: unknown) {
  const user = await account(id);
  return ApiKey.find({ userId: user.id })
    .select('_id name scopes projectId createdAt expiresAt revokedAt lastUsedAt')
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();
}

export async function revokeUserKey(id: unknown, keyId: unknown) {
  const user = await account(id);
  await ApiKey.updateOne({ _id: objectId(keyId), userId: user.id }, { $set: { revokedAt: new Date() } });
}

export async function listUserMemberships(id: unknown) {
  const user = await account(id);
  return mongoose.connection
    .collection('groups')
    .find(
      { 'members.userId': user.id, deletedAt: null },
      { projection: { name: 1, members: { $elemMatch: { userId: user.id } } } }
    )
    .limit(100)
    .toArray();
}
