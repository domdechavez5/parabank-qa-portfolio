import { type Locator, type Page } from '@playwright/test';

// The menu on the left side of every page after logging in ("Account Services").
export class MainMenu {
  readonly page: Page;
  readonly menu: Locator;
  readonly welcomeText: Locator;
  readonly openNewAccountLink: Locator;
  readonly accountsOverviewLink: Locator;
  readonly transferFundsLink: Locator;
  readonly billPayLink: Locator;
  readonly logOutLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.menu = this.page.locator('#leftPanel');
    // The line at the top of the menu: "Welcome" followed by the customer's name
    this.welcomeText = this.menu.locator('.smallText');
    this.openNewAccountLink = this.menu.getByRole('link', { name: 'Open New Account' });
    this.accountsOverviewLink = this.menu.getByRole('link', { name: 'Accounts Overview' });
    this.transferFundsLink = this.menu.getByRole('link', { name: 'Transfer Funds' });
    this.billPayLink = this.menu.getByRole('link', { name: 'Bill Pay' });
    this.logOutLink = this.menu.getByRole('link', { name: 'Log Out' });
  }

  // Clicks any entry of the menu by the name it shows, for example "Update Contact Info".
  async openItem(name: string): Promise<void> {
    await this.menu.getByRole('link', { name, exact: true }).click();
  }

  async openNewAccount(): Promise<void> {
    await this.openNewAccountLink.click();
  }

  async openAccountsOverview(): Promise<void> {
    await this.accountsOverviewLink.click();
  }

  async openTransferFunds(): Promise<void> {
    await this.transferFundsLink.click();
  }

  async openBillPay(): Promise<void> {
    await this.billPayLink.click();
  }

  async logOut(): Promise<void> {
    await this.logOutLink.click();
  }
}
