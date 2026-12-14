import { expectReflows } from './reflow';
import { expect, test } from '@playwright/test';
import { scanAccessibility } from './axe';

test('key actions stay reachable at narrow widths and return focus', async ({ page }) => {
  const key = {
    id: 'key1',
    name: 'Research pipeline',
    prefix: 'test-key',
    scopes: [],
    createdAt: '2026-01-01T00:00:00Z',
    lastUsedAt: null,
    expiresAt: null,
    revokedAt: null
  };
  let deleted = false;
  let revoked = false;
  let createAttempts = 0;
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
    if (route.request().method() === 'DELETE' && path.endsWith('/auth/api-keys/key1')) {
      deleted = true;
      return route.fulfill({ json: { success: true } });
    }
    if (route.request().method() === 'POST' && path.endsWith('/auth/api-keys/key1/revoke')) {
      revoked = true;
      return route.fulfill({ json: { success: true, data: { ...key, revokedAt: '2026-01-02T00:00:00Z' } } });
    }
    if (route.request().method() === 'POST' && path.endsWith('/auth/api-keys')) {
      createAttempts += 1;
      return route.fulfill({ status: 409, json: { success: false, message: 'A key with that name already exists' } });
    }
    const data =
      path.endsWith('/auth/api-keys') && !deleted
        ? [{ ...key, revokedAt: revoked ? '2026-01-02T00:00:00Z' : null }]
        : [];
    return route.fulfill({ json: { success: true, data } });
  });

  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/account/api-keys');
  await expect(page).toHaveTitle('API keys · Visin Account');
  await expect(page.getByRole('button', { name: 'Show Research pipeline' })).toHaveCount(1);
  const main = page.getByRole('main');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(main).toHaveCount(1);
  await expect(main).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(main.locator(':focus')).toHaveCount(1);
  const more = page.getByRole('button', { name: 'More actions for Research pipeline', includeHidden: true });
  await expect(more).toHaveCount(1);
  const smallButton = await page.getByRole('button', { name: 'Show Research pipeline' }).boundingBox();
  expect(smallButton?.width).toBeGreaterThanOrEqual(24);
  expect(smallButton?.height).toBeGreaterThanOrEqual(24);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await more.press('Enter');
  await expect(more).toHaveAttribute('aria-expanded', 'true');
  const remove = page.getByRole('menuitem', { name: 'Delete Research pipeline' });
  await expect(remove).toHaveCount(1);
  await expect(page.getByRole('menuitem', { name: 'Revoke Research pipeline' })).toHaveCount(1);
  await remove.press('Escape');
  await expect(more).toBeFocused();
  await expect(more).toHaveAttribute('aria-expanded', 'false');
  await more.press('Enter');
  await remove.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Delete Research pipeline?' });
  await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused();
  const report = await scanAccessibility(page, '[role="dialog"]');
  expect(report.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual([]);
  await dialog.getByRole('button', { name: 'Cancel' }).press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(more).toBeFocused();
  await more.press('Enter');
  await page.getByRole('menuitem', { name: 'Revoke Research pipeline' }).press('Enter');
  const revoke = page.getByRole('dialog', { name: 'Revoke Research pipeline?' });
  await revoke.getByRole('button', { name: 'Cancel' }).press('Escape');
  await expect(more).toBeFocused();
  expect(revoked).toBe(false);
  await more.press('Enter');
  await page.getByRole('menuitem', { name: 'Revoke Research pipeline' }).press('Enter');
  await revoke.getByRole('button', { name: 'Revoke' }).press('Enter');
  await expect(page.getByText('revoked', { exact: true })).toBeVisible();
  await expect(more).toBeFocused();
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(page.getByRole('button', { name: 'Show Research pipeline' })).toHaveCount(1);
  await more.press('Enter');
  await remove.press('Enter');
  await dialog.getByRole('button', { name: 'Delete' }).press('Enter');
  await expect(dialog).toHaveCount(0);
  await expect(page.getByText('You have no API keys.', { exact: false })).toBeVisible();
  await expect(page.getByRole('region', { name: 'API keys' })).toBeFocused();

  const create = page.getByRole('button', { name: 'New key' });
  await create.press('Enter');
  const form = page.getByRole('dialog', { name: 'New API key' });
  const name = page.getByRole('textbox', { name: 'What is it for?' });
  await expect(name).toBeFocused();
  await expect(form.locator('.MuiInputBase-root').filter({ has: name })).toHaveCSS('outline-width', '2px');
  await test.info().attach('focused-api-key-input', { body: await form.screenshot(), contentType: 'image/png' });
  await expect(form.getByRole('group', { name: 'Permissions' })).toBeVisible();
  const checkbox = await form.getByRole('checkbox').first().boundingBox();
  expect(checkbox?.width).toBeGreaterThanOrEqual(24);
  expect(checkbox?.height).toBeGreaterThanOrEqual(24);
  await name.fill('Research pipeline');
  await name.press('Enter');
  await expect(form.getByRole('alert')).toHaveText('A key with that name already exists');
  await expect(name).toHaveValue('Research pipeline');
  expect(createAttempts).toBe(1);
  const formReport = await scanAccessibility(page, '[role="dialog"]');
  expect(formReport.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual(
    []
  );
  await name.press('Escape');
  await expect(form).toHaveCount(0);
  await expect(create).toBeFocused();
  await expectReflows(page);
});
