import { defineConfig, devices } from '@playwright/test';

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './tests',
  /* Tests run one after another. In diagnostic runs with several tests at the same
     time, overlapping logins sometimes showed one test user another customer's page
     (under investigation), so results are only trusted when nothing overlaps. */
  fullyParallel: false,
  workers: 1,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: 'html',
  /* Shared settings for all the projects below. */
  use: {
    /* The ParaBank address is typed here once. The trailing slash is needed:
       page.goto('index.htm') becomes http://localhost:8080/parabank/index.htm */
    baseURL: 'http://localhost:8080/parabank/',

    /* Keep a trace (a recording of the test) for every failed test */
    trace: 'retain-on-failure',
  },

  /* The three browsers. Results must always name the project they came from. */
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],
});