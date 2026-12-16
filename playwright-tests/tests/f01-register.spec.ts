import { test, expect } from '@playwright/test';
import { loginAs } from './helpers/login';
import {
  newUser,
  submitRegistration,
  openOverviewAndGetOnlyAccountId,
  registerUser,
} from './helpers/register';

// These tests create their own customer and never touch john's data.
// They differ from the manual cases in two ways: the username is unique
// (not tester01), and the account number is read from the page (not 13566).
// The 515.50 opening balance is ParaBank's Init. Balance default on the Admin Page.

// Automates manual test case TC-F01-01 (test-cases/parabank-test-cases.csv).
test('TC-F01-01: register a new customer with valid details', async ({ page }) => {
  const user = newUser();
  await submitRegistration(page, user);

  // The result page, using the wording recorded in the manual case.
  await expect(page.getByText(`Welcome ${user.username}`)).toBeVisible();
  await expect(page.getByText('Your account was created successfully')).toBeVisible();

  // The new customer has one account with the opening balance.
  const accountId = await openOverviewAndGetOnlyAccountId(page);
  expect(accountId).toMatch(/^\d+$/);

  const accountRow = page.locator('#accountTable tbody tr').filter({ has: page.getByRole('link') });
  await expect(accountRow.locator('td').nth(1)).toHaveText('$515.50');
  await expect(accountRow.locator('td').nth(2)).toHaveText('$515.50');

  const totalRow = page.locator('#accountTable tbody tr').filter({ hasText: 'Total' });
  await expect(totalRow.locator('td').nth(1)).toHaveText('$515.50');

  // Account Details shows the account type.
  await page.getByRole('link', { name: accountId, exact: true }).click();
  await expect(page.locator('#accountType')).toHaveText('CHECKING');
  await expect(page.locator('#balance')).toHaveText('$515.50');
});

// Automates manual test case TC-F01-08.
test('TC-F01-08: log in again as a newly registered user', async ({ page }) => {
  const user = await registerUser(page);

  // Log out from the menu and check that the login panel is back.
  await page.locator('#leftPanel').getByRole('link', { name: 'Log Out' }).click();
  await expect(page.locator('#loginPanel')).toBeVisible();

  // Log in again with the new username and password.
  await loginAs(page, user.username, user.password);

  // The same single account is listed, with the opening balance.
  const accountId = await openOverviewAndGetOnlyAccountId(page);
  expect(accountId).toBe(user.accountId);
  const accountRow = page.locator('#accountTable tbody tr').filter({ has: page.getByRole('link') });
  await expect(accountRow.locator('td').nth(1)).toHaveText('$515.50');
});

// Automates manual test case TC-F01-09.
test('TC-F01-09: a new user sees only their own accounts', async ({ page }) => {
  const user = await registerUser(page);

  // Accounts Overview: only the new account, and none of john's.
  // (registerUser already waited until the table showed exactly one account.)
  await expect(page.locator('#accountTable').getByRole('link', { name: '13122', exact: true })).toHaveCount(0);

  // Transfer Funds: both dropdowns list only the new account.
  await page.locator('#leftPanel').getByRole('link', { name: 'Transfer Funds' }).click();
  await expect(page.locator('#fromAccountId option')).toHaveText([user.accountId]);
  await expect(page.locator('#toAccountId option')).toHaveText([user.accountId]);

  // Bill Pay: the From dropdown lists only the new account.
  await page.locator('#leftPanel').getByRole('link', { name: 'Bill Pay' }).click();
  await expect(page.locator('select[name="fromAccountId"] option')).toHaveText([user.accountId]);
});