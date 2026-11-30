# PBQ-23: After logging out, the browser's Back button shows the Accounts Overview page with the customer's accounts and balances

| Field | Value |
|---|---|
| Status | Open |
| Severity | Minor |
| Priority | Medium |
| Feature | F-11 Log Out |
| Related test case | TC-F11-02 |
| Environment | ParaBank (parasoft/parabank, master) run locally on Windows 11, Java 21, default Admin settings, baseline data, Firefox 161.0 (other browsers not tested) |
| Reproduced | 3 of 3 attempts for Accounts Overview (original run and two repeats); the Update Contact Info comparison was observed once |

## Steps to reproduce
1. Restart ParaBank to the baseline and log in as john / demo.
2. Open Accounts Overview.
3. Click Log Out.
4. Click the browser's Back button once.
5. Reload the page (F5).
6. Repeat steps 1-5 with Update Contact Info in place of Accounts Overview.

## Expected result
After logging out, going back does not show account data; the user sees a login page or an empty page (assumption: pages with account data should not be redisplayed after the session ends; ParaBank has no requirements document).

## Actual result
- **Accounts Overview:** the Back button shows the page with john's accounts and balances. Reloading it shows "Error! An internal error has occurred and has been logged." with the login panel, so the session had ended and the page shown after Back was a saved copy.
- **Update Contact Info:** the Back button shows the error page and the login panel, not john's personal details.

## Impact
On a shared computer, the next person can see the previous customer's account numbers and balances by clicking Back after the customer logs out, until the browser history or tab is cleared. Severity is Minor because it needs access to the same browser right after logout and only the Accounts Overview page was affected (the personal details page was not shown). Not tested: other pages that show account data (for example Account Activity or Find Transactions results), other browsers, or whether the page stays available after closing and reopening the browser.

## Possible cause (unconfirmed)
The server may not tell the browser to avoid storing pages with account data; this was not checked in the response headers.

## Evidence
Original run, Accounts Overview after Back:

![Accounts Overview after Back](../reports/evidence/TC-F11-02_back_result.png)

Original run, clicking Update Contact Info on that page:

![Update Contact Info from the saved page](../reports/evidence/TC-F11-02_back_contact.png)

Repeat, Accounts Overview after Back:

![Repeat, Accounts Overview after Back](../reports/evidence/TC-F11-02_repro_back.png)

Repeat, the same page after reloading:

![Accounts Overview after reload](../reports/evidence/TC-F11-02_reload.png)

Update Contact Info after Back (no personal details shown):

![Update Contact Info after Back](../reports/evidence/TC-F11-02_back_contact_page.png)

Update Contact Info after reload:

![Update Contact Info after reload](../reports/evidence/TC-F11-02_back_contact_reload.png)