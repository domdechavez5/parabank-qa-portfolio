import { defineConfig } from '@playwright/test';
import base from './playwright.config';

// Only the tests that break ParaBank or wipe its data. Restart ParaBank afterwards.
// Projects run in this order with one worker, so the API tests (and cleanDB) come last.
export default defineConfig({
  ...base,
  testDir: './tests/isolated',
  testIgnore: [],
  projects: [
    ...(base.projects ?? [])
      .filter((project) => project.name !== 'api')
      .map((project) => ({ ...project, testIgnore: ['**/api/**'] })),
    { name: 'api', testIgnore: [], testMatch: '**/api/**/*.spec.ts' },
  ],
});
