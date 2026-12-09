import { handler, NotFoundError, UnauthorizedError, logger, reply } from '@visin/backend-core';
import {
  listSessions as findSessions,
  revokeOtherSessions as endOtherSessions,
  revokeSession as endSession
} from '../services/sessionService';
import { clearSessionCookie } from './sessionCookie';
import { describeUserAgent } from '../services/userAgent';
import { sessionIdParamsSchema } from '../validation/authSchemas';

/**
 * Where the user is signed in. Always their own sessions: the owner comes from
 * the caller's session and scopes every query, never from the path.
 */
export const listSessions = handler({}, async ({ req }) => {
  if (!req.user) throw new UnauthorizedError('Not authenticated');
  const sessions = await findSessions(req.user.id);
  return sessions.map((session) => ({
    id: session._id.toString(),
    device: describeUserAgent(session.userAgent),
    method: session.method,
    createdAt: session.createdAt,
    lastSeenAt: session.lastSeenAt,
    expiresAt: session.expiresAt,
    current: session._id.toString() === req.user!.sid
  }));
});

/** Signs one device out. Revoking the current one signs this browser out too. */
export const revokeSession = handler({ params: sessionIdParamsSchema }, async ({ params, req, res }) => {
  if (!req.user) throw new UnauthorizedError('Not authenticated');
  const { id } = params;
  if (!(await endSession(req.user.id, id))) {
    throw new NotFoundError('Session not found');
  }
  const signedOut = id === req.user.sid;
  if (signedOut) clearSessionCookie(res);
  logger.info('Session revoked', { userId: req.user.id, sessionId: id, current: signedOut });
  reply(res, { signedOut });
});

/** "Sign out everywhere else": every session but the one making the request. */
export const revokeOtherSessions = handler({}, async ({ req, res }) => {
  if (!req.user) throw new UnauthorizedError('Not authenticated');
  const revoked = await endOtherSessions(req.user.id, req.user.sid);
  logger.info('Other sessions revoked', { userId: req.user.id, revoked });
  reply(res, { revoked });
});
