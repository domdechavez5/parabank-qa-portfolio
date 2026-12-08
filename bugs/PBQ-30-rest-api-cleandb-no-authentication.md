# PBQ-30: The REST API lets anyone clear the database with one request and no login

| Field | Value |
|---|---|
| Status | Open |
| Severity | Critical |
| Priority | High |
| Feature | REST API (cleanDB) |
| Related test case | TC-API-30 |
| Related defects | PBQ-26 (customer data readable without authentication), PBQ-28 (money-moving calls need no authentication), PBQ-29 (password change without authentication) |
| Environment | ParaBank (parasoft/parabank, master) run locally on Windows 11, Java 21, default Admin settings, baseline data. REST API at http://localhost:8080/parabank/services/bank, described by the OpenAPI file at /parabank/services/bank/openapi.yaml. Tools: Postman and curl. All data is ParaBank's built-in sample data. |
| Reproduced | 2 of 2 attempts (Postman and curl) |

## Steps to reproduce
1. Restart ParaBank to the baseline. Do not log in to ParaBank in any browser.
2. Request the accounts of customer 12212 (GET /customers/12212/accounts): 11 accounts are returned. Account 13344 is a SAVINGS account with balance 1231.10.
3. In PowerShell, run:
```
   curl.exe -i -X POST http://localhost:8080/parabank/services/bank/cleanDB
```
4. Request the accounts of customer 12212 again, and request account 13344.
5. Request the customer (GET /customers/12212).

## Expected result
The request is rejected with 401 Unauthorized (or 403 Forbidden) and no data is lost (assumption: an administrative call that deletes data requires authentication; ParaBank has no requirements document, and the OpenAPI page shows no login option).

## Actual result
The request returns 204 No Content with no credentials.

| | Before | After |
|---|---|---|
| Number of accounts of customer 12212 | 11 | 1 |
| Account 13344 | SAVINGS, 1231.10 | CHECKING, 5022.93 (the only account left) |
| Customer record | present | present |

In a first run in Postman the customer had 12 accounts (the 11 of the baseline plus one created in the test) before the call and 1 after.

## Impact
Anyone who can reach the API can delete all but one of a customer's accounts, and probably the data of other customers, with a single request and no login. In this demo application a restart restores the data; in a real bank this would destroy customer records and balances.

Not tested: what happens to the transactions, whether other customers' accounts are removed in the same way (for example a customer registered through Register), and the other administrative calls (initializeDB, setParameter).

## Evidence
The customer's accounts before the call:

![Accounts before cleanDB](../reports/evidence/API_s3_D_before.png)

The cleanDB request:

![cleanDB request](../reports/evidence/API_s3_D_post.png)

The customer's accounts after the call:

![Accounts after cleanDB](../reports/evidence/API_s3_D_after.png)