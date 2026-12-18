import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { AccountsOverviewPage } from '../../pages/AccountsOverviewPage';
import { toCents } from '../../utils/money';

// Automates manual test case TC-F04-01 (test-cases/parabank-test-cases.csv).
// Reads john's data only, so it is safe to run at any time.
// Assumption: ParaBank was restarted and no manual test has changed john's data since.
test('TC-F04-01: the total equals the sum of the account balances', { tag: '@smoke' }, async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.open();
  await loginPage.login('john', 'demo');

  const overview = new AccountsOverviewPage(page);

  // The page fills the table after it opens, so wait for the rows first.
  await expect(overview.accountRows).toHaveCount(11);
  await expect(overview.totalRow).toHaveCount(1);
  await expect(overview.totalBalance).toContainText('$');

  // Add up the balances in cents (john has two negative balances, which toCents handles).
  const balances = (await overview.balanceTexts()).map(toCents);
  const sumOfBalances = balances.reduce((sum, cents) => sum + cents, 0);

  // The rule being tested: the Total shown equals the sum of the balances.
  expect(toCents(await overview.totalBalanceText())).toBe(sumOfBalances);

  // Baseline fact from the manual case: the sum is 1692.67, which is 169267 cents.
  expect(sumOfBalances).toBe(169267);
});