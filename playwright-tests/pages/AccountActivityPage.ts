import { type Locator, type Page } from '@playwright/test';

// The Account Activity part of the page that opens when an account number is clicked.
// The page fills the table after it opens, so tests check it with expect, which waits.
export class AccountActivityPage {
  readonly page: Page;
  readonly transactionTable: Locator;
  readonly rows: Locator;
  readonly noTransactionsMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.transactionTable = this.page.locator('#transactionTable');
    this.rows = this.transactionTable.locator('tbody tr');
    this.noTransactionsMessage = this.page.locator('#noTransactions');
  }

  // The row whose Debit cell (the third cell) shows the given amount, for example "$0.00".
  // The cells of a row are: date, transaction (a link), debit, credit.
  rowWithDebit(amount: string): Locator {
    return this.rows.filter({
      has: this.page.locator('td:nth-child(3)', { hasText: amount }),
    });
  }
}