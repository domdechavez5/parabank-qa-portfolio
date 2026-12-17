import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';

// Automates manual test case TC-F02-01 (test-cases/parabank-test-cases.csv).
// Assumption: ParaBank was just restarted, so john / demo exists with the baseline data.
test('TC-F02-01: log in with the built-in user', { tag: '@smoke' }, async ({ page }) => {
  // 1. Open the home page and log in as the built-in user
  const loginPage = new LoginPage(page);
  await loginPage.open();
  await loginPage.login('john', 'demo');

  // 2. The Accounts Overview page opens
  await expect(page).toHaveURL(/overview\.htm/);
  await expect(page.getByRole('heading', { name: 'Accounts Overview' })).toBeVisible();

  // 3. It shows john's 11 accounts and the total from the manual case.
  await expect(page.locator('#accountTable tbody tr a')).toHaveCount(11);
  await expect(page.locator('#accountTable')).toContainText('1692.67');
});