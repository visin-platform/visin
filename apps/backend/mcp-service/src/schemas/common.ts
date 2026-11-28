import { z } from 'zod';

/** Every paginated endpoint answers with a named collection plus this. */
export const pagination = z
  .object({
    page: z.number().optional(),
    limit: z.number().optional(),
    total: z.number().optional(),
    pages: z.number().optional()
  })
  .loose();

/**
 * A response that did not look the way this client expects.
 *
 * Named separately from a transport failure because the two want different
 * responses: a 500 is worth retrying, a changed contract is not, and a model
 * told only "something went wrong" will retry either.
 */
export class ShapeError extends Error {
  constructor(
    readonly path: string,
    readonly detail: string
  ) {
    super(
      `The response from ${path} was not the shape this server expects (${detail}). ` +
        'The Visin API has probably changed; this is a bug to report rather than something to retry.'
    );
    this.name = 'ShapeError';
  }
}

/** Parse, or fail with something a person can act on. */
export function parseResponse<T>(schema: z.ZodType<T>, path: string, body: unknown): T {
  const result = schema.safeParse(body);
  if (result.success) return result.data;

  const issue = result.error.issues[0];
  const where = issue.path.length > 0 ? issue.path.join('.') : '(root)';
  throw new ShapeError(path, `${where}: ${issue.message}`);
}
