import { defineConfig, devices } from '@playwright/test';

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './tests',
  /* The tests that break ParaBank are run only with: npm run test:isolated */
  testIgnore: '**/isolated/**',

  /* One worker: overlapping logins sometimes showed another customer's page
     (still being investigated), so results are trusted only without overlap. */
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
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
});