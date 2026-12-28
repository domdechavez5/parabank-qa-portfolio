import { type Locator, type Page } from '@playwright/test';
import { type Payee } from '../data/payees';

// The Bill Payment Service page: a form, and a result panel or an error panel that replaces it.
export class BillPayPage {
  readonly page: Page;
  readonly form: Locator;
  readonly payeeNameInput: Locator;
  readonly addressInput: Locator;
  readonly cityInput: Locator;
  readonly stateInput: Locator;
  readonly zipCodeInput: Locator;
  readonly phoneInput: Locator;
  readonly accountNumberInput: Locator;
  readonly verifyAccountInput: Locator;
  readonly amountInput: Locator;
  readonly fromAccountSelect: Locator;
  readonly sendPaymentButton: Locator;
  readonly resultPanel: Locator;
  readonly resultHeading: Locator;
  readonly errorPanel: Locator;
  // All the validation messages. They are always in the page, and shown or hidden.
  readonly validationMessages: Locator;

  constructor(page: Page) {
    this.page = page;
    this.form = this.page.locator('#billpayForm');

    // Found by name: the phone field's id changes on every page load
    this.payeeNameInput = this.form.locator('input[name="payee.name"]');
    this.addressInput = this.form.locator('input[name="payee.address.street"]');
    this.cityInput = this.form.locator('input[name="payee.address.city"]');
    this.stateInput = this.form.locator('input[name="payee.address.state"]');
    this.zipCodeInput = this.form.locator('input[name="payee.address.zipCode"]');
    this.phoneInput = this.form.locator('input[name="payee.phoneNumber"]');
    this.accountNumberInput = this.form.locator('input[name="payee.accountNumber"]');
    this.verifyAccountInput = this.form.locator('input[name="verifyAccount"]');
    this.amountInput = this.form.locator('input[name="amount"]');
    this.fromAccountSelect = this.form.locator('select[name="fromAccountId"]');
    this.sendPaymentButton = this.form.getByRole('button', { name: 'Send Payment' });

    this.resultPanel = this.page.locator('#billpayResult');
    this.resultHeading = this.resultPanel.getByRole('heading', { name: 'Bill Payment Complete' });
    this.errorPanel = this.page.locator('#billpayError');
    this.validationMessages = this.form.locator('span.error');
  }

  // One validation message, by the last part of its id, for example "account-empty".
  message(name: string): Locator {
    return this.form.locator(`#validationModel-${name}`);
  }

  // Fills in the payee, the amount and the From account, and clicks Send Payment.
  async payBill(
    payee: Payee,
    amount: string,
    fromAccountId: string,
    verifyAccountNumber: string = payee.accountNumber,
  ): Promise<void> {
    await this.payeeNameInput.fill(payee.name);
    await this.addressInput.fill(payee.address);
    await this.cityInput.fill(payee.city);
    await this.stateInput.fill(payee.state);
    await this.zipCodeInput.fill(payee.zipCode);
    await this.phoneInput.fill(payee.phone);
    await this.accountNumberInput.fill(payee.accountNumber);
    await this.verifyAccountInput.fill(verifyAccountNumber);
    await this.amountInput.fill(amount);
    await this.fromAccountSelect.selectOption({ label: fromAccountId });
    await this.sendPaymentButton.click();
  }
}
