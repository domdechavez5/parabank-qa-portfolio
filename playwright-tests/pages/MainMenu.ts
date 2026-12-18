import { type Locator, type Page } from '@playwright/test';

// The menu on the left side of every page after logging in ("Account Services").
export class MainMenu {
  readonly page: Page;
  readonly menu: Locator;
  readonly accountsOverviewLink: Locator;
  readonly logOutLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.menu = this.page.locator('#leftPanel');
    this.accountsOverviewLink = this.menu.getByRole('link', { name: 'Accounts Overview' });
    this.logOutLink = this.menu.getByRole('link', { name: 'Log Out' });
  }

  async openAccountsOverview(): Promise<void> {
    await this.accountsOverviewLink.click();
  }

  async logOut(): Promise<void> {
    await this.logOutLink.click();
  }
}