import { describe, expect, it } from 'vitest';
import { unwrap } from './unwrap';

describe('unwrap', () => {
  it('returns the payload of the response envelope', () => {
    expect(unwrap({ success: true, data: { id: 'a' } })).toEqual({ id: 'a' });
  });
});
