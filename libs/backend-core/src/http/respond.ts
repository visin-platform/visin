import type { Request, Response } from 'express';

/** The envelope every successful answer has: `{ success: true, data }`, with no `data` where there is nothing to say. */
export function ok(res: Response, data?: unknown, status?: number): void {
  (status === undefined ? res : res.status(status)).json({ success: true, data });
}

/**
 * A route parameter as the string it is, which Express's types do not promise. Not a check and not a conversion: a
 * route without the parameter gives `undefined`, never the string "undefined". For an id that must be well formed
 * before use, `paramId`.
 */
export const routeParam = (req: Request, name = 'id'): string => req.params[name] as string;
