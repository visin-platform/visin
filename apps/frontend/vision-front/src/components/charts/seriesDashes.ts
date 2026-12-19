import type { CSSProperties } from 'react';
import type { SxProps, Theme } from '@mui/material';
import { labelMarkClasses, legendClasses, lineClasses } from '@mui/x-charts';

// Start with a different pattern per series so the usual charts can be read in grayscale.
const DASHES = [undefined, '6 4', '1.5 3', '8 3 1.5 3', '2 2 6 2', '12 4', '3 3', '8 2 3 2 3 2'] as const;

/** In larger charts, keep each colour and pattern combination distinct as long as patterns are available. */
export function withDistinctDashes<T extends { color: string }>(series: T[]): (T & { dash?: string })[] {
  const seen = new Map<string, Set<number>>();
  return series.map((item, index) => {
    const key = item.color.toLowerCase();
    const used = seen.get(key) ?? new Set<number>();
    let pattern = index % DASHES.length;
    while (used.has(pattern) && used.size < DASHES.length) pattern = (pattern + 1) % DASHES.length;
    used.add(pattern);
    seen.set(key, used);
    return { ...item, dash: DASHES[pattern] };
  });
}

/**
 * Chart `sx` that draws each patterned series, and its legend mark, with its
 * dashes. Series need an `id`: that is what x-charts puts on the line element
 * (`data-series`) and the legend item.
 */
export function dashedSeriesSx(series: { id: string; dash?: string }[]): SxProps<Theme> {
  // Built as a plain record first: TypeScript 7 gives up ("union type that is too
  // complex") inferring these entries straight against SxProps.
  const rules: Record<string, CSSProperties> = Object.fromEntries(
    series
      .filter((item) => item.dash)
      .flatMap(({ id, dash }) => {
        const selector = JSON.stringify(id);
        return [
          [`& .${lineClasses.line}[data-series=${selector}]`, { strokeDasharray: dash }],
          // The legend's line mark is 16px across, drawn in a 16×8 box: halve the
          // pattern so a dash still fits in it more than once, and square the
          // round caps, which would otherwise close its gaps.
          [
            `& .${legendClasses.item}[data-series=${selector}] .${labelMarkClasses.line} path`,
            {
              strokeDasharray: dash!
                .split(' ')
                .map((n) => Number(n) / 2)
                .join(' '),
              strokeLinecap: 'butt'
            }
          ]
        ];
      })
  );
  return rules;
}
