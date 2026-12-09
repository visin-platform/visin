import { describe, it, expect } from 'vitest';
import { errorMessage } from './errorMessage';

describe('errorMessage', () => {
  it("gives the error's own words", () => {
    expect(errorMessage(new Error('Name taken'), 'Could not save')).toBe('Name taken');
  });

  it('gives the fallback for an error with none, or something that is not one', () => {
    expect(errorMessage(new Error(''), 'Could not save')).toBe('Could not save');
    expect(errorMessage('nope', 'Could not save')).toBe('Could not save');
    expect(errorMessage(undefined)).toBe('Something went wrong');
  });
});
