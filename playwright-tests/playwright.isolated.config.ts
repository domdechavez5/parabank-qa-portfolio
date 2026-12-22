import { defineConfig } from '@playwright/test';
import base from './playwright.config';

// The same settings, but only the tests that break ParaBank. Restart ParaBank afterwards.
export default defineConfig({
  ...base,
  testDir: './tests/isolated',
  testIgnore: [],
});