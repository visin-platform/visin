import { expectReflows } from './reflow';
import { expect, test } from '@playwright/test';
import { scanAccessibility } from './axe';

test('disconnects the named app and keeps failed attempts recoverable by keyboard', async ({ page }) => {
  const connection = {
    id: 'connection1',
    clientId: 'client1',
    clientName: 'Research assistant',
    scopes: ['vision:read'],
    createdAt: '2026-01-01T00:00:00Z',
    lastRenewedAt: null,
    revokedAt: null
  };
  let attempts = 0;
  await page.route('http://localhost:5001/**', (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith('/auth/verify') || path.endsWith('/auth/profile')) {
      return route.fulfill({
        json: {
          success: true,
          authenticated: true,
          user: { id: 'user1', name: 'Researcher', email: 'user@example.test' }
        }
      });
    }
    if (route.request().method() === 'DELETE' && path.endsWith('/oauth/connections/client1')) {
      attempts += 1;
      if (attempts === 1) {
        return route.fulfill({ status: 503, json: { success: false, message: 'Try disconnecting again' } });
      }
      return route.fulfill({ json: { success: true } });
    }
    const data = path.endsWith('/oauth/connections') && attempts < 2 ? [connection] : [];
    return route.fulfill({ json: { success: true, data } });
  });

  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/account/connections');
  const trigger = page.getByRole('button', { name: 'Disconnect Research assistant' });
  const dialog = page.getByRole('dialog', { name: 'Disconnect Research assistant?' });
  await trigger.press('Enter');
  await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();

  await trigger.press('Enter');
  const disconnect = dialog.getByRole('button', { name: 'Disconnect' });
  await disconnect.press('Enter');
  await expect(dialog.getByRole('alert')).toHaveText('Try disconnecting again');
  const report = await scanAccessibility(page, '[role="dialog"]');
  expect(report.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual([]);
  await disconnect.press('Enter');
  await expect(dialog).toHaveCount(0);
  await expect(page.getByText('No apps are connected.', { exact: false })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Connected apps' })).toBeFocused();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await expectReflows(page);
});

test('loads, offers retry, and keeps focus in the connected-apps results after recovery', async ({ page }) => {
  let recover = false;
  let releaseLoad!: () => void;
  const load = new Promise<void>((resolve) => {
    releaseLoad = resolve;
  });
  await page.route('http://localhost:5001/**', async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith('/auth/verify') || path.endsWith('/auth/profile')) {
      return route.fulfill({ json: { success: true, authenticated: true, user: { id: 'user1', name: 'Researcher' } } });
    }
    if (path.endsWith('/oauth/connections')) {
      await load;
      if (!recover) {
        return route.fulfill({ status: 503, json: { success: false, message: 'Connected apps are unavailable' } });
      }
    }
    return route.fulfill({ json: { success: true, data: [] } });
  });
  await page.goto('/account/connections');
  try {
    await expect(page.getByRole('progressbar', { name: 'Loading connected apps' })).toBeVisible();
  } finally {
    releaseLoad();
  }
  const region = page.getByRole('region', { name: 'Connected apps' });
  await expect(region.getByRole('alert')).toHaveText(/Connected apps are unavailable/);
  const failureReport = await scanAccessibility(page, 'main');
  expect(failureReport.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual(
    []
  );
  recover = true;
  await region.getByRole('button', { name: 'Retry' }).press('Enter');
  await expect(region.getByText('No apps are connected.', { exact: false })).toBeVisible();
  await expect(region).toBeFocused();
  const emptyReport = await scanAccessibility(page, 'main');
  expect(emptyReport.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual(
    []
  );
});
