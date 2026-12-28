import { defineConfig, devices } from '@playwright/test';

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './tests',
  testIgnore: '**/isolated/**',

  /* One worker: overlapping logins sometimes showed another customer's page */
  fullyParallel: false,
  workers: 1,

  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],

  use: {
    /* The trailing slash is needed */
    baseURL: process.env.BASE_URL ?? 'http://localhost:8080/parabank/',
    screenshot: 'on',
    trace: 'retain-on-failure',
  },

  projects: [
    /* Browser tests. A project's testIgnore replaces the one above, so both folders are listed. */
    {
      name: 'chromium',
      testIgnore: ['**/api/**', '**/isolated/**'],
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      testIgnore: ['**/api/**', '**/isolated/**'],
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      testIgnore: ['**/api/**', '**/isolated/**'],
      use: { ...devices['Desktop Safari'] },
    },
    /* API tests run once */
    { name: 'api', testMatch: '**/api/**/*.spec.ts' },
  ],
});
