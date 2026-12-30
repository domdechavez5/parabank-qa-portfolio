# ParaBank Feature Inventory

Last updated: December 30, 2026

Application: ParaBank, local install (see environment-notes.md). All data used is made up. Admin Page settings were read only and are at their defaults.

How to read this document:
- Section 1 lists the functional features that were tested, what testing showed for each, and what is still open.
- Section 2 lists supporting and technical pages that are not customer features.
- Section 3 lists leads and observations from exploring and testing. Each one is confirmed with a defect, resolved, an observation, or an open lead.
- Section 4 summarizes the Services and Admin Page contents for reference.
- Pages that open external websites, and the Bookstore services (not part of the banking application), are out of scope.
- Browser test cases are in `test-cases/parabank-test-cases.csv`, automated tests in `playwright-tests`, defects in the `bugs` folder, and the full mapping in `docs/traceability-matrix.md`.

## 1. Functional features

| ID | Feature | What it does | Inputs and visible rules | Money moves? | What testing showed | Still open |
|---|---|---|---|---|---|---|
| F-01 | Register | Creates a new customer, logs them in, and gives them one CHECKING account with balance 515.50 (the Init. Balance default on the Admin Page) | Fields: First Name, Last Name, Address, City, State, Zip Code, Phone #, SSN, Username, Password, Confirm. All are required except Phone #. A duplicate username is rejected ("This username already exists.") and so are mismatched passwords ("Passwords did not match.") | No (the new account opens with 515.50) | 10 cases: 6 passed, 4 failed. SSN, phone and zip code accept any text (PBQ-21). Another customer's transaction can be found from a new account (PBQ-20, found through TC-F01-10) | Is there a password strength rule? (only one password was used) |
| F-02 | Login | Logs in a registered customer | Accepts registered users and the built-in john / demo. A wrong password shows "The username and password could not be verified." and empty fields show "Please enter a username and password." | No | 3 cases: all passed | Is there a lockout after repeated failed logins? (not tested) Can overlapping logins show one customer another customer's page? (EO-22) |
| F-03 | Open New Account | Opens a new checking or savings account | Dropdowns for account type (CHECKING, SAVINGS) and for the funding account. The page states a minimum of $100.00 must be deposited. The new account always started at 100.00 and the deposit is moved from the funding account, so the overview total is unchanged. The new account appears in the account lists of the other forms, shows its opening deposit in its history, and survives logging out and in | Yes (from the funding account to the new account) | 9 cases: 6 passed, 3 failed. An account opens even when the funding account holds less than 100.00, and the funding account goes negative (PBQ-12) | Does the Min. Balance setting on the Admin Page control the $100.00 minimum? (settings were not changed) |
| F-04 | Accounts Overview | Lists all accounts with balance and available amount, plus a total balance | The total equals the sum of the balances. Clicking an account opens Account Details (number, type, balance, available) with Account Activity, filterable by Activity Period (All and the twelve months, no year) and by Type (All, Credit, Debit). Clicking a transaction opens Transaction Details. Accounts with a negative balance show an available amount of 0.00 | No | 7 cases: 6 passed, 1 failed. A seeded entry described as "Funds Transfer Received" shows type Debit and amount 0.00 (PBQ-25) | Why do seeded accounts 12345 and 12678 have negative balances? What does the asterisk on "Balance*" mean? |
| F-05 | Transfer Funds | Moves an amount between two of the customer's accounts and records a debit ("Funds Transfer Sent") and a credit ("Funds Transfer Received") | Accounts are chosen from existing accounts. Amount accepts numbers. Nothing stops negative amounts, zero, amounts above the balance, a transfer to the same account, or more than two decimals | Yes | 11 cases: 4 passed, 7 failed (PBQ-3, PBQ-4, PBQ-5, PBQ-6, PBQ-7) | What is the intended overdraft rule? (the seeded data contains negative accounts) |
| F-06 | Bill Pay | Sends a payment from one of the customer's accounts to a payee | All payee fields are required. Account # and Verify Account # accept numbers only and must match, and the amount must be numeric ("Please enter a valid amount."). Nothing stops negative amounts, zero, amounts above the balance, or more than two decimals. A payment is recorded as "Bill Payment to <payee>" and the overview total decreases | Yes | 12 cases: 8 passed, 4 failed (PBQ-8, PBQ-9, PBQ-10, PBQ-11) | Is the payee account validated against anything? The payee text fields were not checked for format |
| F-07 | Find Transactions | Searches an account's transactions | Four search modes: Transaction ID, Date and Date Range (MM-DD-YYYY), and Amount. Invalid input shows a short message beside the field ("Invalid transaction ID", "Invalid date format", "Invalid amount"); an empty ID search shows "Invalid transaction ID". A search with no results shows an empty table with only the column headings. The date and amount searches respect the selected account; the ID search does not | No | 13 cases: 12 passed, 1 failed. The ID search ignores the selected account (PBQ-19) and shows another customer's transactions (PBQ-20) | Should an empty result show a message, as Account Activity does? |
| F-08 | Update Contact Info | Edits the customer's profile details | Fields: First Name, Last Name, Address, City, State, Zip Code, Phone #. All are required except Phone #. A valid update shows "Profile Updated", the new values are kept after logging out and in, and the Welcome panel shows the new name only after the next login | No | 5 cases: 3 passed, 2 failed. Phone and zip code accept any text and store it (PBQ-21) | Should the Welcome panel update straight away? (observation EO-18) |
| F-09 | Request Loan | Applies for a loan | Fields: Loan Amount, Down Payment (numbers only) and a From account. The result page shows the provider ("Wealth Securities Dynamic Loans (WSDL)"), a date, the status (Approved or Denied) and a message. On approval a new account of type LOAN is created with a balance equal to the loan amount, and the down payment is deducted from the selected account. Messages seen: "We cannot grant a loan in that amount with your available funds." and "You do not have sufficient funds for the given down payment." The down payment is compared with the total of all accounts, not the selected account. A zero down payment is approved. The new LOAN balance is added to the overview total as a positive amount | Yes | 14 cases: 6 passed, 8 failed (PBQ-13, PBQ-14, PBQ-15, PBQ-16, PBQ-17, PBQ-18) | What is the maximum loan amount? (1692.68 was approved and 100000.00 was denied). What do the Loan Processor, Loan Provider and Threshold settings change? Should the loan balance count in the total? |
| F-10 | Contact Us | Customer care page with an email support form | Fields: Name, Email, Phone, Message. All four are required ("... is required."). A submission shows "Thank you <name>. A Customer Care Representative will be contacting you." Email and phone accept any text. The message is not shown back | No | 6 cases: 4 passed, 2 failed. Invalid email and phone are accepted (PBQ-24) | Is the message stored or sent anywhere? (no new console lines appeared; delivery was not verified) |
| F-11 | Log Out | Logs the user out and returns to the Home page with the login panel | Typing the address of a protected page after logging out shows a generic error and no data. The Back button shows a saved copy of Accounts Overview with the accounts and balances (reloading it shows the error); Update Contact Info shows no personal details after Back. Nothing of the previous user remains after switching users | No | 6 cases: 5 passed, 1 failed (PBQ-23) | Does the same happen in installed browsers other than Firefox 161.0, and on other pages with account data? In Playwright's builds the result differed by browser (EO-23) |
| F-12 | Forgot login info? | Looks up a customer's login details from personal details (added after exploratory testing; it was missing from the first inventory) | Form: First Name, Last Name, Address, City, State, Zip Code, SSN, button "FIND MY LOGIN INFO". With matching details the page shows the username and password in plain text and logs the customer in. A wrong SSN gives "The customer information provided could not be found." Empty fields give a "required" message for each field. A correct SSN with a wrong first name, or with a wrong zip code, still succeeds | No | 8 cases: 3 passed, 5 failed (PBQ-22) | Do the last name, address, city and state matter? Is there a limit on attempts? (not tested) |

The REST API and the database were tested separately and are not covered by the table above. API findings (PBQ-26 to PBQ-33) are in `test-cases/parabank-api-test-cases.csv`, and database findings (PBQ-34, PBQ-35) are in `reports/sql-data-validation.md`.

## 2. Supporting and technical pages

| ID | Page | What it is | Notes |
|---|---|---|---|
| P-01 | Home | Landing page with service links | Seven links (Withdraw Funds, Transfer Funds, Check Balances, Make Deposits, Bill Pay, Account History and a second Transfer Funds) open technical service descriptions: the first four open a SOAP description (WSDL), the last three a REST description (WADL). Tested in TC-P01-01; see EO-07 and EO-20 |
| P-02 | About Us | Describes the Parasoft demo website | Static content |
| P-03 | Products | Link to Parasoft's products website | External site, out of scope |
| P-04 | Locations | Link to Parasoft's solutions website | External site, out of scope |
| P-05 | Site Map | Lists the site's pages and links | Used as a checklist that every page was covered; no cases of its own |
| T-01 | Services | Lists the SOAP and RESTful services (Bookstore and ParaBank) | Not a customer feature. Reference for API testing. See Section 4 |
| T-02 | Admin Page | Administration page for environment settings | Environment control, not a customer feature. Contents summarized in Section 4. No settings changed |

## 3. Leads and observations

| ID | Area | Observation | Status |
|---|---|---|---|
| EO-01 | Transfer Funds, Bill Pay, Request Loan | Negative amounts are accepted | Confirmed: PBQ-3 (Transfer Funds), PBQ-8 (Bill Pay), PBQ-14 (Request Loan, negative down payment) |
| EO-02 | Transfer Funds, Bill Pay | Amounts greater than the account balance are accepted | Confirmed: PBQ-4 (Transfer Funds), PBQ-9 (Bill Pay) |
| EO-03 | Transfer Funds, Bill Pay, Request Loan | An amount with more than two decimals is accepted, and then most of the site shows an internal error until ParaBank is restarted | Confirmed: PBQ-5, PBQ-11, PBQ-15. Cause investigated in reports/root-cause-case-study.md. One later run suggests only the affected customer is hit (observed once) |
| EO-04 | Transfer Funds, Request Loan | A zero, empty or non-numeric amount shows a generic internal error | Confirmed: PBQ-6 (Transfer Funds), PBQ-16 (Request Loan). Bill Pay and Find Transactions show clear messages instead |
| EO-05 | Request Loan | A down payment larger than the loan amount and a negative down payment are accepted | Confirmed: PBQ-17 and PBQ-14 |
| EO-06 | Find Transactions | The account selector is ignored by the Transaction ID search | Confirmed: PBQ-19. The amount and date searches respect the selected account |
| EO-07 | Home | Several service links open XML pages | Observation: the links open technical service descriptions (a WSDL and a WADL), not customer pages, so the labels do not match what the links lead to |
| EO-08 | Register, Update Contact Info, Contact Us | Text fields accept any characters with no format checks for SSN, phone, zip code or email | Confirmed: PBQ-21 (Register, Update Contact Info), PBQ-24 (Contact Us). The Bill Pay payee fields were not checked for format |
| EO-09 | Open New Account | The $100.00 deposit is moved from the funding account, not created | Resolved: the overview total is unchanged after opening an account |
| EO-10 | Open New Account | An account can be opened when the funding account has less than $100.00, and the funding account goes negative | Confirmed: PBQ-12 |
| EO-11 | Transfer Funds, Bill Pay | A zero amount is accepted and recorded as a $0.00 transaction; a transfer from an account to itself is also accepted and recorded | Confirmed: PBQ-7 (Transfer Funds), PBQ-10 (Bill Pay) |
| EO-12 | Request Loan | The down payment is compared with the total of all accounts instead of the selected account, and the selected account can be overdrawn | Confirmed: PBQ-13 |
| EO-13 | Request Loan | The new LOAN account balance is added to the Accounts Overview total as a positive amount, so taking a loan increases the total | Observation: intended behavior unknown |
| EO-14 | Request Loan | A zero down payment is approved, and the loan amount limit is unclear (1692.68 was approved and 100000.00 was denied) | Observation: intended behavior unknown |
| EO-15 | Accounts Overview | A seeded entry described as "Funds Transfer Received" shows type Debit and amount $0.00 | Confirmed: PBQ-25 |
| EO-16 | Find Transactions, Accounts Overview | A Find Transactions search with no results shows an empty table with no message, while the Activity Period filter shows "No transactions found." | Observation: inconsistent feedback |
| EO-17 | Register, Update Contact Info, Contact Us | Phone # is optional in Register and Update Contact Info but required in Contact Us | Observation: inconsistent rules |
| EO-18 | Update Contact Info | After a valid update, the Welcome panel keeps the old name until the next login | Observation: intended behavior unknown |
| EO-19 | Contact Us | No new lines appeared in the ParaBank console after a submission, so it is not known whether the message is stored or sent | Observation: delivery not verified |
| EO-20 | Home, Services | The first lines of the REST description (WADL) differed between loads | Observation: possibly only the order of the schemas; not investigated |
| EO-21 | Log Out | Typing the address of a protected page after logging out shows a generic error page, not a login page | Observation: no data is shown, so it is not filed as a defect |
| EO-22 | Login | With 6 automated tests running at the same time, a second login sometimes showed another test customer's page (9 of 203 runs in Chromium and Firefox; 0 of 30 with one worker, too few to rule it out). The REST login did not show it | Open lead: not filed, because it has not been reproduced without Playwright |
| EO-23 | Log Out | After logging out, the Back button in Playwright's Chromium showed the error page but still the customer's name and the menu, with no accounts. Firefox showed the saved accounts and WebKit the login panel | Open lead: not repeated by hand in installed browsers. The accounts case is PBQ-23 |

Confirmed items have repeatable steps, evidence in reports/evidence, and a defect report in the bugs folder.

## 4. Technical reference

### 4.1 Services page (http://localhost:8080/parabank, Services link)

- **Bookstore SOAP services** (out of scope): several Bookstore endpoints, some secured with WS-Security (username token, signature, encryption). Not part of the banking application.
- **ParaBank SOAP services:** LoanProcessor service (requestLoan) and ParaBank service. Endpoints under /parabank/services/.
- **ParaBank service methods:** getAccount, getAccounts, getCustomer, login, createAccount, deposit, withdraw, transfer, requestLoan, updateCustomer, getTransaction, getTransactions, getTransactionsOnDate, getTransactionsByToFromDate, getTransactionsByAmount, position methods (buyPosition, sellPosition, getPosition, getPositions, getPositionHistory), and administrative methods (initializeDB, cleanDB, setParameter, startupJmsListener, shutdownJmsListener).
- **RESTful services:** endpoint /parabank/services/bank, with a WADL description and an OpenAPI page at /parabank/api-docs/index.html (Swagger UI, ParaBank REST API 3.00, OpenAPI 3.0, source /parabank/services/bank/openapi.yaml). Its Accounts section includes operations such as /billpay, /createAccount and /deposit.
- **Relevance:** the banking methods and the REST endpoints were the basis for the API testing phase. The OpenAPI file can be imported into Postman. The administrative methods change the environment and need care.

### 4.2 Admin Page (read only; no settings changed)

| Section | Contents |
|---|---|
| Database | Initialize and Clean buttons |
| JMS Service | Status: Running, with a Shutdown button |
| Data Access Mode | SOAP, REST (XML), REST (JSON), JDBC (default) |
| Web Service | ParaBank service endpoints (SOAP and REST) and LoanProcessor endpoint; leave blank to use the default |
| Application Settings | Init. Balance (default 515.50), Min. Balance (default 100.00), Loan Provider (JMS, Web Service as default, Local), Loan Processor (Available Funds as default, Down Payment, Combined), Threshold (default 20%) |

Notes:
- All testing was done with the default settings. The Init. Balance default matches the 515.50 that new customers start with.
- The Loan Processor, Loan Provider and Threshold settings probably affect Request Loan behavior, so loan results depend on them. They were not changed.
- The Min. Balance setting may relate to the $100.00 minimum in Open New Account. This was not tested.