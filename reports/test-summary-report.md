# ParaBank Test Summary Report

Date: January 2, 2027
Phases: manual testing in the browser (functional, integration and exploratory), testing of the REST API (Postman and curl), checks of the application's database (SQL), and automated browser and API tests (Playwright)

## 1. Recommendation

**NO-GO.** ParaBank should not be released as a banking application in its current state.

Reasons:
- **The REST API needs no login at all.** Anyone who can reach it can read any customer's personal data including the SSN, accounts, balances and transactions (PBQ-26), move money, pay bills, take loans and open accounts (PBQ-28), change a customer's password and take over the account (PBQ-29), and clear the database with one request (PBQ-30).
- **Credentials are stored as readable text, and the database is open to the default login.** Passwords and SSNs are stored as plain text (PBQ-35), and the database server listens on all network addresses and accepts the default administrator login with an empty password (PBQ-34).
- **Money can be created.** A negative amount in Bill Pay (PBQ-8), a negative down payment in Request Loan (PBQ-14), and negative amounts through the API (PBQ-31) add money to an account. A negative transfer moves money in the opposite direction (PBQ-3).
- **Accounts can be taken over in the browser too.** "Forgot login info?" shows the customer's password in plain text and logs the user in, and appears to need only a matching SSN (PBQ-22).
- **Customers can read each other's data.** Any logged-in customer can open another customer's transactions by entering a transaction ID (PBQ-20).
- **One input can break the site.** An amount with a non-zero digit in the third or fourth decimal place, entered in Transfer Funds, Bill Pay, Request Loan or the API, makes most pages show an internal error until the application is restarted (PBQ-5, PBQ-11, PBQ-15, PBQ-32). The cause was confirmed by reading the stored values in the database. One later run suggests that only the affected customer is hit (section 8).

15 Critical defects are open. Re-evaluate after all Critical and Major defects are fixed and retested. The automated tests did not change this recommendation: no defect has been fixed. The first fixes should be authentication on every REST endpoint and closing the database to everything except the application, because they remove the largest part of the exposure.

Note: ParaBank is a demonstration application and will not be modified. This report states the recommendation that would apply if it were a production banking application.

## 2. Scope and environment

- **Tested in the browser:** Register, Login, Open New Account, Accounts Overview, Transfer Funds, Bill Pay, Find Transactions, Update Contact Info, Request Loan, Contact Us, Log Out, Forgot login info?, and the service links on the Home page.
- **Tested through the REST API:** reading customers, accounts and transactions, login, and the calls that change data (transfer, deposit, withdraw, bill pay, loan, create account, update customer, and the administrative call that clears the database).
- **Tested in the database:** the structure and content of the tables, data integrity, the reconciliation of balances with transactions after normal operations, how credentials are stored, and who can connect.
- **Not tested:** Admin Page settings (default values only, by design), the SOAP services, performance, and security testing beyond what was observed.
- **Automated:** 130 of the 136 test cases, with Playwright (section 3).
- **Environment:** ParaBank (parasoft/parabank, master branch) run locally on Windows 11 with Java 21, default settings. Browser: Mozilla Firefox (153.0.1 at the start, 158.0.1 from October 23, 161.0 from November 30; 162.0 was installed on December 10, after the browser testing). API: Postman and curl. Database: HyperSQL 2.7.4, queried with its own Database Manager, read-only. Automated tests: Playwright 1.66.0 on Node.js 26.15.0, with Playwright's own Chromium, Firefox and WebKit builds. Each manual test started from a restart to the same baseline data. All data used is made up.
- **Testing period:** October 20 to December 28, 2026.
- **Details:** `docs/test-plan.md`, `docs/environment-notes.md`, `docs/feature-inventory.md`, `docs/traceability-matrix.md`, `reports/sql-data-validation.md`, `docs/automation-plan.md`, `playwright-tests/README.md`.

## 3. Results

- **Test cases:** 136 executed: 77 passed, 59 failed, 0 not run (105 in the browser: 67 passed, 38 failed; 31 for the API: 10 passed, 21 failed).
- **Database checks:** 9 executed: 5 passed, 4 failed.
- **Defects:** 33 reported (PBQ-3 to PBQ-35): 15 Critical, 5 Major, 13 Minor. Every failed test case and database check is linked to a defect.
- **Postman:** a collection of 15 read-only checks (`api-tests/postman`). 12 pass and 3 fail on purpose, because the failing checks describe defects PBQ-26 and PBQ-27 and will turn green when those are fixed.

**Automated tests (Playwright)**

| Suite | Test cases automated | Of manual cases | Expected to pass | Expected failures |
|---|---|---|---|---|
| Browser | 99 | 105 | 62 | 37 |
| API | 31 | 31 | 10 | 21 |
| **Total** | **130** | **136** | **72** | **58** |

- Browser tests run in Chromium, Firefox and WebKit, and API tests run once, for 328 runs in all.
- Last results: `npm test` 317 passed (December 28) and `npm run test:isolated` 11 passed (December 26).
- The tests also run in GitHub Actions on Linux. The first full run there (January 2, 2027) gave 317 passed and 11 passed.
- An expected failure is a test marked because of a known defect. When it "passes", it failed as predicted, so the defect is still there. If it succeeds instead, Playwright reports a failure.
- TC-F11-02 (PBQ-23) is an expected failure in Firefox only.
- A repeat run of the browser tests, without the isolated ones (3 times in 3 browsers), gave 864 passed.
- 31 of the 33 defects are named in automated test titles. PBQ-34 and PBQ-35 are database findings with no automated test.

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

**Database**

| Check | Result | Defect |
|---|---|---|
| The customer's balances add up to the Accounts Overview total | Pass | |
| The seeded accounts match the environment notes | Pass | |
| No transaction points at a missing account | Pass | |
| No account points at a missing customer | Pass | |
| After normal operations, every balance change equals its new credits minus debits | Fail: the loan account has a balance of 500.00 and no transaction (12 of 13 accounts reconcile) | PBQ-18 |
| Deposits and withdrawals through the API leave a transaction | Pass | |
| Passwords and SSNs are not stored as readable text | Fail | PBQ-35 |
| The database is not reachable with the default login on all addresses | Fail (tested from the same computer; reach from other computers not tested) | PBQ-34 |
| Stored amounts have at most two decimals | Fail: 10.001 was stored as 10.0010 and the account then failed to load | PBQ-5, PBQ-11, PBQ-15, PBQ-32 |
| **Total: 9 checks** | **5 passed, 4 failed** | |

## 4. Defects

Each defect has a Jira ticket, a report in the `bugs` folder with evidence, and a row in `docs/traceability-matrix.md`.

**Critical (15)**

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
| PBQ-35 | Customer passwords and SSNs are stored as plain readable text in the database |

**Major (5)**

| Defect | Summary |
|---|---|
| PBQ-4 | Transfer Funds accepts an amount greater than the available balance |
| PBQ-9 | Bill Pay accepts a payment greater than the available balance |
| PBQ-12 | Open New Account accepts a funding account below the $100.00 minimum and overdraws it |
| PBQ-13 | Request Loan checks the down payment against the total of all accounts instead of the From account |
| PBQ-34 | The database server listens on all network addresses and accepts the default administrator login with an empty password (Critical if the port is reachable from other computers, which was not tested) |

**Minor (13):** PBQ-6, PBQ-7, PBQ-10, PBQ-16, PBQ-17, PBQ-18, PBQ-19, PBQ-21, PBQ-23, PBQ-24, PBQ-25, PBQ-27, PBQ-33. These cover generic error messages for invalid input, zero-amount and same-account entries that are accepted and recorded, a loan account with no history, missing format checks for SSN, phone, zip and email, the Back button showing account data after logout, the Transaction ID search ignoring the selected account, one inconsistent startup entry (confirmed in the stored data), the REST API using 400 where 404 or 401 would be expected, and two misleading REST responses. See the traceability matrix for each one.

Severity follows the test plan (Critical: money handled wrongly, customer data or credentials exposed or changeable by someone without the right to it, or the application unusable). The defects found in the browser, through the API and in the database share causes: missing validation of amounts, missing authentication and ownership checks, readable credentials, and one balance-rounding failure (see `reports/root-cause-case-study.md`).

## 5. What worked well

- Required fields are validated with clear messages in Register, Update Contact Info, Contact Us, Forgot login info? and Bill Pay.
- Bill Pay and Find Transactions validate non-numeric input with clear messages beside the field.
- A duplicate username is rejected without overwriting the existing user.
- The Accounts Overview total equals the sum of the balances, and account details match the overview.
- The Activity Period and Type filters work as expected.
- Each customer sees only their own accounts in the browser, and a wrong SSN in account recovery gives a generic message.
- The browser, the REST API and the database agree on the data: John's 11 accounts, balances and transactions match everywhere, and there are no orphaned rows.
- After normal operations (a transfer, a deposit, a withdrawal, a new account, a loan and a bill payment), every account's balance change equals its recorded credits minus debits, with one exception (the loan account, PBQ-18).
- The REST API answers in JSON when asked, and a wrong password is refused with a clear message (only the status code is wrong).

## 6. Exit criteria (from the test plan)

| Criterion | Result |
|---|---|
| All high-priority test cases executed | Met: all 136 cases and 9 database checks were executed |
| At least 90% of planned cases executed | Met: 100% |
| All defects found are logged and triaged | Met: 33 defects with severity and priority |
| No Critical defect left unresolved without a recorded explanation | Met: 15 Critical defects are open and unresolved. The recorded explanation is that ParaBank is a third-party demonstration application and will not be modified. This does not change the NO-GO recommendation |
| Test summary report written | Met: this document |

## 7. Remaining risks and untested areas

- No lockout after repeated failed logins was tested.
- Manual testing used only Firefox. The automated browser tests also ran in Chromium and WebKit, which are Playwright's builds and not the installed browsers.
- Overlapping logins may show one customer another customer's page (lead EO-22, not reproduced outside Playwright). If real, it would be a serious privacy problem.
- Six test cases are not automated (TC-F03-06, TC-F09-02, TC-F09-03, TC-F09-06, TC-F10-06, TC-P01-01), and neither are the database checks.
- Whether Contact Us messages are stored or sent was not verified.
- The Loan Provider, Loan Processor and Threshold settings were left at their defaults, so their effect on loan decisions is unknown.
- REST calls not tested: initializeDB, setParameter, the JMS start and stop calls, the position calls, other customers, and whether guessing customer, account or transaction numbers works.
- The SOAP services were not tested.
- Database: whether the database port can be reached from another computer, whether the default login can change data, and the tables for positions, stock, companies and news were not examined. The reconciliation was run once, on one set of normal operations. It checks consistency, not business rules, so it would not catch a negative amount that was applied consistently.
- Performance and security were not tested beyond observations.

## 8. Observations that are not defects

- **Overlapping logins (lead EO-22):** with 6 tests running at the same time, a second login sometimes showed another test customer's page (9 of 203 runs in Chromium and Firefox; 0 of 30 with one worker, too few to rule it out). Registration also failed at times under this load. The REST login did not show it. The tests run with one worker.
- **Back after logout (lead EO-23):** Playwright's Chromium showed the error page but still the customer's name and the menu, with no accounts.
- **PBQ-23 in other browsers:** Playwright's Firefox showed the saved accounts (3 of 3 runs) and WebKit showed the login panel. It has not been repeated by hand on Firefox 162.0.
- **Scope of the decimals failure:** the 24 smoke test runs passed right after the isolated tests, without a restart. Observed once, and not checked on every page.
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
- The database stores four decimals where the application shows two, and the account and transaction numbers advance in steps of 111, so they are never consecutive.
- After a restart the counters reset, which is why the first new account is always 13566 and the first new transaction 14476.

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
9. Close the database to everything except the application, replace the default administrator login, store passwords only as salted hashes, and encrypt SSNs.
10. Give every balance a matching transaction (including loans), and run the reconciliation query regularly.
11. Reproduce the overlapping-login lead without Playwright, for example with parallel logins sent by curl, before deciding whether it is a defect.
12. Keep the automated tests running after every change (GitHub Actions runs the smoke and API tests on each push and pull request; the full suite is started by hand). When a defect is fixed, its test reports "expected to fail, but passed"; remove the marker then.
