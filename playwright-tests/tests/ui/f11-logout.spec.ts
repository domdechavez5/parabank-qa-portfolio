import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { AccountsOverviewPage } from '../../pages/AccountsOverviewPage';
import { MainMenu } from '../../pages/MainMenu';
import { ErrorPage } from '../../pages/ErrorPage';

// Automates manual test case TC-F11-01 (test-cases/parabank-test-cases.csv).
// Assumption: ParaBank was restarted, so john / demo exists with the baseline data.
test('TC-F11-01: log out after logging in', { tag: '@smoke' }, async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.open();
  await loginPage.login('john', 'demo');

  // Manual step: Accounts Overview is open and shows john's accounts.
  const overview = new AccountsOverviewPage(page);
  await expect(overview.accountLinks).toHaveCount(11);

  // Click Log Out in the menu.
  const menu = new MainMenu(page);
  await menu.logOut();

  // Expected: the Home page opens with the Customer Login panel and no account data.
  await expect(loginPage.loginPanel).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Customer Login' })).toBeVisible();
  await expect(overview.accountTable).toHaveCount(0);
  await expect(page.getByText('John Smith')).toHaveCount(0);
});

// Automates manual test cases TC-F11-03, TC-F11-04 and TC-F11-05.
// The steps are the same for all three; only the page differs, so the differences are
// a table of data and one loop creates one test per row (each with its own TC ID).
// They read only: john is logged in and out, and nothing is changed.
const protectedPages = [
  {
    id: 'TC-F11-03',
    title: 'open the Accounts Overview page by its address after logging out',
    menuItem: 'Accounts Overview',
    address: 'overview.htm',
  },
  {
    id: 'TC-F11-04',
    title: 'open the Update Contact Info page by its address after logging out',
    menuItem: 'Update Contact Info',
    address: 'updateprofile.htm',
  },
  {
    id: 'TC-F11-05',
    title: 'open the Transfer Funds page by its address after logging out',
    menuItem: 'Transfer Funds',
    address: 'transfer.htm',
  },
];

for (const protectedPage of protectedPages) {
  test(`${protectedPage.id}: ${protectedPage.title}`, { tag: '@regression' }, async ({ page }) => {
    // 1. Log in as john and open the page from the menu
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.login('john', 'demo');

    const menu = new MainMenu(page);
    await menu.openItem(protectedPage.menuItem);
    await expect(page).toHaveURL(new RegExp(protectedPage.address.replace('.', '\\.')));

    // 2. Click Log Out
    await menu.logOut();
    await expect(loginPage.loginPanel).toBeVisible();

    // 3. Type the address of the page in the browser's address bar
    await page.goto(protectedPage.address);

    // 4. Expected: the page shows an error and none of john's data.
    //    The error message is what ParaBank does today (the manual case recorded it as an
    //    observation, not as a defect). The essential rule is the checks after it.
    //    The error is checked first, so the page is the error page before we check for absence.
    const errorPage = new ErrorPage(page);
    await expect(errorPage.heading).toBeVisible();
    await expect(errorPage.message).toHaveText('An internal error has occurred and has been logged.');
    await expect(errorPage.panel.locator('table, input, select')).toHaveCount(0);
    await expect(page.getByText('John Smith')).toHaveCount(0);
  });
}