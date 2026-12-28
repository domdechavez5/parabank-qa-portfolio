import { test as base, expect } from '@playwright/test';
import { newCustomer, type Customer } from '../data/customers';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { MainMenu } from '../pages/MainMenu';
import { AccountsOverviewPage } from '../pages/AccountsOverviewPage';
import { OpenAccountPage } from '../pages/OpenAccountPage';

// A customer who has been registered, with the account number read from the page.
type RegisteredCustomer = Customer & { accountId: string };

// The same customer after a second account has been opened.
type CustomerWithTwoAccounts = RegisteredCustomer & { secondAccountId: string };

type Fixtures = {
  registeredCustomer: RegisteredCustomer;
  customerWithTwoAccounts: CustomerWithTwoAccounts;
};

// "test" is Playwright's test function with our own fixtures added.
// Tests that need a fixture import test from this file, not from @playwright/test.
export const test = base.extend<Fixtures>({
  // Registers a new customer through the browser, and leaves that customer
  // logged in on the Accounts Overview page. Every test that asks for
  // "registeredCustomer" gets its own customer with its own unique username.
  registeredCustomer: async ({ page }, use) => {
    const customer = newCustomer();

    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.openRegistration();

    const registerPage = new RegisterPage(page);
    await registerPage.register(customer);
    await expect(registerPage.successMessage).toBeVisible();

    // A new customer has exactly one account. Read its number from the page.
    await new MainMenu(page).openAccountsOverview();
    const overview = new AccountsOverviewPage(page);
    await expect(overview.accountLinks).toHaveCount(1);
    const accountId = (await overview.accountLinks.first().innerText()).trim();

    // Everything above is the setup. "use" hands the customer to the test,
    // and the test runs while this function waits at this line.
    await use({ ...customer, accountId });
  },

  // A fixture built on another fixture: because it lists registeredCustomer,
  // Playwright runs that one first. It then opens a second CHECKING account,
  // funded with 100.00 from the first one (the deposit moves, it is not created).
  // With the default opening balance of 515.50 the accounts then hold:
  //   first account (accountId): 415.50, second account (secondAccountId): 100.00,
  //   total: 515.50.
  // The customer is left logged in.
  customerWithTwoAccounts: async ({ page, registeredCustomer }, use) => {
    const menu = new MainMenu(page);
    await menu.openNewAccount();

    const openAccountPage = new OpenAccountPage(page);
    await openAccountPage.openAccount('CHECKING', registeredCustomer.accountId);
    await expect(openAccountPage.resultHeading).toBeVisible();
    await expect(openAccountPage.newAccountLink).toHaveText(/^\d+$/);
    const secondAccountId = (await openAccountPage.newAccountLink.innerText()).trim();

    await use({ ...registeredCustomer, secondAccountId });
  },
});

export { expect };
