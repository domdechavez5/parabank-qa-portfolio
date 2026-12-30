# Test Environment Notes

Last updated: December 30, 2026

## 1. Environment

| Item | Value |
|---|---|
| Operating system | Windows 11 |
| Java | Temurin 21.0.12.1 |
| Maven | 3.10.0 |
| Application | ParaBank (parasoft/parabank on GitHub, master branch), run locally |
| URL | http://localhost:8080/parabank |
| Browser | Mozilla Firefox (64-bit): 153.0.1 when testing started, 158.0.1 from October 23, 161.0 from November 30, and 162.0 installed December 10 (see the version table below) |
| Admin settings | Defaults (Init. Balance 515.50, Min. Balance 100.00, Loan Provider: Web Service, Loan Processor: Available Funds, Threshold 20%). Never changed |
| Start command | `mvn -DskipTests clean package cargo:run` |
| Database | HyperSQL 2.7.4, started with ParaBank, port 9001 |
| API tools | Postman and curl (`curl.exe` in PowerShell) |
| Automation tools | Node.js 26.15.0, npm 12.2.3, Playwright 1.66.0 with its own Chromium, Firefox and WebKit builds |
| Date set up | October 20, 2026 |

**Firefox versions used** (from About Firefox, update history)

| Version | Installed | Used for (inferred from the order of work) |
|---|---|---|
| 153.0.1 | before testing started | October 20-22: setup, exploring, the feature inventory and the first test plan |
| 158.0.1 (20261019185856) | October 23, 2026 | October 23 to November 30: most test cases (all features except those below) and their defect reproductions up to PBQ-22 |
| 161.0 (20261118180411) | November 30, 2026 | From November 30: Log Out, Accounts Overview, Contact Us and Home links cases, and the root cause investigation |
| 162.0 | December 10, 2026 | Installed after the manual browser testing was finished; no test case results come from it |

In manual testing, the Back-button finding (PBQ-23) was observed on 161.0 only. In the automated tests, Playwright's Firefox showed it too, but Chromium and WebKit did not show the accounts. No other defect is known to depend on the browser.

## 2. Starting, stopping, and resetting

- **Start:** run the start command from the `parabank` folder. The app is ready when the console stops scrolling and the URL loads.
- **Stop:** pressing Ctrl+C does not stop the application; the port stays in use. This command stops whatever is listening on port 8080:
  `Get-NetTCPConnection -LocalPort 8080 -State Listen -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force }`
  Verification: the URL no longer loads.
- **Reset to baseline:** stop, then start again. No other action is needed. Do this before any case that changes data.

## 3. Data behavior across restarts

| Test | What I did | Result |
|---|---|---|
| Restart without rebuild | Logged in with a user I had registered before the restart | Failed: "The username and password could not be verified." |
| Restart with clean rebuild | Same check | Same result |
| Re-registration | Registered the same username again | Accepted, so the earlier user no longer existed |
| Built-in customer | Logged in as `john` / `demo` after each restart | Works every time; same accounts and balances |
| State change as john | Transferred $10.45 from account 12456 to 12900, then restarted | Balances returned to the original values |

**Conclusion:** user-created data and changes to seeded data are lost on restart, and the seeded john data is re-created. Every restart returns the application to a known baseline.

## 4. What stays the same and what changes between runs

| Item | Behavior |
|---|---|
| Account numbers, balances, user `john` | Identical after every restart |
| New customer's first account | Number 13566, CHECKING, balance 515.50 (the Init. Balance default). The first account or loan account created after a restart also gets the number 13566 |
| Transaction IDs | The first new transaction after a restart gets ID 14476 (and its credit side 14587 for a transfer), every time |
| Dates of seeded entries | Set relative to the day ParaBank starts, so they move from run to run (10 to 11 days before the start day for account 13122, 15 days for account 12900). Record dates at execution time; do not rely on them |
| The Welcome panel | Shows the name from the last login (it does not update after Update Contact Info until the next login) |
| Number steps | New account, transaction and customer numbers go up in steps of 111 (see the SEQUENCE table in the database) |
| New customer's ID | The first customer registered after a restart gets 12434 |

## 5. Baseline data: customer john (present after every start)

| Account | Balance | Available amount | Type |
|---|---|---|---|
| 12345 | -$2,300.00 | $0.00 | CHECKING |
| 12456 | $10.45 | $10.45 | CHECKING |
| 12567 | $100.00 | $100.00 | CHECKING |
| 12678 | -$100.00 | $0.00 | SAVINGS |
| 12789 | $100.00 | $100.00 | CHECKING |
| 12900 | $0.00 | $0.00 | CHECKING |
| 13011 | $100.00 | $100.00 | CHECKING |
| 13122 | $1,100.00 | $1,100.00 | CHECKING |
| 13233 | $100.00 | $100.00 | CHECKING |
| 13344 | $1,231.10 | $1,231.10 | SAVINGS |
| 54321 | $1,351.12 | $1,351.12 | CHECKING |
| **Total** | **$1,692.67** | | |

Source: Accounts Overview page, customer id 12212 (from the console log). The 11 balances add up to the total.

Notes:
- Two seeded accounts have negative balances (12345 and 12678), and their available amount shows $0.00.
- The Balance column header carries an asterisk. Footnote on the page: "*Balance includes deposits that may be subject to holds."

**Seeded transaction history that was used in cases**

| Account | Entries |
|---|---|
| 13122 | Funds Transfer Received, Credit $100.00 (ID 13366); Funds Transfer Received, Credit $1000.00 (ID 13588); Funds Transfer Received shown as Debit $0.00 (ID 13810, see PBQ-25) |
| 12900 | Funds Transfer Received, Credit $100.00 (ID 12922); Funds Transfer Sent, Debit $100.00 (ID 13033) |
| 12456 | none |

## 6. Test data used

- **Customer:** `tester01` (made-up details: Test User, 2 Test Ave, Testville, CA, 90210, phone 555-0101, SSN 000-00-0000, password `Test1234`), registered again after each restart that needed it.
- **Payee for Bill Pay:** Test Utility Co, 1 Test St, Testville, CA, 90210, phone 555-0100, account number 888888 (typed twice).
- **Contact Us:** name Test User, email test@example.com, phone 555-0101.
- **john's details:** ParaBank's built-in sample data. Some cases use them (the account recovery tests).
- **No real personal or financial data is used.** Do not enter a real email address or phone number into ParaBank.

## 7. Useful addresses

| Purpose | Address |
|---|---|
| Home | http://localhost:8080/parabank |
| Protected pages (used in the Log Out cases) | /parabank/overview.htm, /parabank/updateprofile.htm, /parabank/transfer.htm |
| Services page | /parabank/services.htm |
| REST service description (WADL) | /parabank/services/bank?_wadl&_type=xml |
| SOAP service description (WSDL) | /parabank/services/ParaBank?wsdl |
| REST API documentation (Swagger UI, OpenAPI 3.0) | /parabank/api-docs/index.html |
| OpenAPI file (importable into Postman) | /parabank/services/bank/openapi.yaml |

## 8. The console log

The PowerShell window that runs ParaBank prints the application log. It was the most useful source outside the browser.
- It shows what the application did after a request (for example, "Debited account with id = 13122 in the amount of 10.001"), which exposed that amounts are applied unrounded.
- It shows the real error behind the generic "internal error" page (`java.lang.ArithmeticException: Rounding necessary`), which led to the root cause case study.
- It prints a customer's username, password and SSN in plain text when the customer logs in (OBS-01).
- Do not screenshot the PowerShell prompt line, because it shows the Windows username. Paste the log lines as text, or crop the screenshot.

## 9. Evidence: state change and reset

Transfer made as john: $10.45 from account 12456 to account 12900.

| Account | Baseline | After transfer | After restart |
|---|---|---|---|
| 12456 | $10.45 | $0.00 | $10.45 |
| 12900 | $0.00 | $10.45 | $0.00 |

The overview total stayed at 1692.67 after the transfer.

## 10. Observations

| ID | Observation | Notes |
|---|---|---|
| OBS-01 | The console log prints a customer's username, password and SSN in plain text on login. | Fake demo data, but in a real banking application this would be a serious security issue. It is consistent with the plain-text password shown by "Forgot login info?" (PBQ-22), which suggests passwords can be read back. Database testing confirmed that passwords and SSNs are stored as plain text (PBQ-35) |
| OBS-02 | Seeded accounts 12345 and 12678 have negative balances with $0.00 available. | Intended behavior unknown; recorded as an open question in the test plan, not as a defect |
| OBS-03 | The console log label reads "cutomer=" instead of "customer=". | Cosmetic, server-side only. Very low priority |
| OBS-04 | After the more-than-two-decimals failure, only a restart brings the site back. | Logging out does not recover it; see `reports/root-cause-case-study.md`. One later run suggests only the affected customer is hit: the smoke tests passed right after the isolated tests without a restart (observed once) |

## 11. Implications for testing

- Each test session starts from a known baseline, created by restarting the application.
- Read-only checks can use john, since his data is identical every start.
- Tests that change data should use a freshly registered user or restart afterwards.
- Tests are not repeatable across sessions unless setup is repeated. Automated tests that change data register their own customer and accounts in a setup step.
- Dates in the seeded history change from run to run, so tests and automated checks must not hard-code them.
- Account numbers and transaction IDs repeat, which makes expected values predictable (for example, the first new account after a restart is 13566).
- The seeded negative-balance accounts are useful for overdraft checks, and 12456 (10.45, no history) is useful for "insufficient funds" checks.
- The decimals failure (PBQ-5, PBQ-11, PBQ-15) breaks pages for the session, so cases that trigger it are run last, followed by a restart.

## 12. Database access

| Item | Value |
|---|---|
| URL | `jdbc:hsqldb:hsql://localhost/parabank` |
| User and password | `sa`, empty password (the default, see PBQ-34) |
| Driver | `org.hsqldb.jdbcDriver` |
| Type in Database Manager | HSQL Database Engine Server |

Start the client while ParaBank is running:

`java -cp "$env:USERPROFILE\.m2\repository\org\hsqldb\hsqldb\2.7.4\hsqldb-2.7.4.jar" org.hsqldb.util.DatabaseManagerSwing`

- Only SELECT queries were run. The queries are in `sql/reconciliation.sql`.
- Codes: account type 0 is checking, 1 savings, 2 loan. Transaction type 0 is credit, 1 debit.
- Amounts are stored as DECIMAL(19,4).

## 13. REST API notes

- Base address: `http://localhost:8080/parabank/services/bank`. No authentication is needed (see PBQ-26 and PBQ-28).
- Answers are XML by default. Send `Accept: application/json` for JSON, where dates are epoch milliseconds.
- Errors return status 400.
- In PowerShell, type `curl.exe`, because `curl` can mean a different command.
- The read-only Postman collection is in `api-tests/postman`.

## 14. Running the automated tests

Start ParaBank first, then run these in the `playwright-tests` folder. For a first-time setup, run `npm install` and `npx playwright install`.

| Command | What it runs | Restart ParaBank afterwards? |
|---|---|---|
| `npm test` | The main suite | Not required. Restart to get the baseline back before manual testing |
| `npm run test:smoke` | The critical paths | Same |
| `npm run test:api` | The API tests in the main suite | Same |
| `npm run test:isolated` | Tests that break pages or clear the database | Yes, always |
| `npm run report` | Opens the last HTML report | No |

More details are in `playwright-tests/README.md`.
