import { createHmac, timingSafeEqual } from 'node:crypto';
import { requireEnv } from '@visin/backend-core';

/**
 * A token binding the consent form to this user and this request.
 *
 * Without it the decision endpoint is a plain cookie-authenticated POST, and
 * any page on the internet could submit one on a signed-in visitor's behalf —
 * granting an authorization code to a client the user never saw. Deriving it
 * rather than storing it keeps the endpoint stateless; binding it to the user
 * stops an attacker minting one from their own session, and to the code
 * challenge stops it being reused for a different authorization.
 */
export const consentToken = (userId: string, clientId: string, codeChallenge: string): string =>
  createHmac('sha256', requireEnv('JWT_SECRET')).update(`consent:${userId}:${clientId}:${codeChallenge}`).digest('hex');

export const consentTokenValid = (
  presented: unknown,
  userId: string,
  clientId: string,
  codeChallenge: string
): boolean => {
  if (typeof presented !== 'string') return false;
  const expected = Buffer.from(consentToken(userId, clientId, codeChallenge));
  const given = Buffer.from(presented);
  if (expected.length !== given.length) return false;
  return timingSafeEqual(expected, given);
};
