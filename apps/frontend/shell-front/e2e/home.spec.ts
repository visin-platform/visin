import { expectReflows } from './reflow';
import { scanAccessibility } from './axe';
import { expect, test } from '@playwright/test';

test('the WCAG scan detects an unlabeled icon control', async ({ page }) => {
  await page.setContent('<main><button id="unlabeled-icon"><span aria-hidden="true">×</span></button></main>');
  const { violations } = await scanAccessibility(page, 'main');
  expect(violations.find(({ id }) => id === 'button-name')?.nodes.map(({ target }) => target)).toEqual([
    ['#unlabeled-icon']
  ]);
});

test('offline page stays usable with narrow reflow and keyboard focus', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 480 });
  await page.goto('/offline.html');
  await expect(page).toHaveTitle(/offline/i);
  await expect(page.getByRole('main').getByRole('heading', { name: "You're offline" })).toBeVisible();
  await page.addStyleTag({
    content:
      '* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-bottom: 2em !important; }'
  });
  const retry = page.getByRole('button', { name: 'Try again' });
  await page.keyboard.press('Tab');
  await expect(retry).toBeFocused();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  const report = await scanAccessibility(page);
  expect(report.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual([]);
  await expectReflows(page);
});

test('home shows real activity trends and opens the analyst on the latest run on desktop and mobile', async ({
  page
}) => {
  const now = new Date().toISOString();
  const monday = new Date();
  monday.setUTCHours(0, 0, 0, 0);
  monday.setUTCDate(monday.getUTCDate() - ((monday.getUTCDay() + 6) % 7));
  const project = { _id: '111111111111111111111111', name: 'Research project', visibility: 'private', updatedAt: now };
  const training = {
    _id: '222222222222222222222222',
    projectId: project._id,
    name: 'Latest experiment',
    status: 'completed',
    updatedAt: now
  };
  await page.route(/^http:\/\/localhost:(4010|5001|5006|5010|5003|5008|5012|5018)\//, async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const headers = {
      'access-control-allow-origin': req.headers().origin ?? 'http://localhost:3010',
      'access-control-allow-credentials': 'true',
      'access-control-allow-headers': 'content-type, authorization, x-request-id',
      'access-control-allow-methods': 'GET, OPTIONS'
    };
    if (req.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
    if (url.pathname.endsWith('/auth/verify'))
      return route.fulfill({
        headers,
        json: { success: true, authenticated: true, user: { id: 'alice', name: 'Alice', email: 'alice@example.test' } }
      });
    let data: unknown = [];
    if (url.pathname === '/api/trainings/stats')
      data = {
        totalHours: 8.5,
        weekly: [
          { week: monday.toISOString(), trainings: 8, hours: 6.5 },
          { week: new Date(monday.getTime() - 7 * 86400000).toISOString(), trainings: 4, hours: 2 }
        ]
      };
    else if (url.pathname === '/api/trainings')
      data = {
        trainings: url.searchParams.has('status') ? [] : [training],
        pagination: { total: url.searchParams.has('status') ? 0 : 12 }
      };
    else if (url.pathname === '/api/projects') data = [project];
    return route.fulfill({ headers, json: { success: true, data } });
  });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Alice/ })).toBeVisible();
  await expect(page).toHaveTitle('Home · Visin');
  const { violations } = await scanAccessibility(page, 'main');
  expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual([]);
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('main').locator(':focus')).toHaveCount(1);
  await expect(page.getByRole('region', { name: 'Summary' }).getByText('8.5')).toBeVisible();
  const summaryLink = page.getByRole('region', { name: 'Summary' }).getByRole('link').first();
  await expect(summaryLink).toHaveCSS('transition-duration', '0.15s');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect
    .poll(() => summaryLink.evaluate((link) => Number.parseFloat(getComputedStyle(link).transitionDuration)))
    .toBeLessThan(0.001);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(page.getByRole('img', { name: 'Runs per week, last eight weeks (UTC)' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Ask the analyst' })).toBeVisible();
  const projects = page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Projects' });
  await projects.focus();
  await expect(projects).toHaveCSS('outline-width', '2px');
  await test.info().attach('focused-navigation', { body: await projects.screenshot(), contentType: 'image/png' });
  await summaryLink.focus();
  await expect(summaryLink).toHaveCSS('outline-width', '2px');
  await test.info().attach('focused-link', { body: await summaryLink.screenshot(), contentType: 'image/png' });
  const analyst = page.getByRole('button', { name: 'Ask the analyst' });
  await analyst.focus();
  await expect(analyst).toHaveCSS('outline-width', '2px');
  await test.info().attach('focused-button', { body: await analyst.screenshot(), contentType: 'image/png' });
  await page.emulateMedia({ forcedColors: 'active' });
  await expect(analyst).toHaveCSS('outline-style', 'solid');
  await expect(analyst).toHaveCSS('outline-width', '2px');
  await page.emulateMedia({ forcedColors: 'none' });
  await page.screenshot({ path: `/tmp/visin-home-${test.info().project.name}.png`, fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await skip.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  const header = await page.locator('header').first().boundingBox();
  const heading = await page.getByRole('heading', { name: /Alice/ }).boundingBox();
  expect(heading!.y).toBeGreaterThanOrEqual(header!.y + header!.height);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: `/tmp/visin-home-mobile-${test.info().project.name}.png`, fullPage: true });

  const more = page.getByRole('button', { name: 'More', exact: true });
  await more.press('Enter');
  const navigationSettings = page.getByRole('dialog', { name: 'More navigation and settings' });
  await expect(navigationSettings).toBeVisible();
  const drawerScan = await scanAccessibility(page, '[role="dialog"]');
  expect(drawerScan.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual(
    []
  );
  await page.keyboard.press('Escape');
  await expect(navigationSettings).toHaveCount(0);
  await expect(more).toBeFocused();

  await page.route('http://localhost:3012/**/remoteEntry.js', (route) => route.abort());
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Projects' }).press('Enter');
  await expect(page.getByRole('alert')).toContainText('Vision is unavailable right now');
  await expect(page).toHaveTitle('Vision unavailable · Visin');
  await expect(page.getByRole('heading', { name: 'Vision is unavailable right now.' })).toBeVisible();
  await expect(page.getByRole('main')).toHaveCount(1);
  await expect(page.getByRole('main')).toBeFocused();
  await page.goBack();
  await expect(page.getByRole('heading', { name: /Alice/ })).toBeVisible();
  await expect(page).toHaveTitle('Home · Visin');
  await expect(page.getByRole('main')).toBeFocused();
  await page.goForward();
  await expect(page).toHaveTitle('Vision unavailable · Visin');
  await page.goBack();
  await expect(page).toHaveTitle('Home · Visin');

  await page.getByRole('button', { name: 'Ask the analyst' }).click();
  await expect
    .poll(() => page.evaluate(() => (window as Window & { __visinChatContext?: unknown }).__visinChatContext))
    .toEqual({ kind: 'assistant', projectId: project._id, trainingIds: [training._id], title: training.name });
  await expectReflows(page);
});
