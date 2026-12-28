import { test, expect } from '@playwright/test';
import { validMessage } from '../../data/contactMessages';
import { ContactUsPage } from '../../pages/ContactUsPage';

// All five tests are logged out and change nothing in the data.

// Automates manual test case TC-F10-01 (test-cases/parabank-test-cases.csv).
// The manual case also watched the ParaBank console for new lines. A test cannot see that
// window, so this one checks the page text only. Whether the message is stored or sent is not
// verified here (observation EO-19 in the feature inventory).
test(
  'TC-F10-01: submit the contact form with valid details',
  { tag: '@regression' },
  async ({ page }) => {
    // 1. Click contact, fill in the four fields and submit
    const contactPage = new ContactUsPage(page);
    await contactPage.open();
    await contactPage.send(validMessage);

    // 2. Expected: a confirmation, and no form and no error
    await expect(contactPage.heading).toBeVisible();
    await expect(contactPage.thankYou).toContainText(`Thank you ${validMessage.name}`);
    await expect(contactPage.representativeNote).toBeVisible();
    await expect(contactPage.form).toHaveCount(0);
  },
);

// Automates manual test case TC-F10-02.
// Phone is required on this form, while it is optional in Register (observation EO-17).
test(
  'TC-F10-02: submit the contact form with all fields empty',
  { tag: '@regression' },
  async ({ page }) => {
    // 1. Click contact, leave every field empty and submit
    const contactPage = new ContactUsPage(page);
    await contactPage.open();
    await contactPage.sendButton.click();

    // 2. Expected: a message beside each of the four fields
    await expect(contactPage.errors.name).toHaveText('Name is required.');
    await expect(contactPage.errors.email).toHaveText('Email is required.');
    await expect(contactPage.errors.phone).toHaveText('Phone is required.');
    await expect(contactPage.errors.message).toHaveText('Message is required.');

    // The form is still there, so nothing was sent
    await expect(contactPage.thankYou).toHaveCount(0);
  },
);

// Automates manual test case TC-F10-03.
test(
  'TC-F10-03: submit the contact form with only the message empty',
  { tag: '@regression' },
  async ({ page }) => {
    // 1. Click contact, fill in name, email and phone, leave the message empty and submit
    const contactPage = new ContactUsPage(page);
    await contactPage.open();
    await contactPage.send({ ...validMessage, message: '' });

    // 2. Expected: only the message is flagged
    await expect(contactPage.errors.message).toHaveText('Message is required.');
    await expect(contactPage.errors.name).toHaveCount(0);
    await expect(contactPage.errors.email).toHaveCount(0);
    await expect(contactPage.errors.phone).toHaveCount(0);

    // The values that were typed stay in the form
    await expect(contactPage.nameInput).toHaveValue(validMessage.name);
    await expect(contactPage.emailInput).toHaveValue(validMessage.email);
    await expect(contactPage.phoneInput).toHaveValue(validMessage.phone);
    await expect(contactPage.thankYou).toHaveCount(0);
  },
);

// Automates manual test cases TC-F10-04 and TC-F10-05, which failed in manual testing: defect PBQ-24.
// The steps are the same; only the field with the invalid value differs, so one loop creates one
// test per row. The tests state the CORRECT behaviour (an invalid email or phone is rejected with
// a message beside the field), so they fail while the defect exists. test.fail() marks that as
// expected: the tests report as passed while the defect is there, and as failed ("expected to fail,
// but passed") once it is fixed. At that point, remove the test.fail() line.
const invalidFormats = [
  {
    id: 'TC-F10-04',
    title: 'submit the contact form with an email address in an invalid format',
    values: { ...validMessage, email: 'abc' },
    field: 'email' as const,
  },
  {
    id: 'TC-F10-05',
    title: 'submit the contact form with a phone number in an invalid format',
    values: { ...validMessage, phone: 'abc' },
    field: 'phone' as const,
  },
];

for (const invalid of invalidFormats) {
  test(
    `${invalid.id} [PBQ-24]: ${invalid.title}`,
    { tag: '@regression', annotation: { type: 'issue', description: 'PBQ-24' } },
    async ({ page }) => {
      test.fail();

      // 1. Click contact, fill in the fields with the invalid value, and submit
      const contactPage = new ContactUsPage(page);
      await contactPage.open();
      await contactPage.send(invalid.values);

      // 2. Expected: rejected, with a message about the format beside the field, and no
      //    thank-you text. This fails today: the form is accepted (PBQ-24).
      await expect(
        contactPage.errors[invalid.field],
        `a message about the ${invalid.field} format should appear beside the field`,
      ).toBeVisible();
      await expect(contactPage.thankYou).toHaveCount(0);
    },
  );
}
