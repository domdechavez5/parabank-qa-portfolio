import { test, expect } from '../../fixtures';
import { MainMenu } from '../../pages/MainMenu';
import { AccountsOverviewPage } from '../../pages/AccountsOverviewPage';
import { AccountActivityPage } from '../../pages/AccountActivityPage';

const months = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

// The first account has one transaction made in this session (the deposit sent to the
// second account). Entries from another year are not tested: the options have no year.
test('TC-F04-03: filter Account Activity by activity period', { tag: '@regression' }, async ({ page, customerWithTwoAccounts }) => {
  await new MainMenu(page).openAccountsOverview();
  await new AccountsOverviewPage(page).openAccount(customerWithTwoAccounts.accountId);

  const activity = new AccountActivityPage(page);
  await expect(activity.monthSelect.locator('option')).toHaveText(['All', ...months]);
  await expect(activity.rows).toHaveCount(1);
  // The month comes from the row's own date (MM-DD-YYYY)
  const date = (await activity.rows.first().locator('td').first().innerText()).trim();
  const transactionMonth = months[Number(date.slice(0, 2)) - 1];

  for (const month of months) {
    await activity.filterByPeriod(month);
    if (month === transactionMonth) {
      await expect(activity.rows, month).toHaveCount(1);
      await expect(activity.noTransactionsMessage, month).toBeHidden();
    } else {
      await expect(activity.noTransactionsMessage, month).toBeVisible();
      await expect(activity.rows, month).toHaveCount(0);
    }
  }

  await activity.filterByPeriod('All');
  await expect(activity.rows).toHaveCount(1);
});