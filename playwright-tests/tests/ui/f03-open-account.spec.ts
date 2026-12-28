import { test, expect } from '../../fixtures';
import { type Page } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { MainMenu } from '../../pages/MainMenu';
import { OpenAccountPage } from '../../pages/OpenAccountPage';
import { AccountsOverviewPage } from '../../pages/AccountsOverviewPage';
import { AccountDetailsPage } from '../../pages/AccountDetailsPage';
import { AccountActivityPage } from '../../pages/AccountActivityPage';
import { TransferFundsPage } from '../../pages/TransferFundsPage';
import { BillPayPage } from '../../pages/BillPayPage';

// All tests use their own new customer. Same rules as the manual cases with different data.

// Opens a new account and returns its number.
async function openNewAccount(
  page: Page,
  type: 'CHECKING' | 'SAVINGS',
  fundingId: string,
): Promise<string> {
  await new MainMenu(page).openNewAccount();
  const openPage = new OpenAccountPage(page);
  await openPage.openAccount(type, fundingId);
  await expect(openPage.resultHeading).toBeVisible();
  await expect(openPage.newAccountLink).toHaveText(/^\d+$/);
  return (await openPage.newAccountLink.innerText()).trim();
}

// TC-F03-01
test(
  'TC-F03-01: open a checking account funded from an account with enough money',
  { tag: '@smoke' },
  async ({ page, registeredCustomer }) => {
    const fundingAccountId = registeredCustomer.accountId;
    const menu = new MainMenu(page);
    await menu.openNewAccount();

    const openAccountPage = new OpenAccountPage(page);
    await openAccountPage.openAccount('CHECKING', fundingAccountId);
    await expect(openAccountPage.resultHeading).toBeVisible();
    await expect(openAccountPage.resultPanel).toContainText(
      'Congratulations, your account is now open.',
    );
    await expect(openAccountPage.newAccountLink).toHaveText(/^\d+$/);
    const newAccountId = (await openAccountPage.newAccountLink.innerText()).trim();
    expect(newAccountId).not.toBe(fundingAccountId);

    // The deposit is moved, not created, so the total is unchanged
    await menu.openAccountsOverview();
    const overview = new AccountsOverviewPage(page);
    await expect(overview.accountLinks).toHaveCount(2);
    await expect(overview.balanceCell(newAccountId)).toHaveText('$100.00');
    await expect(overview.availableCell(newAccountId)).toHaveText('$100.00');
    await expect(overview.balanceCell(fundingAccountId)).toHaveText('$415.50');
    await expect(overview.totalBalance).toHaveText('$515.50');

    await overview.openAccount(newAccountId);
    const details = new AccountDetailsPage(page);
    await expect(details.accountNumber).toHaveText(newAccountId);
    await expect(details.accountType).toHaveText('CHECKING');
    await expect(details.balance).toHaveText('$100.00');
  },
);

// TC-F03-02
test(
  'TC-F03-02: open a savings account funded from an account with enough money',
  { tag: '@regression' },
  async ({ page, registeredCustomer }) => {
    const fundingId = registeredCustomer.accountId;
    const newId = await openNewAccount(page, 'SAVINGS', fundingId);

    await new MainMenu(page).openAccountsOverview();
    const overview = new AccountsOverviewPage(page);
    await expect(overview.accountLinks).toHaveCount(2);
    await expect(overview.balanceCell(newId)).toHaveText('$100.00');
    await expect(overview.availableCell(newId)).toHaveText('$100.00');
    await expect(overview.balanceCell(fundingId)).toHaveText('$415.50');
    await expect(overview.totalBalance).toHaveText('$515.50');

    await overview.openAccount(newId);
    await expect(new AccountDetailsPage(page).accountType).toHaveText('SAVINGS');
  },
);

// TC-F03-03: the second account holds exactly the minimum, 100.00
test(
  'TC-F03-03: open an account funded from an account holding exactly the minimum',
  { tag: '@regression' },
  async ({ page, customerWithTwoAccounts }) => {
    const { accountId, secondAccountId } = customerWithTwoAccounts;
    const thirdId = await openNewAccount(page, 'CHECKING', secondAccountId);

    await new MainMenu(page).openAccountsOverview();
    const overview = new AccountsOverviewPage(page);
    await expect(overview.accountLinks).toHaveCount(3);
    await expect(overview.balanceCell(thirdId)).toHaveText('$100.00');
    await expect(overview.balanceCell(secondAccountId)).toHaveText('$0.00');
    await expect(overview.balanceCell(accountId)).toHaveText('$415.50');
    await expect(overview.totalBalance).toHaveText('$515.50');
  },
);

// TC-F03-04 and TC-F03-05 failed in manual testing: defect PBQ-12.
// They state the CORRECT behaviour (rejected, no account created, no balance changes).
// LIMIT: the test waits for the result or error panel. If a fix shows its message another way,
// the test would keep failing as expected, so check by hand when a fix is reported.
const belowMinimum = [
  {
    id: 'TC-F03-04',
    title: 'open an account funded from an account holding less than the minimum',
    transferOut: '89.55',
    fundingBalance: '$10.45',
    otherBalance: '$505.05',
  },
  {
    id: 'TC-F03-05',
    title: 'open an account funded from an account with a zero balance',
    transferOut: '100.00',
    fundingBalance: '$0.00',
    otherBalance: '$515.50',
  },
];

for (const row of belowMinimum) {
  test(
    `${row.id} [PBQ-12]: ${row.title}`,
    { tag: '@regression', annotation: { type: 'issue', description: 'PBQ-12' } },
    async ({ page, customerWithTwoAccounts }) => {
      test.fail();
      const { accountId, secondAccountId } = customerWithTwoAccounts;
      const menu = new MainMenu(page);

      // Setup: move money out of the second account so it holds less than 100.00
      await menu.openTransferFunds();
      const transferPage = new TransferFundsPage(page);
      await transferPage.transfer(row.transferOut, secondAccountId, accountId);
      await expect(transferPage.resultHeading).toBeVisible();

      // Try to open an account funded from it
      await menu.openNewAccount();
      const openPage = new OpenAccountPage(page);
      await openPage.openAccount('CHECKING', secondAccountId);

      // Wait for an outcome before checking that no account was opened
      const outcome = openPage.resultPanel
        .or(openPage.errorPanel)
        .filter({ visible: true })
        .first();
      await expect(outcome).toBeVisible();
      await expect(
        openPage.resultPanel,
        `an account must not be opened from a balance of ${row.fundingBalance}`,
      ).toBeHidden();

      await menu.openAccountsOverview();
      const overview = new AccountsOverviewPage(page);
      await expect(overview.accountLinks).toHaveCount(2);
      await expect(overview.balanceCell(secondAccountId)).toHaveText(row.fundingBalance);
      await expect(overview.balanceCell(accountId)).toHaveText(row.otherBalance);
      await expect(overview.totalBalance).toHaveText('$515.50');
    },
  );
}

// TC-F03-07: the fixture opens the account; the test checks both histories
test(
  'TC-F03-07: the new account and the deposit appear in the account histories',
  { tag: '@regression' },
  async ({ page, customerWithTwoAccounts }) => {
    const { accountId, secondAccountId } = customerWithTwoAccounts;
    const menu = new MainMenu(page);
    const overview = new AccountsOverviewPage(page);
    const activity = new AccountActivityPage(page);

    await menu.openAccountsOverview();
    await expect(overview.balanceCell(secondAccountId)).toHaveText('$100.00');

    await overview.openAccount(secondAccountId);
    await expect(new AccountDetailsPage(page).accountType).toHaveText('CHECKING');
    await expect(activity.rowWithCredit('$100.00')).toHaveCount(1);
    await expect(activity.rowWithCredit('$100.00')).toContainText('Funds Transfer Received');

    await menu.openAccountsOverview();
    await overview.openAccount(accountId);
    await expect(activity.rowWithDebit('$100.00')).toHaveCount(1);
    await expect(activity.rowWithDebit('$100.00')).toContainText('Funds Transfer Sent');
  },
);

// TC-F03-08
test(
  "TC-F03-08: the new account appears in the other forms' account lists",
  { tag: '@regression' },
  async ({ page, customerWithTwoAccounts }) => {
    const newId = customerWithTwoAccounts.secondAccountId;
    const menu = new MainMenu(page);

    await menu.openTransferFunds();
    const transferPage = new TransferFundsPage(page);
    await expect(transferPage.fromAccountSelect.locator('option', { hasText: newId })).toHaveCount(
      1,
    );
    await expect(transferPage.toAccountSelect.locator('option', { hasText: newId })).toHaveCount(1);

    await menu.openBillPay();
    await expect(
      new BillPayPage(page).fromAccountSelect.locator('option', { hasText: newId }),
    ).toHaveCount(1);

    await menu.openItem('Request Loan');
    await expect(page.locator('#rightPanel #fromAccountId option', { hasText: newId })).toHaveCount(
      1,
    );
  },
);

// TC-F03-09
test(
  'TC-F03-09: the new account is still there after logging out and back in',
  { tag: '@regression' },
  async ({ page, customerWithTwoAccounts }) => {
    const { username, password, secondAccountId } = customerWithTwoAccounts;
    const menu = new MainMenu(page);
    const loginPage = new LoginPage(page);

    await menu.logOut();
    await expect(loginPage.loginPanel).toBeVisible();
    await loginPage.login(username, password);

    const overview = new AccountsOverviewPage(page);
    await expect(overview.accountLinks).toHaveCount(2);
    await expect(overview.balanceCell(secondAccountId)).toHaveText('$100.00');
    await expect(overview.availableCell(secondAccountId)).toHaveText('$100.00');

    await overview.openAccount(secondAccountId);
    await expect(new AccountDetailsPage(page).accountType).toHaveText('CHECKING');
  },
);
