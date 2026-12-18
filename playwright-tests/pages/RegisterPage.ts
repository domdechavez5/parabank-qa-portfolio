import { type Locator, type Page } from '@playwright/test';
import { type Customer } from '../data/customers';

// The registration form ("Signing up is easy!") and the page that follows it.
export class RegisterPage {
  readonly page: Page;
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly addressInput: Locator;
  readonly cityInput: Locator;
  readonly stateInput: Locator;
  readonly zipCodeInput: Locator;
  readonly phoneInput: Locator;
  readonly ssnInput: Locator;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly confirmPasswordInput: Locator;
  readonly registerButton: Locator;
  readonly successMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    const form = this.page.locator('#customerForm');

    // The ids of these fields contain a dot, so [id="..."] is used instead of #...
    this.firstNameInput = form.locator('[id="customer.firstName"]');
    this.lastNameInput = form.locator('[id="customer.lastName"]');
    this.addressInput = form.locator('[id="customer.address.street"]');
    this.cityInput = form.locator('[id="customer.address.city"]');
    this.stateInput = form.locator('[id="customer.address.state"]');
    this.zipCodeInput = form.locator('[id="customer.address.zipCode"]');
    this.phoneInput = form.locator('[id="customer.phoneNumber"]');
    this.ssnInput = form.locator('[id="customer.ssn"]');
    this.usernameInput = form.locator('[id="customer.username"]');
    this.passwordInput = form.locator('[id="customer.password"]');
    this.confirmPasswordInput = form.locator('[id="repeatedPassword"]');
    this.registerButton = form.getByRole('button', { name: 'Register' });

    // On the page that replaces the form after a successful registration
    this.successMessage = this.page.getByText('Your account was created successfully');
  }

  // The "Welcome <username>" text shown after registering.
  welcomeFor(username: string): Locator {
    return this.page.getByText(`Welcome ${username}`);
  }

  // Fills in the whole form (the password is typed twice) and clicks Register.
  async register(customer: Customer): Promise<void> {
    await this.firstNameInput.fill(customer.firstName);
    await this.lastNameInput.fill(customer.lastName);
    await this.addressInput.fill(customer.address);
    await this.cityInput.fill(customer.city);
    await this.stateInput.fill(customer.state);
    await this.zipCodeInput.fill(customer.zipCode);
    await this.phoneInput.fill(customer.phone);
    await this.ssnInput.fill(customer.ssn);
    await this.usernameInput.fill(customer.username);
    await this.passwordInput.fill(customer.password);
    await this.confirmPasswordInput.fill(customer.password);
    await this.registerButton.click();
  }
}