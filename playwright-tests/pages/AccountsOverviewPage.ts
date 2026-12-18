import { type Locator, type Page } from '@playwright/test';

export class AccountsOverviewPage {
  readonly page: Page;
  readonly accountTable: Locator;
  readonly accountLinks: Locator;
  readonly accountRows: Locator;
  readonly totalRow: Locator;
  readonly totalBalance: Locator;

  constructor(page: Page) {
    this.page = page;
    this.accountTable = this.page.locator('#accountTable');

    const rows = this.accountTable.locator('tbody tr');
    // Every account row has a link in its first cell. The Total row has none.
    this.accountLinks = this.accountTable.locator('tbody tr a');
    this.accountRows = rows.filter({ has: this.page.getByRole('link') });
    this.totalRow = rows.filter({ hasText: 'Total' });
    // The Balance is the second cell of a row.
    this.totalBalance = this.totalRow.locator('td').nth(1);
  }

  // The text of every account's Balance cell, for example ["-$2300.00", "$10.45", ...].
  // The page fills its table after it opens, so the test must first wait for the
  // rows with an expect, and only then call this.
  async balanceTexts(): Promise<string[]> {
    return this.accountRows.locator('td:nth-child(2)').allTextContents();
  }

  // The text of the Total cell, for example "$1692.67".
  async totalBalanceText(): Promise<string> {
    return (await this.totalBalance.innerText()).trim();
  }
}