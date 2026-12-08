# ParaBank Test Summary Report

Date: December 8, 2026
Phases: manual testing in the browser (functional, integration and exploratory) and testing of the REST API (Postman and curl)

## 1. Recommendation

**NO-GO.** ParaBank should not be released as a banking application in its current state.

Reasons:
- **The REST API needs no login at all.** Anyone who can reach it can read any customer's personal data including the SSN, accounts, balances and transactions (PBQ-26), move money, pay bills, take loans and open accounts (PBQ-28), change a customer's password and take over the account (PBQ-29), and clear the database with one request (PBQ-30).
- **Money can be created.** A negative amount in Bill Pay (PBQ-8), a negative down payment in Request Loan (PBQ-14), and negative amounts through the API (PBQ-31) add money to an account. A negative transfer moves money in the opposite direction (PBQ-3).
- **Accounts can be taken over in the browser too.** "Forgot login info?" shows the customer's password in plain text and logs the user in, and appears to need only a matching SSN (PBQ-22).
- **Customers can read each other's data.** Any logged-in customer can open another customer's transactions by entering a transaction ID (PBQ-20).
- **One input can break the site.** An amount with more than two decimals, entered in Transfer Funds, Bill Pay, Request Loan or the API, makes most pages show an internal error until the application is restarted (PBQ-5, PBQ-11, PBQ-15, PBQ-32).

14 Critical defects are open. Re-evaluate after all Critical and Major defects are fixed and retested. The first fix should be authentication on every REST endpoint, because it removes the largest part of the exposure.

Note: ParaBank is a demonstration application and will not be modified. This report states the recommendation that would apply if it were a production banking application.

## 2. Scope and environment

- **Tested in the browser:** Register, Login, Open New Account, Accounts Overview, Transfer Funds, Bill Pay, Find Transactions, Update Contact Info, Request Loan, Contact Us, Log Out, Forgot login info?, and the service links on the Home page.
- **Tested through the REST API:** reading customers, accounts and transactions, login, and the calls that change data (transfer, deposit, withdraw, bill pay, loan, create account, update customer, and the administrative call that clears the database).
- **Not tested:** Admin Page settings (default values only, by design), the SOAP services, performance, and security testing beyond what was observed.
- **Environment:** ParaBank (parasoft/parabank, master branch) run locally on Windows 11 with Java 21, default settings. Browser: Mozilla Firefox (153.0.1 at the start, 158.0.1 from October 23, 161.0 from November 30). API: Postman and curl. Each test started from a restart to the same baseline data. All data used is made up.
- **Testing period:** October 20 to December 8, 2026.
- **Details:** `docs/test-plan.md`, `docs/environment-notes.md`, `docs/feature-inventory.md`, `docs/traceability-matrix.md`.

## 3. Results

- **Test cases:** 136 executed: 77 passed, 59 failed, 0 not run (105 in the browser: 67 passed, 38 failed; 31 for the API: 10 passed, 21 failed).
- **Defects:** 31 reported (PBQ-3 to PBQ-33): 14 Critical, 4 Major, 13 Minor. Every failed test case is linked to a defect.
- **Automation:** a Postman collection of 15 read-only checks (`api-tests/postman`). 12 pass and 3 fail on purpose, because the failing checks describe defects PBQ-26 and PBQ-27 and will turn green when those are fixed.

**Browser**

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
| **Browser total** | **105** | **67** | **38** |

**REST API**

| Area | Cases | Passed | Failed |
|---|---|---|---|
| Customers | 4 | 2 | 2 |
| Accounts | 5 | 2 | 3 |
| Transactions | 1 | 1 | 0 |
| Login | 2 | 1 | 1 |
| Security | 4 | 0 | 4 |
| Format (JSON) | 1 | 1 | 0 |
| Transfers | 6 | 1 | 5 |
| Deposits | 2 | 1 | 1 |
| Withdrawals | 3 | 0 | 3 |
| Bill pay | 2 | 1 | 1 |
| Loans | 1 | 0 | 1 |
| **API total** | **31** | **10** | **21** |

## 4. Defects

Each defect has a Jira ticket, a report in the `bugs` folder with evidence, and a row in `docs/traceability-matrix.md`.

**Critical (14)**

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
| PBQ-26 | The REST API returns customer details including the SSN, accounts, balances and transactions without authentication |
| PBQ-28 | The REST API accepts requests that move money, pay bills, take loans and open accounts without authentication |
| PBQ-29 | The REST API lets anyone change a customer's password without logging in |
| PBQ-30 | The REST API lets anyone clear the database with one request and no login |
| PBQ-31 | The REST API performs no checks on amounts, balances or field formats |
| PBQ-32 | More than two decimals through the REST API is accepted, then reading accounts fails with a 500 error |

**Major (4)**

| Defect | Summary |
|---|---|
| PBQ-4 | Transfer Funds accepts an amount greater than the available balance |
| PBQ-9 | Bill Pay accepts a payment greater than the available balance |
| PBQ-12 | Open New Account accepts a funding account below the $100.00 minimum and overdraws it |
| PBQ-13 | Request Loan checks the down payment against the total of all accounts instead of the From account |

**Minor (13):** PBQ-6, PBQ-7, PBQ-10, PBQ-16, PBQ-17, PBQ-18, PBQ-19, PBQ-21, PBQ-23, PBQ-24, PBQ-25, PBQ-27, PBQ-33. These cover generic error messages for invalid input, zero-amount and same-account entries that are accepted and recorded, a loan account with no history, missing format checks for SSN, phone, zip and email, the Back button showing account data after logout, the Transaction ID search ignoring the selected account, one inconsistent startup entry, the REST API using 400 where 404 or 401 would be expected, and two misleading REST responses. See the traceability matrix for each one.

Severity follows the test plan (Critical: money handled wrongly, customer data or credentials exposed, or the application unusable). The defects found in the browser and through the API share causes: missing validation of amounts, missing authentication and ownership checks, and one balance-rounding failure (see `reports/root-cause-case-study.md`).

## 5. What worked well

- Required fields are validated with clear messages in Register, Update Contact Info, Contact Us, Forgot login info? and Bill Pay.
- Bill Pay and Find Transactions validate non-numeric input with clear messages beside the field.
- A duplicate username is rejected without overwriting the existing user.
- The Accounts Overview total equals the sum of the balances, and account details match the overview.
- The Activity Period and Type filters work as expected.
- Each customer sees only their own accounts in the browser, and a wrong SSN in account recovery gives a generic message.
- The REST API and the browser agree on the data: John's 11 accounts, balances and transactions match, so the interfaces read from the same source.
- The REST API answers in JSON when asked, and a wrong password is refused with a clear message (only the status code is wrong).

## 6. Exit criteria (from the test plan)

| Criterion | Result |
|---|---|
| All high-priority test cases executed | Met: all 136 cases were executed |
| At least 90% of planned cases executed | Met: 100% |
| All defects found are logged and triaged | Met: 31 defects with severity and priority |
| No Critical defect left unresolved without a recorded explanation | Not met: 14 Critical defects are open. They are explained (ParaBank is a third-party demonstration application and will not be modified) but not resolved |
| Test summary report written | Met: this document |

## 7. Remaining risks and untested areas

- No lockout after repeated failed logins was tested.
- Only Firefox was used in the browser, so browser-specific behavior (for example the Back button) was not compared.
- Whether Contact Us messages are stored or sent was not verified.
- The Loan Provider, Loan Processor and Threshold settings were left at their defaults, so their effect on loan decisions is unknown.
- REST calls not tested: initializeDB, setParameter, the JMS start and stop calls, the position calls, other customers, and whether guessing customer, account or transaction numbers works.
- The SOAP services were not tested.
- Whether the effect of an unauthenticated REST call on a customer's data is limited to that customer was not tested.
- Performance and security were not tested beyond observations.

## 8. Observations that are not defects

- The new loan account's balance is added to the Accounts Overview total as a positive amount, so taking a loan raises the total (intended behavior unknown).
- A zero down payment is approved, and the maximum loan amount is unclear.
- Searches with no results in Find Transactions show an empty table with no message, while the Activity Period filter shows "No transactions found."
- Phone number is optional in Register but required in Contact Us.
- After updating contact details, the Welcome panel shows the old name until the next login.
- The Home page service links open technical service descriptions (WSDL and WADL), not customer pages. The first lines of the WADL differed between loads.
- The REST login is a GET request with the username and password in the web address, and the update-customer call takes the SSN and password in the query string.
- The REST error page for a failed read contains the session ID in its links.
- The REST account response has no available amount, which the browser shows. Responses are XML by default and the dates are in UTC (the browser shows local time).
- Calling the clear-database request left the customer with one account of a different type and balance than the baseline's.
- The REST bill-pay request body uses strings for every value except the account number.

## 9. Recommendations

These are suggestions based on the observed behavior, not confirmed causes.
1. Require authentication on every REST endpoint, check that the caller owns the customer, account or transaction they ask for, and remove the administrative calls (clear database, initialize, set parameter) from the public API.
2. Validate amounts in one shared place on the server: positive numbers, at most two decimals, and no more than the available balance, for transfers, withdrawals, bill payments and loan down payments.
3. Validate formats for SSN, phone, zip and email wherever they are entered.
4. Replace the generic "internal error" page with specific messages, and make sure one bad input cannot affect later pages.
5. Redesign account recovery: no password display, no automatic login, and a reset sent to previously registered contact details. Never put passwords or SSNs in a web address.
6. Check that the customer owns a transaction before showing it, in every search mode.
7. Use standard status codes (401, 404) in the REST API, and make a response match the stored data.
8. Stop browsers from storing pages that show account data.