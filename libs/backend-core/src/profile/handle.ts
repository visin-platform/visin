/**
 * Handles name a public page: a person's at `/u/…`, a group's at `/g/…`. The two namespaces are separate, but the
 * rules are the same: 3 to 30 characters, lowercase letters, digits and single hyphens inside, and not a reserved word.
 */
import { z } from 'zod';

export const HANDLE_PATTERN = /^[a-z0-9](?:[a-z0-9]|-(?=[a-z0-9])){1,28}[a-z0-9]$/;

/**
 * Words a handle may not be: the app's own paths and the names an account might be mistaken for. The pages are
 * namespaced, so this is about looking official and about never colliding with a path if handles move to the root.
 */
export const RESERVED_HANDLES: ReadonlySet<string> = new Set([
  'about',
  'account',
  'admin',
  'api',
  'assets',
  'datasets',
  'docs',
  'evaluations',
  'explore',
  'g',
  'help',
  'jobs',
  'leaderboards',
  'login',
  'logout',
  'me',
  'models',
  'new',
  'null',
  'projects',
  'register',
  'root',
  'search',
  'settings',
  'signup',
  'static',
  'suites',
  'support',
  'system',
  'trainings',
  'u',
  'undefined',
  'visin'
]);

export const isValidHandle = (handle: string): boolean => HANDLE_PATTERN.test(handle) && !RESERVED_HANDLES.has(handle);

/** The directory of public pages: a page at a time, in handle order. */
export const directoryQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(10_000).default(1),
  limit: z.coerce.number().int().min(1).max(48).default(24)
});

/** The `:handle` of a page's address, as typed. */
export const handleParamsSchema = z.object({
  handle: z.string().trim().toLowerCase().min(1).max(60)
});
