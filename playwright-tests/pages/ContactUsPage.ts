import { type Locator, type Page } from '@playwright/test';
import { type ContactMessage } from '../data/contactMessages';

// The Customer Care page: a form with four fields, replaced by a thank-you text after it is sent.
export class ContactUsPage {
  readonly page: Page;
  readonly panel: Locator;
  readonly heading: Locator;
  readonly form: Locator;
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly phoneInput: Locator;
  readonly messageInput: Locator;
  readonly sendButton: Locator;
  readonly thankYou: Locator;
  readonly representativeNote: Locator;
  // The message beside each field. It exists only while the field has an error.
  readonly errors: { name: Locator; email: Locator; phone: Locator; message: Locator };

  constructor(page: Page) {
    this.page = page;
    this.panel = this.page.locator('#rightPanel');
    this.heading = this.panel.getByRole('heading', { name: 'Customer Care' });

    this.form = this.page.locator('#contactForm');
    this.nameInput = this.form.locator('#name');
    this.emailInput = this.form.locator('#email');
    this.phoneInput = this.form.locator('#phone');
    this.messageInput = this.form.locator('#message');
    this.sendButton = this.form.getByRole('button', { name: 'Send to Customer Care' });

    // The ids of the messages contain a dot, so [id="..."] is used
    this.errors = {
      name: this.form.locator('[id="name.errors"]'),
      email: this.form.locator('[id="email.errors"]'),
      phone: this.form.locator('[id="phone.errors"]'),
      message: this.form.locator('[id="message.errors"]'),
    };

    // On the page that replaces the form after a successful submission
    this.thankYou = this.panel.getByText('Thank you', { exact: false });
    this.representativeNote = this.panel.getByText(
      'A Customer Care Representative will be contacting you.',
    );
  }

  // Opens the page the way the manual steps do: from the home page, with the "contact" link
  // in the header. (exact: true, so the "Contact Us" link in the footer does not match.)
  async open(): Promise<void> {
    await this.page.goto('index.htm');
    await this.page.getByRole('link', { name: 'contact', exact: true }).click();
  }

  // Fills in the four fields and clicks Send to Customer Care.
  async send(message: ContactMessage): Promise<void> {
    await this.nameInput.fill(message.name);
    await this.emailInput.fill(message.email);
    await this.phoneInput.fill(message.phone);
    await this.messageInput.fill(message.message);
    await this.sendButton.click();
  }
}
