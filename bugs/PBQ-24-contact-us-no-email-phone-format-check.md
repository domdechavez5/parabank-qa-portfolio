# PBQ-24: Contact Us accepts an invalid email address and phone number and confirms that a representative will make contact

| Field | Value |
|---|---|
| Status | Open |
| Severity | Minor |
| Priority | Low |
| Feature | F-10 Contact Us |
| Related test cases | TC-F10-04 (email), TC-F10-05 (phone) |
| Related lead and defect | EO-08, PBQ-21 (same missing format validation in Register and Update Contact Info) |
| Environment | ParaBank (parasoft/parabank, master) run locally on Windows 11, Java 21, default Admin settings, baseline data, Firefox |
| Reproduced | 2 of 2 attempts for each field (original run and a repeat) |

## Steps to reproduce
1. Restart ParaBank to the baseline and make sure you are logged out.
2. Click contact (the Contact Us page).
3. Enter Name Test User, Email abc, Phone 555-0101, Message "This is a test message.", and submit the form.
4. Open the form again and enter Name Test User, Email test@example.com, Phone abc, Message "This is a test message.", and submit the form.

## Expected result
The form is rejected with a clear message about the format of the email or the phone number (assumption: normal format check; ParaBank has no requirements document).

## Actual result
In both cases the form is accepted and the page shows "Customer Care", "Thank you Test User" and "A Customer Care Representative will be contacting you." There is no message about the email or phone format. Empty fields are validated: an empty form shows a "required" message beside each of the four fields (TC-F10-02).

## Impact
The customer is told that a representative will make contact even though the email address or phone number cannot be used to do so. Required fields are validated, so format checks are the missing piece. Severity is Minor and priority Low because no money or stored customer record is involved as far as testing showed. Not verified: whether the message is stored or sent anywhere (no new lines appeared in the ParaBank console), and the other fields.

## Evidence
Email abc, form and result:

![Contact Us, email abc, input](../reports/evidence/TC-F10-04_input.png)

![Contact Us, email abc, result](../reports/evidence/TC-F10-04_result.png)

Phone abc, form and result:

![Contact Us, phone abc, input](../reports/evidence/TC-F10-05_input.png)

![Contact Us, phone abc, result](../reports/evidence/TC-F10-05_result.png)

Comparison: an empty form is validated with a "required" message for each field:

![Contact Us, empty form, result](../reports/evidence/TC-F10-02_result.png)