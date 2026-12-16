import { expect, type Page } from '@playwright/test';

// All details are made up. Only the username changes, so that every test run
// (and every browser project running at the same time) registers a different user.
export type NewUser = {
  firstName: string;
  lastName: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  phone: string;
  ssn: string;
  username: string;
  password: string;
};

// Builds the details of a new customer with a unique username such as "pwlx3k9a2b7q".
export function newUser(): NewUser {
  const unique = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  return {
    firstName: 'Test',
    lastName: 'User',
    address: '2 Test Ave',
    city: 'Testville',
    state: 'CA',
    zipCode: '90210',
    phone: '555-0101',
    ssn: '000-00-0000',
    username: `pw${unique}`,
    password: 'Test1234',
  };
}

// Opens the Register form, fills it in and clicks Register.
// It does not check the result: the test that calls it does that.
export async function submitRegistration(page: Page, user: NewUser): Promise<void> {
  await page.goto('index.htm');
  await page.locator('#loginPanel').getByRole('link', { name: 'Register' }).click();

  // These field ids contain a dot, so the locator uses [id="..."] instead of #...
  await expect(page.locator('[id="customer.firstName"]')).toBeVisible();
  await page.locator('[id="customer.firstName"]').fill(user.firstName);
  await page.locator('[id="customer.lastName"]').fill(user.lastName);
  await page.locator('[id="customer.address.street"]').fill(user.address);
  await page.locator('[id="customer.address.city"]').fill(user.city);
  await page.locator('[id="customer.address.state"]').fill(user.state);
  await page.locator('[id="customer.address.zipCode"]').fill(user.zipCode);
  await page.locator('[id="customer.phoneNumber"]').fill(user.phone);
  await page.locator('[id="customer.ssn"]').fill(user.ssn);
  await page.locator('[id="customer.username"]').fill(user.username);
  await page.locator('[id="customer.password"]').fill(user.password);
  await page.locator('[id="repeatedPassword"]').fill(user.password);

  await page.getByRole('button', { name: 'Register' }).click();
}

// Opens Accounts Overview from the menu and returns the account number of a user
// who has exactly one account (a new customer). It fails if there is not exactly one.
export async function openOverviewAndGetOnlyAccountId(page: Page): Promise<string> {
  await page.locator('#leftPanel').getByRole('link', { name: 'Accounts Overview' }).click();
  await expect(page).toHaveURL(/overview\.htm/);

  // The page fills the table after it opens, so wait for the account link.
  const accountLinks = page.locator('#accountTable tbody tr a');
  await expect(accountLinks).toHaveCount(1);
  return (await accountLinks.first().innerText()).trim();
}

// Registers a new customer, waits for the success message, and returns the
// user's details together with the account number read from the page.
// The new user is logged in when this function ends.
export async function registerUser(page: Page): Promise<NewUser & { accountId: string }> {
  const user = newUser();
  await submitRegistration(page, user);
  await expect(page.getByText('Your account was created successfully')).toBeVisible();
  const accountId = await openOverviewAndGetOnlyAccountId(page);
  return { ...user, accountId };
}