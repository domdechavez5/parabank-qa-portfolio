import { test, expect } from '../../fixtures';
import { MainMenu } from '../../pages/MainMenu';
import { OpenAccountPage } from '../../pages/OpenAccountPage';
import { AccountsOverviewPage } from '../../pages/AccountsOverviewPage';
import { AccountDetailsPage } from '../../pages/AccountDetailsPage';

// Automates manual test case TC-F03-01 (test-cases/parabank-test-cases.csv).
// Same rule as the manual case with different data: the manual case funded the new
// account from john's account 13122 (1100.00). Here the fixture's new customer has one
// account of 515.50, and it is the funding account. The rule: 100.00 moves from the
// funding account to the new account, and the overview total does not change.
test('TC-F03-01: open a checking account funded from an account with enough money', { tag: '@smoke' }, async ({ page, registeredCustomer }) => {
  const fundingAccountId = registeredCustomer.accountId;

  // 1. Click Open New Account, choose CHECKING and the funding account, and submit
  const menu = new MainMenu(page);
  await menu.openNewAccount();

  const openAccountPage = new OpenAccountPage(page);
  await openAccountPage.openAccount('CHECKING', fundingAccountId);

  // 2. A confirmation with the new account number is shown
  await expect(openAccountPage.resultHeading).toBeVisible();
  await expect(openAccountPage.resultPanel).toContainText('Congratulations, your account is now open.');
  await expect(openAccountPage.newAccountLink).toHaveText(/^\d+$/);
  const newAccountId = (await openAccountPage.newAccountLink.innerText()).trim();
  expect(newAccountId).not.toBe(fundingAccountId);

  // 3. Accounts Overview: the new account has 100.00, the funding account has lost
  //    100.00, and the total is unchanged (the deposit is moved, not created)
  await menu.openAccountsOverview();
  const overview = new AccountsOverviewPage(page);
  await expect(overview.accountLinks).toHaveCount(2);
  await expect(overview.accountRow(newAccountId).locator('td').nth(1)).toHaveText('$100.00');
  await expect(overview.accountRow(newAccountId).locator('td').nth(2)).toHaveText('$100.00');
  await expect(overview.accountRow(fundingAccountId).locator('td').nth(1)).toHaveText('$415.50');
  await expect(overview.totalBalance).toHaveText('$515.50');

  // 4. Account Details of the new account shows the type CHECKING
  await overview.openAccount(newAccountId);
  const details = new AccountDetailsPage(page);
  await expect(details.accountNumber).toHaveText(newAccountId);
  await expect(details.accountType).toHaveText('CHECKING');
  await expect(details.balance).toHaveText('$100.00');
});