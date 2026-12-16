import { expect, type Page } from '@playwright/test';

// Logs in through the login panel on the home page and waits until
// Accounts Overview has opened. It is for tests that need a logged-in user
// but are not testing login itself (TC-F02-01 keeps its own visible steps).
// "export" lets other files import this function.
export async function loginAs(page: Page, username: string, password: string): Promise<void> {
  await page.goto('index.htm');
  await page.locator('input[name="username"]').fill(username);
  await page.locator('input[name="password"]').fill(password);
  await page.getByRole('button', { name: 'Log In' }).click();
  await expect(page).toHaveURL(/overview\.htm/);
}