import { test, expect } from '@playwright/test';
import { johnDetails } from '../../data/lookupDetails';
import { LoginPage } from '../../pages/LoginPage';
import { LookupPage } from '../../pages/LookupPage';
import { MainMenu } from '../../pages/MainMenu';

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
      'the user must not be logged in after a lookup'
    ).toHaveCount(0);
  }
);

// Automates manual test case TC-F12-04.
// Reads only: nothing is sent to ParaBank's data, and no lookup succeeds.
test('TC-F12-04: submit the lookup form with all fields empty', { tag: '@regression' }, async ({ page }) => {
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
});

// Automates manual test case TC-F12-05.
// Reads only. The names are made up, and nothing can match, because the other fields are empty.
test('TC-F12-05: submit the lookup form with only the names filled in', { tag: '@regression' }, async ({ page }) => {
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
});