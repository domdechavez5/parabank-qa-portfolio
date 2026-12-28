import { type Locator, type Page } from '@playwright/test';

// The Accounts Overview page: a table of accounts with a Total row at the bottom.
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

  // The row of one account, found by the account number in its link.
  // Its cells are: account number, balance, available amount.
  accountRow(accountId: string): Locator {
    return this.accountRows.filter({
      has: this.page.getByRole('link', { name: accountId, exact: true }),
    });
  }

  // The Balance cell of one account's row (the second cell).
  balanceCell(accountId: string): Locator {
    return this.accountRow(accountId).locator('td').nth(1);
  }

  // The Available Amount cell of one account's row (the third cell).
  availableCell(accountId: string): Locator {
    return this.accountRow(accountId).locator('td').nth(2);
  }

  // Clicks an account number to open its Account Details.
  async openAccount(accountId: string): Promise<void> {
    await this.accountTable.getByRole('link', { name: accountId, exact: true }).click();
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
