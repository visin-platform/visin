import { expectReflows } from './reflow';
import { readFileSync } from 'fs';
import { test, expect } from '@playwright/test';
import { scanAccessibility } from './axe';

/**
 * Every docs page, from the sitemap the site serves (a unit test holds it to
 * src/docs/pages.ts). Read from disk so tests can be generated per page.
 */
const DOCS_PATHS = [
  ...readFileSync(new URL('../public/sitemap.xml', import.meta.url), 'utf8').matchAll(
    /<loc>__LANDING_FRONT_URL__(\/docs[^<]*)<\/loc>/g
  )
]
  .map(([, path]) => path)
  .filter((path) => path !== '/docs/api');

test('reaches the quickstart from the landing page and copies its code', async ({ page, context }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (err) => pageErrors.push(err.message));
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);

  await page.goto('/about');
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Docs' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Integrate with Visin' })).toBeVisible();

  await page.getByRole('navigation', { name: 'Docs' }).getByRole('link', { name: 'Quickstart' }).click();
  await expect(page).toHaveURL(/\/docs\/quickstart$/);
  await expect(page).toHaveTitle('Quickstart — Visin docs');

  const tabs = page.getByRole('tablist', { name: 'Code language' });
  const curl = tabs.getByRole('tab', { name: 'curl' });
  const first = tabs.getByRole('tab').first();
  await first.press('End');
  await expect(curl).toBeFocused();
  await curl.press('Home');
  await expect(first).toBeFocused();
  await first.press('ArrowRight');
  await expect(tabs.getByRole('tab').nth(1)).toBeFocused();
  await tabs.getByRole('tab').nth(1).press('End');
  await curl.press('Enter');
  await expect(curl).toHaveAttribute('aria-selected', 'true');
  await expect(curl).toBeFocused();
  await expect(page.getByRole('tabpanel', { name: 'curl' })).toHaveAttribute(
    'id',
    (await curl.getAttribute('aria-controls'))!
  );
  const frame = page.getByRole('tabpanel').locator('..');
  await frame.getByRole('button', { name: 'Copy code' }).click();
  await expect(frame.getByRole('button', { name: 'Copied' })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('$VISIN_URL/api/epochs/upload');

  expect(pageErrors, `Uncaught exceptions: ${pageErrors.join(', ')}`).toEqual([]);
});

// Each page gets its own timeout; visiting all guides in one test can exceed
// 30 seconds while the dev server compiles them on a cold CI runner.
for (const path of DOCS_PATHS) {
  test(`reads ${path} on a phone without scrolling sideways`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    // Tables and code must scroll inside their own box, never the page.
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `${path} scrolls sideways`).toBe(0);
  });
}

test('navigates the docs menu on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/docs');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.getByRole('button', { name: 'Docs menu' }).click();
  await page.getByRole('presentation').getByRole('link', { name: 'Quickstart' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Quickstart' })).toBeVisible();
  await expectReflows(page);
});

test('renders both API references without calling anything but this site', async ({ page }) => {
  const external: string[] = [];
  page.on('request', (request) => {
    const { hostname } = new URL(request.url());
    // The page's own origin, and the Google Fonts every landing page already loads.
    if (!['localhost', '127.0.0.1'].includes(hostname) && !/(googleapis|gstatic)\.com$/.test(hostname)) {
      external.push(request.url());
    }
  });

  await page.goto('/docs/api');
  // The dev server compiles the reference (a 3 MB chunk) on its first request.
  await expect(page).toHaveTitle('API reference — Visin docs', { timeout: 60_000 });
  await expect(page.getByText('Create a new training').first()).toBeVisible({ timeout: 60_000 });
  await page
    .getByRole('button', { name: /Open Group - Epochs/ })
    .first()
    .click();
  await page.getByText('Upload epoch data from JSON').first().click();
  await expect(page.getByText('CreateEpochFromJsonBody').first()).toBeVisible();

  // The second document: API keys and OAuth, from auth-service.
  await page.getByRole('button', { name: /Runs and results/ }).click();
  await page.getByRole('option', { name: 'API keys and OAuth' }).click();
  await expect(page.getByText('Create an API key').first()).toBeVisible();

  expect(external, 'requests to other hosts').toEqual([]);
});

test("keeps the reference's styles off the landing page", async ({ page }) => {
  await page.goto('/about');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

  const scalarStyles = await page.evaluate(() =>
    [...document.querySelectorAll('style, link[rel="stylesheet"]')].some((node) =>
      (node.textContent || (node as HTMLLinkElement).href || '').includes('scalar')
    )
  );
  expect(scalarStyles).toBe(false);
});

test('scans the API reference against the WCAG rules', async ({ page }) => {
  await page.goto('/docs/api');
  await expect(page.getByText('Create a new training').first()).toBeVisible({ timeout: 60_000 });
  const { violations } = await scanAccessibility(page);
  expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual([]);
});

// One test per page: an axe scan takes about two seconds, and the whole site
// in one test ran past Playwright's 30 s limit whenever the machine was busy.
for (const path of ['/about', ...DOCS_PATHS]) {
  test(`passes automated WCAG checks on ${path}`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const { violations } = await scanAccessibility(page);
    const problems = violations.map(
      (violation) => `${violation.id} (${violation.nodes.length}) ${violation.nodes[0]?.target.join(' ')}`
    );
    expect(problems).toEqual([]);
    await expectReflows(page);
  });
}

test('names the tab for each page, also on the way back', async ({ page }) => {
  await page.goto('/about');
  await expect(page).toHaveTitle('Visin');
  await page.goto('/docs/quickstart');
  await expect(page).toHaveTitle(/— Visin docs$/);
  await page
    .getByRole('link', { name: /^Visin/ })
    .first()
    .click();
  await expect(page).not.toHaveTitle(/docs/);
  await expect(page).toHaveTitle('Visin');
});

test('lets the looping tour video be paused and started again by keyboard', async ({ page }) => {
  await page.goto('/');
  const video = page.locator('video');
  const paused = () => video.evaluate((element: HTMLVideoElement) => element.paused);
  const pause = page.getByRole('button', { name: 'Pause tour video' });
  await expect(pause).toBeVisible();
  await pause.press('Enter');
  await expect.poll(paused).toBe(true);
  const play = page.getByRole('button', { name: 'Play tour video' });
  await expect(play).toBeFocused();
  await play.press('Enter');
  await expect.poll(paused).toBe(false);
});

test('starts the tour video only on request when less motion is preferred', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const video = page.locator('video');
  const play = page.getByRole('button', { name: 'Play tour video' });
  await expect(play).toBeVisible();
  expect(await video.evaluate((element: HTMLVideoElement) => element.paused)).toBe(true);
  await play.click();
  await expect.poll(() => video.evaluate((element: HTMLVideoElement) => element.paused)).toBe(false);
});
