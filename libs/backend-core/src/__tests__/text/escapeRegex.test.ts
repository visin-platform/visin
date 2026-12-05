import { describe, expect, it } from 'vitest';
import { escapeRegex } from '../../text/escapeRegex';

describe('escapeRegex', () => {
  it('makes every pattern character match only itself', () => {
    const text = 'a.b*c+d?e^f$g{h}i(j)k|l[m]n\\o';
    expect(new RegExp(`^${escapeRegex(text)}$`).test(text)).toBe(true);
    expect(new RegExp(escapeRegex('a.b')).test('axb')).toBe(false);
  });
});
