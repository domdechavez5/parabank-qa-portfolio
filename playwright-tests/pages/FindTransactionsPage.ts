import { type Locator, type Page } from '@playwright/test';

// The Find Transactions page: an account list, several ways to search, and a result table.
// The page searches by script, without reloading.
export class FindTransactionsPage {
  readonly page: Page;
  readonly accountSelect: Locator;
  readonly transactionIdInput: Locator;
  readonly findByIdButton: Locator;
  readonly dateInput: Locator;
  readonly findByDateButton: Locator;
  readonly amountInput: Locator;
  readonly findByAmountButton: Locator;
  readonly transactionIdError: Locator;
  readonly dateError: Locator;
  readonly amountError: Locator;
  readonly resultPanel: Locator;
  readonly resultRows: Locator;
  readonly errorPanel: Locator;

  constructor(page: Page) {
    this.page = page;
    this.accountSelect = this.page.locator('#accountId');
    this.transactionIdInput = this.page.locator('#transactionId');
    // All the search buttons show the same text, so they are found by their ids
    this.findByIdButton = this.page.locator('#findById');
    this.dateInput = this.page.locator('#transactionDate');
    this.findByDateButton = this.page.locator('#findByDate');
    this.amountInput = this.page.locator('#amount');
    this.findByAmountButton = this.page.locator('#findByAmount');
    this.transactionIdError = this.page.locator('#transactionIdError');
    this.dateError = this.page.locator('#transactionDateError');
    this.amountError = this.page.locator('#amountError');
    this.resultPanel = this.page.locator('#resultContainer');
    this.resultRows = this.page.locator('#transactionBody tr');
    this.errorPanel = this.page.locator('#errorContainer');
  }

  async findById(accountId: string, transactionId: string): Promise<void> {
    await this.accountSelect.selectOption({ label: accountId });
    await this.transactionIdInput.fill(transactionId);
    await this.clickAndWait(this.findByIdButton);
  }

  async findByDate(accountId: string, date: string): Promise<void> {
    await this.accountSelect.selectOption({ label: accountId });
    await this.dateInput.fill(date);
    await this.clickAndWait(this.findByDateButton);
  }

  async findByAmount(accountId: string, amount: string): Promise<void> {
    await this.accountSelect.selectOption({ label: accountId });
    await this.amountInput.fill(amount);
    await this.clickAndWait(this.findByAmountButton);
  }

  // Clicks a search button and waits for the server's answer (10 seconds at most).
  private async clickAndWait(button: Locator): Promise<void> {
    const answered = this.page.waitForResponse(
      (response) => response.url().includes('services_proxy'),
      { timeout: 10000 }
    );
    await button.click();
    await answered;
  }
}