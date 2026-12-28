import { type Locator, type Page } from '@playwright/test';

export class LoginPage {
  readonly page: Page;
  readonly loginPanel: Locator;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly forgotLoginLink: Locator;
  readonly registerLink: Locator;

  constructor(page: Page) {
    this.page = page;

    this.loginPanel = this.page.locator('#loginPanel');

    this.usernameInput = this.loginPanel.locator('input[name="username"]');
    this.passwordInput = this.loginPanel.locator('input[name="password"]');
    this.loginButton = this.loginPanel.getByRole('button', { name: 'Log In' });
    this.forgotLoginLink = this.loginPanel.getByRole('link', { name: 'Forgot login info?' });
    this.registerLink = this.loginPanel.getByRole('link', { name: 'Register' });
  }

  async open(): Promise<void> {
    await this.page.goto('index.htm');
  }

  async login(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }

  async openForgotLogin(): Promise<void> {
    await this.forgotLoginLink.click();
  }

  async openRegistration(): Promise<void> {
    await this.registerLink.click();
  }
}
