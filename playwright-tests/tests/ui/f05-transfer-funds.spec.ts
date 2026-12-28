import { test, expect } from '../../fixtures';
import { MainMenu } from '../../pages/MainMenu';
import { TransferFundsPage } from '../../pages/TransferFundsPage';
import { AccountsOverviewPage } from '../../pages/AccountsOverviewPage';
import { AccountActivityPage } from '../../pages/AccountActivityPage';
import { FindTransactionsPage } from '../../pages/FindTransactionsPage';

// All tests use their own customer: the first account holds 415.50, the second 100.00,
// total 515.50. Same rules as the manual cases with different data.

test(
  'TC-F05-01: transfer a normal amount between two accounts',
  { tag: '@smoke' },
  async ({ page, customerWithTwoAccounts }) => {
    const fromId = customerWithTwoAccounts.accountId;
    const toId = customerWithTwoAccounts.secondAccountId;
    const menu = new MainMenu(page);
    await menu.openTransferFunds();

    const transferPage = new TransferFundsPage(page);
    await transferPage.transfer('100.00', fromId, toId);
    await expect(transferPage.resultHeading).toBeVisible();
    await expect(transferPage.resultPanel).toContainText(
      `$100.00 has been transferred from account #${fromId} to account #${toId}.`,
    );

    await menu.openAccountsOverview();
    const overview = new AccountsOverviewPage(page);
    await expect(overview.accountLinks).toHaveCount(2);
    await expect(overview.balanceCell(fromId)).toHaveText('$315.50');
    await expect(overview.balanceCell(toId)).toHaveText('$200.00');
    await expect(overview.totalBalance).toHaveText('$515.50');
  },
);

// TC-F05-02 and TC-F05-03: valid boundary amounts
const validAmounts = [
  {
    id: 'TC-F05-02',
    title: 'transfer the smallest valid amount',
    amount: '0.01',
    from: '$415.49',
    to: '$100.01',
  },
  {
    id: 'TC-F05-03',
    title: 'transfer exactly the full balance of the From account',
    amount: '415.50',
    from: '$0.00',
    to: '$515.50',
  },
];

for (const row of validAmounts) {
  test(
    `${row.id}: ${row.title}`,
    { tag: '@regression' },
    async ({ page, customerWithTwoAccounts }) => {
      const { accountId, secondAccountId } = customerWithTwoAccounts;
      const menu = new MainMenu(page);
      await menu.openTransferFunds();

      const transferPage = new TransferFundsPage(page);
      await transferPage.transfer(row.amount, accountId, secondAccountId);
      await expect(transferPage.resultHeading).toBeVisible();

      await menu.openAccountsOverview();
      const overview = new AccountsOverviewPage(page);
      await expect(overview.balanceCell(accountId)).toHaveText(row.from);
      await expect(overview.balanceCell(secondAccountId)).toHaveText(row.to);
      await expect(overview.totalBalance).toHaveText('$515.50');
    },
  );
}

// Invalid transfers that ParaBank accepts or answers badly. They state the CORRECT behaviour
// (no confirmation, a clear message, no balance change), so they are expected failures.
// TC-F05-10 is stricter than the manual case, which also allowed "no effect on the balance";
// it failed there because the transfer was accepted and recorded.
const invalidTransfers = [
  {
    id: 'TC-F05-04',
    defect: 'PBQ-4',
    title: 'transfer one cent more than the From account balance',
    amount: '415.51',
    sameAccount: false,
  },
  {
    id: 'TC-F05-05',
    defect: 'PBQ-7',
    title: 'transfer a zero amount',
    amount: '0.00',
    sameAccount: false,
  },
  {
    id: 'TC-F05-06',
    defect: 'PBQ-3',
    title: 'transfer a negative amount',
    amount: '-10.00',
    sameAccount: false,
  },
  {
    id: 'TC-F05-08',
    defect: 'PBQ-6',
    title: 'transfer a non-numeric amount',
    amount: 'abc',
    sameAccount: false,
  },
  {
    id: 'TC-F05-09',
    defect: 'PBQ-6',
    title: 'transfer with the amount field left empty',
    amount: '',
    sameAccount: false,
  },
  {
    id: 'TC-F05-10',
    defect: 'PBQ-7',
    title: 'transfer from an account to the same account',
    amount: '100.00',
    sameAccount: true,
  },
];

for (const row of invalidTransfers) {
  test(
    `${row.id} [${row.defect}]: ${row.title}`,
    { tag: '@regression', annotation: { type: 'issue', description: row.defect } },
    async ({ page, customerWithTwoAccounts }) => {
      test.fail();
      const { accountId, secondAccountId } = customerWithTwoAccounts;
      const menu = new MainMenu(page);
      await menu.openTransferFunds();

      const transferPage = new TransferFundsPage(page);
      await transferPage.transfer(
        row.amount,
        accountId,
        row.sameAccount ? accountId : secondAccountId,
      );

      // Wait until the page shows some outcome, before checking what is absent
      const outcome = transferPage.resultPanel
        .or(transferPage.errorPanel)
        .or(transferPage.validationMessages)
        .filter({ visible: true })
        .first();
      await expect(outcome).toBeVisible();

      await expect(transferPage.resultPanel, 'the transfer must be rejected').toBeHidden();
      await expect(
        transferPage.validationMessages.filter({ visible: true }).first(),
        'a clear validation message should appear',
      ).toBeVisible();

      await menu.openAccountsOverview();
      const overview = new AccountsOverviewPage(page);
      await expect(overview.balanceCell(accountId)).toHaveText('$415.50');
      await expect(overview.balanceCell(secondAccountId)).toHaveText('$100.00');
      await expect(overview.totalBalance).toHaveText('$515.50');
    },
  );
}

// The amount is 25.00 because the first account already has a 100.00 debit
// (the deposit that opened the second account).
test(
  "TC-F05-11: a transfer appears in both accounts' history",
  { tag: '@regression' },
  async ({ page, customerWithTwoAccounts }) => {
    const { accountId, secondAccountId } = customerWithTwoAccounts;
    const menu = new MainMenu(page);
    await menu.openTransferFunds();
    const transferPage = new TransferFundsPage(page);
    await transferPage.transfer('25.00', accountId, secondAccountId);
    await expect(transferPage.resultHeading).toBeVisible();

    const overview = new AccountsOverviewPage(page);
    const activity = new AccountActivityPage(page);

    await menu.openAccountsOverview();
    await overview.openAccount(accountId);
    await expect(activity.rowWithDebit('$25.00')).toContainText('Funds Transfer Sent');

    await menu.openAccountsOverview();
    await overview.openAccount(secondAccountId);
    await expect(activity.rowWithCredit('$25.00')).toContainText('Funds Transfer Received');

    const findPage = new FindTransactionsPage(page);
    await menu.openItem('Find Transactions');
    await findPage.findByAmount(accountId, '25.00');
    await expect(findPage.resultRows).toHaveCount(1);
    await expect(findPage.resultRows).toContainText('Funds Transfer Sent');

    await menu.openItem('Find Transactions');
    await findPage.findByAmount(secondAccountId, '25.00');
    await expect(findPage.resultRows).toHaveCount(1);
    await expect(findPage.resultRows).toContainText('Funds Transfer Received');
  },
);
