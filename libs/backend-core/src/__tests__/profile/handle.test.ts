import { describe, expect, it } from 'vitest';
import { directoryQuerySchema, handleParamsSchema, isValidHandle } from '../../profile/handle';

describe('handles', () => {
  it('takes lowercase words joined by single hyphens, 3 to 30 long', () => {
    for (const handle of ['abc', 'a-b', 'lab-42', 'a'.repeat(30)]) expect(isValidHandle(handle)).toBe(true);
    for (const handle of ['ab', 'a'.repeat(31), 'Abc', '-abc', 'abc-', 'a--b', 'a_b', 'a b'])
      expect(isValidHandle(handle)).toBe(false);
  });

  it('refuses reserved words', () => {
    for (const handle of ['admin', 'visin', 'projects']) expect(isValidHandle(handle)).toBe(false);
  });

  it('reads a directory page and an address as typed', () => {
    expect(directoryQuerySchema.parse({})).toEqual({ page: 1, limit: 24 });
    expect(directoryQuerySchema.safeParse({ limit: 49 }).success).toBe(false);
    expect(handleParamsSchema.parse({ handle: ' Lab-42 ' })).toEqual({ handle: 'lab-42' });
  });
});
