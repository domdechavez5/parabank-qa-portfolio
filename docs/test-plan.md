# ParaBank Test Plan (v1.1)

Last updated: December 8, 2026

Status: executed (browser testing and REST API testing). Results are in `reports/test-summary-report.md`; the mapping of features and API areas to test cases to defects is in `docs/traceability-matrix.md`.

## 1. Introduction

This plan describes how the ParaBank demo banking application was tested. ParaBank is a sample online banking app from Parasoft, run locally. The testing is a portfolio project: manual testing in the browser first, then testing of the application's REST API with Postman and curl, with data validation and automated UI tests planned as later phases. This document covers the browser phase and the REST API phase.

There is no formal requirements document for ParaBank. Expected behavior is inferred from the page text, the OpenAPI documentation, and common banking rules. Where the correct behavior was unclear, the expected result states the assumption, and the question is recorded in Section 9 instead of being guessed.

## 2. Scope

### In scope
- Browser: functional features F-01 to F-12 in the feature inventory (Register, Login, Open New Account, Accounts Overview, Transfer Funds, Bill Pay, Find Transactions, Update Contact Info, Request Loan, Contact Us, Log Out, and Forgot login info?, which was added after exploratory testing), and the service links on the Home page.
- REST API (http://localhost:8080/parabank/services/bank, described by its OpenAPI file): reading customers, accounts and transactions; login; and the calls that change data: transfer, deposit, withdraw, bill pay, request loan, create account, update customer, and the administrative call that clears the database.
- Balance consistency across features (transfers, bill payments, new accounts, and loans keep account balances and the overview total consistent).
- Behavior on invalid input, especially in the money-related features, in the browser and in the API.
- Privacy and session behavior: what another customer can see, what remains after logging out, and what the API allows without logging in.
- Agreement between the browser and the API: the same data, and the same behavior for the same input.

### Out of scope
- External sites (Products, Locations pages) and the Bookstore services: not part of the banking application.
- The SOAP services: not tested.
- REST calls not tested: initializeDB, setParameter, the JMS start and stop calls, and the position calls (buy, sell).
- Load and performance testing.
- Security penetration testing: security observations are recorded but not exploited.
- Admin Page settings: tested only at their default values. Settings are not changed.
- Browsers other than Firefox: covered later by a short manual spot check and by the automated suite.

## 3. Test approach

### Test levels
- **Functional:** each feature is checked against its visible behavior and the documented rules.
- **Integration:** actions that affect more than one account or page are checked end to end (for example, a transfer changes both balances, and the change appears in Accounts Overview and Find Transactions).
- **System integration (SIT):** done in the API phase. The data returned by the REST API was compared with what the browser shows (customer details, accounts, balances, transactions), and the same bad inputs were tried in both. They agree on the data and, for amounts, on the defects.
- **Regression:** the high-priority cases are re-run after any environment change (restart, setting change) to confirm results are repeatable, and repeatedly through automation. ParaBank is a third-party application and will not be modified, so defects found are documented but not fixed or retested against a fix.
- **User acceptance (UAT):** 7 scenarios written from a customer's point of view, in plain language (`test-cases/uat-scenarios.md`).

### Test design techniques and where they were used
- **Boundary value analysis:** amounts at and around limits in Transfer Funds, Bill Pay, Open New Account (the $100.00 minimum) and Request Loan.
- **Equivalence partitioning:** valid and invalid classes for amounts (positive, zero, negative, non-numeric, too many decimals, empty), dates, account types, and personal data fields.
- **Decision table:** planned for Request Loan approval. A separate table was not produced; the boundary cases TC-F09-02 to TC-F09-06 explore the same combinations, and the investigation of the approval rule is described in PBQ-13.
- **State transition:** applied lightly: logged-in and logged-out states (Log Out cases) and accounts with positive, zero and negative balances.
- **Exploratory testing:** used throughout. It found the Forgot login info? defect (PBQ-22) and led to the root cause investigation of the decimals failure and to the API tests.
- **API request and response checks:** status code, body and data against expectations, negative tests on every input, calls sent with no credentials, and a comparison with the browser. Done with Postman and with curl as a second, independent tool.
- **Automated checks:** a Postman collection of 15 read-only checks (`api-tests/postman`) that can be re-run in seconds. Three of its checks describe defects (PBQ-26, PBQ-27) and fail on purpose until those are fixed.

## 4. Risks and priorities

| ID | Risk | Related items | Priority | Outcome |
|---|---|---|---|---|
| R-01 | Transfers and bill payments accept negative amounts and amounts above the balance, which could allow unauthorized overdrafts or reversed payments | F-05, F-06, REST API | High | Confirmed: PBQ-3, PBQ-4, PBQ-8, PBQ-9, and through the API PBQ-31 |
| R-02 | Balances or the overview total become inconsistent after transfers, bill payments, new accounts, or loans | F-03, F-04, F-05, F-06, F-09, REST API | High | Confirmed in some flows: PBQ-8, PBQ-12, PBQ-14 (money created or accounts overdrawn), PBQ-18 (balance without history), and through the API PBQ-31, PBQ-33. The total was consistent in normal flows |
| R-03 | Loan approval rules are unclear, depend on admin settings, and behave inconsistently with other features | F-09 | High | Confirmed: PBQ-13 to PBQ-18 |
| R-04 | Invalid amounts (too many decimals, empty, non-numeric) cause generic internal errors, and the error persists when moving to other sections, leaving the site not working properly | F-05, F-06, F-09, REST API | High | Confirmed: PBQ-5, PBQ-11, PBQ-15, PBQ-32 (the site or API breaks), PBQ-6, PBQ-16 (generic errors). Cause investigated in `reports/root-cause-case-study.md` |
| R-05 | Find Transactions returns results that don't match the selected account | F-07 | Medium | Confirmed: PBQ-19, and PBQ-20 (found to cross customers) |
| R-06 | Personal data fields accept any text, so invalid data may be stored | F-01, F-08, F-10, REST API | Medium | Confirmed: PBQ-21, PBQ-24, and through the API PBQ-31 |
| R-07 | Session handling: no lockout rule seen for failed logins, and page access after logout is unverified | F-02, F-11 | Medium | Partly confirmed: PBQ-23. A lockout was not tested |
| R-08 | Test results are not repeatable without a reset, because user-created data is lost on restart | Environment notes | Low | Managed by restarting to the baseline. Seeded entries are dated relative to the day ParaBank starts |
| R-09 | Added during testing: account recovery exposes credentials or logs a user in | F-12 | High | Confirmed: PBQ-22 |
| R-10 | Added during testing: one customer can read another customer's data | F-07 | High | Confirmed: PBQ-20 |
| R-11 | Added during API testing: the REST API needs no authentication, so anyone can read customer data, move money, change passwords and clear the database | REST API | High | Confirmed: PBQ-26, PBQ-28, PBQ-29, PBQ-30 |
| R-12 | Added during API testing: the REST API does not validate its input | REST API | High | Confirmed: PBQ-31, PBQ-32, PBQ-33 |

Priority reflects the potential impact if the feature fails (especially anything involving money or customer data) and how likely a failure is, based on early observations. R-09 to R-12 were not in the first version of this plan; they were found during exploratory and API testing.

## 5. Test environment and data

- Application: ParaBank run locally on Windows 11 (Java 21, Maven), at http://localhost:8080/parabank, default Admin settings.
- Browser: Mozilla Firefox (64-bit): 153.0.1 when testing started (October 20), 158.0.1 from October 23 and 161.0 from November 30 (update history in environment-notes.md).
- API tools: Postman (free account) with a collection imported from the OpenAPI file, and curl. The REST base address is http://localhost:8080/parabank/services/bank. The API needs no authentication, so none was configured.
- A restart resets the application to a known baseline: built-in user `john` with seeded accounts, and all other data is removed. The seeded entries are dated relative to the day ParaBank starts, so dates are recorded at execution time. Account numbers and transaction IDs repeat from run to run.
- Read-only checks (browser or API) use `john`, whose seeded data is the same after every restart. Tests that change data use a freshly registered user, or restart ParaBank afterward. Calls that change data through the API are run only against the local application, and the call that clears the database is run last in a session.
- All data is made up. No real personal or financial information is used. The demo customer's details are ParaBank's built-in sample data.
- Details are in `docs/environment-notes.md`.

## 6. Entry and exit criteria

**Entry (testing can start when):**
- The application runs on default settings and the baseline data is confirmed.
- The feature inventory and this plan are committed.
- The test case template is ready.

**Exit (testing is finished when):**
- All high-priority test cases have been executed.
- At least 90% of planned test cases have been executed (pass, fail, and blocked all count as executed). Unexecuted cases are listed with the reason.
- All defects found are logged and triaged.
- No Critical defect is left unresolved without a recorded explanation.
- The test summary report is written.

The result against each criterion is in `reports/test-summary-report.md`.

## 7. Defect management

- Defects are logged in a Jira space (key PBQ). Each report includes a title, steps to reproduce, expected result, actual result, environment details, and evidence (screenshot or output). A copy of each report with its evidence is kept in the `bugs` folder.
- The Jira space has no Severity or Priority field, so both are written at the top of each description and as a label.
- Severity: **Critical** (money is handled wrongly, customer data or credentials are exposed or can be changed by someone who should not have access, or the application is unusable), **Major** (a feature fails or gives a wrong result), **Minor** (cosmetic or low impact).
- Priority (High, Medium, Low) is set separately and reflects how urgently a fix is needed.
- Leads and observations are only logged as defects after they have been reproduced with repeatable steps.
- Findings that share one cause are reported together (for example PBQ-31, eleven API cases with no input validation). The same cause reached through a different entry point is reported separately and linked (PBQ-5, PBQ-11, PBQ-15 and PBQ-32), so a developer can see every place to fix.
- ParaBank will not be modified, so defects are documented and not retested against a fix.

## 8. Deliverables

| Deliverable | Location |
|---|---|
| Feature inventory | `docs/feature-inventory.md` |
| Environment notes | `docs/environment-notes.md` |
| Browser test cases (105) with results and evidence | `test-cases/parabank-test-cases.csv`, `reports/evidence/` |
| API test cases (31) with results and evidence | `test-cases/parabank-api-test-cases.csv`, `reports/evidence/` |
| Postman collection with 15 automatic checks | `api-tests/postman/` |
| Traceability matrix | `docs/traceability-matrix.md` |
| Defect reports (31, PBQ-3 to PBQ-33) | `bugs/` and the Jira space |
| UAT scenarios (7) | `test-cases/uat-scenarios.md` |
| Test summary report with a go/no-go recommendation | `reports/test-summary-report.md` |
| Root cause case study | `reports/root-cause-case-study.md` |

## 9. Open questions

### Answered by testing
- **More than two decimals:** it is not handled; the amount is applied and the site or API later fails (PBQ-5, PBQ-11, PBQ-15, PBQ-32).
- **Find Transactions and the account selector:** the Transaction ID search ignores it; the date and amount searches respect it (PBQ-19).
- **Format rules for SSN, phone and zip code:** there is no format check in Register, Update Contact Info, Contact Us and the API (PBQ-21, PBQ-24, PBQ-31), although required fields are checked in the browser.
- **How a new loan account counts in the total:** its balance is added as a positive amount, so a loan raises the total (an observation; the intended behavior is unknown).
- **Loan rules:** the down payment is compared with the total of all accounts (PBQ-13). A zero down payment is approved.
- **Does the REST API need a login?** No. It needs none for reading, changing data, changing a password, or clearing the database (PBQ-26, PBQ-28, PBQ-29, PBQ-30).
- **Do the browser and the API agree?** Yes, on the data, and on the amount defects (the same missing checks).

### Still open
1. What is the intended rule when a transfer or bill payment exceeds the available balance? (the seeded data contains negative accounts)
2. What is the maximum loan amount, and what do the Loan Processor, Loan Provider and Threshold settings change?
3. Why do seeded accounts 12345 and 12678 have negative balances with $0.00 available?
4. Does Contact Us actually send or store the message?
5. Is there a limit on failed login or account-recovery attempts?
6. Do the Back-button and page-address findings repeat in other browsers?
7. Do the other administrative REST calls (initializeDB, setParameter) need no login either, and can other customers' data be read, changed or deleted in the same way?
8. Can customer, account or transaction numbers be guessed? (they are small numbers; not tested)

## 10. Changes

**v1.0 (from v0.1):**
- Scope extended to Forgot login info? and the Home page links, and out-of-scope list updated.
- Regression wording corrected (ParaBank will not be fixed), R-04 raised to High, and the exit criterion clarified as an execution rate (changes made after review of v0.1).
- Risk table extended with outcomes and two risks found during testing (R-09, R-10).
- Severity definition for Critical extended to cover exposure of customer data or credentials.
- Test design techniques now say where they were used, and the decision table is described honestly.

**v1.1 (this version):**
- REST API testing added to the scope, the approach, the environment, the deliverables and the open questions. The SOAP services and a few REST calls stay out of scope.
- System integration (SIT) is now done, not planned.
- Risks R-11 and R-12 added, and the outcomes of R-01 to R-06 extended with the API defects.
- Severity definition for Critical extended to data or money that someone without the right to it can read or change.
- Defect management explains how findings with a shared cause are grouped.