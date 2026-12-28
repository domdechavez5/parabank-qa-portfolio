import { test, expect } from '../../fixtures';
import { type Page } from '@playwright/test';
import { testUtilityPayee } from '../../data/payees';
import { MainMenu } from '../../pages/MainMenu';
import { FindTransactionsPage } from '../../pages/FindTransactionsPage';
import { TransferFundsPage } from '../../pages/TransferFundsPage';
import { BillPayPage } from '../../pages/BillPayPage';
import { AccountsOverviewPage } from '../../pages/AccountsOverviewPage';
import { AccountActivityPage } from '../../pages/AccountActivityPage';

// Same rules as the manual cases with different data: the test's own customer and accounts.

async function openFind(page: Page): Promise<FindTransactionsPage> {
  await new MainMenu(page).openItem('Find Transactions');
  return new FindTransactionsPage(page);
}

async function transfer(page: Page, amount: string, fromId: string, toId: string): Promise<void> {
  await new MainMenu(page).openTransferFunds();
  const transferPage = new TransferFundsPage(page);
  await transferPage.transfer(amount, fromId, toId);
  await expect(transferPage.resultHeading).toBeVisible();
}

// The ID of the debit with this amount, read from the link in Account Activity.
async function debitId(page: Page, accountId: string, amount: string): Promise<string> {
  await new MainMenu(page).openAccountsOverview();
  await new AccountsOverviewPage(page).openAccount(accountId);
  const link = new AccountActivityPage(page).rowWithDebit(amount).getByRole('link');
  await expect(link).toHaveCount(1);
  const id = ((await link.getAttribute('href')) ?? '').split('id=')[1];
  expect(id).toMatch(/^\d+$/);
  return id;
}

test(
  'TC-F07-01: find a transaction by amount',
  { tag: '@regression' },
  async ({ page, customerWithTwoAccounts }) => {
    const { accountId, secondAccountId } = customerWithTwoAccounts;
    // The first account already has a 100.00 debit; this adds another
    await transfer(page, '100.00', accountId, secondAccountId);

    const find = await openFind(page);
    await find.findByAmount(accountId, '100.00');
    await expect(find.resultRows).toHaveCount(2);
    // Only this account's side: the other account's credits are not listed
    await expect(find.resultRows.filter({ hasText: 'Funds Transfer Sent' })).toHaveCount(2);
  },
);

test(
  'TC-F07-02: find a transaction by its transaction ID',
  { tag: '@regression' },
  async ({ page, customerWithTwoAccounts }) => {
    const { accountId, secondAccountId } = customerWithTwoAccounts;
    await transfer(page, '25.00', accountId, secondAccountId);
    const id = await debitId(page, accountId, '$25.00');

    const find = await openFind(page);
    await find.findById(accountId, id);
    await expect(find.resultRows).toHaveCount(1);
    await expect(find.resultRows).toContainText('Funds Transfer Sent');
    await expect(find.resultRows).toContainText('$25.00');
  },
);

test(
  'TC-F07-03 [PBQ-19]: search by a transaction ID that belongs to a different account',
  { tag: '@regression', annotation: { type: 'issue', description: 'PBQ-19' } },
  async ({ page, customerWithTwoAccounts }) => {
    test.fail();
    const { accountId, secondAccountId } = customerWithTwoAccounts;
    await transfer(page, '25.00', accountId, secondAccountId);
    const id = await debitId(page, accountId, '$25.00');

    const find = await openFind(page);
    await find.findById(secondAccountId, id);
    const outcome = find.resultPanel.or(find.errorPanel).filter({ visible: true }).first();
    await expect(outcome).toBeVisible();
    await expect(find.resultRows, "another account's transaction must not be listed").toHaveCount(
      0,
    );
  },
);

test(
  'TC-F07-06: search by a date that has no transactions',
  { tag: '@regression' },
  async ({ page, registeredCustomer }) => {
    const find = await openFind(page);
    await find.findByDate(registeredCustomer.accountId, '01-01-2020');
    await expect(find.resultPanel).toBeVisible();
    await expect(find.resultRows).toHaveCount(0);
  },
);

test(
  'TC-F07-09: search by an amount that no transaction has',
  { tag: '@regression' },
  async ({ page, registeredCustomer }) => {
    const find = await openFind(page);
    await find.findByAmount(registeredCustomer.accountId, '999.99');
    await expect(find.resultPanel).toBeVisible();
    await expect(find.resultRows).toHaveCount(0);
  },
);

test(
  'TC-F07-13: search by an amount that exists only on a different account',
  { tag: '@regression' },
  async ({ page, customerWithTwoAccounts }) => {
    const { accountId, secondAccountId } = customerWithTwoAccounts;
    // Setup: a 25.00 bill payment exists on the first account only
    await new MainMenu(page).openBillPay();
    const billPay = new BillPayPage(page);
    await billPay.payBill(testUtilityPayee, '25.00', accountId);
    await expect(billPay.resultHeading).toBeVisible();

    // Control: it is found on the first account
    let find = await openFind(page);
    await find.findByAmount(accountId, '25.00');
    await expect(find.resultRows).toHaveCount(1);

    find = await openFind(page);
    await find.findByAmount(secondAccountId, '25.00');
    await expect(find.resultPanel).toBeVisible();
    await expect(find.resultRows).toHaveCount(0);
  },
);

test(
  'TC-F07-08: search with a date in the wrong format',
  { tag: '@regression' },
  async ({ page, registeredCustomer }) => {
    const find = await openFind(page);
    await find.accountSelect.selectOption({ label: registeredCustomer.accountId });
    await find.dateInput.fill('2026/11/19');
    await find.findByDateButton.click();
    await expect(find.dateError).toHaveText('Invalid date format');
    await expect(find.resultPanel).toBeHidden();
  },
);

test(
  'TC-F07-10: search by a non-numeric amount',
  { tag: '@regression' },
  async ({ page, registeredCustomer }) => {
    const find = await openFind(page);
    await find.accountSelect.selectOption({ label: registeredCustomer.accountId });
    await find.amountInput.fill('abc');
    await find.findByAmountButton.click();
    await expect(find.amountError).toHaveText('Invalid amount');
    await expect(find.resultPanel).toBeHidden();
  },
);

const badIds = [
  { id: 'TC-F07-11', title: 'search by a non-numeric transaction ID', value: 'abc' },
  { id: 'TC-F07-12', title: 'run a search with the search field left empty', value: '' },
];

for (const row of badIds) {
  test(`${row.id}: ${row.title}`, { tag: '@regression' }, async ({ page, registeredCustomer }) => {
    const find = await openFind(page);
    await find.accountSelect.selectOption({ label: registeredCustomer.accountId });
    await find.transactionIdInput.fill(row.value);
    await find.findByIdButton.click();
    await expect(find.transactionIdError).toHaveText('Invalid transaction ID');
    await expect(find.resultPanel).toBeHidden();
  });
}
