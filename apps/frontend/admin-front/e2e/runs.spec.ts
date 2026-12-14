import { expectReflows } from './reflow';
import { expect, test } from '@playwright/test';
import { scanAccessibility } from './axe';

test('scrolls a named runs table and preserves focus after cancelling a run', async ({ page }) => {
  const run = {
    _id: 'run-42',
    userId: '111111111111111111111111',
    name: 'Researcher',
    model: 'A research model with a long display name',
    state: 'running',
    createdAt: '2026-03-01T10:00:00Z',
    inputTokens: 123,
    outputTokens: 45
  };
  let cancelled = false;
  await page.route('http://localhost:5001/**', (route) =>
    route.fulfill({ json: { success: true, authenticated: true, user: { id: 'admin', email: 'admin@example.test' } } })
  );
  await page.route('http://localhost:5016/api/admin/**', (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith('/vivi/admin/runs/run-42/cancel')) cancelled = true;
    const data = path.endsWith('/me')
      ? { id: 'admin' }
      : path.endsWith('/vivi/admin/runs')
        ? {
            runs: [{ ...run, state: cancelled ? 'cancelled' : 'running' }],
            usage: [],
            note: 'Runs from the test fixture',
            guestBudget: {
              requestsToday: 0,
              reservedTodayMicros: 0,
              reservedMonthMicros: 0,
              dailyCeilingMicros: 0,
              monthlyCeilingMicros: 0
            }
          }
        : [];
    return route.fulfill({ json: { success: true, data } });
  });

  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/runs');
  const region = page.getByRole('region', { name: 'Run usage' });
  const table = region.getByRole('table', { name: 'Latest questions' });
  await expect(table.getByRole('columnheader', { name: 'Tokens in / out' })).toBeVisible();
  await expect(table.getByRole('cell', { name: run.model })).toBeVisible();
  await region.press('ArrowRight');
  await expect(region).toBeFocused();
  await expect.poll(() => region.evaluate((node) => node.scrollLeft)).toBeGreaterThan(0);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  const report = await scanAccessibility(page, 'main');
  expect(report.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual([]);

  await table.getByRole('button', { name: 'Cancel run run-42' }).press('Enter');
  await expect(table.getByText('cancelled')).toBeVisible();
  await expect(table).toBeFocused();
  await expect(page).toHaveURL(/\/runs$/);
  await expectReflows(page);
});
