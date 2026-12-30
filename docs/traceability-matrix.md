# ParaBank Traceability Matrix

Last updated: December 30, 2026

ParaBank has no requirements document, so traceability runs from the features in the feature inventory (browser), the REST API areas and the database checks to the test cases to the defects, from the automated tests back to the test cases, and from the risks in the test plan to the defects. The browser test cases are in `test-cases/parabank-test-cases.csv`, the API test cases in `test-cases/parabank-api-test-cases.csv`, the database checks in `reports/sql-data-validation.md` (queries in `sql/reconciliation.sql`), and the defect reports in the `bugs` folder.

## 1. Summary

- Browser test cases: 105, all executed: 67 passed, 38 failed.
- API test cases: 31, all executed: 10 passed, 21 failed.
- Total test cases: 136: 77 passed, 59 failed, 0 not run.
- Database checks (SQL): 9, all executed: 5 passed, 4 failed. They are listed separately from the test cases.
- An automated Postman collection of 15 read-only checks (`api-tests/postman`): 12 pass and 3 fail on purpose, because the failing checks describe defects PBQ-26 and PBQ-27.
- Defect reports: 33 (PBQ-3 to PBQ-35): 15 Critical, 5 Major, 13 Minor.
- Every failed test case and database check is linked to a defect.
- Automated tests (Playwright, `playwright-tests`): 130 of the 136 test cases are automated, 99 of the 105 browser cases and 31 of the 31 API cases (section 8).
- 58 automated tests are marked as expected failures because of known defects: 37 browser and 21 API.
- Last recorded results: `npm test` 317 passed and `npm run test:isolated` 11 passed. A passed expected failure means the defect is still there.
- Browser testing used Mozilla Firefox 153.0.1 (October 20-22), 158.0.1 (October 23 to November 30) and 161.0 (from November 30). Most cases ran on 158.0.1; the Log Out, Accounts Overview, Contact Us and Home links cases ran on 161.0. Firefox 162.0 was installed on December 10, after the browser testing was finished. API testing used Postman and curl; SQL checks used HyperSQL's Database Manager. The automated tests use Playwright 1.66.0 with its own Chromium, Firefox and WebKit builds, not the Firefox installed on the computer.

## 2. Browser features, test cases and defects

| Feature | Name | Test cases | Cases | Passed | Failed | Defects |
|---|---|---|---|---|---|---|
| F-01 | Register | TC-F01-01 to 10 | 10 | 6 | 4 | PBQ-20, PBQ-21 |
| F-02 | Login | TC-F02-01 to 03 | 3 | 3 | 0 | none |
| F-03 | Open New Account | TC-F03-01 to 09 | 9 | 6 | 3 | PBQ-12 |
| F-04 | Accounts Overview | TC-F04-01 to 07 | 7 | 6 | 1 | PBQ-25 |
| F-05 | Transfer Funds | TC-F05-01 to 11 | 11 | 4 | 7 | PBQ-3, PBQ-4, PBQ-5, PBQ-6, PBQ-7 |
| F-06 | Bill Pay | TC-F06-01 to 12 | 12 | 8 | 4 | PBQ-8, PBQ-9, PBQ-10, PBQ-11 |
| F-07 | Find Transactions | TC-F07-01 to 13 | 13 | 12 | 1 | PBQ-19 (PBQ-20 was found through TC-F01-10) |
| F-08 | Update Contact Info | TC-F08-01 to 05 | 5 | 3 | 2 | PBQ-21 |
| F-09 | Request Loan | TC-F09-01 to 14 | 14 | 6 | 8 | PBQ-13, PBQ-14, PBQ-15, PBQ-16, PBQ-17, PBQ-18 |
| F-10 | Contact Us | TC-F10-01 to 06 | 6 | 4 | 2 | PBQ-24 |
| F-11 | Log Out | TC-F11-01 to 06 | 6 | 5 | 1 | PBQ-23 |
| F-12 | Forgot login info? | TC-F12-01 to 08 | 8 | 3 | 5 | PBQ-22 |
| P-01 | Home (service links) | TC-P01-01 | 1 | 1 | 0 | none |
| | **Browser total** | | **105** | **67** | **38** | **23 defects** |

F-12 was added after exploratory testing, because the feature was missing from the original feature inventory.

## 3. REST API areas, test cases and defects

| Area | Test cases | Cases | Passed | Failed | Defects |
|---|---|---|---|---|---|
| Customers | TC-API-01, 02, 09, 28 | 4 | 2 | 2 | PBQ-27, PBQ-31 |
| Accounts | TC-API-03, 04, 08, 26, 27 | 5 | 2 | 3 | PBQ-27, PBQ-31, PBQ-33 |
| Transactions | TC-API-05 | 1 | 1 | 0 | none |
| Login | TC-API-06, 07 | 2 | 1 | 1 | PBQ-27 |
| Security | TC-API-10, 13, 29, 30 | 4 | 0 | 4 | PBQ-26, PBQ-28, PBQ-29, PBQ-30 |
| Format (JSON) | TC-API-11 | 1 | 1 | 0 | none |
| Transfers | TC-API-12, 14, 15, 16, 17, 31 | 6 | 1 | 5 | PBQ-31, PBQ-32, PBQ-33 |
| Deposits | TC-API-18, 22 | 2 | 1 | 1 | PBQ-31 |
| Withdrawals | TC-API-19, 20, 21 | 3 | 0 | 3 | PBQ-31 |
| Bill pay | TC-API-23, 24 | 2 | 1 | 1 | PBQ-31 |
| Loans | TC-API-25 | 1 | 0 | 1 | PBQ-31 |
| | **API total** | **31** | **10** | **21** | **8 defects** |

## 4. Database checks (SQL)

| Check | What it checks | Result | Defect |
|---|---|---|---|
| DB-01 | The customer's balances add up to the Accounts Overview total | Pass | |
| DB-02 | The 11 seeded accounts match the environment notes | Pass | |
| DB-03 | No transaction points at a missing account | Pass | |
| DB-04 | No account points at a missing customer | Pass | |
| DB-05 | After normal operations, every account's balance change equals its new credits minus new debits | Fail (the loan account has a balance and no transaction) | PBQ-18 |
| DB-06 | Deposits and withdrawals through the REST API leave a transaction | Pass | |
| DB-07 | Passwords and SSNs are not stored as readable text | Fail | PBQ-35 |
| DB-08 | The database is not reachable with the default login on all addresses | Fail | PBQ-34 |
| DB-09 | Stored amounts have at most two decimals | Fail | PBQ-5, PBQ-11, PBQ-15, PBQ-32 |
| | **Total: 9 checks** | **5 passed, 4 failed** | |

## 5. Defects and the test cases that found them

| Defect | Summary | Severity | Priority | Feature or area | Failed test cases or checks |
|---|---|---|---|---|---|
| PBQ-3 | Transfer Funds accepts a negative amount and moves money in the reverse direction | Critical | High | F-05 | TC-F05-06 |
| PBQ-4 | Transfer Funds accepts an amount greater than the available balance | Major | Medium | F-05 | TC-F05-04 |
| PBQ-5 | More than two decimals in Transfer Funds, then most of the site shows an internal error until restart | Critical | High | F-05 | TC-F05-07, DB-09 |
| PBQ-6 | Transfer Funds shows a generic internal error for a non-numeric or empty amount | Minor | Medium | F-05 | TC-F05-08, TC-F05-09 |
| PBQ-7 | Zero-amount and same-account transfers are accepted and recorded | Minor | Low | F-05 | TC-F05-05, TC-F05-10 |
| PBQ-8 | Bill Pay accepts a negative amount and adds money to the From account | Critical | High | F-06 | TC-F06-06 |
| PBQ-9 | Bill Pay accepts a payment greater than the available balance | Major | Medium | F-06 | TC-F06-04 |
| PBQ-10 | Bill Pay accepts a zero-amount payment and records it | Minor | Low | F-06 | TC-F06-05 |
| PBQ-11 | More than two decimals in Bill Pay, then most of the site shows an internal error until restart | Critical | High | F-06 | TC-F06-11, DB-09 |
| PBQ-12 | Open New Account accepts a funding account below the $100.00 minimum and overdraws it | Major | Medium | F-03 | TC-F03-04, TC-F03-05, TC-F03-06 |
| PBQ-13 | Request Loan checks the down payment against the total of all accounts instead of the From account | Major | High | F-09 | TC-F09-04 |
| PBQ-14 | Request Loan accepts a negative down payment and adds money to the From account | Critical | High | F-09 | TC-F09-08 |
| PBQ-15 | More than two decimals in Request Loan, then most of the site shows an internal error until restart | Critical | High | F-09 | TC-F09-13, DB-09 |
| PBQ-16 | Request Loan shows a generic internal error for a zero, non-numeric or empty loan amount | Minor | Medium | F-09 | TC-F09-09, TC-F09-11, TC-F09-12 |
| PBQ-17 | Request Loan approves a loan whose down payment is larger than the loan amount | Minor | Low | F-09 | TC-F09-10 |
| PBQ-18 | Request Loan creates a loan account with a balance but no transaction in its Account Activity | Minor | Medium | F-09 | TC-F09-14, DB-05 |
| PBQ-19 | Find Transactions by transaction ID ignores the selected account | Minor | Low | F-07 | TC-F07-03 |
| PBQ-20 | Find Transactions by transaction ID shows transactions that belong to a different customer | Critical | High | F-07 (found through F-01) | TC-F01-10 |
| PBQ-21 | Register and Update Contact Info accept and store invalid SSN, phone and zip code | Minor | Medium | F-01, F-08 | TC-F01-05, TC-F01-06, TC-F01-07, TC-F08-03, TC-F08-04 |
| PBQ-22 | Forgot login info? displays the username and password in plain text and logs the user in | Critical | High | F-12 | TC-F12-01, TC-F12-02, TC-F12-06, TC-F12-07, TC-F12-08 |
| PBQ-23 | After logging out, the Back button shows the Accounts Overview page with accounts and balances | Minor | Medium | F-11 | TC-F11-02 |
| PBQ-24 | Contact Us accepts an invalid email address and phone number | Minor | Low | F-10 | TC-F10-04, TC-F10-05 |
| PBQ-25 | A seeded transaction described as "Funds Transfer Received" shows type Debit and amount $0.00 (confirmed in the database) | Minor | Low | F-04 | TC-F04-06 |
| PBQ-26 | The REST API returns customer details including the SSN, accounts, balances and transactions without authentication | Critical | High | REST API | TC-API-10 |
| PBQ-27 | The REST API answers a missing account or customer and a failed login with 400 instead of 404 or 401 | Minor | Low | REST API | TC-API-07, TC-API-08, TC-API-09 |
| PBQ-28 | The REST API accepts requests that move money, pay bills, take loans and open accounts without authentication | Critical | High | REST API | TC-API-13 |
| PBQ-29 | The REST API lets anyone change a customer's password without logging in | Critical | High | REST API | TC-API-29 |
| PBQ-30 | The REST API lets anyone clear the database with one request and no login | Critical | High | REST API | TC-API-30 |
| PBQ-31 | The REST API performs no checks on amounts, balances or field formats | Critical | High | REST API | TC-API-14, 15, 16, 19, 20, 21, 22, 24, 25, 26, 28 |
| PBQ-32 | The REST API accepts an amount with more than two decimals, then reading accounts fails with a 500 error | Critical | High | REST API | TC-API-31, DB-09 |
| PBQ-33 | The REST API returns misleading responses: 404 with an empty body for a bad amount, and the wrong balance after creating an account | Minor | Low | REST API | TC-API-17, TC-API-27 |
| PBQ-34 | The database server listens on all network addresses and accepts the default administrator login with an empty password | Major | High | Database | DB-08 |
| PBQ-35 | Customer passwords and SSNs are stored as plain readable text in the database | Critical | High | Database | DB-07 |

## 6. Risks from the test plan

| Risk | What it was | Defects that confirmed it |
|---|---|---|
| R-01 | Transfers and bill payments accept negative amounts and amounts above the balance | PBQ-3, PBQ-4, PBQ-8, PBQ-9; also through the API: PBQ-31 |
| R-02 | Balances or the total become inconsistent | PBQ-8, PBQ-12, PBQ-14 (money created or accounts overdrawn), PBQ-18 (balance without history, also found by the reconciliation check); also through the API: PBQ-31, PBQ-33 |
| R-03 | Loan approval rules are unclear and inconsistent | PBQ-13, PBQ-14, PBQ-15, PBQ-16, PBQ-17, PBQ-18 |
| R-04 | Invalid amounts cause generic internal errors and break the site | PBQ-5, PBQ-11, PBQ-15, PBQ-32 (site breaks), PBQ-6, PBQ-16 (generic errors); cause proven with the database |
| R-05 | Find Transactions returns results that don't match the selected account | PBQ-19, PBQ-20 |
| R-06 | Personal data fields accept any text | PBQ-21, PBQ-24; also through the API: PBQ-31 |
| R-07 | Session handling | PBQ-22, PBQ-23 (lockout after repeated failed logins was not tested) |
| R-08 | Results are not repeatable without a reset | Managed by restarting to the baseline (see environment-notes.md) |
| R-09 | Found during testing: account recovery exposes credentials and logs a user in | PBQ-22 |
| R-10 | Found during testing: one customer can read another customer's data | PBQ-20 |
| R-11 | Found during API testing: the REST API needs no authentication, so anyone can read customer data, move money, change passwords and clear the database | PBQ-26, PBQ-28, PBQ-29, PBQ-30 |
| R-12 | Found during API testing: the REST API does not validate input | PBQ-31, PBQ-32, PBQ-33 |
| R-13 | Found during SQL testing: the database is reachable with the default login and stores credentials as plain text | PBQ-34, PBQ-35 |

R-09 to R-13 were not in the first version of the test plan. They were found during exploratory, API and SQL testing and were added to the plan later.

Observations from the automated tests (not filed as defects):

- R-04: the three browser decimals tests were followed by the 24 smoke test runs without a restart, and all passed. This suggests only the affected customer is hit. It was observed once and not checked on every page.
- R-07, overlapping logins (lead EO-22): with 6 tests running at the same time, a login sometimes showed another test customer's page (9 of 203 runs in Chromium and Firefox; 0 of 30 with one worker, too few to rule it out). It has not been reproduced without Playwright, so the tests run with one worker.
- R-07, Back after logout: Playwright's Firefox showed the saved accounts (the PBQ-23 behavior), WebKit showed the login panel, and Chromium showed the error page but still the customer's name and the menu (lead EO-23). PBQ-23 has not been repeated by hand on Firefox 162.0.

## 7. Not covered by test cases

- Admin Page settings: tested only at default values, by design (see the test plan).
- The SOAP services: not tested directly. The Bookstore services are out of scope.
- REST calls not tested: `initializeDB`, `setParameter`, the JMS start and stop calls, the position calls (buy, sell), and customers other than 12212.
- Database: the positions, stock, company and news tables, whether the default database login can change data, and whether the database port is reachable from another computer.
- About Us, Site Map, Products and Locations: static or external pages.
- Not tested: a lockout after repeated failed logins, manual testing in browsers other than Firefox (only the automated browser tests also ran in Chromium and WebKit), whether Contact Us messages are stored or sent, performance, and the Loan Provider, Loan Processor, and Threshold settings on the Admin Page.

## 8. Automated tests

Every automated test title starts with the ID of the manual test case it automates, so a test case can be searched for in the code. Known defects also carry their number in the title, for example `[PBQ-3]`. Paths are inside `playwright-tests/tests`. Browser tests run once in each of the three browsers, and API tests run once.

| Spec file | Test cases | Runs | Expected failures | TC IDs | Defects |
|---|---|---|---|---|---|
| `api/money.spec.ts` | 17 | 17 | 14 | TC-API-12 to 28 | PBQ-28, PBQ-31, PBQ-33 |
| `api/password.spec.ts` | 1 | 1 | 1 | TC-API-29 | PBQ-29 |
| `api/read-only.spec.ts` | 11 | 11 | 4 | TC-API-01 to 11 | PBQ-26, PBQ-27 |
| `isolated/api/destructive.spec.ts` | 2 | 2 | 2 | TC-API-30, 31 | PBQ-30, PBQ-32 |
| `isolated/decimals.spec.ts` | 3 | 9 | 3 | TC-F05-07, TC-F06-11, TC-F09-13 | PBQ-5, PBQ-11, PBQ-15 |
| `ui/f01-privacy.spec.ts` | 1 | 3 | 1 | TC-F01-10 | PBQ-20 |
| `ui/f01-register.spec.ts` | 9 | 27 | 3 | TC-F01-01 to 09 | PBQ-21 |
| `ui/f02-login.spec.ts` | 3 | 9 | 0 | TC-F02-01 to 03 | none |
| `ui/f03-open-account.spec.ts` | 8 | 24 | 2 | TC-F03-01 to 05, 07 to 09 | PBQ-12 |
| `ui/f04-accounts-overview.spec.ts` | 6 | 18 | 1 | TC-F04-01, 02, 04 to 07 | PBQ-25 |
| `ui/f04-activity-period.spec.ts` | 1 | 3 | 0 | TC-F04-03 | none |
| `ui/f05-transfer-funds.spec.ts` | 10 | 30 | 6 | TC-F05-01 to 06, 08 to 11 | PBQ-3, PBQ-4, PBQ-6, PBQ-7 |
| `ui/f06-bill-pay.spec.ts` | 11 | 33 | 3 | TC-F06-01 to 10, 12 | PBQ-8, PBQ-9, PBQ-10 |
| `ui/f07-find-by-date.spec.ts` | 3 | 9 | 0 | TC-F07-04, 05, 07 | none |
| `ui/f07-find-transactions.spec.ts` | 10 | 30 | 1 | TC-F07-01 to 03, 06, 08 to 13 | PBQ-19 |
| `ui/f08-update-contact.spec.ts` | 5 | 15 | 2 | TC-F08-01 to 05 | PBQ-21 |
| `ui/f09-request-loan.spec.ts` | 10 | 30 | 7 | TC-F09-01, 04, 05, 07 to 12, 14 | PBQ-13, PBQ-14, PBQ-16, PBQ-17, PBQ-18 |
| `ui/f10-contact-us.spec.ts` | 5 | 15 | 2 | TC-F10-01 to 05 | PBQ-24 |
| `ui/f11-logout.spec.ts` | 6 | 18 | 1 | TC-F11-01 to 06 | PBQ-23 |
| `ui/f12-forgot-login.spec.ts` | 8 | 24 | 5 | TC-F12-01 to 08 | PBQ-22 |
| **Total: 20 files** | **130** | **328** | **58** | | **31 defects** |

- `npm test` makes 317 of the runs. The 11 runs under `isolated/` break or wipe data, so they run with `npm run test:isolated`, followed by a restart of ParaBank.
- TC-F11-02 (PBQ-23) is an expected failure in Firefox only. In Chromium and WebKit it runs as a normal test.
- Each expected failure was first run without the marker and failed on its own defect. The marker itself accepts any failure.
- PBQ-34 and PBQ-35 are database findings with no automated test, and the SQL checks (DB-01 to DB-09) are not automated.

Test cases not automated (reasons in `docs/automation-plan.md`):

| Test case | Reason |
|---|---|
| TC-F03-06 | Needs a funding account with a negative balance, which a new customer cannot get without relying on another defect |
| TC-F09-02, TC-F09-03 | The intended loan limit is unknown |
| TC-F09-06 | The intended rule for a zero down payment is unknown |
| TC-F10-06 | The page does not show the message back, so there is nothing to check |
| TC-P01-01 | The links open technical service descriptions, of low value as a browser test |
