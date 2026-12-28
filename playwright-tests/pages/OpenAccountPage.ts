import { type Locator, type Page } from '@playwright/test';

// The Open New Account page: a form, and a result panel that replaces it.
export class OpenAccountPage {
  readonly page: Page;
  readonly form: Locator;
  readonly accountTypeSelect: Locator;
  readonly fundingAccountSelect: Locator;
  readonly openButton: Locator;
  readonly resultPanel: Locator;
  readonly resultHeading: Locator;
  readonly newAccountLink: Locator;
  readonly errorPanel: Locator;

  constructor(page: Page) {
    this.page = page;
    this.form = this.page.locator('#openAccountForm');
    this.accountTypeSelect = this.form.locator('#type');
    this.fundingAccountSelect = this.form.locator('#fromAccountId');
    this.openButton = this.form.getByRole('button', { name: 'Open New Account' });

    this.resultPanel = this.page.locator('#openAccountResult');
    this.resultHeading = this.resultPanel.getByRole('heading', { name: 'Account Opened!' });
    // The page fills in the new account number after the result panel appears
    this.newAccountLink = this.page.locator('#newAccountId');
    this.errorPanel = this.page.locator('#openAccountError');
  }

  // Chooses the account type and the funding account, then clicks Open New Account.
  // The funding list is filled by the page after it opens, and selectOption waits
  // until the account number is in that list.
  async openAccount(accountType: 'CHECKING' | 'SAVINGS', fundingAccountId: string): Promise<void> {
    await this.accountTypeSelect.selectOption({ label: accountType });
    await this.fundingAccountSelect.selectOption({ label: fundingAccountId });
    await this.openButton.click();
  }
}
