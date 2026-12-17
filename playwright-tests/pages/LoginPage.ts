import { type Locator, type Page } from '@playwright/test';

export class LoginPage {
  readonly page: Page;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;

  constructor(page: Page) {
    this.page = page;

    const loginPanel = this.page.locator('#loginPanel');

    this.usernameInput = loginPanel.locator('input[name="username"]');
    this.passwordInput = loginPanel.locator('input[name="password"]');
    this.loginButton = loginPanel.getByRole('button', { name: 'Log In' });
  }

  async open(): Promise<void> {
    await this.page.goto('index.htm');
  }

  async login(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }
}