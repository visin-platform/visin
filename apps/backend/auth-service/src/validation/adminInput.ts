import { BadRequestError, z } from '@visin/backend-core';
import { checked } from './checked';

/**
 * What the administrator pages send. Each check refuses with the message the pages already show, so these are read
 * with `checked`, which answers with the first problem alone.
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
 * those refusals come first.
 */
export const parseUserUpdate = (body: unknown): UserUpdate => checked(userUpdateSchema, body);

export function objectId(value: unknown): string {
  if (typeof value !== 'string' || !/^[a-f\d]{24}$/i.test(value)) throw new BadRequestError('Invalid identifier');
  return value;
}

/** Non-blank text of at most `max` characters, trimmed. */
const textUpTo = (max: number) =>
  z
    .string('Invalid text value')
    .refine((value) => value.trim() !== '' && value.length <= max, 'Invalid text value')
    .transform((value) => value.trim());

export const text = (value: unknown, max: number): string => checked(textUpTo(max), value);

export const userListQuerySchema = z.object({
  page: z.preprocess(
    (value) => Number(value || 1),
    z.number('Invalid page').int('Invalid page').min(1, 'Invalid page').max(10000, 'Invalid page')
  ),
  // Absent or null is no search; an empty one is refused.
  q: z.preprocess((value) => value ?? undefined, textUpTo(120).default('')),
  sort: z.preprocess((value) => (value === 'active' ? 'active' : 'created'), z.enum(['active', 'created']))
});
export type UserListQuery = z.output<typeof userListQuerySchema>;

/** Left out or empty is no name; anything else has to be text. */
const optionalName = z.preprocess((value) => value || undefined, textUpTo(100).default(''));

export const newUserSchema = z.object({
  email: textUpTo(254)
    .transform((value) => value.toLowerCase())
    .refine((value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value), 'Invalid email'),
  // Passwords are kept exactly as typed: trimming would silently change the credential.
  password: z
    .string('Invalid password')
    .max(200, 'Invalid password')
    .min(10, 'Password must contain at least 10 characters'),
  firstName: optionalName,
  lastName: optionalName
});
export type NewUser = z.output<typeof newUserSchema>;

const LOOKUP_COUNT = 'Give 1 to 50 user IDs';

/** The ids a report wants names for: 1 to 50 of them, each a valid id, without repeats. */
export const lookupQuerySchema = z.object({
  ids: z.preprocess(
    (value) => (typeof value === 'string' ? value.split(',').filter(Boolean) : []),
    z
      .array(z.string().regex(/^[a-f\d]{24}$/i, 'Invalid identifier'))
      .min(1, LOOKUP_COUNT)
      .max(50, LOOKUP_COUNT)
      .transform((ids) => [...new Set(ids)])
  )
});
