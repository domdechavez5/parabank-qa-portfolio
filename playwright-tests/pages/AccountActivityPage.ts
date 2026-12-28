import { type Locator, type Page } from '@playwright/test';

// The Account Activity part of the page that opens when an account number is clicked.
export class AccountActivityPage {
  readonly page: Page;
  readonly filterForm: Locator;
  readonly monthSelect: Locator;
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
    this.monthSelect = this.filterForm.locator('#month');
    this.typeSelect = this.filterForm.locator('#transactionType');
    this.goButton = this.filterForm.getByRole('button', { name: 'Go' });
    this.transactionTable = this.page.locator('#transactionTable');
    // Cells of a row: date, transaction (a link), debit, credit
    this.rows = this.transactionTable.locator('tbody tr');
    this.rowsWithDebit = this.rows.filter({
      has: this.page.locator('td:nth-child(3)', { hasText: /\S/ }),
    });
    this.rowsWithCredit = this.rows.filter({
      has: this.page.locator('td:nth-child(4)', { hasText: /\S/ }),
    });
    this.noTransactionsMessage = this.page.locator('#noTransactions');
  }

  rowWithDebit(amount: string): Locator {
    return this.rows.filter({ has: this.page.locator('td:nth-child(3)', { hasText: amount }) });
  }

  rowWithCredit(amount: string): Locator {
    return this.rows.filter({ has: this.page.locator('td:nth-child(4)', { hasText: amount }) });
  }

  async filterByType(type: 'All' | 'Credit' | 'Debit'): Promise<void> {
    await this.typeSelect.selectOption({ label: type });
    await this.goButton.click();
  }

  // Chooses a month (or All), clicks Go and waits for that month's answer.
  async filterByPeriod(period: string): Promise<void> {
    await this.monthSelect.selectOption({ label: period });
    const answered = this.page.waitForResponse(
      (response) => response.url().includes(`/month/${period}/`),
      { timeout: 10000 },
    );
    await this.goButton.click();
    await answered;
  }
}
