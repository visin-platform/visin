import { type Request } from 'express';
import { z } from 'zod';
import { BadRequestError } from '../errors/HttpError';

/** A MongoDB id as it arrives in a request. */
export const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i);

/** `value` as `schema` reads it, or a 400 naming each thing wrong with it. */
export function parsed<T>(schema: z.ZodType<T>, value: unknown): T {
  const result = schema.safeParse(value);
  if (!result.success)
    throw new BadRequestError(result.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; '));
  return result.data;
}

/** The request's `:id`, refused with a 400 unless it is a MongoDB id. */
export const paramId = (req: Request): string => parsed(objectIdSchema, req.params.id);
