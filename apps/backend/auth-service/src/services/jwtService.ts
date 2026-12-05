import * as jwt from 'jsonwebtoken';
import { UnauthorizedError, SESSION_TOKEN_TYPE, type UserPayload as SharedUserPayload } from '@visin/backend-core';

/** What a session token says about its account: the shared payload, with the email and name it always carries. */
export interface UserPayload extends SharedUserPayload {
  email: string;
  name: string;
}

/**
 * Signs a session token that expires at `expiresAt` — its session's hard cap.
 * Idle expiry and revocation are the session document's job, checked on every
 * request, so the token's own lifetime is only the outer bound.
 */
export const generateJWT = (user: UserPayload, expiresAt: Date): string => {
  const expiresIn = Math.max(1, Math.floor((expiresAt.getTime() - Date.now()) / 1000));
  return jwt.sign({ ...user, typ: SESSION_TOKEN_TYPE }, process.env.JWT_SECRET!, { expiresIn });
};

export const verifyJWT = (token: string): UserPayload => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET!, { algorithms: ['HS256'] }) as UserPayload;
  } catch {
    throw new UnauthorizedError('Invalid or expired token');
  }
};

export const decodeJWT = (token: string): UserPayload | null => {
  try {
    return jwt.decode(token) as UserPayload;
  } catch {
    return null;
  }
};
