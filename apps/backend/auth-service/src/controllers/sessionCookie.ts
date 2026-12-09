import type { Request, Response } from 'express';
import type { IUser } from '../models/User';
import type { SignInMethod } from '../models/Session';
import {
  continueSessionAlone,
  renewSession,
  startSession,
  type SessionIdentity,
  type SignedSession
} from '../services/sessionService';

/** The session as the browser holds it: the SSO cookie, written here so that the session service never sees HTTP. */

const BASE_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  domain: process.env.COOKIE_DOMAIN || 'localhost',
  path: '/'
};

/** The cookie lasts as long as the session's idle expiry; renewal re-sets it. */
export const sessionCookieOptions = (expiresAt: Date) => ({
  ...BASE_COOKIE_OPTIONS,
  maxAge: Math.max(0, expiresAt.getTime() - Date.now())
});

export const clearSessionCookie = (res: Response): void => {
  res.clearCookie('access_token', { domain: BASE_COOKIE_OPTIONS.domain, path: BASE_COOKIE_OPTIONS.path });
};

function keep(res: Response, signed: SignedSession): SignedSession {
  res.cookie('access_token', signed.token, sessionCookieOptions(signed.expiresAt));
  return signed;
}

/** Starts a session for this browser and hands it the cookie. */
export const signIn = async (
  req: Request,
  res: Response,
  dbUser: IUser,
  method: SignInMethod,
  identity: SessionIdentity = {}
) => keep(res, await startSession(req.headers?.['user-agent'], dbUser, method, identity));

/** Renews the caller's session and re-sets the cookie. */
export const renew = async (req: Request, res: Response) => keep(res, await renewSession(req.user!, req.authSession));

/** Ends the caller's other sessions and re-signs this one. */
export const continueAlone = async (req: Request, res: Response, updatedUser: IUser) =>
  keep(res, await continueSessionAlone(req.user, req.authSession, updatedUser));
