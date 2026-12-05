import { describe, expect, it } from 'vitest';
import { splitCsvLine } from '../../text/csv';

describe('splitCsvLine', () => {
  it('trims cells, keeps commas and doubled quotes inside quoted ones, and keeps empty cells', () => {
    expect(splitCsvLine('a, "b, c" ,"d ""e"""')).toEqual(['a', 'b, c', 'd "e"']);
    expect(splitCsvLine('a,,')).toEqual(['a', '', '']);
    expect(splitCsvLine('12" lens.png,night')).toEqual(['12" lens.png', 'night']);
  });
});
