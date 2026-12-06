import { BadRequestError, z } from '@visin/backend-core';

/**
 * What the administrator pages send. Each check refuses with the message the pages already show, which a move to a Zod
 * schema keeps.
 */

/** Statuses that end every way in. */
export const INACTIVE_STATUSES = ['suspended', 'deleted'] as const;

const reason = z.string('Invalid text value').max(300, 'Invalid text value').trim().min(1, 'Invalid text value');
const personName = z.string('Invalid name').max(100, 'Invalid name').trim();
const revision = z.number('Revision required').int('Revision required').min(0, 'Revision required');

/** An edit of one account. `revision` is the one the administrator was looking at; `reason` goes into its history. */
export const userUpdateSchema = z.strictObject(
  {
    revision,
    reason,
    firstName: personName.optional(),
    lastName: personName.optional(),
    status: z.enum(['active', ...INACTIVE_STATUSES], 'Invalid status').optional(),
    admin: z.boolean('Invalid admin role').optional()
  },
  { error: (issue) => (issue.code === 'unrecognized_keys' ? 'Unknown user setting' : undefined) }
);
export type UserUpdate = z.infer<typeof userUpdateSchema>;

/**
 * An edit, checked where `updateUser` reaches it: after the lease, the administrator's authority and the account, so
 * those refusals come first. The first problem is the whole message, as the pages have always shown it.
 */
export function parseUserUpdate(body: unknown): UserUpdate {
  const result = userUpdateSchema.safeParse(body);
  if (!result.success) throw new BadRequestError(result.error.issues[0]?.message ?? 'Invalid user setting');
  return result.data;
}

export function objectId(value: unknown): string {
  if (typeof value !== 'string' || !/^[a-f\d]{24}$/i.test(value)) throw new BadRequestError('Invalid identifier');
  return value;
}

export function text(value: unknown, max: number): string {
  if (typeof value !== 'string' || !value.trim() || value.length > max) throw new BadRequestError('Invalid text value');
  return value.trim();
}

export interface UserListQuery {
  page: number;
  q: string;
  sort: 'active' | 'created';
}

export function parseUserListQuery(query: Record<string, unknown>): UserListQuery {
  const page = Number(query.page || 1);
  if (!Number.isSafeInteger(page) || page < 1 || page > 10000) throw new BadRequestError('Invalid page');
  const q = query.q == null ? '' : text(query.q, 120);
  return { page, q, sort: query.sort === 'active' ? 'active' : 'created' };
}

export interface NewUser {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export function parseNewUser(body: Record<string, unknown>): NewUser {
  const email = text(body.email, 254).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new BadRequestError('Invalid email');
  // Passwords are kept exactly as typed: trimming would silently change the credential.
  const password = body.password;
  if (typeof password !== 'string' || password.length > 200) throw new BadRequestError('Invalid password');
  if (password.length < 10) throw new BadRequestError('Password must contain at least 10 characters');
  const firstName = body.firstName ? text(body.firstName, 100) : '';
  const lastName = body.lastName ? text(body.lastName, 100) : '';
  return { email, password, firstName, lastName };
}

/** The ids a report wants names for: 1 to 50 of them, each a valid id, without repeats. */
export function parseLookupIds(query: Record<string, unknown>): string[] {
  const ids = typeof query.ids === 'string' ? query.ids.split(',').filter(Boolean) : [];
  if (!ids.length || ids.length > 50) throw new BadRequestError('Give 1 to 50 user IDs');
  return [...new Set(ids.map(objectId))];
}
