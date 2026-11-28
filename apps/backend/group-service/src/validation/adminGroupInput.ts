import { BadRequestError } from '@visin/backend-core';
import type { GroupRole } from '../models/Group';

/** What the administrator pages send for groups, checked by hand with the messages they already show. */

export const isObjectId = (id: unknown): id is string => typeof id === 'string' && /^[a-f\d]{24}$/i.test(id);

export function groupIdOf(id: unknown): string {
  if (!isObjectId(id)) throw new BadRequestError('Invalid group ID');
  return id;
}

export interface MembershipChange {
  groupId: string;
  userId: string;
  revision: number;
  reason: string;
  /** the role to give, or `null` to remove the member */
  role: GroupRole | null;
}

export function parseMembershipChange(
  params: Record<string, unknown>,
  body: Record<string, unknown> | undefined,
  removing: boolean
): MembershipChange {
  const { groupId, userId } = params;
  if (!isObjectId(groupId) || !isObjectId(userId)) throw new BadRequestError('Invalid membership identifiers');
  const { revision, reason, role } = body ?? {};
  if (
    typeof revision !== 'number' ||
    !Number.isSafeInteger(revision) ||
    revision < 0 ||
    typeof reason !== 'string' ||
    !reason.trim() ||
    reason.length > 300
  )
    throw new BadRequestError('Current group revision and a reason are required');
  if (removing) return { groupId, userId, revision, reason: reason.trim(), role: null };
  if (typeof role !== 'string' || !['owner', 'admin', 'member'].includes(role))
    throw new BadRequestError('Invalid group role');
  return { groupId, userId, revision, reason: reason.trim(), role: role as GroupRole };
}
