# ParaBank QA Portfolio

[![Playwright tests](https://github.com/domdechavez5/parabank-qa-portfolio/actions/workflows/playwright.yml/badge.svg)](https://github.com/domdechavez5/parabank-qa-portfolio/actions/workflows/playwright.yml)

End-to-end testing of **ParaBank**, a demo online banking application from Parasoft, through the browser, its REST API and its database: test plan, 136 test cases and 9 database checks with evidence, 33 defect reports, a traceability matrix, a test summary report with a go/no-go recommendation, a root cause case study, user acceptance scenarios, a Postman collection with automatic checks, and automated browser and API tests with Playwright.

Author: Dom, Computer Engineering graduate (class of 2026), looking for QA and software testing roles.

All data used is made up. ParaBank is a third-party demo application, run locally and never modified. This repository contains only my testing work, not the application.

## Results at a glance

| | |
|---|---|
| Scope | 12 browser features, the Home page service links, the REST API, and the application's database |
| Test cases | 136, all executed: 77 passed, 59 failed (105 in the browser, 31 for the API) |
| Database checks | 9, all executed: 5 passed, 4 failed |
| Defects reported | 33: 15 Critical, 5 Major, 13 Minor |
| Automated tests (Playwright) | 130 of the 136 test cases: 99 browser (Chromium, Firefox, WebKit) and 31 API. Last results: `npm test` 317 passed, isolated tests 11 passed, including the expected failures for known defects |
| Postman checks | 15 read-only API checks: 12 pass, 3 fail on purpose until two filed defects are fixed |
| Recommendation | **No-go** as a production banking application |
| Testing period | October 20 to December 28, 2026 |

## The most serious findings

**In the REST API**
- **No login is needed for anything.** Anyone who can reach the API can read any customer's personal data (including the SSN), accounts and transactions (PBQ-26), move money, pay bills, take loans and open accounts (PBQ-28), change a customer's password and take over the account (PBQ-29), and clear the database with one request (PBQ-30).
- **No input is validated.** Negative, zero and above-balance amounts, overdrafts without limit, an underfunded new account, and invalid personal data are all accepted (PBQ-31).

**In the database**
- **Passwords and SSNs are stored as plain readable text** (PBQ-35), and the database server listens on all network addresses and accepts the default administrator login with an empty password (PBQ-34).

**In the browser**
- **Money can be created.** A negative amount in Bill Pay adds money to an account (PBQ-8), and so does a negative down payment in Request Loan (PBQ-14). A negative transfer moves money in the opposite direction (PBQ-3).
- **Accounts can be taken over.** "Forgot login info?" shows the password in plain text and logs the user in, and appears to need only a matching SSN (PBQ-22).
- **Customers can read each other's data.** A new customer can open another customer's transactions by typing in a transaction ID (PBQ-20).
- **One input can break the site.** An amount with a non-zero digit in the third or fourth decimal place, entered in Transfer Funds, Bill Pay, Request Loan or the API, makes most pages fail until the application is restarted (PBQ-5, PBQ-11, PBQ-15, PBQ-32). One later run suggests only the affected customer is hit (observed once). The [root cause case study](reports/root-cause-case-study.md) traces this to the application log and proves it with the values stored in the database.

## Automated tests (Playwright)

The [Playwright tests](playwright-tests/README.md) are written in TypeScript, and each test title starts with the ID of the manual case it automates. The [automation plan](docs/automation-plan.md) says what is automated, what is not, and why.

- Page objects and fixtures, with a new customer for every test that changes data.
- 58 tests are marked as expected failures because of known defects. When one "passes", the defect is still there. If it starts succeeding, Playwright reports it.
- Tests that break pages or clear the database are kept apart and run with their own command.

With ParaBank running:

```
cd playwright-tests
npm install
npx playwright install
npm test
npm run test:isolated
```

Restart ParaBank after the isolated tests.

**In GitHub Actions** ([workflow](.github/workflows/playwright.yml)): every push to `main` and every pull request runs the smoke and API tests. The full suite and the isolated tests run when started by hand. The first full run on GitHub (January 2, 2027) gave 317 passed and 11 passed, the same counts as on my computer.

## What's in this repository

| What | Where |
|---|---|
| Test plan (v1.2) | [docs/test-plan.md](docs/test-plan.md) |
| Feature inventory | [docs/feature-inventory.md](docs/feature-inventory.md) |
| Test environment notes | [docs/environment-notes.md](docs/environment-notes.md) |
| Browser test cases with results (CSV) | [test-cases/parabank-test-cases.csv](test-cases/parabank-test-cases.csv) |
| API test cases with results (CSV) | [test-cases/parabank-api-test-cases.csv](test-cases/parabank-api-test-cases.csv) |
| User acceptance scenarios (7) | [test-cases/uat-scenarios.md](test-cases/uat-scenarios.md) |
| Postman collection with automatic checks | [api-tests/postman/](api-tests/postman/) |
| Playwright tests (browser and API) | [playwright-tests/](playwright-tests/README.md) |
| Automation plan | [docs/automation-plan.md](docs/automation-plan.md) |
| SQL queries (read-only, including a reconciliation check) | [sql/reconciliation.sql](sql/reconciliation.sql) |
| SQL data validation report | [reports/sql-data-validation.md](reports/sql-data-validation.md) |
| Traceability matrix | [docs/traceability-matrix.md](docs/traceability-matrix.md) |
| Defect reports (PBQ-3 to PBQ-35) | [bugs/](bugs/) |
| Test summary report | [reports/test-summary-report.md](reports/test-summary-report.md) |
| Root cause case study | [reports/root-cause-case-study.md](reports/root-cause-case-study.md) |
| Screenshots and other evidence | [reports/evidence/](reports/evidence/) |

A good place to start is the test summary report, then one defect report from the `bugs` folder.

## How the testing was done

- **Planning:** a risk-based test plan with scope, risks, entry and exit criteria, and severity definitions. There was no requirements document, so each expected result states its assumption.
- **Test design:** boundary value analysis, equivalence partitioning, integration checks, and exploratory testing, with each case linked to a feature (or API area) and, when it failed, to a defect.
- **Execution:** every run started from the same reset baseline. Each result has evidence, and the cases that depend on dates or IDs record them at execution time.
- **REST API testing:** I imported the application's OpenAPI description into Postman, checked the data against what the browser shows, and tried the same bad inputs on both. I repeated key calls with curl as a second, independent tool, and sent every call with no credentials to find out what needs a login.
- **Database testing:** I connected to the application's own database and ran read-only SQL queries to compare it with the browser and the API, to check its integrity, to reconcile balances with transactions after normal operations (the check found the loan account with a balance and no transaction), and to see how credentials are stored.
- **Automation:** first a Postman collection of read-only checks, where the checks for a known defect fail on purpose. Then Playwright tests for the browser and the API, where known defects are marked as expected failures. Each expected failure was first run without the marker, to check that it failed on its own defect.
- **Defect reports:** each one has steps, expected and actual results, severity and priority, environment, and evidence. I reproduced each defect before reporting it, and each one states what was not tested. Findings with one shared cause are grouped, and the same cause in different places is linked.
- **Checking my own work:** the numbers in the traceability matrix, the test summary report and the test plan were verified against the CSV files and the defect reports with PowerShell commands.
- **Tools:** Jira (a team-managed space for the defects), Git and GitHub, Firefox, Postman, curl, Playwright, TypeScript, Node.js, ESLint, Prettier, PowerShell, SQL (HyperSQL's Database Manager), and the ParaBank console log.

## How I used AI

I used Claude (an AI assistant) to draft documents and test cases, to write the commands and scripts I used (PowerShell commands, curl requests, SQL queries, and the JavaScript checks in the Postman collection), to explain testing terms, to review my work, and to plan the project. I own everything in this repository: I ran every command, read its output, and can explain each test, each defect and each script. The AI was wrong several times, and the way I checked it matters more than the drafts:

- **I corrected its wording about regression.** The AI's draft test plan said defects would be retested "after a fix". ParaBank is third-party software and will never be fixed, so I rewrote it, both in the regression bullet and in the defect management section (Section 7).
- **I overruled its priority on a risk.** The AI recommended a medium priority for invalid amounts breaking the site. I saw that the error persisted across pages and broke the whole session, so I raised it to high. Later tests confirmed it (PBQ-5, PBQ-11, PBQ-15, PBQ-32).
- **I clarified an exit criterion.** The plan requires at least 90% of planned test cases to be executed. I made it clear that this is an execution rate, not a pass rate: passed, failed and blocked cases all count as executed.
- **I tested its claims against the application.** An AI-written note said Request Loan rejects a down payment above the selected account's balance. My probes showed the check uses the total of all accounts instead, so we corrected the claim in four documents and filed it as a defect (PBQ-13). In the same way, the AI's guess about the cause of the decimals failure was replaced by what the application log showed, and then by the values stored in the database.
- **I checked an expected result against the data.** The AI expected a search for 100.00 to return only the transfer I had just made. The baseline data already held a 100.00 entry for that account, so I confirmed it and the expected result was revised openly.
- **I corrected its reading of tool output.** When a curl command seemed to print no message, the AI explained it as the console cutting off the body. I re-read my output and found the message was there, hidden by the spacing, so the evidence was stronger than the AI had said.

**In the Playwright phase** Claude wrote most of the code. I ran and verified it, answered questions about it in my own words to check that I understood it, and wrote the login page object (`LoginPage`) myself.

Claude also wrote the GitHub Actions workflow. Its first run failed before any test, because Parasoft's download server refused the requests. Claude found the cause in the log and changed the workflow to use Maven Central, and I ran it again to confirm that it passed.

Every test case in the CSV files was run by me against the application, and the screenshots and outputs are mine.

## Running ParaBank yourself

ParaBank is open source: https://github.com/parasoft/parabank. I ran it locally with Java 21 and Maven 3.9 or newer:

```
git clone https://github.com/parasoft/parabank.git
cd parabank
mvn -DskipTests clean package cargo:run
```

Then open http://localhost:8080/parabank and log in as `john` / `demo`. Restarting the application resets it to the same baseline data.

To see the REST API finding for yourself (it only reads sample data, and changes nothing), with ParaBank running and no one logged in, run:

```
curl.exe http://localhost:8080/parabank/services/bank/accounts/13122
```

It returns the account without any login (PBQ-26). The same API also documents its calls at http://localhost:8080/parabank/api-docs/index.html.

## Status and next steps

- **Done:** manual testing in the browser, REST API testing with Postman and curl, database checks with SQL, automated browser and API tests with Playwright, and a GitHub Actions pipeline that runs them.

## Limits

This was testing of a demonstration application from the browser, its REST API and its database. It is not a full security audit or a performance test, manual testing used only Firefox (the automated browser tests also ran in Playwright's Chromium and WebKit builds), six manual cases and the database checks are not automated, the SOAP services and some REST calls were not tested, whether the database port can be reached from another computer was not tested, and some behaviors (for example whether Contact Us messages are sent) could not be verified. The summary report lists what was not covered.