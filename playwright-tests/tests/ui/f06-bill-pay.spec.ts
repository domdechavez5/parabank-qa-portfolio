import { test, expect } from '../../fixtures';
import { type Page } from '@playwright/test';
import { testUtilityPayee } from '../../data/payees';
import { MainMenu } from '../../pages/MainMenu';
import { BillPayPage } from '../../pages/BillPayPage';
import { AccountsOverviewPage } from '../../pages/AccountsOverviewPage';
import { AccountActivityPage } from '../../pages/AccountActivityPage';
import { FindTransactionsPage } from '../../pages/FindTransactionsPage';

// Same rules as the manual cases with different data: a new customer with one account of 515.50.

async function openBillPay(page: Page): Promise<BillPayPage> {
  await new MainMenu(page).openBillPay();
  return new BillPayPage(page);
}

// Checks the From account's balance and the total in Accounts Overview.
async function expectBalance(page: Page, accountId: string, amount: string): Promise<void> {
  await new MainMenu(page).openAccountsOverview();
  const overview = new AccountsOverviewPage(page);
  await expect(overview.balanceCell(accountId)).toHaveText(amount);
  await expect(overview.totalBalance).toHaveText(amount);
}

test(
  'TC-F06-01: pay a bill with a normal amount',
  { tag: '@smoke' },
  async ({ page, customerWithTwoAccounts }) => {
    const fromId = customerWithTwoAccounts.accountId;
    const otherId = customerWithTwoAccounts.secondAccountId;
    const billPay = await openBillPay(page);
    await billPay.payBill(testUtilityPayee, '50.00', fromId);
    await expect(billPay.resultHeading).toBeVisible();
    await expect(billPay.resultPanel).toContainText(
      `Bill Payment to ${testUtilityPayee.name} in the amount of $50.00 from account ${fromId} was successful.`,
    );

    await new MainMenu(page).openAccountsOverview();
    const overview = new AccountsOverviewPage(page);
    await expect(overview.accountLinks).toHaveCount(2);
    await expect(overview.balanceCell(fromId)).toHaveText('$365.50');
    await expect(overview.balanceCell(otherId)).toHaveText('$100.00');
    await expect(overview.totalBalance).toHaveText('$465.50');
  },
);

// Valid boundary amounts
const validAmounts = [
  { id: 'TC-F06-02', title: 'pay the smallest valid amount', amount: '0.01', after: '$515.49' },
  {
    id: 'TC-F06-03',
    title: 'pay exactly the full balance of the From account',
    amount: '515.50',
    after: '$0.00',
  },
];

for (const row of validAmounts) {
  test(`${row.id}: ${row.title}`, { tag: '@regression' }, async ({ page, registeredCustomer }) => {
    const billPay = await openBillPay(page);
    await billPay.payBill(testUtilityPayee, row.amount, registeredCustomer.accountId);
    await expect(billPay.resultHeading).toBeVisible();
    await expectBalance(page, registeredCustomer.accountId, row.after);
  });
}

// Payments that ParaBank accepts today. They state the CORRECT behaviour, so they are expected
// failures. If a fix shows its message another way, check by hand before removing the marker.
const invalidPayments = [
  {
    id: 'TC-F06-04',
    defect: 'PBQ-9',
    title: 'pay one cent more than the From account balance',
    amount: '515.51',
  },
  { id: 'TC-F06-05', defect: 'PBQ-10', title: 'pay a zero amount', amount: '0.00' },
  { id: 'TC-F06-06', defect: 'PBQ-8', title: 'pay a negative amount', amount: '-10.00' },
];

for (const row of invalidPayments) {
  test(
    `${row.id} [${row.defect}]: ${row.title}`,
    { tag: '@regression', annotation: { type: 'issue', description: row.defect } },
    async ({ page, registeredCustomer }) => {
      test.fail();
      const billPay = await openBillPay(page);
      await billPay.payBill(testUtilityPayee, row.amount, registeredCustomer.accountId);

      // Wait until the page shows some outcome, before checking what is absent
      const outcome = billPay.resultPanel
        .or(billPay.errorPanel)
        .or(billPay.validationMessages)
        .filter({ visible: true })
        .first();
      await expect(outcome).toBeVisible();

      await expect(billPay.resultPanel, 'the payment must be rejected').toBeHidden();
      await expect(billPay.validationMessages.filter({ visible: true }).first()).toBeVisible();
      await expectBalance(page, registeredCustomer.accountId, '$515.50');
    },
  );
}

test(
  'TC-F06-07: enter an account number that does not match the verification',
  { tag: '@regression' },
  async ({ page, registeredCustomer }) => {
    const billPay = await openBillPay(page);
    await billPay.payBill(testUtilityPayee, '50.00', registeredCustomer.accountId, '888889');
    await expect(billPay.message('verifyAccount-mismatch')).toBeVisible();
    await expect(billPay.message('verifyAccount-mismatch')).toHaveText(
      'The account numbers do not match.',
    );
    await expect(billPay.resultPanel).toBeHidden();
    await expectBalance(page, registeredCustomer.accountId, '$515.50');
  },
);

test(
  'TC-F06-08: submit the form with all fields empty',
  { tag: '@regression' },
  async ({ page, registeredCustomer }) => {
    const billPay = await openBillPay(page);
    await billPay.sendPaymentButton.click();

    const required = [
      { name: 'name', text: 'Payee name is required.' },
      { name: 'address', text: 'Address is required.' },
      { name: 'city', text: 'City is required.' },
      { name: 'state', text: 'State is required.' },
      { name: 'zipCode', text: 'Zip Code is required.' },
      { name: 'phoneNumber', text: 'Phone number is required.' },
      { name: 'account-empty', text: 'Account number is required.' },
      { name: 'verifyAccount-empty', text: 'Account number is required.' },
      { name: 'amount-empty', text: 'The amount cannot be empty.' },
    ];
    for (const { name, text } of required) {
      await expect(billPay.message(name)).toBeVisible();
      await expect(billPay.message(name)).toHaveText(text);
    }
    await expect(billPay.resultPanel).toBeHidden();
    await expectBalance(page, registeredCustomer.accountId, '$515.50');
  },
);

test(
  'TC-F06-09: pay a non-numeric amount',
  { tag: '@regression' },
  async ({ page, registeredCustomer }) => {
    const billPay = await openBillPay(page);
    await billPay.payBill(testUtilityPayee, 'abc', registeredCustomer.accountId);
    await expect(billPay.message('amount-invalid')).toBeVisible();
    await expect(billPay.message('amount-invalid')).toHaveText('Please enter a valid amount.');
    await expect(billPay.resultPanel).toBeHidden();
    await expectBalance(page, registeredCustomer.accountId, '$515.50');
  },
);

test(
  'TC-F06-10: enter a non-numeric payee account number',
  { tag: '@regression' },
  async ({ page, registeredCustomer }) => {
    const billPay = await openBillPay(page);
    await billPay.payBill(
      { ...testUtilityPayee, accountNumber: 'abc' },
      '50.00',
      registeredCustomer.accountId,
    );
    for (const name of ['account-invalid', 'verifyAccount-invalid']) {
      await expect(billPay.message(name)).toBeVisible();
      await expect(billPay.message(name)).toHaveText('Please enter a valid number.');
    }
    await expect(billPay.resultPanel).toBeHidden();
    await expectBalance(page, registeredCustomer.accountId, '$515.50');
  },
);

test(
  'TC-F06-12: a payment appears in the account history',
  { tag: '@regression' },
  async ({ page, registeredCustomer }) => {
    const { accountId } = registeredCustomer;
    const menu = new MainMenu(page);
    const billPay = await openBillPay(page);
    await billPay.payBill(testUtilityPayee, '50.00', accountId);
    await expect(billPay.resultHeading).toBeVisible();

    await menu.openAccountsOverview();
    await new AccountsOverviewPage(page).openAccount(accountId);
    await expect(new AccountActivityPage(page).rowWithDebit('$50.00')).toContainText(
      `Bill Payment to ${testUtilityPayee.name}`,
    );

    await menu.openItem('Find Transactions');
    const findPage = new FindTransactionsPage(page);
    await findPage.findByAmount(accountId, '50.00');
    await expect(findPage.resultRows).toHaveCount(1);
    await expect(findPage.resultRows).toContainText(`Bill Payment to ${testUtilityPayee.name}`);
  },
);
