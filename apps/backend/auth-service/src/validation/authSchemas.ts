import { z, API_KEY_SCOPES, profileLinksSchema, isValidHandle } from '@visin/backend-core';
import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from '../services/passwordService';

const email = z.string().trim().toLowerCase().email('A valid email is required');
const password = z
  .string()
  .min(MIN_PASSWORD_LENGTH, `Password must be at least ${MIN_PASSWORD_LENGTH} characters`)
  .max(MAX_PASSWORD_LENGTH, 'Password is too long');
const name = z.string().trim().max(100).optional();

export const setupBodySchema = z.object({ email, password, firstName: name, lastName: name });
export const registerBodySchema = z.object({ email, password, firstName: name, lastName: name });

export const changePasswordBodySchema = z.object({
  // Absent when the account has no password yet (a Google-created account).
  currentPassword: z.string().min(1).optional(),
  newPassword: password
});

// Deliberately not reusing `password` here: rejecting a short password at the
// login endpoint would tell an attacker the policy applies to a real account,
// and would lock out anyone whose password predates a policy change.
export const loginBodySchema = z.object({ email, password: z.string().min(1, 'Password is required') });

export const validateTokenBodySchema = z.object({
  idToken: z.string().min(1, 'Token is required')
});

export const linkGoogleBodySchema = validateTokenBodySchema.extend({
  currentPassword: z.string().min(1).max(MAX_PASSWORD_LENGTH)
});

/** For group-service's "Add member" search; it enforces who may search and how short a query may be. */
export const searchUsersQuerySchema = z.object({
  q: z.string().trim().min(1, 'q is required').max(254),
  limit: z.coerce.number().int().min(1).max(25).default(20)
});

export const invalidateUserTokensBodySchema = z.object({
  email: z.string().min(1, 'Email is required')
});

export const handle = z
  .string()
  .trim()
  .toLowerCase()
  .refine(isValidHandle, 'A handle is 3 to 30 lowercase letters, digits or single hyphens, and not a reserved word');

export const updateProfileBodySchema = z.object({
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  handle: handle.optional(),
  bio: z.string().trim().max(280).optional(),
  links: profileLinksSchema.optional(),
  profilePublic: z.boolean().optional(),
  showActivity: z.boolean().optional()
});

/** Finding a person by the start of their handle or name. Two characters at least, so it cannot page through everyone. */
export const peopleSearchQuerySchema = z.object({
  q: z.string().trim().min(2, 'Type at least 2 characters').max(60),
  limit: z.coerce.number().int().min(1).max(20).default(8)
});

export { directoryQuerySchema, handleParamsSchema } from '@visin/backend-core';

/** group-service, vision-service and dataset-service ask who owns what they show, in one call. */
export const publicUsersBodySchema = z.object({
  ids: z
    .array(z.string().regex(/^[a-f\d]{24}$/i, 'Invalid user id'))
    .min(1)
    .max(100)
});

/**
 * Issuing an API key.
 *
 * `scopes` is validated against the shared list rather than accepting any
 * string: a typo'd scope would be stored, shown in the UI as granted, and then
 * silently match nothing at the middleware — a permission that looks present
 * and is not.
 */
export const createApiKeyBodySchema = z.object({
  name: z.string().trim().min(1, 'Give the key a name').max(60),
  scopes: z.array(z.enum(API_KEY_SCOPES)).max(API_KEY_SCOPES.length),
  // Capped at a year. A key that never expires is a credential nobody ever
  // revisits; an explicit `undefined` still means "no expiry", which is a
  // choice someone made rather than a default they inherited.
  expiresInDays: z.number().int().min(1).max(365).optional(),
  // Limits the key to one project, for a training pipeline. It may then carry
  // only vision and analysis scopes, and its owner must be able to write there.
  projectId: z
    .string()
    .regex(/^[a-f\d]{24}$/i, 'Invalid project id')
    .optional()
});

export const sessionIdParamsSchema = z.object({
  id: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid session id')
});

const RECOVERY_INPUT = 'A valid recovery link and a password of 10–200 characters are required';

/** A recovery link's token and the new password. One message for every refusal, as the page shows it. */
export const recoverBodySchema = z.object(
  {
    token: z.string(RECOVERY_INPUT).regex(/^[a-f\d]{64}$/, RECOVERY_INPUT),
    password: z.string(RECOVERY_INPUT).min(10, RECOVERY_INPUT).max(200, RECOVERY_INPUT)
  },
  RECOVERY_INPUT
);
