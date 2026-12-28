import { type Locator, type Page } from '@playwright/test';
import { type LookupDetails } from '../data/lookupDetails';

// The fields that can show an error message beside them.
type LookupField = 'firstName' | 'lastName' | 'address' | 'city' | 'state' | 'zipCode' | 'ssn';

// The Customer Lookup page ("Forgot login info?"): a form, and a result that replaces the
// right-hand panel when the details are found.
export class LookupPage {
  readonly page: Page;
  readonly panel: Locator;
  readonly form: Locator;
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly addressInput: Locator;
  readonly cityInput: Locator;
  readonly stateInput: Locator;
  readonly zipCodeInput: Locator;
  readonly ssnInput: Locator;
  readonly findButton: Locator;
  // The message beside each field. It exists only while the field has an error.
  readonly errors: Record<LookupField, Locator>;
  readonly successText: Locator;
  readonly usernameLabel: Locator;
  readonly passwordLabel: Locator;

  constructor(page: Page) {
    this.page = page;
    this.panel = this.page.locator('#rightPanel');
    this.form = this.page.locator('#lookupForm');

    // The ids of some fields contain a dot, so [id="..."] is used instead of #...
    this.firstNameInput = this.form.locator('#firstName');
    this.lastNameInput = this.form.locator('#lastName');
    this.addressInput = this.form.locator('[id="address.street"]');
    this.cityInput = this.form.locator('[id="address.city"]');
    this.stateInput = this.form.locator('[id="address.state"]');
    this.zipCodeInput = this.form.locator('[id="address.zipCode"]');
    this.ssnInput = this.form.locator('#ssn');
    this.findButton = this.form.getByRole('button', { name: 'Find My Login Info' });

    // The message beside a field has the id of the field plus ".errors"
    const error = (fieldId: string): Locator => this.form.locator(`[id="${fieldId}.errors"]`);
    this.errors = {
      firstName: error('firstName'),
      lastName: error('lastName'),
      address: error('address.street'),
      city: error('address.city'),
      state: error('address.state'),
      zipCode: error('address.zipCode'),
      ssn: error('ssn'),
    };

    // What the page shows when the details are found: a sentence, then the username and the
    // password, each in bold with its label
    this.successText = this.panel.getByText('Your login information was located successfully.');
    this.usernameLabel = this.panel.locator('b', { hasText: 'Username' });
    this.passwordLabel = this.panel.locator('b', { hasText: 'Password' });
  }

  // Types the given details. Fields that are not given are left as they are (empty).
  async fill(details: Partial<LookupDetails>): Promise<void> {
    if (details.firstName !== undefined) await this.firstNameInput.fill(details.firstName);
    if (details.lastName !== undefined) await this.lastNameInput.fill(details.lastName);
    if (details.address !== undefined) await this.addressInput.fill(details.address);
    if (details.city !== undefined) await this.cityInput.fill(details.city);
    if (details.state !== undefined) await this.stateInput.fill(details.state);
    if (details.zipCode !== undefined) await this.zipCodeInput.fill(details.zipCode);
    if (details.ssn !== undefined) await this.ssnInput.fill(details.ssn);
  }

  // Clicks Find My Login Info and waits for the server's answer to the form. A check that
  // something is ABSENT would otherwise be able to pass on the old page, before the answer arrives.
  async submit(): Promise<void> {
    const answered = this.page.waitForResponse(
      (response) => response.url().includes('lookup.htm') && response.request().method() === 'POST',
    );
    await this.findButton.click();
    await answered;
  }

  // Types the given details and submits the form.
  async lookUp(details: Partial<LookupDetails>): Promise<void> {
    await this.fill(details);
    await this.submit();
  }
}
