# PBQ-32: The REST API accepts an amount with more than two decimal places, then reading accounts fails with a 500 error

| Field | Value |
|---|---|
| Status | Open |
| Severity | Critical |
| Priority | High |
| Feature | REST API (transfer) |
| Related test case | TC-API-31 |
| Related defects | PBQ-5, PBQ-11, PBQ-15 (same failure in Transfer Funds, Bill Pay and Request Loan in the browser) |
| Environment | ParaBank (parasoft/parabank, master) run locally on Windows 11, Java 21, default Admin settings, baseline data. REST API at http://localhost:8080/parabank/services/bank. Tool: Postman. |
| Reproduced | 1 of 1 (the browser version of this failure has already been reproduced multiple times, see PBQ-5) |

## Steps to reproduce
1. Restart ParaBank to the baseline.
2. POST /transfer?fromAccountId=13122&toAccountId=12900&amount=10.001
3. GET /customers/12212/accounts
4. GET /accounts/13122
5. In Firefox, log in as john / demo and open Accounts Overview.

## Expected result
The request is rejected or the amount is rounded once, and reading the accounts afterwards still works (assumption: invalid input should not break the application; related to PBQ-5).

## Actual result
The transfer returns 200, "Successfully transferred $10.001 from account #13122 to account #12900" (the browser's confirmation page rounds the same input to $10.00). Afterwards GET /customers/12212/accounts and GET /accounts/13122 both return 500 Internal Server Error with an HTML error page (its links contain a session ID in the URL). Accounts Overview in the browser shows the same "internal error" page.

## Impact
The same failure already reported for Transfer Funds, Bill Pay and Request Loan (PBQ-5, PBQ-11, PBQ-15) also happens through the REST API, and it breaks both the API and the browser session for the same customer. This is a fourth entry point for one underlying cause: an account balance ends up with more than two decimals and cannot be read back (see `reports/root-cause-case-study.md`). Restarting the application is the only recovery.

## Evidence
The transfer request:

![Transfer 10.001](../reports/evidence/API_sc_08_post.png)

Reading the customer's accounts afterwards:

![Accounts fail with 500](../reports/evidence/API_sc_08_customer_accounts.png)

The browser's Accounts Overview after the same transfer:

![Browser error](../reports/evidence/API_sc_08_browser.png)