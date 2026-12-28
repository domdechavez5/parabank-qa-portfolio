import { type Locator, type Page } from '@playwright/test';
import { profileFields, type ProfileDetails, type ProfileField } from '../data/profiles';

// The fields that show a "... is required." message. Phone # has none (it is optional).
type RequiredField = 'firstName' | 'lastName' | 'address' | 'city' | 'state' | 'zipCode';

// The Update Profile page: a form, and a result panel that replaces it after a valid update.
// The page fills the form with the customer's own values after it opens, and it checks and
// sends the form by script, without reloading.
export class UpdateProfilePage {
  readonly page: Page;
  readonly formPanel: Locator;
  readonly inputs: Record<ProfileField, Locator>;
  readonly updateButton: Locator;
  // The message beside each required field. It is always in the page, and shown or hidden.
  readonly errors: Record<RequiredField, Locator>;
  readonly resultPanel: Locator;
  readonly resultHeading: Locator;
  readonly errorPanel: Locator;

  constructor(page: Page) {
    this.page = page;
    this.formPanel = this.page.locator('#updateProfileForm');

    // The ids of these fields contain a dot, so [id="..."] is used instead of #...
    const input = (fieldId: string): Locator => this.formPanel.locator(`[id="${fieldId}"]`);
    this.inputs = {
      firstName: input('customer.firstName'),
      lastName: input('customer.lastName'),
      address: input('customer.address.street'),
      city: input('customer.address.city'),
      state: input('customer.address.state'),
      zipCode: input('customer.address.zipCode'),
      phone: input('customer.phoneNumber'),
    };
    this.updateButton = this.formPanel.getByRole('button', { name: 'Update Profile' });

    this.errors = {
      firstName: this.formPanel.locator('#firstName-error'),
      lastName: this.formPanel.locator('#lastName-error'),
      address: this.formPanel.locator('#street-error'),
      city: this.formPanel.locator('#city-error'),
      state: this.formPanel.locator('#state-error'),
      zipCode: this.formPanel.locator('#zipCode-error'),
    };

    this.resultPanel = this.page.locator('#updateProfileResult');
    this.resultHeading = this.resultPanel.getByRole('heading', { name: 'Profile Updated' });
    this.errorPanel = this.page.locator('#updateProfileError');
  }

  // Types the given values. Fields that are not given are left as they are.
  // An empty text clears the field.
  async fill(details: Partial<ProfileDetails>): Promise<void> {
    for (const field of profileFields) {
      const value = details[field];
      if (value !== undefined) {
        await this.inputs[field].fill(value);
      }
    }
  }

  // Clicks Update Profile and waits until the network is quiet, so the page has finished
  // checking and sending the form. A check that something is ABSENT would otherwise be able
  // to pass before the outcome appears. Where the page finds an empty field it sends nothing,
  // and the network is quiet at once.
  async submit(): Promise<void> {
    await this.updateButton.click();
    await this.page.waitForLoadState('networkidle');
  }
}
