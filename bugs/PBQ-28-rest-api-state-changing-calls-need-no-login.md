# PBQ-28: The REST API accepts requests that move money, pay bills, take loans and open accounts without any authentication

| Field | Value |
|---|---|
| Status | Open |
| Severity | Critical |
| Priority | High |
| Feature | REST API (transfer, deposit, withdraw, billpay, requestLoan, createAccount) |
| Related test cases | TC-API-13 (and the matching calls in TC-API-12, 18, 23, 25 and 26) |
| Related defects | PBQ-26 (reading data without authentication), PBQ-29 (password change without authentication), PBQ-30 (clearing the database without authentication) |
| Environment | ParaBank (parasoft/parabank, master) run locally on Windows 11, Java 21, default Admin settings, baseline data. REST API at http://localhost:8080/parabank/services/bank, described by the OpenAPI file at /parabank/services/bank/openapi.yaml. Tools: Postman and curl. All data is ParaBank's built-in sample data. |
| Reproduced | Transfer and deposit: 2 of 2 attempts (Postman and curl). Withdraw, bill pay, loan and create account: observed once each in Postman |

## Steps to reproduce
1. Restart ParaBank to the baseline. Do not log in to ParaBank in any browser.
2. In PowerShell, run:
```
   curl.exe http://localhost:8080/parabank/services/bank/accounts/13122
```
   The balance is 1100.00.
3. Run:
```
   curl.exe -i -X POST "http://localhost:8080/parabank/services/bank/transfer?fromAccountId=13122&toAccountId=12900&amount=100.00"
```
4. Run:
```
   curl.exe -i -X POST "http://localhost:8080/parabank/services/bank/deposit?accountId=13122&amount=50.00"
```
5. Run the command from step 2 again.
6. In Postman (no authorization configured, no cookies), the same kind of request was also sent for POST /withdraw, POST /billpay (with a payee in the body), POST /requestLoan and POST /createAccount.

## Expected result
The requests are rejected with 401 Unauthorized (or 403 Forbidden) and no balance changes (assumption: calls that change money require authentication; ParaBank has no requirements document, and the OpenAPI page shows no login option).

## Actual result
Every request is accepted with no credentials:

| Request | Result |
|---|---|
| Transfer 100.00 from 13122 to 12900 | 200, "Successfully transferred $100.00 from account #13122 to account #12900"; 13122 went from 1100.00 to 1000.00 and 12900 from 0.00 to 100.00 |
| Deposit 50.00 to 13122 | 200, "Successfully deposited $50.00 to account #13122" |
| Account 13122 afterwards | 1050.00 |
| Withdraw, bill pay, loan, create account | Accepted in the same way (a bill payment to the payee in the body, a new LOAN account, a new account), with no credentials |

All of this was done from a browser that was not logged in, and with no authorization or cookies in Postman.

## Impact
Anyone who can reach the API can move money between accounts, withdraw, pay money to any payee, take loans and open accounts for any customer, with no account and no password. Together with PBQ-26 (the API returns the customer number, account numbers and balances without authentication) an attacker can find the accounts and then move the money.

Not tested: moving money between accounts that belong to different customers; calls with a customer or account that does not exist beyond the missing-record cases; whether guessing the small account numbers works; the administrative calls initializeDB and setParameter.

## Evidence
Transfer in Postman:

![Transfer](../reports/evidence/API_sc_01_post.png)

Deposit:

![Deposit](../reports/evidence/API_sc_06_post.png)

Withdrawal:

![Withdrawal](../reports/evidence/API_sc_07_post.png)

Bill payment:

![Bill payment](../reports/evidence/API_s2_04_post.png)

Loan:

![Loan](../reports/evidence/API_s3_A_post.png)

Create account:

![Create account](../reports/evidence/API_s3_B_post.png)