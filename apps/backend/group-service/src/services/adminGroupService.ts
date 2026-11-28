import mongoose from 'mongoose';
import { ConflictError, NotFoundError } from '@visin/backend-core';
import { Group } from '../models/Group';
import type { MembershipChange } from '../validation/adminGroupInput';
import { saveGroup } from './groupSupport';

/** What a platform administrator does to a group: look at it, and change who is in it. */

const view = (group: InstanceType<typeof Group>) => ({
  id: group.id,
  name: group.name,
  revision: group.__v ?? 0,
  members: group.members.map((m) => ({ userId: m.userId, role: m.role }))
});

/** Whether the account is an active platform administrator, read from the primary so a demotion applies at once. */
export async function isActiveAdmin(userId: string): Promise<boolean> {
  const admin = await mongoose.connection
    .collection('users')
    .findOne(
      { _id: new mongoose.Types.ObjectId(userId), roles: 'admin', status: { $nin: ['suspended', 'deleted'] } },
      { projection: { _id: 1 }, readPreference: 'primary' }
    );
  return Boolean(admin);
}

export async function getGroup(id: string) {
  const group = await Group.findOne({ _id: id, deletedAt: null });
  if (!group) throw new NotFoundError('Group not found');
  return view(group);
}

/** Sets a member's role, or removes them (`role: null`), against the revision the administrator was looking at. */
export async function changeMembership(actorId: string, change: MembershipChange) {
  const { groupId, userId, revision, reason, role } = change;
  const removing = role === null;
  const group = await Group.findOne({ _id: groupId, deletedAt: null });
  if (!group) throw new NotFoundError('Group not found');
  if ((group.__v ?? 0) !== revision) throw new ConflictError('Group changed; reload before editing');
  const previous = group.members.find((m) => m.userId === userId);
  if (
    previous?.role === 'owner' &&
    (removing || role !== 'owner') &&
    group.members.filter((m) => m.role === 'owner').length < 2
  )
    throw new ConflictError('The last group owner cannot be removed; assign another owner first');
  if (removing) group.members = group.members.filter((m) => m.userId !== userId);
  else {
    const user = await mongoose.connection
      .collection('users')
      .findOne(
        {
          _id: new mongoose.Types.ObjectId(userId),
          kind: { $ne: 'assistant' },
          status: { $nin: ['suspended', 'deleted'] }
        },
        { projection: { email: 1 } }
      );
    if (!user) throw new NotFoundError('Active human account not found');
    if (previous) previous.role = role;
    else group.members.push({ userId, email: user.email, role, joinedAt: new Date() });
  }
  const events = mongoose.connection.collection('admin_group_events');
  const audit = await events.insertOne({
    actorId,
    groupId: group.id,
    userId,
    role,
    reason,
    at: new Date(),
    status: 'pending'
  });
  await saveGroup(group);
  await events.updateOne({ _id: audit.insertedId }, { $set: { status: 'completed' } });
  return view(group);
}
