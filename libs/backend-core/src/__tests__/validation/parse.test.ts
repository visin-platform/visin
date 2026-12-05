import { describe, expect, it } from 'vitest';
import { type Request } from 'express';
import { z } from 'zod';
import { BadRequestError } from '../../errors/HttpError';
import { paramId, parsed } from '../../validation/parse';

describe('parsed', () => {
  const schema = z.object({ name: z.string(), count: z.coerce.number().default(1) });

  it('returns the value as the schema reads it', () => {
    expect(parsed(schema, { name: 'a', count: '2' })).toEqual({ name: 'a', count: 2 });
  });

  it('answers 400 naming each problem', () => {
    expect(() => parsed(schema, { count: 'x' })).toThrow(BadRequestError);
    expect(() => parsed(schema, { count: 'x' })).toThrow(/name: .*; count: /);
  });
});

describe('paramId', () => {
  const request = (id: string) => ({ params: { id } }) as unknown as Request;

  it('takes a MongoDB id and refuses anything else', () => {
    expect(paramId(request('0123456789abcdefABCDEF01'))).toBe('0123456789abcdefABCDEF01');
    expect(() => paramId(request('nope'))).toThrow(BadRequestError);
  });
});
