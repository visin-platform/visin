import { expectReflows } from './reflow';
import { scanAccessibility } from './axe';
import { expect, test } from '@playwright/test';

/** The new-project dialog by keyboard: errors, a rejected request, cancelling, and a short screen. */
test('creates a project by keyboard, keeps input after a failure, and returns focus', async ({ page }) => {
  let posts = 0;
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
    if (url.port === '5001')
      return route.fulfill({
        headers,
        json: {
          success: true,
          authenticated: true,
          user: { id: 'u1', email: 'u1@example.test', name: 'Una Researcher' }
        }
      });
    if (request.method() === 'POST' && url.pathname === '/api/projects') {
      posts += 1;
      return route.fulfill({ status: 400, headers, json: { success: false, message: 'That name is taken.' } });
    }
    return route.fulfill({ headers, json: { success: true, data: [] } });
  });

  await page.goto('/projects');
  const trigger = page.getByRole('button', { name: 'New project' }).first();
  await trigger.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Create New Project' });
  const name = dialog.getByRole('textbox', { name: 'Project Name' });
  await expect(name).toBeFocused();

  await page.keyboard.press('Enter');
  await expect(dialog.getByRole('link', { name: 'Enter a project name.' })).toBeVisible();
  await expect(name).toBeFocused();
  expect(posts).toBe(0);

  await name.fill('Road segmentation');
  await page.keyboard.press('Enter');
  await expect(dialog.getByText('That name is taken.')).toBeVisible();
  await expect(name).toHaveValue('Road segmentation');
  expect(posts).toBe(1);
  expect((await scanAccessibility(page, '[role="dialog"]')).violations).toEqual([]);

  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();

  await page.keyboard.press('Enter');
  await expect(name).toBeFocused();
  await expectReflows(page);
  await page.setViewportSize({ width: 640, height: 360 });
  await expect(dialog.getByRole('button', { name: 'Create' })).toBeInViewport({ ratio: 1 });
  await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeInViewport({ ratio: 1 });

  // The window is narrow now, and the header button that opened the dialog has become a floating one.
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole('main')).toBeFocused();
});
