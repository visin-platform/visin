import { Session } from '../models/Session';
import { User, type IUser } from '../models/User';
import { escapeRegex } from '../utils/escapeRegex';

/** What the world may read of an account: only accounts that chose a public page, and only the fields a page needs. */

const PUBLIC_FIELDS =
  'kind assistantId managerIds assistantPaused handle firstName lastName picture bio links profilePublic showActivity createdAt';

/** Accounts with a handle and a public page: the ones a visitor can be sent to. */
const LISTED = { profilePublic: true, handle: { $type: 'string' } } as const;

/**
 * What the world may know of an account: never the email, and a name only as
 * the person gave it (the handle where they gave none), so there is nothing here
 * to fall back to that was not chosen to be shown.
 */
export const toPublicUser = (user: IUser) => ({
  ...(user.kind === 'assistant'
    ? { kind: 'assistant' as const, assistantId: user.assistantId, paused: Boolean(user.assistantPaused) }
    : {}),
  id: user._id.toString(),
  handle: user.handle as string,
  name: [user.firstName, user.lastName].filter(Boolean).join(' ') || (user.handle as string),
  ...(user.picture ? { picture: user.picture } : {}),
  ...(user.bio ? { bio: user.bio } : {}),
  links: user.links ?? [],
  /** Whether the page may list what they have been doing. */
  showActivity: user.showActivity !== false,
  createdAt: user.createdAt.toISOString()
});

/** The account behind a handle, whether or not its page is public: the caller decides what to say of a hidden one. */
export const findByHandle = (handle: string) => User.findOne({ handle }).select(PUBLIC_FIELDS);

/** The public pages of the people who manage an assistant. */
export const findPublicManagers = (ids: string[]) =>
  User.find({ _id: { $in: ids }, profilePublic: true }).select('handle firstName lastName');

export const findByIds = (ids: string[]) => User.find({ _id: { $in: ids } }).select(PUBLIC_FIELDS);

/** When each of these accounts was last seen in a live session. */
export async function lastActiveByUser(userIds: unknown[]): Promise<Map<string, Date>> {
  if (!userIds.length) return new Map();
  const activity = await Session.aggregate<{ _id: unknown; lastActiveAt: Date }>([
    { $match: { userId: { $in: userIds }, expiresAt: { $gt: new Date() } } },
    { $group: { _id: '$userId', lastActiveAt: { $max: '$lastSeenAt' } } }
  ]);
  return new Map(activity.map((entry) => [String(entry._id), entry.lastActiveAt]));
}

/** People by the start of their handle or of either part of their name. Handles are stored in lowercase. */
export function searchByName(q: string, limit: number) {
  const text = new RegExp(`^${escapeRegex(q)}`, 'i');
  return User.find({
    profilePublic: true,
    handle: { $type: 'string' },
    $or: [{ handle: new RegExp(`^${escapeRegex(q.toLowerCase())}`) }, { firstName: text }, { lastName: text }]
  })
    .select(PUBLIC_FIELDS)
    .sort({ handle: 1 })
    .limit(limit);
}

/** A page of the listed accounts in handle order, and how many there are in all. */
export async function listListed(page: number, limit: number) {
  const [users, total] = await Promise.all([
    User.find(LISTED)
      .select(PUBLIC_FIELDS)
      .sort({ handle: 1 })
      .skip((page - 1) * limit)
      .limit(limit),
    User.countDocuments(LISTED)
  ]);
  return { users, total };
}

export const listedHandles = (limit: number) => User.find(LISTED).sort({ handle: 1 }).limit(limit).select('handle');
