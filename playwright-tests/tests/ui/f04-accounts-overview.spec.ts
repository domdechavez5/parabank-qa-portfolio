import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { AccountsOverviewPage } from '../../pages/AccountsOverviewPage';
import { AccountActivityPage } from '../../pages/AccountActivityPage';
import { TransactionDetailsPage } from '../../pages/TransactionDetailsPage';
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
  }
);