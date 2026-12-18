import { test, expect } from '../../fixtures';
import { testUtilityPayee } from '../../data/payees';
import { MainMenu } from '../../pages/MainMenu';
import { BillPayPage } from '../../pages/BillPayPage';
import { AccountsOverviewPage } from '../../pages/AccountsOverviewPage';

// Automates manual test case TC-F06-01 (test-cases/parabank-test-cases.csv).
// Same rule as the manual case with different data: the manual case paid 50.00 from
// john's 13122 (1100.00). Here the fixture's customer has a first account with 415.50 and a
// second one with 100.00. The rule: the amount leaves the From account, and the overview total
// goes down by the same amount, because the money leaves the customer's accounts (assumption).
test('TC-F06-01: pay a bill with a normal amount', { tag: '@smoke' }, async ({ page, customerWithTwoAccounts }) => {
  const fromId = customerWithTwoAccounts.accountId;
  const otherId = customerWithTwoAccounts.secondAccountId;

  // 1. Click Bill Pay, fill in the payee, choose the From account, enter the amount, and send
  const menu = new MainMenu(page);
  await menu.openBillPay();

  const billPayPage = new BillPayPage(page);
  await billPayPage.payBill(testUtilityPayee, '50.00', fromId);

  // 2. A confirmation is shown
  await expect(billPayPage.resultHeading).toBeVisible();
  await expect(billPayPage.resultPanel).toContainText(
    `Bill Payment to ${testUtilityPayee.name} in the amount of $50.00 from account ${fromId} was successful.`
  );

  // 3. Accounts Overview: the From account lost 50.00, the other account is unchanged,
  //    and the total went down by 50.00
  await menu.openAccountsOverview();
  const overview = new AccountsOverviewPage(page);
  await expect(overview.accountLinks).toHaveCount(2);
  await expect(overview.accountRow(fromId).locator('td').nth(1)).toHaveText('$365.50');
  await expect(overview.accountRow(otherId).locator('td').nth(1)).toHaveText('$100.00');
  await expect(overview.totalBalance).toHaveText('$465.50');
});