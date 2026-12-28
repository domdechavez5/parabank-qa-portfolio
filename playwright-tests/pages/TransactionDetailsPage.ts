import { type Locator, type Page } from '@playwright/test';

// The Transaction Details page, opened by clicking a transaction in Account Activity.
// It is a small table of label and value pairs. The cells have no ids, so a value is
// found through the label next to it.
export class TransactionDetailsPage {
  readonly page: Page;
  readonly panel: Locator;
  readonly heading: Locator;

  constructor(page: Page) {
    this.page = page;
    this.panel = this.page.locator('#rightPanel');
    this.heading = this.panel.getByRole('heading', { name: 'Transaction Details' });
  }

  // The value cell next to a label such as "Type:" or "Description:" (include the colon).
  valueOf(label: string): Locator {
    return this.panel
      .locator('tr', { has: this.page.getByText(label, { exact: true }) })
      .locator('td')
      .nth(1);
  }
}
