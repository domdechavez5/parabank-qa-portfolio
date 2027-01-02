# ParaBank Playwright tests

Automated browser and API tests for ParaBank, a demo bank by Parasoft that runs locally and is never modified. Each test automates a manual test case from this repository. The plan, including what is left out and why, is in [docs/automation-plan.md](../docs/automation-plan.md).

## Status

- 130 test cases automated: 99 browser and 31 API. Six manual browser cases are not automated.
- 58 of them are expected failures for known defects (37 browser, 21 API).
- Last full run (January 2, 2027, GitHub Actions): `npm test` 317 passed, `npm run test:isolated` 11 passed.

A "passed" expected failure means the defect is **still there**. It does not mean the feature works.

## Requirements

- Node.js 22.13 or later, and npm
- ParaBank running at http://localhost:8080/parabank. How to start, stop and reset it is in [docs/environment-notes.md](../docs/environment-notes.md)

## Setup

Run these in this folder:

```
npm install
npx playwright install
```

## Running the tests

| Command | What it does |
|---|---|
| `npm test` | Browser tests in Chromium, Firefox and WebKit, and the API tests once |
| `npm run test:smoke` | Tests tagged `@smoke` |
| `npm run test:regression` | Tests tagged `@regression` |
| `npm run test:chromium` | Browser tests in Chromium only |
| `npm run test:api` | API tests only |
| `npm run test:isolated` | Tests that break ParaBank or wipe its data. Restart ParaBank afterwards |
| `npm run list` | Lists the tests without running them |
| `npm run report` | Opens the HTML report of the last run |

## GitHub Actions

The workflow is [playwright.yml](../.github/workflows/playwright.yml). It runs on Ubuntu, downloads the ParaBank commit that was tested, starts it, and runs the tests against it.

| When | What runs |
|---|---|
| Push to `main`, or a pull request | Smoke and API tests (53) |
| Started by hand (Actions tab, Run workflow) | The full suite, then the isolated tests |

The HTML reports are saved with each run as the `playwright-reports` artifact for 30 days. ParaBank's build file lists Parasoft's own plugin server, which refused GitHub's downloads (429, too many requests), so the workflow sends those downloads to Maven Central.

## Code checks

| Command | What it does |
|---|---|
| `npm run typecheck` | Checks the TypeScript types |
| `npm run lint` | Finds risky code, such as a missing `await` |
| `npm run format` | Formats the code with Prettier |
| `npm run format:check` | Reports files that are not formatted |

## Settings

To point the tests at another address, set `BASE_URL`. It must end with a slash. The test that clears the database is skipped unless the address contains `localhost`.

```
$env:BASE_URL = "http://localhost:8080/parabank/"
```

Setting `SHOW_DEFECTS` to `1` turns off the expected-failure markers in the API tests that change data (`money`, `password` and `destructive`), so their failure messages can be read.

## Data and restarts

ParaBank returns to its baseline data every time it is restarted. The tests are grouped by how they use data:

- **Read-only:** reads the built-in customer's data, or checks logged-out pages.
- **Own user:** registers a new customer with a unique username. Balances and account numbers are never taken from another test.
- **Isolated:** breaks the site or destroys data. Run separately, then restart ParaBank.

Dates, and account numbers or transaction IDs created during a run, are never typed into a test.

## Conventions

- A test title starts with the ID of the manual test case it automates.
- A known defect's number (PBQ-n) is in the title. When the defect is fixed, the test is reported as an unexpected pass.
- Tags: `@smoke`, `@regression`, `@api`, `@isolated`.
- Every browser test takes a screenshot, and failed tests keep a trace. Generated evidence is not committed.

## One worker

Tests run one after another. While tests ran at the same time, ParaBank sometimes showed one test user another customer's page after a second login. The cause is not known yet, so results are only trusted when nothing overlaps.

## Folder layout

| Folder | Content |
|---|---|
| `tests/ui` | Browser tests |
| `tests/api` | API tests |
| `tests/isolated` | Tests that break ParaBank or wipe its data |
| `pages` | Page objects (one class per page) |
| `fixtures` | Shared test setup, such as a newly registered customer |
| `data` | Test data, all made up or ParaBank's own demo data |
| `utils` | Small helpers |