import type { Request } from 'express';

/**
 * The token of an `Authorization: Bearer <token>` header; `undefined` for any other header, or none. The scheme is
 * matched in any case, as RFC 7235 has it, and only at the start: another scheme's value is never taken for a token.
 */
export function bearerToken(req: Pick<Request, 'headers'>): string | undefined {
  return /^Bearer[ \t]+(\S+)[ \t]*$/i.exec(req.headers.authorization ?? '')?.[1];
}
