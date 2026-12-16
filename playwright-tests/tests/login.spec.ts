import { test, expect } from '@playwright/test';

// TC link: F-02 Login
// Assumption: after a restart, john / demo is a valid user (baseline data).
test('F-02: john can log in and sees Accounts Overview', async ({ page }) => {
  // 1. Open the ParaBank home page (the login panel is on this page)
  await page.goto('http://localhost:8080/parabank/index.htm');

  // 2. Type the username and password into the login panel
  await page.locator('input[name="username"]').fill('john');
  await page.locator('input[name="password"]').fill('demo');

  // 3. Click the Log In button
  await page.getByRole('button', { name: 'Log In' }).click();

  // 4. Check the result. An "assertion" is a check that fails the test if it is false.
  await expect(page).toHaveURL(/overview\.htm/);
  await expect(
    page.getByRole('heading', { name: 'Accounts Overview' })
  ).toBeVisible();
});