import { expectReflows } from './reflow';
import { expect, test } from '@playwright/test';

test('sort controls keep keyboard focus while the next run order loads', async ({ page }) => {
  const run = (id: string, name: string) => ({
    _id: id,
    uuid: id,
    name,
    status: 'completed',
    createdAt: '2026-01-01T10:00:00Z',
    updatedAt: '2026-01-01T10:00:00Z',
    metrics: { epochCount: 0, totalTime: 0 }
  });
  const alpha = run('a1', 'Alpha run');
  const zebra = run('z1', 'Zebra run');
  let releaseSort!: () => void;
  const descendingOrder = new Promise<void>((resolve) => {
    releaseSort = resolve;
  });

  await page.route('http://localhost:5001/**', (route) =>
    route.fulfill({ json: { success: true, authenticated: false } })
  );
  await page.route('http://localhost:4010/**', async (route) => {
    const { pathname, searchParams } = new URL(route.request().url());
    let data: unknown = [];
    if (pathname === '/api/trainings') {
      const descending = searchParams.get('sortBy') === 'name' && searchParams.get('order') === 'desc';
      if (descending) await descendingOrder;
      data = { trainings: descending ? [zebra, alpha] : [alpha, zebra], pagination: { total: 2 } };
    } else if (pathname === '/api/trainings/a1/epochs') {
      data = { training: alpha, epochs: [] };
    }
    return route.fulfill({ json: { success: true, data } });
  });

  await page.goto('/trainings');
  const runLinks = page.getByRole('link', { name: /^(Alpha|Zebra) run$/ });
  await expect(runLinks).toHaveText(['Alpha run', 'Zebra run']);
  const main = page.getByRole('main');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(main).toHaveCount(1);
  await expect(main).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(main.locator(':focus')).toHaveCount(1);
  const region = page.getByRole('region', { name: 'Run results' });
  await expect(region.getByRole('table', { name: 'Runs' })).toBeVisible();
  await region.evaluate((table) => {
    table.style.maxWidth = '500px';
  });
  await region.press('ArrowRight');
  await expect(region).toBeFocused();
  await expect.poll(() => region.evaluate((table) => table.scrollLeft)).toBeGreaterThan(0);
  await region.evaluate((table) => {
    table.style.removeProperty('max-width');
  });
  const header = page.getByRole('columnheader', { name: 'Name' });
  const sorter = header.getByRole('button', { name: 'Name' });
  await sorter.press('Enter');
  try {
    await expect(header).toHaveAttribute('aria-sort', 'descending');
    await expect(sorter).toBeFocused();
  } finally {
    releaseSort();
  }
  await expect(runLinks).toHaveText(['Zebra run', 'Alpha run']);
  await sorter.press('Space');
  await expect(header).toHaveAttribute('aria-sort', 'ascending');
  await expect(sorter).toBeFocused();
  await expect(runLinks).toHaveText(['Alpha run', 'Zebra run']);
  await runLinks.first().press('Enter');
  await expect(page.getByRole('heading', { name: 'Alpha run' }).first()).toBeVisible();
  await page.goBack();
  await expect(runLinks).toHaveText(['Alpha run', 'Zebra run']);

  await page.setViewportSize({ width: 390, height: 844 });
  const cards = page.getByRole('link', { name: /^(Alpha|Zebra) run/ });
  const filters = page.getByRole('button', { name: 'Filters' });
  await expect(page.getByRole('searchbox', { name: 'Search runs' })).toBeVisible();
  await filters.press('Enter');
  await expect(filters).toHaveAttribute('aria-expanded', 'true');
  await filters.press('Enter');
  await expect(filters).toHaveAttribute('aria-expanded', 'false');
  await expect(filters).toBeFocused();
  await expect(page).toHaveURL(/\/trainings$/);
  await page.getByRole('combobox', { name: 'Sort by' }).press('Enter');
  await page.getByRole('option', { name: 'Name' }).press('Enter');
  await expect(cards).toContainText(['Zebra run', 'Alpha run']);
  await page.getByRole('button', { name: 'Sorted descending' }).press('Enter');
  await expect(page.getByRole('button', { name: 'Sorted ascending' })).toBeFocused();
  await expect(cards).toContainText(['Alpha run', 'Zebra run']);
  await expectReflows(page);
});
