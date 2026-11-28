import { BadRequestError } from '@visin/backend-core';

/**
 * What the administrator pages send, checked by hand. Each check throws the `BadRequestError` the pages already show;
 * moving these to Zod schemas means keeping those messages.
 */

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
