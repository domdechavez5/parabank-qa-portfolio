import { test, expect } from '../../fixtures';
import { type Page } from '@playwright/test';
import { MainMenu } from '../../pages/MainMenu';
import { RequestLoanPage } from '../../pages/RequestLoanPage';
import { AccountsOverviewPage } from '../../pages/AccountsOverviewPage';
import { AccountActivityPage } from '../../pages/AccountActivityPage';

// Same rules as the manual cases with different data: a new customer (515.50).
// How a loan should count in the Total is an open question, so approved loans check
// only the loan account and the From account.
// LIMIT of the expected failures: they wait for the result or error panel. If a fix shows its
// message another way, they would keep failing as expected, so check by hand when a fix is reported.

async function applyForLoan(
  page: Page,
  amount: string,
  downPayment: string,
  fromId: string,
): Promise<RequestLoanPage> {
  await new MainMenu(page).openItem('Request Loan');
  const loanPage = new RequestLoanPage(page);
  await loanPage.apply(amount, downPayment, fromId);
  return loanPage;
}

// Waits for an approval and returns the new loan account's number.
async function approvedAccountId(loanPage: RequestLoanPage): Promise<string> {
  await expect(loanPage.status).toHaveText('Approved');
  await expect(loanPage.newAccountLink).toHaveText(/^\d+$/);
  return (await loanPage.newAccountLink.innerText()).trim();
}

const approvedLoans = [
  {
    id: 'TC-F09-01',
    title: 'request a loan with a normal amount and down payment',
    downPayment: '100.00',
    fromAfter: '$415.50',
  },
  {
    id: 'TC-F09-05',
    title: 'use a down payment equal to the From account balance',
    downPayment: '515.50',
    fromAfter: '$0.00',
  },
];

for (const row of approvedLoans) {
  test(`${row.id}: ${row.title}`, { tag: '@regression' }, async ({ page, registeredCustomer }) => {
    const { accountId } = registeredCustomer;
    const loanPage = await applyForLoan(page, '500.00', row.downPayment, accountId);
    const loanId = await approvedAccountId(loanPage);

    await new MainMenu(page).openAccountsOverview();
    const overview = new AccountsOverviewPage(page);
    await expect(overview.accountLinks).toHaveCount(2);
    await expect(overview.balanceCell(loanId)).toHaveText('$500.00');
    await expect(overview.balanceCell(accountId)).toHaveText(row.fromAfter);
  });
}

test(
  'TC-F09-07: request a loan with a negative loan amount',
  { tag: '@regression' },
  async ({ page, registeredCustomer }) => {
    const { accountId } = registeredCustomer;
    const loanPage = await applyForLoan(page, '-500.00', '100.00', accountId);
    await expect(loanPage.status).toHaveText('Denied');
    await expect(loanPage.deniedMessage).toHaveText(
      'We cannot grant a loan in that amount with your available funds.',
    );

    await new MainMenu(page).openAccountsOverview();
    const overview = new AccountsOverviewPage(page);
    await expect(overview.accountLinks).toHaveCount(1);
    await expect(overview.balanceCell(accountId)).toHaveText('$515.50');
  },
);

// Approved today, but should not be. 415.51 is one cent above the From account, and below the total.
const wronglyApproved = [
  {
    id: 'TC-F09-04',
    defect: 'PBQ-13',
    title: 'use a down payment one cent above the From account balance',
    amount: '500.00',
    downPayment: '415.51',
  },
  {
    id: 'TC-F09-08',
    defect: 'PBQ-14',
    title: 'use a negative down payment',
    amount: '500.00',
    downPayment: '-100.00',
  },
  {
    id: 'TC-F09-10',
    defect: 'PBQ-17',
    title: 'use a down payment larger than the loan amount',
    amount: '50.00',
    downPayment: '100.00',
  },
];

for (const row of wronglyApproved) {
  test(
    `${row.id} [${row.defect}]: ${row.title}`,
    { tag: '@regression', annotation: { type: 'issue', description: row.defect } },
    async ({ page, customerWithTwoAccounts }) => {
      test.fail();
      const { accountId, secondAccountId } = customerWithTwoAccounts;
      const loanPage = await applyForLoan(page, row.amount, row.downPayment, accountId);

      const outcome = loanPage.resultPanel
        .or(loanPage.errorPanel)
        .filter({ visible: true })
        .first();
      await expect(outcome).toBeVisible();
      await expect(loanPage.approvedPanel, 'the loan must not be approved').toBeHidden();

      await new MainMenu(page).openAccountsOverview();
      const overview = new AccountsOverviewPage(page);
      await expect(overview.accountLinks).toHaveCount(2);
      await expect(overview.balanceCell(accountId)).toHaveText('$415.50');
      await expect(overview.balanceCell(secondAccountId)).toHaveText('$100.00');
    },
  );
}

// These show the generic internal error today instead of a clear message.
const badAmounts = [
  { id: 'TC-F09-09', title: 'request a loan with a zero loan amount', amount: '0.00' },
  { id: 'TC-F09-11', title: 'request a loan with a non-numeric loan amount', amount: 'abc' },
  { id: 'TC-F09-12', title: 'submit the loan request with the loan amount left empty', amount: '' },
];

for (const row of badAmounts) {
  test(
    `${row.id} [PBQ-16]: ${row.title}`,
    { tag: '@regression', annotation: { type: 'issue', description: 'PBQ-16' } },
    async ({ page, registeredCustomer }) => {
      test.fail();
      const { accountId } = registeredCustomer;
      const loanPage = await applyForLoan(page, row.amount, '100.00', accountId);

      const outcome = loanPage.resultPanel
        .or(loanPage.errorPanel)
        .filter({ visible: true })
        .first();
      await expect(outcome).toBeVisible();
      await expect(
        loanPage.errorPanel,
        'a clear message should appear, not the generic internal error',
      ).toBeHidden();

      await new MainMenu(page).openAccountsOverview();
      const overview = new AccountsOverviewPage(page);
      await expect(overview.accountLinks).toHaveCount(1);
      await expect(overview.balanceCell(accountId)).toHaveText('$515.50');
    },
  );
}

test(
  'TC-F09-14 [PBQ-18]: an approved loan is recorded in the account histories',
  { tag: '@regression', annotation: { type: 'issue', description: 'PBQ-18' } },
  async ({ page, registeredCustomer }) => {
    test.fail();
    const { accountId } = registeredCustomer;
    const loanPage = await applyForLoan(page, '500.00', '100.00', accountId);
    const loanId = await approvedAccountId(loanPage);

    const menu = new MainMenu(page);
    const overview = new AccountsOverviewPage(page);
    const activity = new AccountActivityPage(page);

    // The down payment is recorded on the From account (this part works today)
    await menu.openAccountsOverview();
    await overview.openAccount(accountId);
    await expect(activity.rowWithDebit('$100.00')).toContainText(
      `Down Payment for Loan # ${loanId}`,
    );

    // The loan account should show the 500.00 (its history is empty today)
    await menu.openAccountsOverview();
    await overview.openAccount(loanId);
    await expect(
      activity.rows.filter({ hasText: '$500.00' }),
      'the loan account history should show the 500.00',
    ).toHaveCount(1);
  },
);
