# PBQ-33: The REST API returns misleading responses: 404 with an empty body for a bad amount, and the wrong balance after creating an account

| Field | Value |
|---|---|
| Status | Open |
| Severity | Minor |
| Priority | Low |
| Feature | REST API (transfer, createAccount) |
| Related test cases | TC-API-17, TC-API-27 |
| Environment | ParaBank (parasoft/parabank, master) run locally on Windows 11, Java 21, default Admin settings, baseline data. REST API at http://localhost:8080/parabank/services/bank. Tool: Postman. |
| Reproduced | 1 of 1 for each case (both already observed in the main round of state-changing tests) |

## Case 1: non-numeric amount

**Steps:** POST /transfer?fromAccountId=13122&toAccountId=12900&amount=abc

**Expected result:** 400 Bad Request with a clear message (assumption: standard convention for invalid input).

**Actual result:** 404 Not Found with an empty body. A 404 says there is no such resource, not that the input is invalid, and the empty body gives no clue at all. Balances were unchanged.

## Case 2: create-account response balance

**Steps:** POST /createAccount?customerId=12212&newAccountType=0&fromAccountId=12456, then GET /accounts/{the new id}

**Expected result:** the balance in the response equals the balance when the account is read back.

**Actual result:** the create-account response reports balance 0, while reading the same account immediately afterwards returns balance 100.00 (the account's real starting balance, matching the browser). The response does not reflect the result of the operation it just performed.

## Impact
Neither of these exposes data or loses money. The first makes debugging an integration harder, because the wrong status code points a developer in the wrong direction. The second means a caller that reads only the create-account response, rather than reading the account afterwards, would record an incorrect balance. Severity is Minor and priority Low.

## Evidence
Non-numeric amount, 404 with an empty body:

![Transfer abc](../reports/evidence/API_sc_05_post.png)

Create-account response showing balance 0:

![Create account response](../reports/evidence/API_s3_B_post.png)

The same account read back, showing balance 100.00:

![Account read back](../reports/evidence/API_s3_B_new_account.png)