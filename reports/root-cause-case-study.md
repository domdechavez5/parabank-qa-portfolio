# Root Cause Case Study: amounts with more than two decimals break the site

Date: December 2, 2026
Related defects: PBQ-5 (Transfer Funds), PBQ-11 (Bill Pay), PBQ-15 (Request Loan)

## 1. The symptom

Entering an amount with a non-zero digit beyond the second decimal (for example 10.001) in Transfer Funds, Bill Pay or Request Loan is accepted. The confirmation page looks normal, but afterwards Accounts Overview, Find Transactions, Transfer Funds, Bill Pay, Request Loan and Open New Account show "Error! An internal error has occurred and has been logged." Update Contact Info and Log Out still work. Logging out and back in does not help; only restarting the application does.

## 2. The question

Three different features show the same failure. Is it one cause or three? And what, precisely, goes wrong?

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

**C. Which amounts break it.** Four probes, each a transfer from 13122 to 12900 followed by opening Accounts Overview:

| Amount entered | Confirmation page says | Accounts Overview |
|---|---|---|
| 10.1 (control) | $10.10 | Loads; 13122 = 1089.90 |
| 10.000 | $10.00 | Loads; 13122 = 1079.90 |
| 10.005 | $10.01 | Error |
| 10.0001 | $10.00 | Error |

Screenshots: `RCA_amt_control`, `RCA_amt_a`, `RCA_amt_b`, `RCA_amt_c` in `reports/evidence`.

**D. The REST interface fails too.** Calling the transactions endpoint for account 13122 in the Swagger page after the failure returned status 500 with the same generic HTML error page (screenshot `RCA_api_transactions`).

## 4. Analysis

| Claim | Evidence | Confidence |
|---|---|---|
| The amount is not validated or rounded when it is applied | A: the log shows 10.001 debited and credited | High |
| The failure is in reading the accounts back from the database, in the code that builds an account object | B: the stack trace points to `JdbcAccountDao$AccountMapper.mapRow` | High |
| The exception happens because the code reduces a number with three or more decimals to two decimals and Java will not round silently (`ArithmeticException: Rounding necessary`, thrown by `BigDecimal.setScale`) | B: the exception message and the `setScale` frame | High |
| The trigger is a non-zero digit beyond the second decimal | C: 10.000 works, 10.005 and 10.0001 fail | High for these four values; other values were not tested |
| One cause explains all three features | The same log pattern and symptoms in all three, and all of them apply the amount to the same account records | Medium: the stack trace was captured for Transfer Funds only |
| All pages that load the account list fail for that reason, and Update Contact Info works because it does not load accounts | The pattern of failing pages matches; the stack trace shows the account list being loaded by the overview | Medium: other pages' stack traces were not captured |
| The bad balance stays until the restart because it is stored in the database | Logging out does not help, restart does, and data does not survive a restart (see environment-notes.md) | Medium |
| The REST transactions endpoint fails for the same reason | D: status 500 with the same error page | Low: the log for that call was not read |

**Not verified:** ParaBank's source code was not read, so the line numbers come only from the stack trace. The stored balance was not looked at directly in the database. The REST call's own log lines were not captured.

## 5. Most likely cause

The amount typed by the user is applied to the accounts without being checked or rounded, so an account balance ends up with three or more decimals (for example 1100.00 − 10.001 = 1089.999). The next time the application reads that account, the code that turns a database row into an account object tries to set the balance to two decimals without telling Java how to round. Java throws `ArithmeticException: Rounding necessary`. The error is caught by a general error handler that shows the generic message, and every page that loads that customer's accounts fails the same way until the data is reset. This is a hypothesis built from the log; it fits all the evidence collected.

## 6. Why the confirmation page misleads

The confirmation page shows the amount rounded to two decimals ($10.00 for 10.001, $10.01 for 10.005), while the log shows the unrounded value was applied. A customer is told one amount and charged another.

## 7. How it could have been prevented

- **Validate the amount where it is entered.** Reject amounts with more than two decimals (or round them once, in one place) in every feature that takes an amount.
- **Store and read money consistently.** Use one fixed number of decimals everywhere, or whole cents, and always give an explicit rounding rule when reducing decimals.
- **Test the boundary.** A test with three decimals in each amount field would have caught this at the first run. These were among the first boundary cases written for this project (TC-F05-07, TC-F06-11, TC-F09-13).
- **Do not let one bad record break a whole page.** Handling the error for one account, or showing a specific message, would have kept the rest of the site usable.
- **Automate it.** A regression test that submits 10.001 and then loads Accounts Overview will be added to the automated suite so the failure cannot return unnoticed.

## 8. What this showed about the testing

- Three defects with the same symptom were reported separately because they were found in three features. The investigation connects them, which helps a developer fix one cause instead of three.
- The console log was the most valuable source. The browser only showed a generic message.
- Probing around the failure (four more amounts) gave a rule instead of a single example.
- Other observations for later: the REST API returned an HTML error page for a failed call, which is worth checking in the API testing phase.