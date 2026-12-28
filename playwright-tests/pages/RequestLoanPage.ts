import { type Locator, type Page } from '@playwright/test';

// The Apply for a Loan page: a form, and a result panel or an error panel that replaces it.
export class RequestLoanPage {
  readonly page: Page;
  readonly form: Locator;
  readonly amountInput: Locator;
  readonly downPaymentInput: Locator;
  readonly fromAccountSelect: Locator;
  readonly applyButton: Locator;
  readonly resultPanel: Locator;
  readonly status: Locator;
  readonly approvedPanel: Locator;
  readonly newAccountLink: Locator;
  readonly deniedMessage: Locator;
  readonly errorPanel: Locator;

  constructor(page: Page) {
    this.page = page;
    this.form = this.page.locator('#requestLoanForm');
    this.amountInput = this.form.locator('#amount');
    this.downPaymentInput = this.form.locator('#downPayment');
    this.fromAccountSelect = this.form.locator('#fromAccountId');
    this.applyButton = this.form.getByRole('button', { name: 'Apply Now' });

    this.resultPanel = this.page.locator('#requestLoanResult');
    this.status = this.page.locator('#loanStatus');
    this.approvedPanel = this.page.locator('#loanRequestApproved');
    this.newAccountLink = this.page.locator('#newAccountId');
    this.deniedMessage = this.page.locator('#loanRequestDenied p.error');
    this.errorPanel = this.page.locator('#requestLoanError');
  }

  // Amounts are text, so tests can type things like "abc" or leave them empty.
  async apply(amount: string, downPayment: string, fromAccountId: string): Promise<void> {
    await this.fromAccountSelect.selectOption({ label: fromAccountId });
    await this.amountInput.fill(amount);
    await this.downPaymentInput.fill(downPayment);
    await this.applyButton.click();
  }
}
