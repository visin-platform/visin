import { expect, it } from 'vitest';
import { withDistinctDashes } from './seriesDashes';

it('separates the first eight lines even when hue is unavailable', () => {
  const lines = withDistinctDashes(Array.from({ length: 8 }, () => ({ color: 'gray' })));
  expect(new Set(lines.map(({ dash }) => dash)).size).toBe(8);
});

it('avoids repeating a colour and pattern pair when the palette cycles', () => {
  const colors = ['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink', 'brown'];
  const lines = withDistinctDashes([...colors, ...colors].map((color) => ({ color })));
  expect(new Set(lines.map(({ color, dash }) => JSON.stringify([color, dash]))).size).toBe(16);
});
