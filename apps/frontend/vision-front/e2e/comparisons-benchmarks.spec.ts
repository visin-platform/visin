import { expectReflows } from './reflow';
import { scanAccessibility } from './axe';
import { expect, test, type Page } from '@playwright/test';

/**
 * Task 4 in a real browser: the benchmark list and a project's comparisons, used by keyboard only. Each row navigates
 * through a real link, row actions are named after their row and act without navigating, and a dialog returns focus to
 * the control that opened it. The API is faked in the page.
 */

const result = (device: string, fps: number) => ({
  device,
  device_type: device.startsWith('RTX') ? 'cuda' : 'cpu',
  backbone: 'pytorch',
  fps,
  mean_time_ms: 1000 / fps,
  std_time_ms: 1.2,
  total_parameters: 25_000_000,
  flops_giga: 12.5,
  gpu_memory_mean_mb: 2048,
  ram_memory_mean_mb: 1024,
  image_size: '640x480'
});
const BENCHMARKS = [
  {
    _id: 'b1',
    training_id: { _id: 't1', name: 'Fusion base', uuid: 'uuid-t1' },
    timestamp: '2026-10-02T09:00:00.000Z',
    results: [result('RTX 4090', 41), result('Ryzen 9', 3.2)]
  },
  {
    _id: 'b2',
    training_id: { _id: 't2', name: 'RGB baseline', uuid: 'uuid-t2' },
    timestamp: '2026-10-01T09:00:00.000Z',
    results: [result('RTX 4090', 58)]
  }
];
const PROJECT = {
  _id: 'p1',
  name: 'Road segmentation',
  slug: 'road',
  description: 'Comparisons',
  visibility: 'public',
  owner: { kind: 'user', id: 'u1' },
  permissions: { read: true, contribute: true, manage: true, own: true },
  createdAt: '2026-09-01T00:00:00Z',
  updatedAt: '2026-10-20T00:00:00Z'
};
const comparison = (id: string, name: string) => ({
  _id: id,
  uuid: `uuid-${id}`,
  name,
  type: 'trainings',
  itemIds: ['t1', 't2'],
  projectId: 'p1',
  createdBy: 'u1',
  createdAt: '2026-10-03T10:00:00.000Z',
  updatedAt: '2026-10-03T10:00:00.000Z'
});
const COMPARISONS = [comparison('c1', 'Fusion against RGB'), comparison('c2', 'Night runs')];

async function fakeApi(page: Page, errors: string[]) {
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route(/^http:\/\/localhost:(4010|5001)\//, async (route) => {
    const request = route.request();
    const headers = {
      'access-control-allow-origin': request.headers().origin ?? 'http://localhost:3012',
      'access-control-allow-credentials': 'true',
      'access-control-allow-headers': 'content-type, authorization, x-request-id',
      'access-control-allow-methods': 'GET, POST, PUT, DELETE, OPTIONS'
    };
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
    const url = new URL(request.url());
    const { pathname } = url;
    if (url.port === '5001')
      return route.fulfill({
        headers,
        json: {
          success: true,
          authenticated: true,
          user: { id: 'u1', email: 'u1@example.test', name: 'Una Researcher', groupRoles: ['owner'] }
        }
      });
    let data: unknown = [];
    if (pathname === '/api/benchmarks')
      data = { benchmarks: BENCHMARKS, pagination: { page: 1, limit: 100, total: 2, pages: 1 } };
    else if (pathname === '/api/write-capabilities')
      data = Object.fromEntries((url.searchParams.get('ids') ?? '').split(',').map((id) => [id, true]));
    else if (pathname === '/api/projects/road' || pathname === '/api/projects/p1') data = PROJECT;
    else if (pathname === '/api/comparisons')
      data = { comparisons: COMPARISONS, pagination: { page: 1, limit: 30, total: 2, pages: 1 } };
    else if (pathname === '/api/trainings/stats')
      data = { totalTrainings: 2, totalTime: 8000, avgEpochTime: 120, totalCost: 0 };
    else if (pathname.startsWith('/api/public/papers') || pathname === '/api/papers')
      data = { papers: [], pagination: { total: 0, page: 1, limit: 10, pages: 0 } };
    return route.fulfill({ headers, json: { success: true, data } });
  });
}

const expectNoViolations = async (page: Page, selector?: string) =>
  expect((await scanAccessibility(page, selector)).violations).toEqual([]);

test('benchmarks: expand, open and delete by keyboard, each action named after its run', async ({ page }) => {
  const errors: string[] = [];
  await fakeApi(page, errors);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/benchmarks');

  const region = page.getByRole('region', { name: 'Benchmark results' });
  const table = region.getByRole('table', { name: 'Benchmarks' });
  await expect(table.getByRole('link', { name: 'Fusion base' })).toBeVisible();
  await expect(table.getByRole('columnheader', { name: 'Details' })).toBeVisible();
  await expectNoViolations(page, 'main');

  const toggle = table.getByRole('button', { name: 'Show details of Fusion base' });
  await toggle.focus();
  await page.keyboard.press('Enter');
  const hide = table.getByRole('button', { name: 'Hide details of Fusion base' });
  await expect(hide).toHaveAttribute('aria-expanded', 'true');
  await expect(hide).toBeFocused();
  const details = page.getByRole('table', { name: 'Results of Fusion base' });
  await expect(details.getByRole('row')).toHaveCount(3);
  await expectNoViolations(page, 'main');
  await page.keyboard.press('Space');
  await expect(details).toHaveCount(0);
  await expect(toggle).toBeFocused();

  // Narrower than its nine columns, the table scrolls inside its region by keyboard, and the page does not scroll.
  await region.evaluate((el) => {
    el.style.maxWidth = '480px';
  });
  await region.focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => region.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await region.evaluate((el) => el.style.removeProperty('max-width'));

  const remove = table.getByRole('button', { name: 'Delete benchmark of RGB baseline' });
  await remove.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(remove).toBeFocused();
  await expect(page).toHaveURL(/\/benchmarks$/);

  await table.getByRole('link', { name: 'Fusion base' }).press('Enter');
  await expect(page).toHaveURL(/\/trainings\/t1\?tab=benchmarks$/);
  await page.goBack();
  await expect(table.getByRole('link', { name: 'Fusion base' })).toBeVisible();
  await expectReflows(page);
  expect(errors).toEqual([]);
});

test('benchmarks on a phone: each card is a link and its actions menu is named after the run', async ({ page }) => {
  const errors: string[] = [];
  await fakeApi(page, errors);
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/benchmarks');

  await expect(page.getByRole('link', { name: /^Fusion base/ })).toBeVisible();
  await expect(page.getByRole('table')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  const actions = page.getByRole('button', { name: 'Actions for RGB baseline benchmark' });
  await actions.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('menuitem', { name: 'Delete' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(actions).toBeFocused();
  await expectNoViolations(page, 'main');
  expect(errors).toEqual([]);
});

test('comparisons: open, edit and delete by keyboard without the row navigating', async ({ page }) => {
  const errors: string[] = [];
  await fakeApi(page, errors);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/projects/road?tab=comparisons');

  const table = page.getByRole('region', { name: 'Comparison list' }).getByRole('table', { name: 'Comparisons' });
  await expect(table.getByRole('link', { name: 'Night runs' })).toBeVisible();
  await expectNoViolations(page, '#project-tabpanel-comparisons');

  const edit = table.getByRole('button', { name: 'Edit Night runs' });
  await edit.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('textbox', { name: 'Comparison Title' })).toHaveValue('Night runs');
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(edit).toBeFocused();

  const remove = table.getByRole('button', { name: 'Delete Fusion against RGB' });
  await remove.focus();
  await page.keyboard.press('Space');
  await expect(page.getByRole('dialog')).toContainText('Fusion against RGB');
  await page.keyboard.press('Escape');
  await expect(remove).toBeFocused();
  await expect(page).toHaveURL(/tab=comparisons/);

  await table.getByRole('link', { name: 'Night runs' }).press('Enter');
  await expect(page).toHaveURL(/\/comparisons\/uuid-c2$/);
  await page.goBack();
  await expect(table.getByRole('link', { name: 'Night runs' })).toBeVisible();
  await expectReflows(page);
  expect(errors).toEqual([]);
});
