import { expectReflows } from './reflow';
import { scanAccessibility } from './axe';
import { test, expect } from '@playwright/test';

test('loads the app shell without crashing', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (err) => pageErrors.push(err.message));

  await page.goto('/');

  await expect(page.getByText('Visin').first()).toBeAttached();
  expect(pageErrors, `Uncaught exceptions: ${pageErrors.join(', ')}`).toEqual([]);
});

test('follows the device between light and dark before the first paint', async ({ page }, testInfo) => {
  const scheme = testInfo.project.use.colorScheme === 'dark' ? 'dark' : 'light';

  await page.goto('/');

  await expect(page.locator('html')).toHaveAttribute('data-color-scheme', scheme);
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute(
    'content',
    scheme === 'dark' ? '#0b0f17' : '#f6f7fb'
  );
});

test('sign-in accepts pasted credentials and announces a failed submission', async ({ page }) => {
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.route('**/auth/verify', (route) => route.fulfill({ json: { success: true, authenticated: false } }));
  await page.route('**/auth/setup-status', (route) =>
    route.fulfill({ json: { success: true, needsSetup: false, googleEnabled: false } })
  );
  await page.route('**/auth/login', (route) =>
    route.fulfill({ status: 401, json: { success: false, message: 'Invalid email or password' } })
  );
  await page.goto('/');
  const password = page.getByLabel(/^Password/);
  await expect(password).toHaveAttribute('autocomplete', 'current-password');
  await page.getByLabel(/^Email/).fill('example@example.test');
  await page.evaluate(() => navigator.clipboard.writeText('browser-test-only'));
  await password.press('Control+v');
  await expect(password).toHaveValue('browser-test-only');
  await password.press('Enter');
  await expect(page.getByRole('alert')).toHaveText(/invalid email or password/i);
  const { violations } = await scanAccessibility(page);
  expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual([]);
  await expectReflows(page);
});

test('recovery describes a mismatch and gives focus to sign-in after submission', async ({ page }) => {
  let submissions = 0;
  await page.route('**/auth/recover', (route) => {
    submissions += 1;
    expect(route.request().postDataJSON()).toEqual({
      token: 'browser-test-token',
      password: 'browser-test-password'
    });
    return route.fulfill({ json: { success: true } });
  });
  await page.goto('/recover#token=browser-test-token');
  await expect(page).toHaveURL(/\/recover$/);
  const password = page.getByLabel(/^New password/);
  const confirmation = page.getByLabel(/^Confirm password/);
  await expect(password).toHaveAttribute('autocomplete', 'new-password');
  await expect(confirmation).toHaveAttribute('autocomplete', 'new-password');
  await password.fill('browser-test-password');
  await confirmation.fill('wrong-password');
  await expect(confirmation).toHaveAccessibleDescription('Passwords must match.');
  await expect(page.getByRole('button', { name: 'Set new password' })).toBeDisabled();
  await confirmation.fill('browser-test-password');
  await confirmation.press('Enter');
  await expect(page.getByRole('alert')).toHaveText(/your password was replaced/i);
  await expect(page.getByRole('link', { name: 'Sign in' })).toBeFocused();
  expect(submissions).toBe(1);
  await expectReflows(page);
});

test('registers by keyboard and keeps valid fields when the first request is refused', async ({ page }) => {
  let attempts = 0;
  await page.route('**/auth/verify', (route) =>
    route.fulfill({
      json:
        attempts === 2
          ? { success: true, authenticated: true, user: { id: 'u1', name: 'Researcher', email: 'new@example.test' } }
          : { success: true, authenticated: false }
    })
  );
  await page.route('**/auth/setup-status', (route) =>
    route.fulfill({ json: { success: true, needsSetup: false, googleEnabled: false } })
  );
  await page.route('**/auth/register', (route) => {
    attempts += 1;
    if (attempts === 1) {
      return route.fulfill({ status: 409, json: { success: false, message: 'That email is already in use' } });
    }
    expect(route.request().postDataJSON()).toMatchObject({ firstName: 'Researcher', email: 'new@example.test' });
    return route.fulfill({ json: { success: true } });
  });

  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto('/?mode=register');
  await expect(page.getByRole('heading', { name: 'Create an account', level: 1 })).toBeVisible();
  const firstName = page.getByLabel('First name');
  const email = page.getByLabel(/^Email/);
  const password = page.getByLabel(/^Password/);
  await expect(firstName).toHaveAttribute('autocomplete', 'given-name');
  await expect(page.getByLabel('Last name')).toHaveAttribute('autocomplete', 'family-name');
  await expect(email).toHaveAttribute('autocomplete', 'email');
  await expect(password).toHaveAttribute('autocomplete', 'new-password');
  await firstName.fill('Researcher');
  await email.fill('existing@example.test');
  await password.fill('short');
  await expect(password).toHaveAttribute('aria-invalid', 'true');
  await expect(password).toHaveAccessibleDescription(/At least \d+ characters/);
  await expect(page.getByRole('button', { name: 'Create account' })).toBeDisabled();
  await password.fill('browser-test-only');
  await password.press('Enter');
  await expect(page.getByRole('alert')).toHaveText('That email is already in use');
  await expect(firstName).toHaveValue('Researcher');
  await expect(email).toHaveValue('existing@example.test');
  const { violations } = await scanAccessibility(page);
  expect(violations.map(({ id, nodes }) => ({ id, targets: nodes.map(({ target }) => target) }))).toEqual([]);
  await email.fill('new@example.test');
  await email.press('Enter');
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
  expect(attempts).toBe(2);
  await expectReflows(page);
});

test('links a Google account by keyboard, keeping focus through each step', async ({ page }) => {
  // Google's script is replaced by a plain button that hands back a credential.
  await page.route('https://accounts.google.com/**', (route) => route.abort());
  await page.addInitScript(() => {
    let callback: (response: { credential: string }) => void = () => {};
    Object.assign(window, {
      google: {
        accounts: {
          id: {
            initialize: (config: { callback: typeof callback }) => (callback = config.callback),
            renderButton: (parent: HTMLElement) => {
              const button = document.createElement('button');
              button.type = 'button';
              button.textContent = 'Sign in with Google';
              button.onclick = () => callback({ credential: 'browser-test-credential' });
              parent.append(button);
            }
          }
        }
      }
    });
  });
  await page.route('**/auth/verify', (route) =>
    route.fulfill({
      json: {
        success: true,
        authenticated: true,
        user: { id: 'u1', email: 'ada@example.test', name: 'Ada Example' }
      }
    })
  );
  let attempts = 0;
  await page.route('**/auth/profile/google', (route) => {
    attempts += 1;
    return route.fulfill(
      attempts === 1
        ? { status: 400, json: { success: false, message: 'Current password is incorrect' } }
        : { json: { success: true } }
    );
  });
  await page.goto('/');

  const password = page.getByLabel(/^Current password/);
  await expect(password).toHaveAttribute('autocomplete', 'current-password');
  await password.fill('browser-test-password');
  await password.press('Enter');
  const cancel = page.getByRole('button', { name: 'Cancel linking' });
  await expect(cancel).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(password).toBeFocused();

  await password.fill('wrong-password');
  await password.press('Enter');
  await page.getByRole('button', { name: 'Sign in with Google' }).press('Enter');
  await expect(page.getByRole('alert')).toHaveText(/current password is incorrect/i);
  await expect(password).toBeFocused();

  await password.fill('browser-test-password');
  await password.press('Enter');
  await page.getByRole('button', { name: 'Sign in with Google' }).press('Enter');
  await expect(page.getByRole('alert')).toHaveText(/google sign-in linked/i);
  expect((await scanAccessibility(page)).violations).toEqual([]);
  await expectReflows(page);
});
