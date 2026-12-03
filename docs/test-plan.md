# ParaBank Test Plan (v1.0)

Last updated: December 2, 2026

Status: executed. Results are in `reports/test-summary-report.md`, the mapping of features to test cases to defects is in `docs/traceability-matrix.md`.

## 1. Introduction

This plan describes how the ParaBank demo banking application was tested. ParaBank is a sample online banking app from Parasoft, run locally. The testing is a portfolio project that covers manual testing first, then API testing, data validation, and automation in later phases. This document covers the manual testing phase.

There is no formal requirements document for ParaBank. Expected behavior is inferred from the page text, the Services and OpenAPI documentation, and common banking rules. Where the correct behavior was unclear, the expected result states the assumption, and the question is recorded in Section 9 instead of being guessed.

## 2. Scope

### In scope
- Functional features F-01 to F-12 in the feature inventory: Register, Login, Open New Account, Accounts Overview, Transfer Funds, Bill Pay, Find Transactions, Update Contact Info, Request Loan, Contact Us, Log Out, and Forgot login info? (added after exploratory testing).
- The service links on the Home page (checked only for what they open).
- Balance consistency across features (for example, transfers, bill payments, new accounts, and loans keep account balances and the overview total consistent).
- Behavior on invalid input, especially in the money-related features.
- Privacy and session behavior that can be observed from the browser: what another customer can see, and what remains after logging out.

### Out of scope
- External sites (Products, Locations pages): not part of the application.
- Bookstore services: not part of the banking application.
- The SOAP and REST services: planned for the API testing phase.
- Load and performance testing: not part of the manual phase.
- Security penetration testing: outside the scope of this phase. Security observations are recorded but not exploited.
- Admin Page settings: tested only at their default values. Settings are not changed.
- Browsers other than Firefox: covered later by a short manual spot check and by the automated suite.

## 3. Test approach

### Test levels
- **Functional:** each feature is checked against its visible behavior and the documented rules.
- **Integration:** actions that affect more than one account or page are checked end to end (for example, a transfer changes both balances, and the change appears in Accounts Overview and Find Transactions).
- **System integration (SIT):** UI actions are compared with the results of the matching service calls, in the API testing phase.
- **Regression:** the high-priority cases are re-run after any environment change (restart, setting change) to confirm results are repeatable, and repeatedly through the automated suite later in the project. ParaBank is a third-party application and will not be modified, so defects found are documented but not fixed or retested against a fix.
- **User acceptance (UAT):** 7 scenarios written from a customer's point of view, in plain language (`test-cases/uat-scenarios.md`).

### Test design techniques and where they were used
- **Boundary value analysis:** amounts at and around limits in Transfer Funds, Bill Pay, Open New Account (the $100.00 minimum) and Request Loan (loan amount and down payment against the funds).
- **Equivalence partitioning:** valid and invalid classes for amounts (positive, zero, negative, non-numeric, too many decimals, empty), dates, account types, and personal data fields.
- **Decision table:** planned for Request Loan approval. A separate table was not produced; the boundary cases TC-F09-02 to TC-F09-06 explore the same combinations (loan amount and down payment compared with the funds), and the investigation of the approval rule is described in PBQ-13.
- **State transition:** applied lightly: logged-in and logged-out states (Log Out cases) and accounts with positive, zero and negative balances (Open New Account and Accounts Overview cases).
- **Exploratory testing:** used throughout, and it found the Forgot login info? defect (PBQ-22) and led to the root cause investigation of the decimals failure.

## 4. Risks and priorities

| ID | Risk | Related items | Priority | Outcome |
|---|---|---|---|---|
| R-01 | Transfers and bill payments accept negative amounts and amounts above the balance, which could allow unauthorized overdrafts or reversed payments | F-05, F-06 | High | Confirmed: PBQ-3, PBQ-4, PBQ-8, PBQ-9 |
| R-02 | Balances or the overview total become inconsistent after transfers, bill payments, new accounts, or loans | F-03, F-04, F-05, F-06, F-09 | High | Confirmed in some flows: PBQ-8, PBQ-12, PBQ-14 (money created or accounts overdrawn), PBQ-18 (balance without history). The total was consistent in normal flows |
| R-03 | Loan approval rules are unclear, depend on admin settings, and behave inconsistently with other features | F-09 | High | Confirmed: PBQ-13 to PBQ-18 |
| R-04 | Invalid amounts (too many decimals, empty, non-numeric) cause generic internal errors, and the error persists when moving to other sections, leaving the site not working properly | F-05, F-06, F-09 | High | Confirmed: PBQ-5, PBQ-11, PBQ-15 (site breaks), PBQ-6, PBQ-16 (generic errors). Cause investigated in `reports/root-cause-case-study.md` |
| R-05 | Find Transactions returns results that don't match the selected account | F-07 | Medium | Confirmed: PBQ-19, and PBQ-20 (found to cross customers) |
| R-06 | Personal data fields accept any text, so invalid data may be stored | F-01, F-08, F-10 | Medium | Confirmed: PBQ-21, PBQ-24 |
| R-07 | Session handling: no lockout rule seen for failed logins, and page access after logout is unverified | F-02, F-11 | Medium | Partly confirmed: PBQ-23. A lockout was not tested |
| R-08 | Test results are not repeatable without a reset, because user-created data is lost on restart | Environment notes | Low | Managed by restarting to the baseline. Seeded entries are dated relative to the day ParaBank starts |
| R-09 | Added during testing: account recovery exposes credentials or logs a user in | F-12 | High | Confirmed: PBQ-22 |
| R-10 | Added during testing: one customer can read another customer's data | F-07 | High | Confirmed: PBQ-20 |

Priority reflects the potential impact if the feature fails (especially anything involving money or customer data) and how likely a failure is, based on early observations. R-09 and R-10 were not in the first version of this plan; they were found during exploratory testing and by follow-up tests.

## 5. Test environment and data

- Application: ParaBank run locally on Windows 11 (Java 21, Maven), at http://localhost:8080/parabank, default Admin settings.
- Browser: Mozilla Firefox (64-bit): 153.0.1 when testing started (October 20), 158.0.1 from October 23 and 161.0 from November 30 (update history in environment-notes.md).
- A restart resets the application to a known baseline: built-in user `john` with seeded accounts, and all other data is removed. The seeded entries are dated relative to the day ParaBank starts, so dates are recorded at execution time. Account numbers and transaction IDs repeat from run to run.
- Read-only checks use `john`, whose seeded data is the same after every restart. Tests that change data use a freshly registered user, so each test starts from a known state and doesn't depend on changes made by earlier tests. Using `john` for a data-changing test is possible if ParaBank is restarted afterward to reset his data.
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

- Defects are logged in a Jira space (key PBQ). Each report includes a title, steps to reproduce, expected result, actual result, environment details, and evidence (screenshot or log excerpt). A copy of each report with its evidence is kept in the `bugs` folder.
- The Jira space has no Severity or Priority field, so both are written at the top of each description and as a label.
- Severity: **Critical** (money is handled wrongly, customer data or credentials are exposed to someone who should not see them, or the application is unusable), **Major** (a feature fails or gives a wrong result), **Minor** (cosmetic or low impact).
- Priority (High, Medium, Low) is set separately and reflects how urgently a fix is needed.
- Leads and observations are only logged as defects after they have been reproduced with repeatable steps.
- ParaBank will not be modified, so defects are documented and not retested against a fix.

## 8. Deliverables

| Deliverable | Location |
|---|---|
| Feature inventory | `docs/feature-inventory.md` |
| Environment notes | `docs/environment-notes.md` |
| Test cases (105) with results and evidence | `test-cases/parabank-test-cases.csv`, `reports/evidence/` |
| Traceability matrix | `docs/traceability-matrix.md` |
| Defect reports (23, PBQ-3 to PBQ-25) | `bugs/` and the Jira space |
| UAT scenarios (7) | `test-cases/uat-scenarios.md` |
| Test summary report with a go/no-go recommendation | `reports/test-summary-report.md` |
| Root cause case study | `reports/root-cause-case-study.md` |

## 9. Open questions

### Answered by testing
- **More than two decimals:** it is not handled; the amount is applied and the site later fails (PBQ-5, PBQ-11, PBQ-15).
- **Find Transactions and the account selector:** the Transaction ID search ignores it; the date and amount searches respect it (PBQ-19).
- **Format rules for SSN, phone and zip code:** there is no format check in Register, Update Contact Info and Contact Us (PBQ-21, PBQ-24), although required fields are checked.
- **How a new loan account counts in the total:** its balance is added as a positive amount, so a loan raises the total (an observation; the intended behavior is unknown).
- **Loan rules:** the down payment is compared with the total of all accounts (PBQ-13). A zero down payment is approved.

### Still open
1. What is the intended rule when a transfer or bill payment exceeds the available balance? (the seeded data contains negative accounts)
2. What is the maximum loan amount, and what do the Loan Processor, Loan Provider and Threshold settings change?
3. Why do seeded accounts 12345 and 12678 have negative balances with $0.00 available?
4. Does Contact Us actually send or store the message?
5. Is there a limit on failed login or account-recovery attempts?
6. Do the Back-button and page-address findings repeat in other browsers?

## 10. Changes from v0.1

- Scope extended to Forgot login info? and the Home page links, and out-of-scope list updated.
- Regression wording corrected (ParaBank will not be fixed), R-04 raised to High, and the exit criterion clarified as an execution rate (changes made after review of v0.1).
- Risk table extended with outcomes and two risks found during testing (R-09, R-10).
- Severity definition for Critical extended to cover exposure of customer data or credentials.
- Test design techniques now say where they were used, and the decision table is described honestly.
- Deliverables and open questions updated with the results.