import { test, expect } from '../../fixtures';
import { MainMenu } from '../../pages/MainMenu';
import { TransferFundsPage } from '../../pages/TransferFundsPage';
import { AccountsOverviewPage } from '../../pages/AccountsOverviewPage';

// Automates manual test case TC-F05-01 (test-cases/parabank-test-cases.csv).
// Same rule as the manual case with different data: the manual case moved 100.00 from
// john's 13122 (1100.00) to 12900 (0.00). Here the fixture's customer has a first account
// with 415.50 and a second one with 100.00 (opened from the first). The rule: the amount
// leaves the From account and arrives in the To account, and the overview total does not change.
test('TC-F05-01: transfer a normal amount between two accounts', { tag: '@smoke' }, async ({ page, customerWithTwoAccounts }) => {
  const fromId = customerWithTwoAccounts.accountId;
  const toId = customerWithTwoAccounts.secondAccountId;

  // 1. Click Transfer Funds, enter the amount, choose both accounts, and click Transfer
  const menu = new MainMenu(page);
  await menu.openTransferFunds();

  const transferPage = new TransferFundsPage(page);
  await transferPage.transfer('100.00', fromId, toId);

  // 2. A confirmation is shown
  await expect(transferPage.resultHeading).toBeVisible();
  await expect(transferPage.resultPanel).toContainText(
    `$100.00 has been transferred from account #${fromId} to account #${toId}.`
  );

  // 3. Accounts Overview: the From account lost 100.00, the To account gained 100.00,
  //    and the total is unchanged
  await menu.openAccountsOverview();
  const overview = new AccountsOverviewPage(page);
  await expect(overview.accountLinks).toHaveCount(2);
  await expect(overview.accountRow(fromId).locator('td').nth(1)).toHaveText('$315.50');
  await expect(overview.accountRow(toId).locator('td').nth(1)).toHaveText('$200.00');
  await expect(overview.totalBalance).toHaveText('$515.50');
});