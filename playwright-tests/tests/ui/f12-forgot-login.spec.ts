import { test, expect } from '../../fixtures';
import { type Page } from '@playwright/test';
import { johnDetails } from '../../data/lookupDetails';
import { LoginPage } from '../../pages/LoginPage';
import { LookupPage } from '../../pages/LookupPage';
import { MainMenu } from '../../pages/MainMenu';
import { ErrorPage } from '../../pages/ErrorPage';
import { AccountsOverviewPage } from '../../pages/AccountsOverviewPage';

// Automates manual test case TC-F12-02, which failed in manual testing: defect PBQ-22.
// The test states the CORRECT behaviour (the password is not displayed and the user is not
// logged in), so it fails while the defect exists. test.fail() marks that as expected: the test
// reports as passed while the defect is there, and as failed ("expected to fail, but passed")
// once it is fixed. At that point, remove the test.fail() line.
// It uses john's built-in details and changes nothing: the lookup only logs this browser in as john.
// Assumption: ParaBank was restarted, so john's details and the password demo are the baseline.
test(
  "TC-F12-02 [PBQ-22]: look up login info with another customer's details while logged out",
  { tag: '@regression', annotation: { type: 'issue', description: 'PBQ-22' } },
  async ({ page }) => {
    test.fail();

    // 1. Click Forgot login info?, fill in john's details and submit
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.openForgotLogin();

    const lookupPage = new LookupPage(page);
    await lookupPage.lookUp(johnDetails);

    // 2. Expected: the password is not displayed and the user is not logged in.
    //    Today the page shows the username and the password in plain text and logs the
    //    browser in as john (PBQ-22), so the first check fails.
    await expect(lookupPage.passwordLabel, 'the password must not be displayed').toHaveCount(0);
    await expect(
      new MainMenu(page).logOutLink,
      'the user must not be logged in after a lookup',
    ).toHaveCount(0);
  },
);

// Automates manual test case TC-F12-04.
// Reads only: nothing is sent to ParaBank's data, and no lookup succeeds.
test(
  'TC-F12-04: submit the lookup form with all fields empty',
  { tag: '@regression' },
  async ({ page }) => {
    // 1. Click Forgot login info?, leave every field empty and submit
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.openForgotLogin();

    const lookupPage = new LookupPage(page);
    await lookupPage.submit();

    // 2. Expected: a message beside each of the seven fields
    const requiredMessages = [
      { error: lookupPage.errors.firstName, message: 'First name is required.' },
      { error: lookupPage.errors.lastName, message: 'Last name is required.' },
      { error: lookupPage.errors.address, message: 'Address is required.' },
      { error: lookupPage.errors.city, message: 'City is required.' },
      { error: lookupPage.errors.state, message: 'State is required.' },
      { error: lookupPage.errors.zipCode, message: 'Zip Code is required.' },
      { error: lookupPage.errors.ssn, message: 'Social Security Number is required.' },
    ];
    for (const { error, message } of requiredMessages) {
      await expect(error).toHaveText(message);
    }

    // Nothing was found: no login information and no logged-in menu
    await expect(lookupPage.successText).toHaveCount(0);
    await expect(new MainMenu(page).logOutLink).toHaveCount(0);
  },
);

// Automates manual test case TC-F12-05.
// Reads only. The names are made up, and nothing can match, because the other fields are empty.
test(
  'TC-F12-05: submit the lookup form with only the names filled in',
  { tag: '@regression' },
  async ({ page }) => {
    // 1. Click Forgot login info?, fill in only the first and last name and submit
    const loginPage = new LoginPage(page);
    await loginPage.open();
    await loginPage.openForgotLogin();

    const lookupPage = new LookupPage(page);
    await lookupPage.lookUp({ firstName: 'Test', lastName: 'User' });

    // 2. Expected: a message beside each empty field, and none beside the two names
    await expect(lookupPage.errors.address).toHaveText('Address is required.');
    await expect(lookupPage.errors.city).toHaveText('City is required.');
    await expect(lookupPage.errors.state).toHaveText('State is required.');
    await expect(lookupPage.errors.zipCode).toHaveText('Zip Code is required.');
    await expect(lookupPage.errors.ssn).toHaveText('Social Security Number is required.');
    await expect(lookupPage.errors.firstName).toHaveCount(0);
    await expect(lookupPage.errors.lastName).toHaveCount(0);

    // The typed names stay in their fields
    await expect(lookupPage.firstNameInput).toHaveValue('Test');
    await expect(lookupPage.lastNameInput).toHaveValue('User');
    await expect(lookupPage.successText).toHaveCount(0);
  },
);

// The tests below use the registeredCustomer fixture: a new customer with its own username and
// its own SSN, left logged in. The manual preconditions say "registered and logged out", so each
// test first logs out, then opens the Forgot login info? form from the home page.
async function openLookupLoggedOut(page: Page): Promise<LookupPage> {
  await new MainMenu(page).logOut();
  const loginPage = new LoginPage(page);
  await expect(loginPage.loginPanel).toBeVisible();
  await loginPage.openForgotLogin();
  return new LookupPage(page);
}

// Automates manual test case TC-F12-01, which failed in manual testing: defect PBQ-22.
// Same rule as the manual case with different data (a unique customer, not tester01).
// The test states the CORRECT behaviour, so it fails while the defect exists (see TC-F12-02).
// The annotation puts the customer's username in the report, so it can be compared with the
// username the page displays.
test(
  'TC-F12-01 [PBQ-22]: look up login info with matching details of a registered customer',
  { tag: '@regression', annotation: { type: 'issue', description: 'PBQ-22' } },
  async ({ page, registeredCustomer }) => {
    test.fail();
    test.info().annotations.push({ type: 'customer', description: registeredCustomer.username });

    // 1. Log out, click Forgot login info?, fill in the customer's details and submit
    const lookupPage = await openLookupLoggedOut(page);
    await lookupPage.lookUp(registeredCustomer);

    // 2. Expected: the password is not displayed and the user is not logged in
    await expect(lookupPage.passwordLabel, 'the password must not be displayed').toHaveCount(0);
    await expect(
      new MainMenu(page).logOutLink,
      'the user must not be logged in after a lookup',
    ).toHaveCount(0);
  },
);

// Automates manual test case TC-F12-03. A wrong SSN is refused, which is correct behaviour.
test(
  'TC-F12-03: look up login info with a wrong SSN',
  { tag: '@regression' },
  async ({ page, registeredCustomer }) => {
    // 1. Log out, click Forgot login info?, fill in the customer's details with a wrong SSN and submit
    const lookupPage = await openLookupLoggedOut(page);
    await lookupPage.lookUp({ ...registeredCustomer, ssn: '111-11-1111' });

    // 2. Expected: a generic message that does not say which detail was wrong, and no login info
    const errorPage = new ErrorPage(page);
    await expect(errorPage.heading).toBeVisible();
    await expect(errorPage.message).toHaveText(
      'The customer information provided could not be found.',
    );
    await expect(lookupPage.passwordLabel).toHaveCount(0);
    await expect(new MainMenu(page).logOutLink).toHaveCount(0);
  },
);

// Automates manual test cases TC-F12-06 and TC-F12-07, which failed in manual testing: defect PBQ-22.
// The steps are the same; only the wrong detail differs, so one loop creates one test per row.
// The correct behaviour (assumption from the manual cases: all the details must match) is that the
// lookup fails and no login info is shown. Today the SSN alone is enough, so the tests fail.
const wrongDetails = [
  {
    id: 'TC-F12-06',
    title: 'look up login info with a correct SSN and a wrong first name',
    wrong: { firstName: 'Wrong' },
  },
  {
    id: 'TC-F12-07',
    title: 'look up login info with a correct SSN and a wrong zip code',
    wrong: { zipCode: '99999' },
  },
];

for (const row of wrongDetails) {
  test(
    `${row.id} [PBQ-22]: ${row.title}`,
    { tag: '@regression', annotation: { type: 'issue', description: 'PBQ-22' } },
    async ({ page, registeredCustomer }) => {
      test.fail();

      // 1. Log out, click Forgot login info?, fill in the customer's details with one wrong
      //    detail and submit
      const lookupPage = await openLookupLoggedOut(page);
      await lookupPage.lookUp({ ...registeredCustomer, ...row.wrong });

      // 2. Expected: the lookup fails and no login info is shown
      await expect(
        lookupPage.successText,
        'the lookup must fail when a detail does not match',
      ).toHaveCount(0);
      await expect(lookupPage.passwordLabel, 'the password must not be displayed').toHaveCount(0);
    },
  );
}

// Automates manual test case TC-F12-08, which failed in manual testing: defect PBQ-22.
// Same rule as the manual case with different data (a unique customer; the manual case used
// john's details and tester01's). The manual steps click menu links on the page after the lookup.
// The correct behaviour has no logged-in menu, so the test types the two addresses instead.
// The tables and the form exist in the page's own HTML as soon as a logged-in page opens
// (the page fills them afterwards), so a count of 0 cannot pass too early on a logged-in page.
test(
  'TC-F12-08 [PBQ-22]: check whether the user is logged in after a lookup',
  { tag: '@regression', annotation: { type: 'issue', description: 'PBQ-22' } },
  async ({ page, registeredCustomer }) => {
    test.fail();

    // 1. Log out, look up the customer's login info, then open Accounts Overview without logging in
    const lookupPage = await openLookupLoggedOut(page);
    await lookupPage.lookUp(registeredCustomer);

    const overview = new AccountsOverviewPage(page);
    await page.goto('overview.htm');

    // 2. Expected: no account is available without a password
    await expect(
      overview.accountTable,
      'Accounts Overview must not be shown without a login',
    ).toHaveCount(0);

    // 3. Open Update Contact Info the same way. Expected: no personal details are shown
    await page.goto('updateprofile.htm');
    await expect(
      page.locator('[id="customer.firstName"]'),
      'personal details must not be shown without a login',
    ).toHaveCount(0);
  },
);
