import { test, expect } from '../../fixtures';
import { newCustomer } from '../../data/customers';
import { LoginPage } from '../../pages/LoginPage';
import { RegisterPage } from '../../pages/RegisterPage';
import { MainMenu } from '../../pages/MainMenu';
import { AccountsOverviewPage } from '../../pages/AccountsOverviewPage';
import { AccountDetailsPage } from '../../pages/AccountDetailsPage';

// Automates manual test case TC-F01-01 (test-cases/parabank-test-cases.csv).
// Same rule as the manual case with different data: the username is unique
// (the manual case used tester01) and the account number is read from the page
// (the manual case recorded 13566). The test never touches john's data.
// The opening balance comes from the Init. Balance default on the Admin Page.
test('TC-F01-01: register a new customer with valid details', { tag: '@smoke' }, async ({ page }) => {
  // 1. Open the registration form from the home page and register a new customer
  const customer = newCustomer();
  const loginPage = new LoginPage(page);
  await loginPage.open();
  await loginPage.openRegistration();

  const registerPage = new RegisterPage(page);
  await registerPage.register(customer);

  // 2. Expected: a welcome message and the success note, and the new user is logged in
  await expect(registerPage.welcomeFor(customer.username)).toBeVisible();
  await expect(registerPage.successMessage).toBeVisible();

  // 3. Accounts Overview lists exactly one account with the opening balance
  const menu = new MainMenu(page);
  await menu.openAccountsOverview();

  const overview = new AccountsOverviewPage(page);
  await expect(overview.accountLinks).toHaveCount(1);
  const accountId = (await overview.accountLinks.first().innerText()).trim();
  expect(accountId).toMatch(/^\d+$/);

  const row = overview.accountRow(accountId);
  await expect(row.locator('td').nth(1)).toHaveText('$515.50');
  await expect(row.locator('td').nth(2)).toHaveText('$515.50');
  await expect(overview.totalBalance).toHaveText('$515.50');

  // 4. Account Details shows the account type and the same amounts
  await overview.openAccount(accountId);
  const details = new AccountDetailsPage(page);
  await expect(details.accountNumber).toHaveText(accountId);
  await expect(details.accountType).toHaveText('CHECKING');
  await expect(details.balance).toHaveText('$515.50');
  await expect(details.availableBalance).toHaveText('$515.50');
});

// Automates manual test case TC-F01-08.
// The fixture registers a new customer before the test starts and leaves that
// customer logged in. Same rule as the manual case with different data
// (a unique username, and the account number read from the page).
test('TC-F01-08: log in again as a newly registered user', { tag: '@smoke' }, async ({ page, registeredCustomer }) => {
  // 1. Log out, as in the manual steps
  const menu = new MainMenu(page);
  await menu.logOut();

  const loginPage = new LoginPage(page);
  await expect(loginPage.loginPanel).toBeVisible();

  // 2. Log in again with the new username and password
  await loginPage.login(registeredCustomer.username, registeredCustomer.password);

  // 3. Expected: login succeeds and the new customer's Accounts Overview opens,
  //    with the same single account and its opening balance
  await expect(page).toHaveURL(/overview\.htm/);

  const overview = new AccountsOverviewPage(page);
  await expect(overview.accountLinks).toHaveCount(1);
  await expect(overview.accountLinks.first()).toHaveText(registeredCustomer.accountId);
  await expect(
    overview.accountRow(registeredCustomer.accountId).locator('td').nth(1)
  ).toHaveText('$515.50');
});