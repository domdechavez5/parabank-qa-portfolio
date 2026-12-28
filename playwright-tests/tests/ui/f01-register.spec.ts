import { test, expect } from '../../fixtures';
import { newCustomer } from '../../data/customers';
import { LoginPage } from '../../pages/LoginPage';
import { RegisterPage } from '../../pages/RegisterPage';
import { MainMenu } from '../../pages/MainMenu';
import { AccountsOverviewPage } from '../../pages/AccountsOverviewPage';
import { AccountDetailsPage } from '../../pages/AccountDetailsPage';
import { ErrorPage } from '../../pages/ErrorPage';
import { TransferFundsPage } from '../../pages/TransferFundsPage';
import { BillPayPage } from '../../pages/BillPayPage';

// Automates manual test case TC-F01-01 (test-cases/parabank-test-cases.csv).
// Same rule as the manual case with different data: the username is unique
// (the manual case used tester01) and the account number is read from the page
// (the manual case recorded 13566). The test never touches john's data.
// The opening balance comes from the Init. Balance default on the Admin Page.
test(
  'TC-F01-01: register a new customer with valid details',
  { tag: '@smoke' },
  async ({ page }) => {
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
  },
);

// Automates manual test case TC-F01-08.
// The fixture registers a new customer before the test starts and leaves that
// customer logged in. Same rule as the manual case with different data
// (a unique username, and the account number read from the page).
test(
  'TC-F01-08: log in again as a newly registered user',
  { tag: '@smoke' },
  async ({ page, registeredCustomer }) => {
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
    await expect(overview.accountRow(registeredCustomer.accountId).locator('td').nth(1)).toHaveText(
      '$515.50',
    );
  },
);

// Automates manual test case TC-F01-02.
// Reads john's data only: the registration is rejected, so nothing is created or changed.
// Same details as TC-F01-01 except the username, which is john's.
// Assumption: ParaBank was restarted, so john / demo has the baseline data.
test(
  'TC-F01-02: register with a username that already exists',
  { tag: '@regression' },
  async ({ page }) => {
    const customer = { ...newCustomer(), username: 'john' };

    // 1. Open the registration form and submit it with the username john
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.openRegistration();

    const registerPage = new RegisterPage(page);
    await registerPage.register(customer);

    // 2. Expected: rejected, with a message beside the Username field.
    //    The two password fields are cleared, and there is no success message.
    await expect(registerPage.errors.username).toHaveText('This username already exists.');
    await expect(registerPage.passwordInput).toHaveValue('');
    await expect(registerPage.confirmPasswordInput).toHaveValue('');
    await expect(registerPage.successMessage).toHaveCount(0);

    // 3. john can still log in with the original password, and his data is unchanged
    await loginPage.login('john', 'demo');
    await expect(page).toHaveURL(/overview\.htm/);

    const overview = new AccountsOverviewPage(page);
    await expect(overview.accountLinks).toHaveCount(11);
    await expect(overview.totalBalance).toHaveText('$1692.67');
  },
);

// Automates manual test case TC-F01-03.
// The registration is rejected, so nothing is created. Same details as TC-F01-01
// except that the confirmation differs from the password.
test(
  'TC-F01-03: register with a password and confirmation that do not match',
  { tag: '@regression' },
  async ({ page }) => {
    const customer = newCustomer();

    // 1. Open the registration form and submit it with a different confirmation
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.openRegistration();

    const registerPage = new RegisterPage(page);
    await registerPage.register(customer, 'Test1235');

    // 2. Expected: rejected, with a message beside the Confirm field, and both password fields cleared
    await expect(registerPage.errors.confirm).toHaveText('Passwords did not match.');
    await expect(registerPage.passwordInput).toHaveValue('');
    await expect(registerPage.confirmPasswordInput).toHaveValue('');
    await expect(registerPage.successMessage).toHaveCount(0);

    // 3. No user was created: logging in with that username and password fails.
    //    The login panel is also on the registration page, so the test uses it from there.
    await loginPage.login(customer.username, customer.password);
    const errorPage = new ErrorPage(page);
    await expect(errorPage.message).toHaveText('The username and password could not be verified.');
  },
);

// Automates manual test case TC-F01-04.
// The registration is rejected, so nothing is created. All fields are left empty.
test(
  'TC-F01-04: submit the registration form with all fields empty',
  { tag: '@regression' },
  async ({ page }) => {
    // 1. Open the registration form and click Register without typing anything
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.openRegistration();

    const registerPage = new RegisterPage(page);
    await registerPage.registerButton.click();

    // 2. Expected: a message beside every required field
    const requiredMessages = [
      { error: registerPage.errors.firstName, message: 'First name is required.' },
      { error: registerPage.errors.lastName, message: 'Last name is required.' },
      { error: registerPage.errors.address, message: 'Address is required.' },
      { error: registerPage.errors.city, message: 'City is required.' },
      { error: registerPage.errors.state, message: 'State is required.' },
      { error: registerPage.errors.zipCode, message: 'Zip Code is required.' },
      { error: registerPage.errors.ssn, message: 'Social Security Number is required.' },
      { error: registerPage.errors.username, message: 'Username is required.' },
      { error: registerPage.errors.password, message: 'Password is required.' },
      { error: registerPage.errors.confirm, message: 'Password confirmation is required.' },
    ];
    for (const { error, message } of requiredMessages) {
      await expect(error).toHaveText(message);
    }

    // 3. Phone # shows no message, because it is optional (the manual case found this with a
    //    follow-up probe: the form was accepted with every field filled except Phone #)
    await expect(registerPage.errors.phone).toHaveCount(0);

    // No success message: no user was created
    await expect(registerPage.successMessage).toHaveCount(0);
  },
);

// Automates manual test cases TC-F01-05, TC-F01-06 and TC-F01-07, which failed in manual testing:
// defect PBQ-21. The steps are the same; only the field with the invalid value differs, so one loop
// creates one test per row. The tests state the CORRECT behaviour (an invalid value is rejected with
// a message about the format beside the field, and no user is created), so they fail while the defect
// exists. test.fail() marks that as expected: the tests report as passed while the defect is there,
// and as failed ("expected to fail, but passed") once it is fixed. At that point, remove the line.
// Today ParaBank accepts the value and creates a customer. The data is made up and every customer has
// its own username, so nothing collides.
// LIMIT: no format message exists today, so its element is a guess: the same place as the
// "... is required." messages, the id of the field plus ".errors". If a fix shows the message
// somewhere else, this test would keep failing as expected and hide the fix. So when a fix is
// reported, check by hand first, then correct the locator here.
const invalidFormats = [
  {
    id: 'TC-F01-05',
    title: 'register with an SSN that is not in a valid format',
    field: 'ssn' as const,
    label: 'SSN',
  },
  {
    id: 'TC-F01-06',
    title: 'register with a phone number that is not in a valid format',
    field: 'phone' as const,
    label: 'phone number',
  },
  {
    id: 'TC-F01-07',
    title: 'register with a zip code that is not in a valid format',
    field: 'zipCode' as const,
    label: 'zip code',
  },
];

for (const row of invalidFormats) {
  test(
    `${row.id} [PBQ-21]: ${row.title}`,
    { tag: '@regression', annotation: { type: 'issue', description: 'PBQ-21' } },
    async ({ page }) => {
      test.fail();

      // 1. Open the registration form and submit it with abc in one field, and valid values elsewhere
      const customer = { ...newCustomer(), [row.field]: 'abc' };
      const loginPage = new LoginPage(page);
      await loginPage.open();
      await loginPage.openRegistration();

      const registerPage = new RegisterPage(page);
      await registerPage.register(customer);

      // 2. Expected: rejected, with a message about the format beside the field. This is checked
      //    first, because the message appears only on a rejected form. It fails today: no message
      //    appears and the customer is created (PBQ-21).
      await expect(
        registerPage.errors[row.field],
        `a message about the ${row.label} format should appear beside the field`,
      ).toBeVisible();
      await expect(
        registerPage.successMessage,
        `registration with an invalid ${row.label} must be rejected`,
      ).toHaveCount(0);

      // 3. No user was created: logging in with that username and password fails
      await loginPage.login(customer.username, customer.password);
      await expect(new ErrorPage(page).message).toHaveText(
        'The username and password could not be verified.',
      );
    },
  );
}

// Automates manual test case TC-F01-09.
// Same rule as the manual case with different data: the new customer comes from the fixture (the
// manual case registered tester01) and the account number is read from the page (the manual case
// recorded 13566). The rule: a new customer sees only their own account, and none of john's.
test(
  'TC-F01-09: check that a new user sees only their own accounts',
  { tag: '@regression' },
  async ({ page, registeredCustomer }) => {
    const menu = new MainMenu(page);
    const overview = new AccountsOverviewPage(page);

    // 1. Accounts Overview: only the new customer's account, with the opening balance as the total.
    //    The count is checked first, because it waits until the table has been filled.
    await menu.openAccountsOverview();
    await expect(overview.accountLinks).toHaveCount(1);
    await expect(overview.accountLinks.first()).toHaveText(registeredCustomer.accountId);
    await expect(overview.totalBalance).toHaveText('$515.50');
    await expect(overview.accountRow('13122')).toHaveCount(0);

    // 2. Transfer Funds: both account lists contain only the new customer's account.
    //    toHaveText with a list checks the whole list of options, and waits until the page has filled it.
    await menu.openTransferFunds();
    const transferPage = new TransferFundsPage(page);
    await expect(transferPage.fromAccountSelect.locator('option')).toHaveText([
      registeredCustomer.accountId,
    ]);
    await expect(transferPage.toAccountSelect.locator('option')).toHaveText([
      registeredCustomer.accountId,
    ]);

    // 3. Bill Pay: the From account list contains only the new customer's account
    await menu.openBillPay();
    const billPayPage = new BillPayPage(page);
    await expect(billPayPage.fromAccountSelect.locator('option')).toHaveText([
      registeredCustomer.accountId,
    ]);
  },
);
