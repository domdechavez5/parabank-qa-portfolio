import { test as base, expect } from '@playwright/test';
import { newCustomer, type Customer } from '../data/customers';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { MainMenu } from '../pages/MainMenu';
import { AccountsOverviewPage } from '../pages/AccountsOverviewPage';

// A customer who has been registered, with the account number read from the page.
type RegisteredCustomer = Customer & { accountId: string };

type Fixtures = {
  registeredCustomer: RegisteredCustomer;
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
});

export { expect };