# ParaBank Test Summary Report

Date: December 2, 2026
Phase: manual testing (functional, integration and exploratory)

## 1. Recommendation

**NO-GO.** ParaBank should not be released as a banking application in its current state.

Reasons:
- **Money can be created.** A negative amount in Bill Pay (PBQ-8) or a negative down payment in Request Loan (PBQ-14) adds money to an account, and a negative transfer amount moves money in the opposite direction (PBQ-3).
- **Accounts can be taken over.** "Forgot login info?" shows the customer's password in plain text and logs the user in, and appears to need only a matching SSN (PBQ-22).
- **Customers can read each other's data.** Any logged-in customer can open another customer's transactions by entering a transaction ID (PBQ-20).
- **One input can break the site.** An amount with more than two decimals, entered in Transfer Funds, Bill Pay or Request Loan, makes most pages show an internal error until the application is restarted (PBQ-5, PBQ-11, PBQ-15).

Eight Critical defects are open. Re-evaluate after all Critical and Major defects are fixed and retested.

Note: ParaBank is a demonstration application and will not be modified. This report states the recommendation that would apply if it were a production banking application.

## 2. Scope and environment

- **Tested:** Register, Login, Open New Account, Accounts Overview, Transfer Funds, Bill Pay, Find Transactions, Update Contact Info, Request Loan, Contact Us, Log Out, Forgot login info?, and the service links on the Home page.
- **Not tested:** Admin Page settings (default values only, by design), the SOAP and REST services (planned for the API testing phase), the Bookstore services, performance, and security testing beyond what was observed.
- **Environment:** ParaBank (parasoft/parabank, master branch) run locally on Windows 11 with Java 21, default settings, Mozilla Firefox (153.0.1 at the start, 158.0.1 from October 23, 161.0 from November 30). Each test started from a restart to the same baseline data. All data used is made up.
- **Testing period:** late October to early December 2026.
- **Details:** `docs/test-plan.md`, `docs/environment-notes.md`, `docs/feature-inventory.md`.

## 3. Results

- **Test cases:** 105 executed: 67 passed, 38 failed, 0 not run.
- **Defects:** 23 reported (PBQ-3 to PBQ-25): 8 Critical, 4 Major, 11 Minor. Every failed test case is linked to a defect.

| Feature | Cases | Passed | Failed |
|---|---|---|---|
| Register | 10 | 6 | 4 |
| Login | 3 | 3 | 0 |
| Open New Account | 9 | 6 | 3 |
| Accounts Overview | 7 | 6 | 1 |
| Transfer Funds | 11 | 4 | 7 |
| Bill Pay | 12 | 8 | 4 |
| Find Transactions | 13 | 12 | 1 |
| Update Contact Info | 5 | 3 | 2 |
| Request Loan | 14 | 6 | 8 |
| Contact Us | 6 | 4 | 2 |
| Log Out | 6 | 5 | 1 |
| Forgot login info? | 8 | 3 | 5 |
| Home (service links) | 1 | 1 | 0 |
| **Total** | **105** | **67** | **38** |

## 4. Defects

Each defect has a Jira ticket, a report in the `bugs` folder with evidence, and a row in `docs/traceability-matrix.md`.

**Critical (8)**

| Defect | Summary |
|---|---|
| PBQ-3 | Transfer Funds accepts a negative amount and moves money in the reverse direction |
| PBQ-5 | More than two decimals in Transfer Funds breaks most of the site until restart |
| PBQ-8 | Bill Pay accepts a negative amount and adds money to the From account |
| PBQ-11 | More than two decimals in Bill Pay breaks most of the site until restart |
| PBQ-14 | Request Loan accepts a negative down payment and adds money to the From account |
| PBQ-15 | More than two decimals in Request Loan breaks most of the site until restart |
| PBQ-20 | Find Transactions by ID shows transactions that belong to a different customer |
| PBQ-22 | Forgot login info? shows the password in plain text and logs the user in |

**Major (4)**

| Defect | Summary |
|---|---|
| PBQ-4 | Transfer Funds accepts an amount greater than the available balance |
| PBQ-9 | Bill Pay accepts a payment greater than the available balance |
| PBQ-12 | Open New Account accepts a funding account below the $100.00 minimum and overdraws it |
| PBQ-13 | Request Loan checks the down payment against the total of all accounts instead of the From account |

**Minor (11):** PBQ-6, PBQ-7, PBQ-10, PBQ-16, PBQ-17, PBQ-18, PBQ-19, PBQ-21, PBQ-23, PBQ-24, PBQ-25. These cover generic error messages for invalid input, zero-amount and same-account entries that are accepted and recorded, a loan account with no history, missing format checks for SSN, phone, zip and email, the Back button showing account data after logout, the Transaction ID search ignoring the selected account, and one inconsistent startup entry. See the traceability matrix for each one.

Severity follows the test plan (Critical: money handled wrongly or the application unusable). The plan did not cover exposure of other customers' data or credentials, so PBQ-20 and PBQ-22 were also rated Critical for confidentiality, and the plan will be updated.

## 5. What worked well

- Required fields are validated with clear messages in Register, Update Contact Info, Contact Us, Forgot login info? and Bill Pay.
- Bill Pay and Find Transactions validate non-numeric input with clear messages beside the field.
- A duplicate username is rejected without overwriting the existing user.
- The Accounts Overview total equals the sum of the balances, and account details match the overview.
- The Activity Period and Type filters work as expected.
- Each customer sees only their own accounts, and a wrong SSN in account recovery gives a generic message.

## 6. Exit criteria (from the test plan)

| Criterion | Result |
|---|---|
| All high-priority test cases executed | Met: all 105 cases were executed |
| At least 90% of planned cases executed | Met: 100% |
| All defects found are logged and triaged | Met: 23 defects with severity and priority |
| No Critical defect left unresolved without a recorded explanation | Not met: 8 Critical defects are open. They are explained (ParaBank is a third-party demonstration application and will not be modified) but not resolved |
| Test summary report written | Met: this document |

## 7. Remaining risks and untested areas

- No lockout after repeated failed logins was tested.
- Only Firefox was used, so browser-specific behavior (for example the Back button) was not compared.
- Whether Contact Us messages are stored or sent was not verified.
- The Loan Provider, Loan Processor and Threshold settings were left at their defaults, so their effect on loan decisions is unknown.
- The SOAP and REST services have not been tested directly. UI results and service results should be compared in the API testing phase.
- Performance and security were not tested beyond observations.

## 8. Observations that are not defects

- The new loan account's balance is added to the Accounts Overview total as a positive amount, so taking a loan raises the total (intended behavior unknown).
- A zero down payment is approved, and the maximum loan amount is unclear.
- Searches with no results in Find Transactions show an empty table with no message, while the Activity Period filter shows "No transactions found."
- Phone number is optional in Register but required in Contact Us.
- After updating contact details, the Welcome panel shows the old name until the next login.
- The Home page service links open technical service descriptions (WSDL and WADL), not customer pages.
- The REST description (WADL) began differently on different loads.

## 9. Recommendations

These are suggestions based on the observed behavior, not confirmed causes.
1. Validate amounts in one shared place on the server: positive numbers, at most two decimals, and no more than the available balance, for transfers, bill payments and loan down payments.
2. Replace the generic "internal error" page with specific messages, and make sure one bad input cannot affect later pages.
3. Redesign account recovery: no password display, no automatic login, and a reset sent to previously registered contact details.
4. Check that the customer owns a transaction before showing it, in every search mode.
5. Add format checks for SSN, phone, zip and email in Register, Update Contact Info and Contact Us.
6. Stop browsers from storing pages that show account data.