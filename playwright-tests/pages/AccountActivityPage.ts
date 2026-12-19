import { type Locator, type Page } from '@playwright/test';

// The Account Activity part of the page that opens when an account number is clicked.
// The page fills the table after it opens, so tests check it with expect, which waits.
export class AccountActivityPage {
  readonly page: Page;
  readonly filterForm: Locator;
  readonly typeSelect: Locator;
  readonly goButton: Locator;
  readonly transactionTable: Locator;
  readonly rows: Locator;
  readonly rowsWithDebit: Locator;
  readonly rowsWithCredit: Locator;
  readonly noTransactionsMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.filterForm = this.page.locator('#activityForm');
    this.typeSelect = this.filterForm.locator('#transactionType');
    this.goButton = this.filterForm.getByRole('button', { name: 'Go' });

    this.transactionTable = this.page.locator('#transactionTable');
    // The cells of a row are: date, transaction (a link), debit, credit.
    this.rows = this.transactionTable.locator('tbody tr');
    // Rows whose Debit cell (the third) or Credit cell (the fourth) shows an amount.
    // The other cell of such a row is empty.
    this.rowsWithDebit = this.rows.filter({
      has: this.page.locator('td:nth-child(3)', { hasText: /\S/ }),
    });
    this.rowsWithCredit = this.rows.filter({
      has: this.page.locator('td:nth-child(4)', { hasText: /\S/ }),
    });
    this.noTransactionsMessage = this.page.locator('#noTransactions');
  }

  // The row whose Debit cell shows the given amount, for example "$0.00".
  rowWithDebit(amount: string): Locator {
    return this.rows.filter({
      has: this.page.locator('td:nth-child(3)', { hasText: amount }),
    });
  }

  // The row whose Credit cell shows the given amount, for example "$1000.00".
  rowWithCredit(amount: string): Locator {
    return this.rows.filter({
      has: this.page.locator('td:nth-child(4)', { hasText: amount }),
    });
  }

  // Chooses a transaction type in the filter and clicks Go. The page then refills the table.
  async filterByType(type: 'All' | 'Credit' | 'Debit'): Promise<void> {
    await this.typeSelect.selectOption({ label: type });
    await this.goButton.click();
  }
}