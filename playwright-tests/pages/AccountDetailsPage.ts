import { type Locator, type Page } from '@playwright/test';

// The Account Details part of the page that opens when an account number is clicked.
// The page fills these cells after it opens, so tests check them with expect, which waits.
export class AccountDetailsPage {
  readonly page: Page;
  readonly accountNumber: Locator;
  readonly accountType: Locator;
  readonly balance: Locator;
  readonly availableBalance: Locator;

  constructor(page: Page) {
    this.page = page;
    this.accountNumber = this.page.locator('#accountId');
    this.accountType = this.page.locator('#accountType');
    this.balance = this.page.locator('#balance');
    this.availableBalance = this.page.locator('#availableBalance');
  }
}
