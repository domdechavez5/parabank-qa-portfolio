import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { AccountsOverviewPage } from '../../pages/AccountsOverviewPage';
import { MainMenu } from '../../pages/MainMenu';

// Automates manual test case TC-F11-01 (test-cases/parabank-test-cases.csv).
// Assumption: ParaBank was restarted, so john / demo exists with the baseline data.
test('TC-F11-01: log out after logging in', { tag: '@smoke' }, async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.open();
  await loginPage.login('john', 'demo');

  // Manual step: Accounts Overview is open and shows john's accounts.
  const overview = new AccountsOverviewPage(page);
  await expect(overview.accountLinks).toHaveCount(11);

  // Click Log Out in the menu.
  const menu = new MainMenu(page);
  await menu.logOut();

  // Expected: the Home page opens with the Customer Login panel and no account data.
  await expect(loginPage.loginPanel).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Customer Login' })).toBeVisible();
  await expect(overview.accountTable).toHaveCount(0);
  await expect(page.getByText('John Smith')).toHaveCount(0);
});