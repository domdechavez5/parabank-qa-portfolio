import { type Locator, type Page } from '@playwright/test';

// The Find Transactions page: an account list, several ways to search, and a result table.
// The page searches by script, without reloading.
export class FindTransactionsPage {
  readonly page: Page;
  readonly accountSelect: Locator;
  readonly transactionIdInput: Locator;
  readonly findByIdButton: Locator;
  readonly resultPanel: Locator;
  readonly resultRows: Locator;
  readonly errorPanel: Locator;

  constructor(page: Page) {
    this.page = page;
    this.accountSelect = this.page.locator('#accountId');
    this.transactionIdInput = this.page.locator('#transactionId');
    // All the search buttons show the same text, so they are found by their ids
    this.findByIdButton = this.page.locator('#findById');
    this.resultPanel = this.page.locator('#resultContainer');
    this.resultRows = this.page.locator('#transactionBody tr');
    this.errorPanel = this.page.locator('#errorContainer');
  }

  // Searches one account by transaction ID and waits for the server's answer.
  // The 10-second limit makes a wrong assumption about the request fail clearly, not hang.
  async findById(accountId: string, transactionId: string): Promise<void> {
    await this.accountSelect.selectOption({ label: accountId });
    await this.transactionIdInput.fill(transactionId);
    const answered = this.page.waitForResponse(
      (response) => response.url().includes('services_proxy'),
      { timeout: 10000 }
    );
    await this.findByIdButton.click();
    await answered;
  }
}