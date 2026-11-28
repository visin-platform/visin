import { escapeRegex } from '../../utils/escapeRegex';

describe('escapeRegex', () => {
  it('takes regex metacharacters literally', () => {
    const pattern = new RegExp(`^${escapeRegex('a.b*(c)[d]')}$`);
    expect(pattern.test('a.b*(c)[d]')).toBe(true);
    expect(pattern.test('axb*(c)[d]')).toBe(false);
  });

  it('leaves plain text alone', () => {
    expect(escapeRegex('street view 2')).toBe('street view 2');
  });
});
