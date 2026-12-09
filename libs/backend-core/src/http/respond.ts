import type { Request, Response } from 'express';

/** The envelope every successful answer has: `{ success: true, data }`, with no `data` where there is nothing to say. */
export function ok(res: Response, data?: unknown, status?: number): void {
  (status === undefined ? res : res.status(status)).json({ success: true, data });
}

/**
 * An answer with fields beside `data` (a message, a token, a count), or a refusal that carries more than an error's
 * message. `success` follows the status, so the two can never disagree.
 */
export function reply(res: Response, fields: Record<string, unknown>, status = 200): void {
  (status === 200 ? res : res.status(status)).json({ success: status < 400, ...fields });
}

/**
 * A route parameter as the string it is, which Express's types do not promise. Not a check and not a conversion: a
 * route without the parameter gives `undefined`, never the string "undefined". For an id that must be well formed
 * before use, `paramId`.
 */
export const routeParam = (req: Request, name = 'id'): string => req.params[name] as string;
