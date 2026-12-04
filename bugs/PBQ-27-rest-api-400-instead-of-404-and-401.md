# PBQ-27: The REST API answers a missing account or customer and a failed login with 400 Bad Request instead of 404 Not Found or 401 Unauthorized

| Field | Value |
|---|---|
| Status | Open |
| Severity | Minor |
| Priority | Low |
| Feature | REST API (accounts, customers, login) |
| Related test cases | TC-API-07, TC-API-08, TC-API-09 |
| Environment | ParaBank (parasoft/parabank, master) run locally on Windows 11, Java 21, default Admin settings, baseline data. REST API at http://localhost:8080/parabank/services/bank. Tools: Postman and curl. |
| Reproduced | 2 of 2 attempts for each request (Postman and curl) |

## Steps to reproduce
1. Restart ParaBank to the baseline.
2. In PowerShell, run:
```
   curl.exe -i http://localhost:8080/parabank/services/bank/accounts/99999
```
3. Run:
```
   curl.exe -i http://localhost:8080/parabank/services/bank/customers/99999
```
4. Run:
```
   curl.exe -i http://localhost:8080/parabank/services/bank/login/john/wrong
```
5. Repeat the three requests in Postman (GET Get Account by Id with accountId 99999, GET Get Customer Details with customerId 99999, GET Login with the username john and the password wrong).

## Expected result
A request for a record that does not exist is answered with 404 Not Found and a clear message, and a failed login with 401 Unauthorized (assumption: standard HTTP convention, in which 400 Bad Request is for a malformed request; ParaBank has no requirements document, and the OpenAPI page was not checked for documented error codes).

## Actual result
All three requests return 400 Bad Request with a short plain-text message:

| Request | Status | Message |
|---|---|---|
| Missing account 99999 | 400 | Could not find account #99999 (curl shows Content-Type text/plain;charset=UTF-8) |
| Missing customer 99999 | 400 | Could not find customer #99999 |
| Login with the wrong password | 400 | Invalid username and/or password |

Successful responses are XML (or JSON when requested), but these errors are plain text.

## Impact
A program that calls the API cannot tell a missing record, a bad request and a failed login apart by the status code, and it has to read the text of the message. Error bodies are plain text while successful responses are XML or JSON. The messages are clear for a person and no data is exposed, so severity is Minor and priority Low. Not tested: the error behavior of the other endpoints, including the requests that change data.

## Evidence
Missing account in Postman:

![Missing account](../reports/evidence/API_get_account_missing.png)

Missing customer in Postman:

![Missing customer](../reports/evidence/API_get_customer_missing.png)

Login with a wrong password in Postman:

![Wrong password](../reports/evidence/API_login_wrong.png)