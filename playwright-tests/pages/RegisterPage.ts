import { type Locator, type Page } from '@playwright/test';
import { type Customer } from '../data/customers';

// The fields that can show an error message beside them.
type ErrorField =
  | 'firstName'
  | 'lastName'
  | 'address'
  | 'city'
  | 'state'
  | 'zipCode'
  | 'phone'
  | 'ssn'
  | 'username'
  | 'password'
  | 'confirm';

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
  // The message beside each field. Phone # has none in ParaBank (it is optional), so
  // errors.phone matches nothing, which a test can use to check that it is optional.
  readonly errors: Record<ErrorField, Locator>;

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

    // The message beside a field has the id of the field plus ".errors"
    const error = (fieldId: string): Locator => form.locator(`[id="${fieldId}.errors"]`);
    this.errors = {
      firstName: error('customer.firstName'),
      lastName: error('customer.lastName'),
      address: error('customer.address.street'),
      city: error('customer.address.city'),
      state: error('customer.address.state'),
      zipCode: error('customer.address.zipCode'),
      phone: error('customer.phoneNumber'),
      ssn: error('customer.ssn'),
      username: error('customer.username'),
      password: error('customer.password'),
      confirm: error('repeatedPassword'),
    };

    // On the page that replaces the form after a successful registration
    this.successMessage = this.page.getByText('Your account was created successfully');
  }

  // The "Welcome <username>" text shown after registering.
  welcomeFor(username: string): Locator {
    return this.page.getByText(`Welcome ${username}`);
  }

  // Fills in the whole form and clicks Register. The password is typed twice; the second
  // time is the same by default, and a test can pass a different one to make them differ.
  async register(customer: Customer, confirmPassword: string = customer.password): Promise<void> {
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
    await this.confirmPasswordInput.fill(confirmPassword);
    await this.registerButton.click();
  }
}
