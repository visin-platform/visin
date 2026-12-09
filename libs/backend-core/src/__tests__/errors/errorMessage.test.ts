import { describe, it, expect } from 'vitest';
import { errorMessage } from '../../errors/errorMessage';

describe('errorMessage', () => {
  it("gives the error's own words, or the fallback when it has none", () => {
    expect(errorMessage(new Error('down'))).toBe('down');
    expect(errorMessage(new Error(''), 'could not reach it')).toBe('could not reach it');
    expect(errorMessage({ message: 'not an error' })).toBe('Unknown error');
  });
});
