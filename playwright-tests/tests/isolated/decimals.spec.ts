import { test, expect } from '../../fixtures';
import { type Page } from '@playwright/test';
import { testUtilityPayee } from '../../data/payees';
import { MainMenu } from '../../pages/MainMenu';
import { TransferFundsPage } from '../../pages/TransferFundsPage';
import { BillPayPage } from '../../pages/BillPayPage';
import { RequestLoanPage } from '../../pages/RequestLoanPage';
import { AccountsOverviewPage } from '../../pages/AccountsOverviewPage';

// These break ParaBank pages until it is restarted. Run with: npm run test:isolated
// Each states the CORRECT behaviour: the amount is rejected, and the site keeps working
// with unchanged balances. The wording of a rejection message is not checked.

// Opens Accounts Overview and checks that it still works and nothing has changed.
async function expectSiteWorking(page: Page, balances: Record<string, string>): Promise<void> {
  await new MainMenu(page).openAccountsOverview();
  const overview = new AccountsOverviewPage(page);
  await expect(overview.accountLinks, 'the rest of the site must keep working').toHaveCount(
    Object.keys(balances).length,
  );
  for (const [accountId, amount] of Object.entries(balances)) {
    await expect(overview.balanceCell(accountId)).toHaveText(amount);
  }
}

test(
  'TC-F05-07 [PBQ-5]: transfer an amount with more than two decimal places',
  { tag: '@isolated', annotation: { type: 'issue', description: 'PBQ-5' } },
  async ({ page, customerWithTwoAccounts }) => {
    test.fail();
    const { accountId, secondAccountId } = customerWithTwoAccounts;
    await new MainMenu(page).openTransferFunds();
    const transferPage = new TransferFundsPage(page);
    await transferPage.transfer('10.001', accountId, secondAccountId);

    const outcome = transferPage.resultPanel
      .or(transferPage.errorPanel)
      .or(transferPage.validationMessages)
      .filter({ visible: true })
      .first();
    await expect(outcome).toBeVisible();
    await expect.soft(transferPage.resultPanel, 'the amount must be rejected').toBeHidden();

    await expectSiteWorking(page, { [accountId]: '$415.50', [secondAccountId]: '$100.00' });
  },
);

test(
  'TC-F06-11 [PBQ-11]: pay an amount with more than two decimal places',
  { tag: '@isolated', annotation: { type: 'issue', description: 'PBQ-11' } },
  async ({ page, registeredCustomer }) => {
    test.fail();
    const { accountId } = registeredCustomer;
    await new MainMenu(page).openBillPay();
    const billPay = new BillPayPage(page);
    await billPay.payBill(testUtilityPayee, '10.001', accountId);

    const outcome = billPay.resultPanel
      .or(billPay.errorPanel)
      .or(billPay.validationMessages)
      .filter({ visible: true })
      .first();
    await expect(outcome).toBeVisible();
    await expect.soft(billPay.resultPanel, 'the amount must be rejected').toBeHidden();

    await expectSiteWorking(page, { [accountId]: '$515.50' });
  },
);

test(
  'TC-F09-13 [PBQ-15]: request a loan with more than two decimal places',
  { tag: '@isolated', annotation: { type: 'issue', description: 'PBQ-15' } },
  async ({ page, registeredCustomer }) => {
    test.fail();
    const { accountId } = registeredCustomer;
    await new MainMenu(page).openItem('Request Loan');
    const loanPage = new RequestLoanPage(page);
    await loanPage.apply('500.001', '100.00', accountId);

    const outcome = loanPage.resultPanel.or(loanPage.errorPanel).filter({ visible: true }).first();
    await expect(outcome).toBeVisible();
    await expect.soft(loanPage.approvedPanel, 'the loan must not be approved').toBeHidden();

    await expectSiteWorking(page, { [accountId]: '$515.50' });
  },
);
