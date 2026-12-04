# PBQ-26: The REST API returns customer details including the SSN, accounts, balances and transactions without any authentication

| Field | Value |
|---|---|
| Status | Open |
| Severity | Critical |
| Priority | High |
| Feature | REST API (customers, accounts, transactions) |
| Related test cases | TC-API-10 (and TC-API-01 to TC-API-05, the calls that returned data) |
| Related defects | PBQ-20 (a customer can read another customer's transactions in the browser), PBQ-22 (account recovery exposes credentials) |
| Environment | ParaBank (parasoft/parabank, master) run locally on Windows 11, Java 21, default Admin settings, baseline data. REST API at http://localhost:8080/parabank/services/bank, described by the OpenAPI file at /parabank/services/bank/openapi.yaml. Tools: Postman and curl. All personal data is ParaBank's built-in sample data. |
| Reproduced | 2 of 2 attempts in Postman and 2 of 2 in curl (customer and account requests) |

## Steps to reproduce
1. Restart ParaBank to the baseline. Do not log in to ParaBank in any browser.
2. In PowerShell, run:
```
   curl.exe -i http://localhost:8080/parabank/services/bank/customers/12212
```
3. Run:
```
   curl.exe -i http://localhost:8080/parabank/services/bank/accounts/13122
```
4. In Postman (a collection imported from the OpenAPI file, with no authorization configured and no cookies), send GET /customers/12212/accounts, GET /accounts/13122/transactions and GET /transactions/13366.

## Expected result
The requests are rejected with 401 Unauthorized (or 403 Forbidden) and no customer data is returned (assumption: customer data requires authentication; ParaBank has no requirements document, and the OpenAPI page shows no login option).

## Actual result
Every request returns 200 with data, without any credentials.

curl, step 2:

```
HTTP/1.1 200
Content-Type: application/xml

<customer><id>12212</id><firstName>John</firstName><lastName>Smith</lastName><address><street>1431 Main St</street><city>Beverly Hills</city><state>CA</state><zipCode>90210</zipCode></address><phoneNumber>310-447-4121</phoneNumber><ssn>622-11-9999</ssn></customer>
```

curl, step 3:

```
HTTP/1.1 200

<account><id>13122</id><customerId>12212</customerId><type>CHECKING</type><balance>1100.00</balance></account>
```

Postman returns the customer's 11 accounts with balances, the transactions of account 13122 (IDs 13366, 13588, 13810), and transaction 13366. The response headers contain no authentication challenge and no cookie. In Postman the collection and the request show no authorization, and the cookie list for localhost is empty. The OpenAPI page has no Authorize button and no lock icons.

## Impact
Anyone who can reach the API can read a customer's personal data (name, address, phone number and full SSN), account numbers, balances and transaction history without an account or a password. The identifiers are small numbers (customer 12212, accounts 12345 to 54321, transactions 13366), so they may be easy to guess; guessing was not tested. A login endpoint exists (GET /login/{username}/{password}) but none of the data endpoints require it.

Not tested: whether other customers' data (for example a customer registered through Register) is readable in the same way; whether the requests that change data (transfer, billpay, deposit, withdraw, createAccount, requestLoan, customers/update) and the administrative calls (cleanDB, initializeDB, setParameter) also work without credentials. Those are to be investigated next.

## Evidence
Customer details in Postman, without any credentials:

![Customer details](../reports/evidence/API_get_customer.png)

The customer's accounts:

![Customer accounts](../reports/evidence/API_get_customer_accounts.png)

One account:

![Account 13122](../reports/evidence/API_get_account.png)

The transactions of an account:

![Transactions of account 13122](../reports/evidence/API_get_transactions.png)

One transaction:

![Transaction 13366](../reports/evidence/API_get_transaction.png)

No authorization configured on the Postman collection:

![Postman collection authorization](../reports/evidence/API_collection_authorization.png)

The OpenAPI page shows no Authorize button or lock icons:

![OpenAPI page header](../reports/evidence/API_swagger_header.png)