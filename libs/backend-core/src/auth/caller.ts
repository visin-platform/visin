import type { Request } from 'express';
import { UnauthorizedError } from '../errors/HttpError';

/** Who is asking, as a service sees it, so that no service needs the request itself. */
export interface Caller {
  id: string;
  email?: string;
  name?: string;
  /** The credential the caller presented, for a peer that checks it again. */
  forwardHeaders: Record<string, string>;
}

/** The signed-in caller of a request, or a 401. Controllers call it and pass the result on. */
export function callerOf(req: Request): Caller {
  if (!req.user?.id) throw new UnauthorizedError('Authenticated user required');
  const { cookie, authorization } = req.headers;
  return {
    id: req.user.id,
    email: req.user.email,
    name: req.user.name,
    forwardHeaders: { ...(cookie ? { cookie } : {}), ...(authorization ? { authorization } : {}) }
  };
}

/** What to call the caller where others read it. */
export const actorName = (who: Pick<Caller, 'name' | 'email'>): string => who.name || who.email?.split('@')[0] || 'You';
