import { test, expect } from '@playwright/test';

// Automates manual test case TC-F02-01 (test-cases/parabank-test-cases.csv).
// Assumption: ParaBank was just restarted, so john / demo exists and the
// baseline data is loaded (11 accounts, total 1692.67).
test('TC-F02-01: log in with the built-in user', async ({ page }) => {
  // 1. Open the home page (the login panel is on this page).
  //    The address comes from baseURL in playwright.config.ts.
  await page.goto('index.htm');

  // 2. Type the username and password into the login panel
  await page.locator('input[name="username"]').fill('john');
  await page.locator('input[name="password"]').fill('demo');

  // 3. Click the Log In button
  await page.getByRole('button', { name: 'Log In' }).click();

  // 4. The Accounts Overview page opens
  await expect(page).toHaveURL(/overview\.htm/);
  await expect(
    page.getByRole('heading', { name: 'Accounts Overview' })
  ).toBeVisible();

  // 5. It shows john's 11 accounts and the total from the manual case.
  //    Each account row has a link to its account number; the Total row does not.
  await expect(page.locator('#accountTable tbody tr a')).toHaveCount(11);
  await expect(page.locator('#accountTable')).toContainText('1692.67');
});