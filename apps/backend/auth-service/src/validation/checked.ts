import { BadRequestError, type z } from '@visin/backend-core';

/**
 * `parsed`, answering with the first problem's message alone, without the field name in front: for requests whose
 * refusals people or clients already read word for word.
 */
export function checked<S extends z.ZodType>(schema: S, value: unknown): z.output<S> {
  const result = schema.safeParse(value);
  if (!result.success) throw new BadRequestError(result.error.issues[0]?.message ?? 'Invalid request');
  return result.data;
}
