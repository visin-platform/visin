import { z } from '@visin/backend-core';

/**
 * The most rows one list request returns. Paged requests may not ask for more,
 * and an endpoint that returns everything when no page is given stops here.
 */
export const MAX_PAGE_SIZE = 1000;

/** page/limit query params — left optional (no default) since several list
 * endpoints branch on whether pagination was requested at all vs. returning
 * everything; only defaulting sort direction/field is safe to do unconditionally. */
export const paginationSchema = {
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(MAX_PAGE_SIZE).optional()
};

/** Validates 'asc'|'desc' and transforms it straight to the Mongo sort direction. */
export const sortOrderSchema = (fallback: 'asc' | 'desc' = 'desc') =>
  z
    .enum(['asc', 'desc'])
    .default(fallback)
    .transform((v): 1 | -1 => (v === 'desc' ? -1 : 1));

/** A SHA-256 hex digest, lower-cased so two spellings of one digest compare equal. */
export const sha256Schema = z
  .string()
  .trim()
  .transform((value) => value.toLowerCase())
  .refine((value) => /^[0-9a-f]{64}$/.test(value), 'Expected a 64-character SHA-256 hex digest');

/**
 * Free-form JSON a caller stores with a record. It is typed as the object the model keeps, and deliberately not checked:
 * pipelines send what they have, and refusing it now would break the ones already uploading.
 */
export const freeform = z.unknown() as z.ZodType<Record<string, unknown>>;
