import { expectReflows } from './reflow';
import { expect, test } from '@playwright/test';
import { scanAccessibility } from './axe';

test('creates a group by keyboard after validation and a failed request', async ({ page }) => {
  const user = { id: 'user1', name: 'Researcher', email: 'user@example.test' };
  const group = {
    _id: 'group1',
    name: 'Research team',
    createdBy: user.id,
    members: [{ userId: user.id, email: user.email, role: 'owner', joinedAt: '2026-01-01T00:00:00Z' }],
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z'
  };
  let submissions = 0;
  await page.route('http://localhost:5001/**', (route) =>
    route.fulfill({ json: { success: true, authenticated: true, user } })
  );
  await page.route('http://localhost:5006/**', (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    if (request.method() === 'POST' && path === '/api/groups') {
      expect(request.postDataJSON()).toEqual({ name: group.name });
      submissions += 1;
      if (submissions === 1) {
        return route.fulfill({ status: 503, json: { success: false, message: 'Try creating the group again' } });
      }
      return route.fulfill({ json: { success: true, data: group } });
    }
    return route.fulfill({
      json: { success: true, data: path === '/api/groups/mine' && submissions > 1 ? [group] : [] }
    });
  });

  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/account/groups');
  const trigger = page.getByRole('button', { name: 'New group' });
  const dialog = page.getByRole('dialog', { name: 'New group' });
  const name = dialog.getByRole('textbox', { name: 'Group name' });
  await trigger.press('Enter');
  await expect(name).toBeFocused();
  await name.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();

  await trigger.press('Enter');
  await dialog.getByRole('button', { name: 'Create', exact: true }).press('Enter');
  await expect(name).toBeFocused();
  await expect(name).toHaveAccessibleDescription('Enter a group name.');
  expect(submissions).toBe(0);
  const link = dialog.getByRole('link', { name: 'Enter a group name.' });
  await link.press('Enter');
  await expect(name).toBeFocused();
  const report = await scanAccessibility(page, '[role="dialog"]');
  expect(report.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual([]);

  await name.fill(group.name);
  await name.press('Enter');
  await expect(dialog.getByRole('alert')).toHaveText('Try creating the group again');
  await expect(name).toHaveValue(group.name);
  await expect(name).toBeFocused();
  expect(submissions).toBe(1);
  await name.press('Enter');
  await expect(dialog).toHaveCount(0);
  await expect(page.getByText(group.name, { exact: true })).toBeVisible();
  await expect(trigger).toBeFocused();
  expect(submissions).toBe(2);
  await expectReflows(page);

  // The open dialog too, and on a phone held sideways its buttons stay in sight.
  await trigger.press('Enter');
  await expect(name).toBeFocused();
  await expectReflows(page);
  await page.setViewportSize({ width: 640, height: 360 });
  await expect(dialog.getByRole('button', { name: 'Create', exact: true })).toBeInViewport({ ratio: 1 });
  await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeInViewport({ ratio: 1 });
});
