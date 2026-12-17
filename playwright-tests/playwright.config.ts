import { defineConfig, devices } from '@playwright/test';

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  /* Where the test files live. Playwright runs files that end in .spec.ts */
  testDir: './tests',

  /* Tests run one after another, in one worker. While tests overlapped, ParaBank
     sometimes showed one test user another customer's page after a second login
     (a lead that is still being investigated). Until that is understood, results
     are only trusted when nothing overlaps. */
  fullyParallel: false,
  workers: 1,

  /* Fail the run if a test.only was left in the code by mistake (checked in CI only) */
  forbidOnly: !!process.env.CI,

  /* No retries locally, because a retry can hide an unreliable test. Two in CI. */
  retries: process.env.CI ? 2 : 0,

  /* A list of results in the terminal, and an HTML report that is never opened
     automatically (so the terminal does not stay blocked). Open it with:
     npx playwright show-report */
  reporter: [['list'], ['html', { open: 'never' }]],

  use: {
    /* The ParaBank address, read from the BASE_URL environment variable if it is set,
       otherwise the local address. The trailing slash is needed:
       page.goto('index.htm') becomes http://localhost:8080/parabank/index.htm */
    baseURL: process.env.BASE_URL ?? 'http://localhost:8080/parabank/',

    /* A screenshot at the end of every test, passed or failed */
    screenshot: 'on',

    /* A trace (a recording of the test) is kept only for failed tests */
    trace: 'retain-on-failure',
  },

  /* The three browsers. Results must always name the project they came from. */
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
});