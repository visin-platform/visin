import { defineConfig, devices } from '@playwright/test';

const PORT = 3004;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  reporter: 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'on-first-retry'
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    // The same run with the device set to dark: every page must render, and follow it.
    { name: 'chromium-dark', use: { ...devices['Desktop Chrome'], colorScheme: 'dark' } }
  ],
  webServer: {
    command: 'npm run dev',
    url: `http://localhost:${PORT}`,
    // Set here so CI (which has no .env) and a developer's machine run the same page. The client id puts the
    // account-linking step on the signed-in page; the test stands in for Google's script.
    env: { VITE_AUTH_PUBLIC_URL: 'http://localhost:5001', VITE_GOOGLE_CLIENT_ID: 'e2e-client.example.test' },
    reuseExistingServer: !process.env.CI,
    timeout: 30_000
  }
});
