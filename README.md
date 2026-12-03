# ParaBank QA Portfolio

End-to-end manual testing of **ParaBank**, a demo online banking application from Parasoft: test plan, 105 test cases with screenshot evidence, 23 defect reports, a traceability matrix, a test summary report with a go/no-go recommendation, a root cause case study, and user acceptance scenarios.

Author: Dominic (domdechavez5), Computer Engineering graduate (class of 2026), looking for QA and software testing roles.

All data used is made up. ParaBank is a third-party demo application, run locally and never modified. This repository contains only my testing work, not the application.

## Results at a glance

| | |
|---|---|
| Features tested | 12 features plus the Home page service links |
| Test cases | 105, all executed: 67 passed, 38 failed |
| Defects reported | 23: 8 Critical, 4 Major, 11 Minor |
| Recommendation | **No-go** as a production banking application |
| Testing period | October 20 to December 2, 2026 |

## The most serious findings

- **Money can be created.** A negative amount in Bill Pay adds money to an account (PBQ-8), and so does a negative down payment in Request Loan (PBQ-14). A negative transfer moves money in the opposite direction (PBQ-3).
- **Accounts can be taken over.** "Forgot login info?" shows the password in plain text and logs the user in, and appears to need only a matching SSN (PBQ-22).
- **Customers can read each other's data.** A new customer can open another customer's transactions by typing in a transaction ID (PBQ-20).
- **One input can break the site.** An amount with more than two decimals, entered in Transfer Funds, Bill Pay or Request Loan, makes most pages fail until the application is restarted (PBQ-5, PBQ-11, PBQ-15). The [root cause case study](reports/root-cause-case-study.md) traces this to the application log.

## What's in this repository

| What | Where |
|---|---|
| Test plan (v1.0) | [docs/test-plan.md](docs/test-plan.md) |
| Feature inventory | [docs/feature-inventory.md](docs/feature-inventory.md) |
| Test environment notes | [docs/environment-notes.md](docs/environment-notes.md) |
| Test cases with results (CSV) | [test-cases/parabank-test-cases.csv](test-cases/parabank-test-cases.csv) |
| User acceptance scenarios (7) | [test-cases/uat-scenarios.md](test-cases/uat-scenarios.md) |
| Traceability matrix | [docs/traceability-matrix.md](docs/traceability-matrix.md) |
| Defect reports (PBQ-3 to PBQ-25) | [bugs/](bugs/) |
| Test summary report | [reports/test-summary-report.md](reports/test-summary-report.md) |
| Root cause case study | [reports/root-cause-case-study.md](reports/root-cause-case-study.md) |
| Screenshots and other evidence | [reports/evidence/](reports/evidence/) |

A good place to start is the test summary report, then one defect report from the `bugs` folder.

## How the testing was done

- **Planning:** a risk-based test plan with scope, risks, entry and exit criteria, and severity definitions. There was no requirements document, so each expected result states its assumption.
- **Test design:** boundary value analysis, equivalence partitioning, integration checks, and exploratory testing, with each case linked to a feature and, when it failed, to a defect.
- **Execution:** every run started from the same reset baseline. Each result has screenshots, and the cases that depend on dates or IDs record them at execution time.
- **Defect reports:** each one has steps, expected and actual results, severity and priority, environment, and evidence. I reproduced each defect before reporting it, and each one states what was not tested.
- **Checking my own work:** the numbers in the traceability matrix were verified against the CSV with PowerShell commands.
- **Tools:** Jira (a team-managed space for the defects), Git and GitHub, Firefox, PowerShell, and the ParaBank console log.

## How I used AI

I used Claude (an AI assistant) to draft documents and test cases, explain testing terms, review my work, and plan the project. I own everything in this repository and can explain each test and each defect. The AI was wrong several times, and the way I checked it matters more than the drafts:

- **I corrected its wording about regression.** The AI's draft test plan said defects would be retested "after a fix". ParaBank is third-party software and will never be fixed, so I rewrote that part of the plan.
- **I overruled its priority on a risk.** The AI recommended a medium priority for invalid amounts breaking the site. I saw that the error persisted across pages and broke the whole session, so I raised it to high. A test later confirmed it (PBQ-5, PBQ-11, PBQ-15).
- **I tested its claims against the application.** An AI-written note said Request Loan rejects a down payment above the selected account's balance. My probes showed the check uses the total of all accounts instead, so we corrected the claim in four documents and filed it as a defect (PBQ-13). In the same way, the AI's guess about the cause of the decimals failure ("the transaction is stored in a form pages cannot read") was replaced by what the application log showed.
- **I checked an expected result against the data.** The AI expected a search for 100.00 to return only the transfer I had just made. The baseline data already held a 100.00 entry for that account, so I confirmed it and the expected result was revised openly.

Every test case in the CSV was run by me against the application, and the screenshots are mine.

## Running ParaBank yourself

ParaBank is open source: https://github.com/parasoft/parabank. I ran it locally with Java 21 and Maven 3.9 or newer:

```
git clone https://github.com/parasoft/parabank.git
cd parabank
mvn -DskipTests clean package cargo:run
```

Then open http://localhost:8080/parabank and log in as `john` / `demo`. Restarting the application resets it to the same baseline data.

## Status and next steps

- **Done:** manual testing (this repository).
- **Planned, not done yet:** API testing in Postman (using the application's OpenAPI description), SQL data validation, and automated UI tests with Playwright run in GitHub Actions. They will be added to this repository as they are completed.

## Limits

This was testing of a demonstration application from the browser. It is not a security audit or a performance test, only Firefox was used, and some behaviors (for example whether Contact Us messages are sent) could not be verified. The summary report lists what was not covered.