import type { Request, Response } from 'express';
import { BadRequestError, ForbiddenError } from '@visin/backend-core';
import { searchPublicProjects } from '../services/guestCatalogue';
import {
  assertGuestAvailable,
  guestCapabilities,
  guestRunView,
  submitGuestQuestion
} from '../services/guestQuestionService';
import { GUEST_COOKIE, guestCookieOptions, guestSessionId, newGuestCookie } from '../services/guestSession';
import { projectSearchQuerySchema } from '../validation/guestSchemas';
import { parsed } from '../validation/parse';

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
  res.json({ success: true, data });
};

// Which public projects a visitor can ask about, by name: the public catalogue of vision-service, asked with no
// credential, so only what anyone could see on Explore is offered. A short list is enough to pick from.
export const projects = async (req: Request, res: Response): Promise<void> => {
  await assertGuestAvailable();
  const { q } = parsed(projectSearchQuerySchema, req.query);
  res.setHeader('Cache-Control', 'no-store');
  res.json({ success: true, data: { projects: await searchPublicProjects(q) } });
};

export const startSession = async (req: Request, res: Response): Promise<void> => {
  requireAllowedOrigin(req);
  await assertGuestAvailable();
  if (!sessionOf(req)) res.cookie(GUEST_COOKIE, newGuestCookie(), guestCookieOptions());
  res.json({ success: true, data: { ready: true } });
};

export const getRun = async (req: Request, res: Response): Promise<void> => {
  const sessionId = sessionOf(req);
  if (!sessionId || typeof req.params.id !== 'string' || !/^[a-f\d]{64}$/.test(req.params.id))
    throw new ForbiddenError('Guest session required');
  const run = await guestRunView(sessionId, req.params.id);
  if (!run) {
    res.status(404).json({ success: false, message: 'Guest question not found' });
    return;
  }
  res.setHeader('Cache-Control', 'no-store');
  res.json({ success: true, data: run });
};

export const askQuestion = async (req: Request, res: Response): Promise<void> => {
  const origin = requireAllowedOrigin(req);
  const submission = await submitGuestQuestion(req.body, {
    sessionId: sessionOf(req),
    ip: req.ip || '',
    origin
  });
  if (submission.kind === 'denied') {
    res.setHeader('Retry-After', String(submission.retryAfter));
    res.status(429).json({
      success: false,
      message: 'Guest allowance or shared capacity is currently unavailable. Sign in or try again later.',
      reason: submission.reason,
      resetAt: submission.resetAt
    });
    return;
  }
  res.status(202).json({ success: true, data: submission.data });
};
