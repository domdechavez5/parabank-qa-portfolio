import { type Locator, type Page } from '@playwright/test';

// The Transfer Funds page: a form, and a result panel or an error panel that replaces it.
export class TransferFundsPage {
  readonly page: Page;
  readonly form: Locator;
  readonly amountInput: Locator;
  readonly fromAccountSelect: Locator;
  readonly toAccountSelect: Locator;
  readonly transferButton: Locator;
  readonly resultPanel: Locator;
  readonly resultHeading: Locator;
  readonly errorPanel: Locator;

  constructor(page: Page) {
    this.page = page;
    this.form = this.page.locator('#transferForm');
    this.amountInput = this.form.locator('#amount');
    this.fromAccountSelect = this.form.locator('#fromAccountId');
    this.toAccountSelect = this.form.locator('#toAccountId');
    this.transferButton = this.form.getByRole('button', { name: 'Transfer' });

    this.resultPanel = this.page.locator('#showResult');
    this.resultHeading = this.resultPanel.getByRole('heading', { name: 'Transfer Complete!' });
    this.errorPanel = this.page.locator('#showError');
  }

  // Types the amount, chooses both accounts and clicks Transfer.
  // The amount is text, not a number, so that later tests can type things like
  // "abc" or "10.001". The page preselects the first account in both lists, so
  // both accounts are always chosen explicitly.
  async transfer(amount: string, fromAccountId: string, toAccountId: string): Promise<void> {
    await this.amountInput.fill(amount);
    await this.fromAccountSelect.selectOption({ label: fromAccountId });
    await this.toAccountSelect.selectOption({ label: toAccountId });
    await this.transferButton.click();
  }
}