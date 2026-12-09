import type { Request, Response } from 'express';
import { BadRequestError, ForbiddenError, parsed, ok, reply } from '@visin/backend-core';
import { searchPublicProjects } from '../services/guestCatalogue';
import {
  assertGuestAvailable,
  guestCapabilities,
  guestRunView,
  submitGuestQuestion
} from '../services/guestQuestionService';
import { GUEST_COOKIE, guestCookieOptions, guestSessionId, newGuestCookie } from '../services/guestSession';
import { projectSearchQuerySchema } from '../validation/guestSchemas';

/** What a visitor without an account may do: look at what is offered, start a session, ask, and read the answer. */

const sessionOf = (req: Request) => guestSessionId(req.cookies?.[GUEST_COOKIE]);

/** A request that changes anything must come from an allowed page of ours, as JSON. */
function requireAllowedOrigin(req: Request): string {
  const value = req.get('origin');
  if (
    !value ||
    !(process.env.CORS_ORIGIN || '')
      .split(',')
      .map((s) => s.trim())
      .includes(value)
  )
    throw new ForbiddenError('Guest requests require an allowed browser origin');
  if (!req.is('application/json')) throw new BadRequestError('Use application/json');
  return value;
}

export const capabilities = async (_req: Request, res: Response): Promise<void> => {
  const data = await guestCapabilities();
  res.setHeader('Cache-Control', 'no-store');
  ok(res, data);
};

// Which public projects a visitor can ask about, by name: the public catalogue of vision-service, asked with no
// credential, so only what anyone could see on Explore is offered. A short list is enough to pick from.
export const projects = async (req: Request, res: Response): Promise<void> => {
  await assertGuestAvailable();
  const { q } = parsed(projectSearchQuerySchema, req.query);
  res.setHeader('Cache-Control', 'no-store');
  ok(res, { projects: await searchPublicProjects(q) });
};

export const startSession = async (req: Request, res: Response): Promise<void> => {
  requireAllowedOrigin(req);
  await assertGuestAvailable();
  if (!sessionOf(req)) res.cookie(GUEST_COOKIE, newGuestCookie(), guestCookieOptions());
  ok(res, { ready: true });
};

export const getRun = async (req: Request, res: Response): Promise<void> => {
  const sessionId = sessionOf(req);
  if (!sessionId || typeof req.params.id !== 'string' || !/^[a-f\d]{64}$/.test(req.params.id))
    throw new ForbiddenError('Guest session required');
  const run = await guestRunView(sessionId, req.params.id);
  if (!run) {
    reply(res, { message: 'Guest question not found' }, 404);
    return;
  }
  res.setHeader('Cache-Control', 'no-store');
  ok(res, run);
};

export const askQuestion = async (req: Request, res: Response): Promise<void> => {
  const origin = requireAllowedOrigin(req);
  // oxlint-disable-next-line visin/no-unchecked-body -- submitGuestQuestion checks it, after the origin
  const submission = await submitGuestQuestion(req.body, {
    sessionId: sessionOf(req),
    ip: req.ip || '',
    origin
  });
  if (submission.kind === 'denied') {
    res.setHeader('Retry-After', String(submission.retryAfter));
    reply(
      res,
      {
        message: 'Guest allowance or shared capacity is currently unavailable. Sign in or try again later.',
        reason: submission.reason,
        resetAt: submission.resetAt
      },
      429
    );
    return;
  }
  ok(res, submission.data, 202);
};
