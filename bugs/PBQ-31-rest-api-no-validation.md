# PBQ-31: The REST API performs no checks on amounts, balances or field formats

| Field | Value |
|---|---|
| Status | Open |
| Severity | Critical |
| Priority | High |
| Feature | REST API (transfer, withdraw, deposit, billpay, requestLoan, createAccount, customers/update) |
| Related test cases | TC-API-14, 15, 16, 19, 20, 21, 22, 24, 25, 26, 28 |
| Related defects | PBQ-3, PBQ-4, PBQ-7, PBQ-8, PBQ-12, PBQ-14, PBQ-21 (the same findings in the browser) |
| Environment | ParaBank (parasoft/parabank, master) run locally on Windows 11, Java 21, default Admin settings, baseline data. REST API at http://localhost:8080/parabank/services/bank. Tool: Postman. |
| Reproduced | Each case observed once; several match a result already seen in the browser or in an earlier API run (see the table) |

This report groups eleven test cases that share one cause: no field is checked before the value is applied.

## Steps to reproduce and actual result

| # | Test case | Request | Actual result |
|---|---|---|---|
| 1 | TC-API-14 | Transfer -10.00 from 13122 to 12900 | 200, "Successfully transferred $-10.00"; the receiving account went down and the sending account went up, the reverse of a normal transfer |
| 2 | TC-API-15 | Transfer 5000.00, far above the balance | 200, accepted; the sending account went to a large negative balance |
| 3 | TC-API-16 | Transfer 0.00 | 200, accepted and recorded as a transaction |
| 4 | TC-API-20 | Withdraw far more than the balance | 200, accepted; the account went deeply negative |
| 5 | TC-API-21 | Withdraw a negative amount | 200, "Successfully withdrew $-50.00"; the balance went up |
| 6 | TC-API-19 | Withdraw from an account already overdrawn | 200, accepted, with no lower limit |
| 7 | TC-API-22 | Deposit a negative amount | 200, "Successfully deposited $-50.00"; the balance went down |
| 8 | TC-API-24 | Bill pay a negative amount | 200, accepted; the balance went up instead of down |
| 9 | TC-API-25 | Loan with a negative down payment, from a fresh baseline | 200, approved, a new LOAN account created, and the paying account's balance went up by the down payment instead of down |
| 10 | TC-API-26 | Create an account from a funding account holding less than the $100.00 minimum | 200, accepted; the funding account went negative |
| 11 | TC-API-28 | Update a customer with an invalid zip code, abc | 200, "Successfully updated customer profile"; the invalid value was stored |

## Expected result
Each of these is rejected with a clear message and no balance or data change (assumption: normal validation of amounts, balances and field formats; ParaBank has no requirements document, and each one matches a corresponding finding already reported from the browser).

## Actual result
Every one of the eleven requests is accepted and applied as given, as detailed in the table above.

## Impact
There is no server-side validation of amounts, account balances or field formats behind any of these calls. Money can be created or destroyed, accounts can be overdrawn without limit, and invalid personal data can be stored, through the API exactly as through the browser (PBQ-3, PBQ-4, PBQ-7, PBQ-8, PBQ-12, PBQ-14, PBQ-21), which supports one shared cause behind the UI and the API. Filed as one report because the fix is the same in each case: validate before applying.

## Evidence
Negative transfer:

![Transfer -10.00](../reports/evidence/API_sc_02_post.png)

Transfer above the balance:

![Transfer 5000.00](../reports/evidence/API_sc_03_post.png)

Zero transfer:

![Transfer 0.00](../reports/evidence/API_sc_04_post.png)

Withdraw far above the balance:

![Withdraw 5000.00](../reports/evidence/API_s2_01_post.png)

Negative withdrawal:

![Withdraw -50.00](../reports/evidence/API_s2_02_post.png)

Negative deposit:

![Deposit -50.00](../reports/evidence/API_s2_03_post.png)

Negative bill payment:

![Bill pay -10.00](../reports/evidence/API_s2_05_post.png)

Loan with a negative down payment, from a fresh baseline:

![Loan request](../reports/evidence/API_s3_A_post.png)

![Account 13122 afterwards](../reports/evidence/API_s3_A_after_13122.png)

Account created from an underfunded account:

![Create account](../reports/evidence/API_s3_B_post.png)

![Funding account afterwards](../reports/evidence/API_s3_B_after_12456.png)

Customer updated with an invalid zip code:

![Update customer](../reports/evidence/API_s2_08_post.png)

![Customer afterwards](../reports/evidence/API_s2_08_customer.png)