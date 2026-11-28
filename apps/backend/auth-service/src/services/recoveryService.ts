import { createHash } from 'node:crypto';
import { User } from '../models/User';
import { hashPassword } from './passwordService';

/**
 * Spends a recovery token an administrator issued: sets the new password, ends every way in and records it in the
 * account's history. `null` when the token is unknown, expired or already used, or its account is suspended.
 */
export async function completeRecovery(token: string, password: string) {
  const passwordHash = await hashPassword(password);
  return User.findOneAndUpdate(
    {
      recoveryHash: createHash('sha256').update(token).digest('hex'),
      recoveryExpiresAt: { $gt: new Date() },
      status: { $nin: ['suspended', 'deleted'] },
      kind: { $ne: 'assistant' }
    },
    {
      $set: { passwordHash, credentialsRevokedAt: new Date() },
      $unset: { recoveryHash: 1, recoveryExpiresAt: 1 },
      $inc: { tokenVersion: 1, adminRevision: 1 },
      $push: {
        adminHistory: {
          $each: [
            {
              actorId: 'account-recovery',
              at: new Date(),
              reason: 'Account recovery completed',
              changes: { passwordReset: true }
            }
          ],
          $slice: -100
        }
      }
    },
    { returnDocument: 'after' }
  );
}
