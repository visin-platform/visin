import { UpdateQuery } from 'mongoose';
import { ConflictError } from '@visin/backend-core';
import { User, IUser } from '../models/User';
import { hashPassword } from './passwordService';

/** The signed-in person's own account: reading it, editing the page they show, and setting a password. */

/** The account with its password hash, which is `select: false`; callers only report whether there is one. */
export const findAccountWithPassword = (userId: string) => User.findById(userId).select('+passwordHash');

/** Writes the edited fields and returns the account as it is now, or `null` when there is no such account. */
export async function updateAccountProfile(userId: string, fields: UpdateQuery<IUser>): Promise<IUser | null> {
  try {
    return await User.findByIdAndUpdate(userId, { $set: fields }, { returnDocument: 'after' });
  } catch (error) {
    // The unique index is what decides who has a handle, however many ask at once.
    if ((error as { code?: number }).code === 11000) throw new ConflictError('That handle is taken');
    throw error;
  }
}

/**
 * Replaces the password and bumps `tokenVersion`, which invalidates every outstanding token. Returns the updated
 * account (so the caller's own session can be re-signed from it), or `null` when there is no such account.
 */
export async function replacePassword(userId: string, newPassword: string) {
  return User.findByIdAndUpdate(
    userId,
    { $set: { passwordHash: await hashPassword(newPassword) }, $inc: { tokenVersion: 1 } },
    { returnDocument: 'after' }
  );
}
