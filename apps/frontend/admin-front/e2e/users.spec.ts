import { expectReflows } from './reflow';
import { expect, test } from '@playwright/test';
import { scanAccessibility } from './axe';

test('an authorization failure has a distinct title and main heading', async ({ page }) => {
  await page.route('http://localhost:5001/**', (route) =>
    route.fulfill({ json: { success: true, authenticated: true, user: { id: 'guest', email: 'guest@example.test' } } })
  );
  await page.route('http://localhost:5016/api/admin/me', (route) =>
    route.fulfill({ status: 403, json: { success: false, message: 'Administrator access required' } })
  );
  const reason = 'This account is not a platform administrator';
  await page.goto('/users');
  await expect(page).toHaveTitle(`${reason} · Visin Administration`);
  await expect(page.getByRole('main').getByRole('heading', { level: 1, name: reason })).toBeVisible();
  await expect(page.getByRole('main').getByRole('button', { name: 'Sign out' })).toBeVisible();
  const report = await scanAccessibility(page);
  expect(report.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual([]);
});

test('searches and opens the right user with the keyboard', async ({ page }) => {
  const account = {
    _id: '111111111111111111111111',
    email: 'alex@example.test',
    firstName: 'Alex',
    roles: [],
    status: 'active',
    adminRevision: 0,
    history: []
  };
  let saves = 0;
  let keyRevoked = false;
  await page.route('http://localhost:5001/**', (route) =>
    route.fulfill({ json: { success: true, authenticated: true, user: { id: 'admin', email: 'admin@example.test' } } })
  );
  await page.route('http://localhost:5016/api/admin/**', (route) => {
    const url = new URL(route.request().url());
    const path = url.pathname;
    if (path.endsWith(`/users/${account._id}/keys/key1`) && route.request().method() === 'DELETE') {
      keyRevoked = true;
      return route.fulfill({ json: { success: true } });
    }
    if (path.endsWith(`/users/${account._id}`) && route.request().method() === 'PUT') {
      saves += 1;
      const { firstName, reason, revision } = route.request().postDataJSON();
      expect({ firstName, reason, revision }).toEqual({
        firstName: 'Alexandra',
        reason: 'Correct the display name',
        revision: 0
      });
      if (saves === 1) {
        return route.fulfill({ status: 400, json: { success: false, message: 'Please retry this change' } });
      }
      account.firstName = firstName;
      account.adminRevision += 1;
      return route.fulfill({ json: { success: true, data: account } });
    }
    const data = path.endsWith('/me')
      ? { id: 'admin' }
      : path.endsWith('/users')
        ? { users: [account], total: 31, pageSize: 30 }
        : path.endsWith(`/users/${account._id}`)
          ? account
          : path.endsWith(`/users/${account._id}/keys`)
            ? [{ _id: 'key1', name: 'Research pipeline', revokedAt: keyRevoked ? '2026-01-02T00:00:00Z' : null }]
            : [];
    return route.fulfill({ json: { success: true, data } });
  });

  await page.goto('/users');
  const search = page.getByRole('searchbox', { name: 'Find users' });
  await expect(search).toBeVisible();
  // The first Tab offers a way past the navigation, and taking it leaves focus in the one main region.
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  await search.fill('alex');
  const queried = page.waitForRequest((request) => new URL(request.url()).searchParams.get('q') === 'alex');
  await search.press('Enter');
  await queried;
  await expect(page).toHaveURL(/\/users\?q=alex$/);
  const pages = page.getByRole('navigation', { name: 'User pages' });
  const second = pages.getByRole('link', { name: 'Go to page 2' });
  await expect(second).toHaveAttribute('href', '/users?q=alex&page=2');
  await second.press('Enter');
  await expect(page).toHaveURL(/\/users\?q=alex&page=2$/);
  await expect(pages.locator('[aria-current="page"]')).toBeFocused();
  await page.goBack();
  await expect(search).toHaveValue('alex');
  await expect(second).toBeVisible();
  const results = page.getByRole('region', { name: 'User results' });
  const manage = results.getByRole('button', { name: 'Manage alex@example.test' });
  await expect(manage).toBeVisible();

  const report = await scanAccessibility(page, 'main');
  expect(report.violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual([]);

  await manage.press('Enter');
  const dialog = page.getByRole('dialog', { name: account.email });
  await expect(dialog.getByRole('textbox', { name: 'First name' })).toHaveValue('Alex');
  await dialog.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(manage).toBeFocused();

  await page.setViewportSize({ width: 320, height: 740 });
  await page.addStyleTag({
    content:
      '* { line-height: 1.5 !important; letter-spacing: .12em !important; word-spacing: .16em !important } p { margin-bottom: 2em !important }'
  });
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await expect(page.getByRole('heading', { level: 1, name: 'Users' })).toBeAttached();
  await expect(search).toBeVisible();
  await expect(results).toBeVisible();
  await manage.press('Enter');
  const firstName = dialog.getByRole('textbox', { name: 'First name' });
  const reason = dialog.getByRole('textbox', { name: 'Reason for change' });
  await expect(firstName).toBeEnabled();
  await firstName.fill('Alexandra');
  await firstName.press('Enter');
  await expect(reason).toBeFocused();
  await expect(reason).toHaveAccessibleDescription('Enter a reason for this change.');
  expect(saves).toBe(0);
  await reason.fill('Correct the display name');
  await reason.press('Enter');
  await expect(dialog.getByText('Please retry this change')).toBeVisible();
  await expect(firstName).toHaveValue('Alexandra');
  await reason.press('Enter');
  await expect(dialog).toHaveCount(0);
  await expect(manage).toBeFocused();
  await expect(results.getByText('Alexandra', { exact: true })).toBeVisible();
  await manage.press('Enter');
  const keyAction = dialog.getByRole('button', { name: 'Revoke API key Research pipeline' });
  const confirmation = page.getByRole('dialog', { name: 'Revoke API key Research pipeline?' });
  await keyAction.press('Enter');
  await expect(confirmation.getByRole('button', { name: 'Cancel' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(confirmation).toHaveCount(0);
  await expect(keyAction).toBeFocused();
  expect(keyRevoked).toBe(false);
  await keyAction.press('Enter');
  await confirmation.getByRole('button', { name: 'Revoke' }).press('Enter');
  await expect(confirmation).toHaveCount(0);
  await expect(keyAction).toBeDisabled();
  await expect(dialog.getByRole('heading', { name: 'API keys' })).toBeFocused();
  await expectReflows(page);
});
