# ParaBank Playwright Automation Plan

Last updated: January 2, 2027

Status: all planned tests are automated and run in GitHub Actions

## 1. Purpose and scope

This plan says which manual test cases are automated with Playwright, in what order, and which are left out and why. Every automated test traces back to one manual test case (the browser cases in `test-cases/parabank-test-cases.csv` and the API cases in `test-cases/parabank-api-test-cases.csv`). Nothing here is a new test idea. New ideas become manual cases first.

- In scope: the browser cases (UI tests through Playwright) and the REST API cases (through Playwright's request support).
- Out of scope for now: the SQL checks (DB-01 to DB-09, see open question 6), the SOAP services, and the Admin Page settings (tested only at defaults).
- The tests run against a local ParaBank that is never modified. All data is made up.

## 2. Decisions

1. **Titles.** Each test title starts with the ID of the manual case it automates, then a short description. One automated test per manual case. Cases that share the same steps with different data are written as one data-driven test that still produces one test per ID.
2. **Known defects.** A manual case whose Status is Fail becomes an expected-failure test (`test.fail()`) with its PBQ number in the title and an issue annotation. It passes while the defect exists, and it shows up as "unexpectedly passed" when the defect is fixed. A manual Pass becomes a normal test.
3. **Data groups.**
   - **R (read-only):** reads john's baseline data or checks logged-out pages. It never changes anything, so it can run at any time.
   - **U (own user):** the test registers its own new customer with a unique username and never touches john. The account numbers are read from the page, never typed.
   - **X (isolated):** breaks the site or destroys data. It runs last, on its own, and ParaBank is restarted afterwards.
4. **Same rule, different data.** A new customer starts with one account of 515.50. U tests that need two accounts open a second one first, so their balances differ from the manual cases. Each such test says in a comment that it checks the same rule as the manual case with different data.
5. **Data that must not be hard-coded:** dates, and account numbers or transaction IDs created during a run. The seeded baseline IDs of john's data repeat after every restart, so they may be used.
6. **Workers.** One worker (tests run one after another) until the lead about overlapping logins is understood. During diagnostic runs with several tests at the same time, ParaBank sometimes showed one test user another customer's page. That lead is not a filed defect.
7. **Evidence.** A screenshot at the end of every test, and a trace for every failed test, in the HTML report. Generated evidence is not committed. The existing manual screenshots stay as the evidence for the defects. Playwright screenshots show the page only, without the address bar.
8. **Browsers.** The three Playwright projects (chromium, firefox, webkit). Every result names its project. Playwright's Firefox is its own build, not the Firefox installed on this computer.
9. **Tags.** `@smoke` for the critical paths, `@regression` for the rest, `@api` for API tests, `@isolated` for group X.
10. **Order of work.** The waves below, in order. Each wave ends with a pull request.
11. **Pipeline.** GitHub Actions (`.github/workflows/playwright.yml`) on Ubuntu, against one fixed ParaBank commit. Pushes to `main` and pull requests run the smoke and API tests (53 tests). A run started by hand does the full suite, then the isolated tests last. Browser tests use all three browsers. There is no scheduled run. The HTML reports are saved as an artifact for 30 days.

## 3. Browser tests

Expected results follow the manual Status: Pass means a normal test, Fail means an expected-failure test.

| Wave | Group | Tag | Test cases | Notes |
|---|---|---|---|---|
| 1 | R | @smoke | TC-F02-01, TC-F04-01, TC-F11-01 | Login, the total equals the sum of the balances, log out. Read-only on john |
| 1 | U | @smoke | TC-F01-01, TC-F01-08, TC-F03-01, TC-F05-01, TC-F06-01 | The paths of three customer scenarios (sign up, move money, pay a bill). Transfer and bill pay use the new user's two accounts |
| 2 | R | @regression | TC-F02-02, TC-F02-03, TC-F04-02, TC-F04-04, TC-F04-05, TC-F04-06, TC-F04-07, TC-F11-02, TC-F11-03, TC-F11-04, TC-F11-05 | Wrong and empty login, account and transaction details, filters, protected pages after logging out. The Back-button case runs in all three projects and is an expected failure in firefox only, where it shows the known defect (see the Changes table) |
| 2 | U | @regression | TC-F11-06 | Switching from john to a new user |
| 3 | R | @regression | TC-F01-02, TC-F01-03, TC-F01-04, TC-F10-01, TC-F10-02, TC-F10-03, TC-F10-04, TC-F10-05, TC-F12-02, TC-F12-04, TC-F12-05 | Logged-out form checks that create or change nothing. The Contact Us success case checks the page text only, because the console cannot be seen |
| 3 | U | @regression | TC-F01-05, TC-F01-06, TC-F01-07, TC-F01-09, TC-F01-10, TC-F08-01, TC-F08-02, TC-F08-03, TC-F08-04, TC-F08-05, TC-F12-01, TC-F12-03, TC-F12-06, TC-F12-07, TC-F12-08 | Registration with invalid formats, privacy between customers, contact info updates, account recovery |
| 4 | U | @regression | TC-F03-02, TC-F03-03, TC-F03-04, TC-F03-05, TC-F03-07, TC-F03-08, TC-F03-09 | Open New Account |
| 4 | U | @regression | TC-F05-02, TC-F05-03, TC-F05-04, TC-F05-05, TC-F05-06, TC-F05-08, TC-F05-09, TC-F05-10, TC-F05-11 | Transfer Funds, written as a data-driven test over the amounts |
| 4 | U | @regression | TC-F06-02, TC-F06-03, TC-F06-04, TC-F06-05, TC-F06-06, TC-F06-07, TC-F06-08, TC-F06-09, TC-F06-10, TC-F06-12 | Bill Pay |
| 4 | U | @regression | TC-F09-01, TC-F09-04, TC-F09-05, TC-F09-07, TC-F09-08, TC-F09-09, TC-F09-10, TC-F09-11, TC-F09-12, TC-F09-14 | Request Loan. The loan result checks the new account and the From account only, because how a loan counts in the total is an open question |
| 4 | U | @regression | TC-F07-01, TC-F07-02, TC-F07-03, TC-F07-06, TC-F07-08, TC-F07-09, TC-F07-10, TC-F07-11, TC-F07-12, TC-F07-13 | Find Transactions without relative dates |
| 5 | X | @isolated | TC-F05-07, TC-F06-11, TC-F09-13 | More than two decimals breaks the site until restart. Run last, then restart ParaBank. An observation suggests only the affected customer is hit. They stay isolated, with their own command: npm run test:isolated |
| 6 | U | @regression | TC-F04-03, TC-F07-04, TC-F07-05, TC-F07-07 | Dates are read from the transaction's own row. The browser and ParaBank run on the same computer, so no time zone is pinned |

### Browser cases not automated

| Test case | Reason |
|---|---|
| TC-F03-06 | Needs a funding account with a negative balance. John's would be changed, and a new user cannot get one without relying on another defect. The same cause is covered by the other two cases for the minimum balance |
| TC-F09-02 | The intended loan limit is unknown. The manual result is an observation, and a test would only freeze undefined behaviour |
| TC-F09-03 | Same reason as the previous loan case |
| TC-F09-06 | The intended rule for a zero down payment is unknown. Same reason |
| TC-F10-06 | The page does not show the message back, so how special characters are handled cannot be checked |
| TC-P01-01 | The links open technical service descriptions (WSDL and WADL). Low value as a browser test, to revisit |

### Browser totals

| Item | Count |
|---|---|
| Manual browser cases | 105 |
| Planned, waves 1 to 5 | 95 |
| Planned, wave 6 | 4 |
| Not automated | 6 |
| Planned tests expected to pass | 62 |
| Planned tests expected to fail (known defects) | 37 |

## 4. API tests

API tests do not need a browser, so they run in their own Playwright project, once. API paths are written relative to the base address of the REST service.

| Wave | Group | Tag | Test cases | Notes |
|---|---|---|---|---|
| A1 | R | @api | TC-API-01, TC-API-02, TC-API-03, TC-API-04, TC-API-05, TC-API-06, TC-API-07, TC-API-08, TC-API-09, TC-API-10, TC-API-11 | Read-only calls with no login. The date case converts the API's milliseconds to local time and compares it with the page |
| A2 | U | @api | TC-API-12, TC-API-13, TC-API-14, TC-API-15, TC-API-16, TC-API-17, TC-API-18, TC-API-19, TC-API-20, TC-API-21, TC-API-22, TC-API-23, TC-API-24, TC-API-25, TC-API-26, TC-API-27, TC-API-28 | Calls that move money or change data, on a new customer's accounts, never john's. The no-login money case sends several calls |
| A3 | U | @api | TC-API-29 | Changes a password with no login. Only ever on a new customer |
| A4 | X | @isolated | TC-API-30, TC-API-31 | One clears the whole database, the other breaks account reading for the customer it hits. Run last, then restart ParaBank |

### API totals

| Item | Count |
|---|---|
| Manual API cases | 31 |
| Planned | 31 |
| Planned tests expected to pass | 10 |
| Planned tests expected to fail (known defects) | 21 |

## 5. Open questions

1. How does an API test get its own customer? Answered: a fixture registers it through the browser, and the login call returns its ID. Whether the REST API can create a customer was not checked.
2. Which data can be created through the API instead of the browser? API tests create accounts and withdrawals through the API. Browser tests still set up through the browser.
3. Do all three browsers run the whole suite, or only the smoke tests in two of them? Answered: all three run the smoke tests on pushes and pull requests, and the whole suite in a run started by hand.
4. What is behind the overlapping-login lead, and does it also depend on the browser? Until then, one worker.
5. Does the more-than-two-decimals failure affect only the customer whose account got the amount? Observed once: the smoke tests (john and new customers) all passed right after the three isolated tests, without a restart. Not checked for every page or for the API.
6. Should the SQL checks be automated too, and how? Playwright has no database client, so it would need an extra library or a separate script run after the tests. The strongest candidate is the reconciliation check (a balance change equals new credits minus new debits). To be decided after the Playwright waves.

## 6. Changes

| Date | Change |
|---|---|
| December 17, 2026 | First draft |
| December 17, 2026 | SQL checks changed from out of scope to out of scope for now, and open question 6 added |
| December 20, 2026 | The Back-button case now runs in all three projects instead of firefox only. In an observation run, Playwright's firefox showed the saved Accounts Overview with the accounts (the known defect), chromium showed the error page but still the customer's name and the menu, and webkit showed the login panel. Only firefox is marked as an expected failure |
| December 22, 2026 | The isolated tests got their own folder and command, and open question 5 has a first observation |
| December 29, 2026 | All planned tests automated. Added a type check, linter and formatter. Open questions 1 and 2 answered |
| January 2, 2027 | GitHub Actions pipeline added, and open question 3 answered. The first full run there gave 317 passed and 11 isolated passed |