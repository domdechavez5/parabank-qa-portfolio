import { test, expect } from '../../fixtures';
import { profileFields, profileOf, updatedProfile, type ProfileDetails } from '../../data/profiles';
import { LoginPage } from '../../pages/LoginPage';
import { MainMenu } from '../../pages/MainMenu';
import { UpdateProfilePage } from '../../pages/UpdateProfilePage';

// All five tests use the registeredCustomer fixture (a new customer, left logged in) and never
// touch john's data. Same rule as the manual cases with different data: the manual cases changed
// john's details and started from "restarted to baseline"; here the customer is new.

// Checks every field of the form against the given values. The page fills the form after it opens,
// so these checks wait until the values appear, which also proves the page has loaded.
async function expectFormValues(
  profile: UpdateProfilePage,
  details: ProfileDetails,
): Promise<void> {
  for (const field of profileFields) {
    await expect(profile.inputs[field], `the ${field} field`).toHaveValue(details[field]);
  }
}

// Automates manual test case TC-F08-01 (test-cases/parabank-test-cases.csv).
// The manual run also saw that the Welcome line keeps the old name until the next login
// (observation EO-18). The intended behaviour is unknown, so this test does not check it.
test(
  'TC-F08-01: update the contact details with valid values',
  { tag: '@regression' },
  async ({ page, registeredCustomer }) => {
    const menu = new MainMenu(page);
    const profile = new UpdateProfilePage(page);

    // 1. Click Update Contact Info, replace the values and submit
    await menu.openItem('Update Contact Info');
    await expectFormValues(profile, profileOf(registeredCustomer));
    await profile.fill(updatedProfile);
    await profile.submit();

    // 2. Expected: a confirmation, and the form is replaced
    await expect(profile.resultHeading).toBeVisible();
    await expect(profile.resultPanel).toContainText(
      'Your updated address and phone number have been added to the system.',
    );
    await expect(profile.formPanel).toBeHidden();

    // 3. Click Update Contact Info again: the form shows the new values
    await menu.openItem('Update Contact Info');
    await expectFormValues(profile, updatedProfile);
  },
);

// Automates manual test case TC-F08-02.
// The update is rejected by the page itself, so nothing is sent. Phone # is optional.
test(
  'TC-F08-02: update the contact details with all fields empty',
  { tag: '@regression' },
  async ({ page, registeredCustomer }) => {
    const menu = new MainMenu(page);
    const profile = new UpdateProfilePage(page);

    // 1. Click Update Contact Info, clear all the fields and submit
    await menu.openItem('Update Contact Info');
    await expectFormValues(profile, profileOf(registeredCustomer));
    await profile.fill({
      firstName: '',
      lastName: '',
      address: '',
      city: '',
      state: '',
      zipCode: '',
      phone: '',
    });
    await profile.submit();

    // 2. Expected: a message beside every required field
    const requiredMessages = [
      { error: profile.errors.firstName, message: 'First name is required.' },
      { error: profile.errors.lastName, message: 'Last name is required.' },
      { error: profile.errors.address, message: 'Address is required.' },
      { error: profile.errors.city, message: 'City is required.' },
      { error: profile.errors.state, message: 'State is required.' },
      { error: profile.errors.zipCode, message: 'Zip Code is required.' },
    ];
    for (const { error, message } of requiredMessages) {
      await expect(error).toBeVisible();
      await expect(error).toHaveText(message);
    }

    // Phone # shows no message (it is optional): exactly six messages are visible
    await expect(profile.formPanel.locator('span.error:visible')).toHaveCount(6);
    await expect(profile.resultPanel).toBeHidden();

    // 3. The stored details have not changed: reopen the page and the customer's own values are there
    await menu.openItem('Update Contact Info');
    await expectFormValues(profile, profileOf(registeredCustomer));
  },
);

// Automates manual test cases TC-F08-03 and TC-F08-04, which failed in manual testing: defect PBQ-21.
// The steps are the same; only the field with the invalid value differs, so one loop creates one
// test per row. The tests state the CORRECT behaviour (an invalid value is rejected and the stored
// value does not change), so they fail while the defect exists. test.fail() marks that as expected:
// the tests report as passed while the defect is there, and as failed ("expected to fail, but
// passed") once it is fixed. At that point, remove the test.fail() line.
// They do not check the wording of a format message, because none exists today.
const invalidValues = [
  {
    id: 'TC-F08-03',
    title: 'update the phone number with an invalid value',
    field: 'phone' as const,
    value: 'abc',
    rejection: 'an invalid phone number must be rejected, so "Profile Updated" must not appear',
  },
  {
    id: 'TC-F08-04',
    title: 'update the zip code with an invalid value',
    field: 'zipCode' as const,
    value: 'abc',
    rejection: 'an invalid zip code must be rejected, so "Profile Updated" must not appear',
  },
];

for (const row of invalidValues) {
  test(
    `${row.id} [PBQ-21]: ${row.title}`,
    { tag: '@regression', annotation: { type: 'issue', description: 'PBQ-21' } },
    async ({ page, registeredCustomer }) => {
      test.fail();

      const menu = new MainMenu(page);
      const profile = new UpdateProfilePage(page);

      // 1. Click Update Contact Info, replace one value with an invalid one and submit
      await menu.openItem('Update Contact Info');
      await expectFormValues(profile, profileOf(registeredCustomer));
      await profile.fill({ [row.field]: row.value });
      await profile.submit();

      // 2. Expected: rejected, so no confirmation. This fails today: the update is accepted (PBQ-21).
      await expect(profile.resultPanel, row.rejection).toBeHidden();

      // 3. Click Update Contact Info again: the stored value has not changed
      await menu.openItem('Update Contact Info');
      await expect(profile.inputs[row.field], `the stored ${row.field}`).toHaveValue(
        registeredCustomer[row.field],
      );
    },
  );
}

// Automates manual test case TC-F08-05.
// The manual case logged out and in as john. Here the customer logs in again with its own
// username and password, which an update does not change.
test(
  'TC-F08-05: check that an update is kept after logging out and back in',
  { tag: '@regression' },
  async ({ page, registeredCustomer }) => {
    const menu = new MainMenu(page);
    const profile = new UpdateProfilePage(page);

    // 1. Update the contact details (the same values as TC-F08-01)
    await menu.openItem('Update Contact Info');
    await expectFormValues(profile, profileOf(registeredCustomer));
    await profile.fill(updatedProfile);
    await profile.submit();
    await expect(profile.resultHeading).toBeVisible();

    // 2. Click Log Out
    await menu.logOut();
    const loginPage = new LoginPage(page);
    await expect(loginPage.loginPanel).toBeVisible();

    // 3. Log in again with the same username and password
    await loginPage.login(registeredCustomer.username, registeredCustomer.password);
    await expect(page).toHaveURL(/overview\.htm/);

    // 4. Click Update Contact Info: the page shows the updated values
    await menu.openItem('Update Contact Info');
    await expectFormValues(profile, updatedProfile);

    // The manual run recorded that the Welcome line now shows the new name. It is not part of the
    // expected result of the manual case, so it is noted here as an observation.
    await expect(menu.welcomeText).toContainText(
      `${updatedProfile.firstName} ${updatedProfile.lastName}`,
    );
  },
);
