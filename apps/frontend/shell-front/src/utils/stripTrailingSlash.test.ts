import { describe, expect, it } from 'vitest';
import { stripTrailingSlash } from './stripTrailingSlash';

describe('stripTrailingSlash', () => {
  it('drops one closing slash', () => {
    expect(stripTrailingSlash('https://api.example.test/')).toBe('https://api.example.test');
  });

  it('leaves an address without one, and an empty one, alone', () => {
    expect(stripTrailingSlash('https://api.example.test')).toBe('https://api.example.test');
    expect(stripTrailingSlash('')).toBe('');
  });
});
