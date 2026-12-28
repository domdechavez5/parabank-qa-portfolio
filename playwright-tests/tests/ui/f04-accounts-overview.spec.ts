import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { MainMenu } from '../../pages/MainMenu';
import { AccountsOverviewPage } from '../../pages/AccountsOverviewPage';
import { AccountDetailsPage } from '../../pages/AccountDetailsPage';
import { AccountActivityPage } from '../../pages/AccountActivityPage';
import { TransactionDetailsPage } from '../../pages/TransactionDetailsPage';
import { toCents } from '../../utils/money';

// Automates manual test case TC-F04-01 (test-cases/parabank-test-cases.csv).
// Reads john's data only, so it is safe to run at any time.
// Assumption: ParaBank was restarted and no manual test has changed john's data since.
test(
  'TC-F04-01: the total equals the sum of the account balances',
  { tag: '@smoke' },
  async ({ page }) => {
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
  },
);

// Automates manual test case TC-F04-02.
// Reads john's data only. The rule: the Account Details page shows the same account number,
// type, balance and available amount as the account's row in the overview.
// Assumption: ParaBank was restarted, so 13122 is a CHECKING account.
test(
  "TC-F04-02: an account's details match its row in the overview",
  { tag: '@regression' },
  async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.login('john', 'demo');

    // 1. Note the balance and the available amount of 13122 in the overview.
    //    The row exists only after the page has filled the table, so wait for it first.
    const overview = new AccountsOverviewPage(page);
    await expect(overview.accountRow('13122')).toHaveCount(1);
    const overviewBalance = (await overview.balanceCell('13122').innerText()).trim();
    const overviewAvailable = (await overview.availableCell('13122').innerText()).trim();

    // 2. Click the account number to open Account Details
    await overview.openAccount('13122');

    // 3. Compare the Account Details page with the overview.
    //    The page fills these cells after it opens, so these checks wait for them.
    const details = new AccountDetailsPage(page);
    await expect(details.accountNumber).toHaveText('13122');
    await expect(details.accountType).toHaveText('CHECKING');
    await expect(details.balance).toHaveText(overviewBalance);
    await expect(details.availableBalance).toHaveText(overviewAvailable);
  },
);

// Automates manual test case TC-F04-07.
// Reads john's data only. The rule: for an account with a negative balance, both pages show
// the same balance, and the available amount is not negative (the seeded data shows $0.00).
// Baseline facts: 12345 holds -2300.00 and 12678 holds -100.00.
const negativeAccounts = [
  { id: '12345', balance: '-$2300.00' },
  { id: '12678', balance: '-$100.00' },
];

test(
  'TC-F04-07: the available amount of accounts with a negative balance',
  { tag: '@regression' },
  async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.login('john', 'demo');

    const overview = new AccountsOverviewPage(page);
    const details = new AccountDetailsPage(page);
    const menu = new MainMenu(page);

    // One test case with two accounts: the same checks run for each of them.
    for (const account of negativeAccounts) {
      // The overview row
      await expect(overview.accountRow(account.id)).toHaveCount(1);
      await expect(overview.balanceCell(account.id)).toHaveText(account.balance);
      await expect(overview.availableCell(account.id)).toHaveText('$0.00');

      // The Account Details page of the same account
      await overview.openAccount(account.id);
      await expect(details.accountNumber).toHaveText(account.id);
      await expect(details.balance).toHaveText(account.balance);
      await expect(details.availableBalance).toHaveText('$0.00');

      // Back to the overview for the next account
      await menu.openAccountsOverview();
    }
  },
);

// Automates manual test case TC-F04-06, which failed in manual testing: defect PBQ-25.
// john's account 13122 has a seeded entry described as received money that is stored
// as a Debit of $0.00. The test states the CORRECT behaviour (a received transfer is a
// Credit), so it fails while the defect exists. test.fail() marks that as expected:
// the test reports as passed while the defect is there, and as failed ("expected to fail,
// but passed") once it is fixed. At that point, remove the test.fail() line.
// Reads only. Assumption: ParaBank was restarted, so account 13122 holds its three seeded entries.
test(
  'TC-F04-06 [PBQ-25]: the seeded "received" entry with a debit of 0.00 has consistent details',
  { tag: '@regression', annotation: { type: 'issue', description: 'PBQ-25' } },
  async ({ page }) => {
    test.fail();

    // 1. Log in as john, open Accounts Overview and click account 13122
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.login('john', 'demo');

    const overview = new AccountsOverviewPage(page);
    await expect(overview.accountLinks).toHaveCount(11);
    await overview.openAccount('13122');

    // 2. Find the entry that shows a debit of 0.00 (the seeded entry)
    const activity = new AccountActivityPage(page);
    await expect(activity.rows).toHaveCount(3);
    const zeroDebitRow = activity.rowWithDebit('$0.00');
    await expect(zeroDebitRow).toHaveCount(1);

    // 3. Click it and read the Transaction Details
    await zeroDebitRow.getByRole('link').click();
    const details = new TransactionDetailsPage(page);
    await expect(details.heading).toBeVisible();

    // The entry is described as received money (this part is true today)
    await expect(details.valueOf('Description:')).toHaveText('Funds Transfer Received');

    // Expected: description, type and amount are consistent, so a received transfer is a Credit.
    // This line fails today, because the entry is stored as a Debit (PBQ-25).
    await expect(details.valueOf('Type:')).toHaveText('Credit');
  },
);

// Automates manual test case TC-F04-04.
// Reads john's data only. Same rule as the manual case with different counts: the manual run
// made a setup transfer, so 13122 held four entries (two credits, two debits). Here nothing is
// changed, so it holds its three seeded entries: two credits and one debit (the PBQ-25 entry).
// The rule: each filter lists only entries of that type, and credits plus debits equal the entries
// listed for All (2 + 1 = 3 here).
// Every filter step changes the number of rows (3, 2, 1, 3), so waiting for the new count is also
// how the test waits for the page to refill the table.
test(
  'TC-F04-04: filter Account Activity by transaction type',
  { tag: '@regression' },
  async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.login('john', 'demo');

    const overview = new AccountsOverviewPage(page);
    await expect(overview.accountLinks).toHaveCount(11);
    await overview.openAccount('13122');

    const activity = new AccountActivityPage(page);

    // All (the default): the three seeded entries
    await expect(activity.rows).toHaveCount(3);

    // Credit: only credits
    await activity.filterByType('Credit');
    await expect(activity.rows).toHaveCount(2);
    await expect(activity.rowsWithCredit).toHaveCount(2);
    await expect(activity.rowsWithDebit).toHaveCount(0);

    // Debit: only debits
    await activity.filterByType('Debit');
    await expect(activity.rows).toHaveCount(1);
    await expect(activity.rowsWithDebit).toHaveCount(1);
    await expect(activity.rowsWithCredit).toHaveCount(0);

    // All again: credits plus debits (2 + 1) equal everything (3)
    await activity.filterByType('All');
    await expect(activity.rows).toHaveCount(3);
  },
);

// Automates manual test case TC-F04-05.
// Reads john's data only. The rule: the Transaction Details page shows the same date,
// description, type and amount as the transaction's row, plus the transaction ID.
// The manual case used a debit. john's only seeded debit is the PBQ-25 entry, so this test
// uses a seeded credit of 1000.00 instead. The date comes from the row, never typed:
// seeded dates move with the day ParaBank was started.
test(
  "TC-F04-05: a transaction's details match its row in the account activity",
  { tag: '@regression' },
  async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.login('john', 'demo');

    const overview = new AccountsOverviewPage(page);
    await expect(overview.accountLinks).toHaveCount(11);
    await overview.openAccount('13122');

    // 1. Find the seeded credit of 1000.00 and note its values from the row
    const activity = new AccountActivityPage(page);
    await expect(activity.rows).toHaveCount(3);
    const row = activity.rowWithCredit('$1000.00');
    await expect(row).toHaveCount(1);

    const date = (await row.locator('td').nth(0).innerText()).trim();
    const description = (await row.locator('td').nth(1).innerText()).trim();
    const amount = (await row.locator('td').nth(3).innerText()).trim();
    const expectedType = 'Credit'; // the amount is in the Credit column of this row

    // The link in the row points to transaction.htm?id=<number>; the number is the transaction ID
    const href = await row.getByRole('link').getAttribute('href');
    const transactionId = (href ?? '').split('id=')[1];
    expect(transactionId).toMatch(/^\d+$/);

    // 2. Click its description
    await row.getByRole('link').click();

    // 3. The details page shows the same values, plus the ID
    const details = new TransactionDetailsPage(page);
    await expect(details.heading).toBeVisible();
    await expect(details.valueOf('Transaction ID:')).toHaveText(transactionId);
    await expect(details.valueOf('Date:')).toHaveText(date);
    await expect(details.valueOf('Description:')).toHaveText(description);
    await expect(details.valueOf('Type:')).toHaveText(expectedType);
    await expect(details.valueOf('Amount:')).toHaveText(amount);
  },
);
