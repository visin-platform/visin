import { defineConfig, devices } from '@playwright/test';

const PORT = 3007;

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
    // The mocked API origins, set here so CI (which has no .env) and a developer's machine run the same page.
    env: {
      VITE_AUTH_PUBLIC_URL: 'http://localhost:5001',
      VITE_AUTH_FRONT_URL: 'http://localhost:3004',
      VITE_GROUP_PUBLIC_URL: 'http://localhost:5006',
      VITE_MCP_PUBLIC_URL: 'http://localhost:5009'
    },
    reuseExistingServer: !process.env.CI,
    timeout: 30_000
  }
});
