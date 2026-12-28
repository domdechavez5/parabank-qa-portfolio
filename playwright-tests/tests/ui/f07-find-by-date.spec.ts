import { test, expect } from '../../fixtures';
import { type Page } from '@playwright/test';
import { MainMenu } from '../../pages/MainMenu';
import { TransferFundsPage } from '../../pages/TransferFundsPage';
import { AccountsOverviewPage } from '../../pages/AccountsOverviewPage';
import { AccountActivityPage } from '../../pages/AccountActivityPage';
import { FindTransactionsPage } from '../../pages/FindTransactionsPage';
import { shiftDate } from '../../utils/dates';

// Makes a 25.00 transfer, reads its date from the From account's history,
// then opens Find Transactions.
async function setup(page: Page, fromId: string, toId: string) {
  const menu = new MainMenu(page);
  await menu.openTransferFunds();
  const transferPage = new TransferFundsPage(page);
  await transferPage.transfer('25.00', fromId, toId);
  await expect(transferPage.resultHeading).toBeVisible();

  await menu.openAccountsOverview();
  await new AccountsOverviewPage(page).openAccount(fromId);
  const row = new AccountActivityPage(page).rowWithDebit('$25.00');
  await expect(row).toHaveCount(1);
  const date = (await row.locator('td').first().innerText()).trim();

  await menu.openItem('Find Transactions');
  return { date, find: new FindTransactionsPage(page) };
}

// The From account has two entries that day: the opening deposit and the 25.00 transfer
async function expectThatDay(find: FindTransactionsPage, date: string): Promise<void> {
  await expect(find.resultRows).toHaveCount(2);
  await expect(find.resultRows.filter({ hasText: date })).toHaveCount(2);
  await expect(find.resultRows.filter({ hasText: '$25.00' })).toHaveCount(1);
}

test(
  'TC-F07-04: find transactions by a date that has transactions',
  { tag: '@regression' },
  async ({ page, customerWithTwoAccounts }) => {
    const { accountId, secondAccountId } = customerWithTwoAccounts;
    const { date, find } = await setup(page, accountId, secondAccountId);
    await find.findByDate(accountId, date);
    await expectThatDay(find, date);
  },
);

test(
  'TC-F07-05: find transactions by a date range that includes today',
  { tag: '@regression' },
  async ({ page, customerWithTwoAccounts }) => {
    const { accountId, secondAccountId } = customerWithTwoAccounts;
    const { date, find } = await setup(page, accountId, secondAccountId);
    await find.findByDateRange(accountId, date, date);
    await expectThatDay(find, date);
  },
);

test(
  'TC-F07-07: search with a date range whose start is after its end',
  { tag: '@regression' },
  async ({ page, customerWithTwoAccounts }) => {
    const { accountId, secondAccountId } = customerWithTwoAccounts;
    const { date, find } = await setup(page, accountId, secondAccountId);
    await find.findByDateRange(accountId, shiftDate(date, 2), shiftDate(date, -2));
    await expect(find.resultPanel).toBeVisible();
    await expect(find.resultRows).toHaveCount(0);
  },
);
