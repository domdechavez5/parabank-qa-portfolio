import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';
import playwright from 'eslint-plugin-playwright';

export default tseslint.config(
  { ignores: ['node_modules/', 'playwright-report/', 'test-results/', 'blob-report/'] },
  eslint.configs.recommended,
  ...tseslint.configs.recommended,

  // Catches a forgotten "await". This rule needs to read the types.
  {
    files: ['**/*.ts'],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: { '@typescript-eslint/no-floating-promises': 'error' },
  },

  // Playwright's rules for the test files, with two settings of our own
  {
    files: ['tests/**/*.ts'],
    ...playwright.configs['flat/recommended'],
    rules: {
      ...playwright.configs['flat/recommended'].rules,
      // Our helper functions that contain the checks
      'playwright/expect-expect': [
        'warn',
        {
          assertFunctionNames: [
            'expectRejected',
            'expectThatDay',
            'expectBalance',
            'expectSiteWorking',
            'expectFormValues',
          ],
        },
      ],
      // test.skip with a condition is fine (the cleanDB safety guard)
      'playwright/no-skipped-test': ['warn', { allowConditional: true }],
    },
  },
);
