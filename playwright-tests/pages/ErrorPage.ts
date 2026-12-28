import { type Locator, type Page } from '@playwright/test';

// The "Error!" panel that ParaBank shows in the right-hand part of the page,
// for example after a failed login or when a protected page is opened without a session.
export class ErrorPage {
  readonly page: Page;
  readonly panel: Locator;
  readonly heading: Locator;
  readonly message: Locator;

  constructor(page: Page) {
    this.page = page;
    this.panel = this.page.locator('#rightPanel');
    this.heading = this.panel.getByRole('heading', { name: 'Error!' });
    this.message = this.panel.locator('p.error');
  }
}
