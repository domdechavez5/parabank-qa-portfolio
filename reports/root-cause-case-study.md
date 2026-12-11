# Root Cause Case Study: amounts with more than two decimals break the site

Date: December 10, 2026 (version 2: updated with direct evidence from the database)
Related defects: PBQ-5 (Transfer Funds), PBQ-11 (Bill Pay), PBQ-15 (Request Loan), PBQ-32 (REST API)

## 1. The symptom

Entering an amount with a non-zero digit beyond the second decimal (for example 10.001) in Transfer Funds, Bill Pay, Request Loan or the REST API is accepted. The confirmation looks normal, but afterwards Accounts Overview, Find Transactions, Transfer Funds, Bill Pay, Request Loan and Open New Account show "Error! An internal error has occurred and has been logged." (and the REST calls that read the affected accounts return 500). Update Contact Info and Log Out still work. Logging out and back in does not help; only restarting the application does.

## 2. The questions

1. Four entry points show the same failure. Is it one cause or four?
2. What exactly goes wrong, and which amounts trigger it?

## 3. Evidence

**A. The log shows the amount is applied unrounded.** After a transfer of 10.001 from account 13122 to 12900, the ParaBank console logged:

```text
BankManagerImpl - Debited account with id = 13122 in the amount of 10.001
JdbcTransactionDao - Created new transaction with id = 14476
BankManagerImpl - Credited account with id = 12900 in the amount of 10.001
JdbcTransactionDao - Created new transaction with id = 14587
```

The confirmation page said "$10.00 has been transferred", so the page and the application disagree about the amount.

**B. The log shows where the crash happens.** When Accounts Overview was opened afterwards:

```text
java.lang.ArithmeticException: Rounding necessary
  at java.math.BigDecimal.setScale(BigDecimal.java:3003)
  at com.parasoft.parabank.dao.jdbc.JdbcAccountDao$AccountMapper.mapRow(JdbcAccountDao.java:29)
  at com.parasoft.parabank.dao.jdbc.JdbcAccountDao.getAccountsForCustomerId(JdbcAccountDao.java:121)
  at com.parasoft.parabank.domain.logic.impl.BankManagerImpl.getAccountsForCustomer(BankManagerImpl.java:175)
  at com.parasoft.parabank.web.controller.AccountsOverviewController.handleRequest(AccountsOverviewController.java:58)
```

The generic page the user sees is produced by the application's ErrorController, which logs this error and hides the details.

**C. The database stores more than two decimals.** The schema of the application's own HyperSQL database shows that the balance and amount columns are `DECIMAL(19,4)`: up to four decimals are stored.

**D. The stored values after the failure.** Two transfers from account 13122 to 12900, each from a fresh baseline, then a direct read-only query of the database:

| Amount sent (REST) | Message returned | Stored balance of 13122 | Stored balance of 12900 | Stored transaction amounts |
|---|---|---|---|---|
| 10.001 | "Successfully transferred $10.001" | 1089.9990 | 10.0010 | 10.0010 (debit and credit) |
| 10.00001 | "Successfully transferred $10.00001" | 1090.0000 | 10.0000 | 10.0000 (debit and credit) |

Screenshots: `SQL_3deci_balances`, `SQL_3deci_transactions` (the 10.001 transfer) and `SQL_5deci_balances`, `SQL_5deci_transactions` (the 10.00001 transfer) in `reports/evidence`. The balance after the second transfer was rounded, not cut: 1100.0000 minus 10.00001 is 1089.99999, and the stored value is 1090.0000.

**E. What the REST API returns after each transfer.**

| After the transfer of | GET /accounts/13122 | GET /accounts/12900 | GET /accounts/12456 (not involved) |
|---|---|---|---|
| 10.001 | 500 | 500 | 200 |
| 10.00001 | 200 | 200 | not checked |

**F. Which amounts break the site.** The same probe repeated with several amounts (transfer from 13122 to 12900, then opening Accounts Overview in the browser, and for the last two the database):

| Amount entered | Confirmation page (browser) | Stored value | Reading the accounts afterwards |
|---|---|---|---|
| 10.1 | $10.10 | not checked | works |
| 10.000 | $10.00 | not checked | works |
| 10.005 | $10.01 | not checked | fails |
| 10.0001 | $10.00 | not checked | fails |
| 10.001 | $10.00 | 10.0010 (see D) | fails |
| 10.00001 | not checked in the browser | 10.0000 (see D) | works |

Screenshots for the browser probes: `RCA_amt_control`, `RCA_amt_a`, `RCA_amt_b`, `RCA_amt_c`.

**G. The REST interface fails too.** Calling the transactions endpoint for account 13122 in the Swagger page after the failure returned status 500 with the same generic HTML error page (screenshot `RCA_api_transactions`).

## 4. Analysis

| Claim | Evidence | Confidence |
|---|---|---|
| The amount is not validated or rounded when it is applied | A and D: 10.001 is debited, credited and stored as 10.0010 | High |
| The application stores up to four decimals and rounds beyond that (rounding, not cutting) | C and D: DECIMAL(19,4); 10.00001 is stored as 10.0000 and a balance of 1089.99999 as 1090.0000 | High |
| The failure happens when an account row is read and its balance has a non-zero digit in the third or fourth decimal place | B, D and E: the stack trace points to the account mapper; account 13122 (balance 1089.9990) returns 500, and the same account (balance 1090.0000) returns 200 | High |
| The exception happens because the code reduces a number to two decimals and Java refuses to round silently (`ArithmeticException: Rounding necessary` from `BigDecimal.setScale`) | B: the exception message and the `setScale` frame; D and E: balances with trailing zeros after the second decimal read fine | High |
| The trigger is an amount that, after rounding to four decimals, has a non-zero third or fourth decimal | F and D: 10.000 and 10.00001 work; 10.005, 10.0001 and 10.001 fail | High for these values; other values were not tested |
| The failure is tied to the rows with extra decimals, not to the whole customer | E: account 12456 stays readable (200) | High for the REST API |
| Pages that load the list of the customer's accounts fail because the list contains the affected rows | B: the overview loads the list through the same mapper; E: single unaffected accounts still read | High for the overview and the REST list; medium for the other browser pages (their stack traces were not captured) |
| One cause explains all four entry points | The same log pattern and symptoms, and one shared mapper that reads the account rows | Medium: the stack trace was captured for the overview only |
| The bad balance stays until the restart because it is stored in the database | D: the value is in the database; logging out does not help, a restart does | High |
| The confirmation page misleads the customer | A and D: the page says $10.00; the application applied and stored 10.0010 | High |

**Not verified:** ParaBank's source code was not read, so the line numbers come only from the stack trace. Stored values were not read for the earlier browser probes (10.005 and 10.0001). The stack traces of Bill Pay and Request Loan were not captured.

## 5. Cause

The amount typed by the user is applied to the accounts without any check, so an account balance can end up with a non-zero third or fourth decimal (for example 1100 minus 10.001 is stored as 1089.9990). The database accepts it, because its columns hold four decimals. The next time the application reads that account, the code that builds an account object reduces the balance to two decimals without telling Java how to round. Java throws `ArithmeticException: Rounding necessary`. A general error handler turns it into the generic message, and every page that loads a list including that account fails until the data is reset. A fifth decimal is rounded away when the value is stored, which is why 10.00001 does no harm.

## 6. Why the confirmation page misleads

The confirmation page shows the amount rounded to two decimals ($10.00 for 10.001, $10.01 for 10.005), while the application applied and stored the unrounded value (10.0010). A customer is told one amount and charged another.

## 7. How it could have been prevented

- **Validate the amount where it is entered.** Reject amounts with more than two decimals (or round them once, in one place) in every feature and in the API.
- **Store and read money consistently.** Use the same number of decimals when writing and reading, or whole cents, and always give an explicit rounding rule when reducing decimals.
- **Test the boundary.** A test with three decimals in each amount field would have caught this at the first run. These were among the first boundary cases written for this project (TC-F05-07, TC-F06-11, TC-F09-13, TC-API-31).
- **Do not let one bad record break a whole page.** Handling the error for one account, or showing a specific message, would have kept the rest of the site usable.
- **Automate it.** A regression test that submits 10.001 and then loads Accounts Overview will be added to the automated suite so the failure cannot return unnoticed.

## 8. What this showed about the testing

- Four defects with the same symptom were reported separately because they were found in four places. The investigation connects them, which helps a developer fix one cause instead of four.
- The console log was the most valuable source outside the browser. The browser only showed a generic message.
- Probing around the failure (several amounts) gave a rule instead of a single example, and querying the database directly turned the explanation from an inference into evidence.
- A prediction was written down before the last test (that a fifth decimal might be rounded away) and the result confirmed it, which also corrected the first version of the rule ("any extra decimal breaks it").