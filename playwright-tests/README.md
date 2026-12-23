# ParaBank Playwright tests

Automated browser and API tests for ParaBank, a demo bank by Parasoft that runs locally and is never modified. Each test automates a manual test case from this repository. The plan, with the order of work and what is left out, is in [docs/automation-plan.md](../docs/automation-plan.md).

Status: all 99 planned browser tests are done (96 in npm test, 3 in npm run test:isolated). The API tests are next.

## Requirements

- Node.js (LTS version) and npm
- ParaBank running at http://localhost:8080/parabank. How to start, stop and reset it is in [docs/environment-notes.md](../docs/environment-notes.md)

## Setup

Run these in this folder:

```
npm install
npx playwright install
```

`npm install` downloads the libraries listed in `package.json`, and `npx playwright install` downloads the browsers Playwright controls.

## Running the tests

| Command | What it does |
|---|---|
| `npm test` | Runs all tests in the three browser projects |
| `npm run test:smoke` | Runs only the tests tagged `@smoke` |
| `npm run test:regression` | Runs only the tests tagged `@regression` |
| `npm run test:chromium` | Runs all tests in Chromium only |
| `npm run list` | Lists the tests without running them |
| `npm run report` | Opens the HTML report of the last run |
| `npm run test:isolated` | Runs only the tests that break ParaBank. Restart ParaBank afterwards |

To point the tests at another address, set `BASE_URL` before running. The address must end with a slash:

```
$env:BASE_URL = "http://localhost:8080/parabank/"
```

## Data and restarts

ParaBank returns to its baseline data every time it is restarted, and users created during a run are lost. The tests are grouped by how they use data:

- **R (read-only):** reads the built-in customer's baseline data, or checks logged-out pages. Changes nothing.
- **U (own user):** registers its own new customer with a unique username and never touches the built-in customer.
- **X (isolated):** breaks the site or destroys data. Run last and on its own, then restart ParaBank.

Dates, and account numbers or transaction IDs created during a run, are never typed into a test.

## Conventions

- A test title starts with the ID of the manual test case it automates.
- A manual case that failed because of a known defect becomes an expected-failure test, with the defect number (PBQ-n) in the title. It passes while the defect exists and shows up as an unexpected pass when the defect is fixed.
- Tags: `@smoke`, `@regression`, `@api`, `@isolated`.
- Every test takes a screenshot at the end, and failed tests keep a trace. The HTML report is in `playwright-report/`. Generated evidence is not committed.

## One worker

Tests run one after another. While tests ran at the same time, ParaBank sometimes showed one test user another customer's page after a second login. The cause is not known yet, so results are only trusted when nothing overlaps.

## Folder layout

Folders are created when the first file needs them. `tests/api` does not exist yet.

| Folder | Content |
|---|---|
| `tests/ui` | Browser tests |
| `tests/isolated` | Tests that break ParaBank, run separately |
| `tests/api` | API tests |
| `pages` | Page objects (one class per page) |
| `fixtures` | Shared test setup, such as a logged-in or newly registered user |
| `data` | Test data, all made up |
| `utils` | Small helpers |