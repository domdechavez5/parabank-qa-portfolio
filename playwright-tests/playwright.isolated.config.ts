import { defineConfig } from '@playwright/test';
import base from './playwright.config';

// Only the tests that break ParaBank, in the three browsers. Restart ParaBank afterwards.
export default defineConfig({
  ...base,
  testDir: './tests/isolated',
  testIgnore: [],
  projects: base.projects
    ?.filter((project) => project.name !== 'api')
    .map((project) => ({ ...project, testIgnore: [] })),
});