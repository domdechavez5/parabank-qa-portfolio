import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { MainMenu } from '../../pages/MainMenu';
import { ErrorPage } from '../../pages/ErrorPage';

// Automates manual test case TC-F02-01 (test-cases/parabank-test-cases.csv).
// Assumption: ParaBank was just restarted, so john / demo exists with the baseline data.
test('TC-F02-01: log in with the built-in user', { tag: '@smoke' }, async ({ page }) => {
  // 1. Open the home page and log in as the built-in user
  const loginPage = new LoginPage(page);
  await loginPage.open();
  await loginPage.login('john', 'demo');

  // 2. The Accounts Overview page opens
  await expect(page).toHaveURL(/overview\.htm/);
  await expect(page.getByRole('heading', { name: 'Accounts Overview' })).toBeVisible();

  // 3. It shows john's 11 accounts and the total from the manual case.
  //    The page fills the table after it opens, so these checks wait and retry
  //    (up to 5 seconds) until the rows arrive. No fixed pauses are needed.
  //    Each account row has a link in its first cell; the Total row has none.
  await expect(page.locator('#accountTable tbody tr a')).toHaveCount(11);
  await expect(page.locator('#accountTable')).toContainText('1692.67');
});

// Automates manual test case TC-F02-02.
// Reads only: a failed login changes nothing.
test('TC-F02-02: log in with a wrong password', { tag: '@regression' }, async ({ page }) => {
  // 1. Open the home page and try to log in with a wrong password
  const loginPage = new LoginPage(page);
  await loginPage.open();
  await loginPage.login('john', 'wrongpass');

  // 2. Expected: an error with the message from the manual case
  const errorPage = new ErrorPage(page);
  await expect(errorPage.heading).toBeVisible();
  await expect(errorPage.message).toHaveText('The username and password could not be verified.');

  // 3. The user stays logged out: the login panel is still there, there is no
  //    Log Out link in the menu, and no account table
  await expect(loginPage.loginPanel).toBeVisible();
  await expect(new MainMenu(page).logOutLink).toHaveCount(0);
  await expect(page.locator('#accountTable')).toHaveCount(0);
});

// Automates manual test case TC-F02-03.
// Reads only: a failed login changes nothing.
test(
  'TC-F02-03: log in with empty username and password',
  { tag: '@regression' },
  async ({ page }) => {
    // 1. Open the home page, leave both fields empty and click Log In
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.login('', '');

    // 2. Expected: an error with the message recorded when the manual case was executed
    const errorPage = new ErrorPage(page);
    await expect(errorPage.heading).toBeVisible();
    await expect(errorPage.message).toHaveText('Please enter a username and password.');

    // 3. The user stays logged out
    await expect(loginPage.loginPanel).toBeVisible();
    await expect(new MainMenu(page).logOutLink).toHaveCount(0);
    await expect(page.locator('#accountTable')).toHaveCount(0);
  },
);
