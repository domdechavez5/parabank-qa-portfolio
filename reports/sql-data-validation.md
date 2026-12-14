# SQL Data Validation Report

Date: December 14, 2026

## 1. What was done

ParaBank's own database (a built-in HyperSQL server) was queried directly, with read-only SELECT queries, and compared with what the browser and the REST API show. The queries are in `sql/reconciliation.sql`. The database was reached with HyperSQL's Database Manager, using the connection settings from the project's `jdbc.properties` file (see PBQ-34 for why that connection is itself a finding).

## 2. The data model

| Table | Content |
|---|---|
| ACCOUNT | ID, CUSTOMER_ID, TYPE (0 checking, 1 savings, 2 loan), BALANCE DECIMAL(19,4) |
| TRANSACTION | ID, ACCOUNT_ID, TYPE (0 credit, 1 debit), DATE, AMOUNT DECIMAL(19,4), DESCRIPTION |
| CUSTOMER | ID, name and address columns, SSN, USERNAME, PASSWORD |
| SEQUENCE | the next ID for customers, accounts, transactions, positions and stocks |
| POSITIONS, STOCK, COMPANY, NEWS, PARAMETER | investment and settings data, not used in this testing |

The code meanings were read from the data (for example the seeded savings accounts are type 1, the loan account created in the test is type 2, a transfer sent is type 1). Amounts and balances keep four decimals, while the application shows two.

## 3. Checks and results

| Check | Expected | Actual | Result | Defect |
|---|---|---|---|---|
| DB-01 The customer's balances add up to the Accounts Overview total | 1692.67 | 1692.6700 | Pass | |
| DB-02 The 11 seeded accounts match the environment notes | same ids and balances | same (stored with four decimals) | Pass | |
| DB-03 No transaction points at a missing account | 0 | 0 | Pass | |
| DB-04 No account points at a missing customer | 0 | 0 | Pass | |
| DB-05 After normal operations, every account's balance change equals its new credits minus new debits | all accounts reconcile | 12 of 13 reconcile; loan account 13677 has a balance of 500.00 and no transaction | Fail | PBQ-18 |
| DB-06 Deposits and withdrawals through the REST API leave a transaction | one transaction each | "Deposit via Web Service" and "Withdraw via Web Service" were recorded | Pass | |
| DB-07 Passwords and SSNs are not stored as readable text | not readable | the password `demo` and the full SSN are stored as plain text | Fail | PBQ-35 |
| DB-08 The database is not reachable with the default login on all addresses | not reachable | port 9001 listens on all addresses and the login `sa` with an empty password works (from the same computer) | Fail | PBQ-34 |
| DB-09 Stored amounts have at most two decimals | at most two decimals | a transfer of 10.001 was stored as 10.0010, and the account then failed to load (PBQ-5, PBQ-32, root cause case study); an amount of 10.00001 was rounded to 10.0000 and was harmless | Fail | PBQ-5, PBQ-11, PBQ-15, PBQ-32 |

## 4. The reconciliation run

After a restart to the baseline, six normal operations were run: a transfer of 100.00 from 13122 to 12900, a deposit of 50.00 into 13122, a withdrawal of 30.00 from 13122, a new checking account funded from 13122, a loan of 500.00 with a down payment of 100.00 from 13122, and a bill payment of 50.00 from 13122 (made in the browser).

| Account | Baseline | New credits | New debits | Expected balance | Stored balance | Reconciles |
|---|---|---|---|---|---|---|
| 13122 | 1100.00 | 50.00 | 380.00 | 770.00 | 770.00 | Yes |
| 12900 | 0.00 | 100.00 | 0.00 | 100.00 | 100.00 | Yes |
| 13566 (new checking account) | 0.00 | 100.00 | 0.00 | 100.00 | 100.00 | Yes |
| 13677 (loan account) | 0.00 | 0.00 | 0.00 | 0.00 | 500.00 | **No** (500.00 with no transaction) |
| the other nine seeded accounts | unchanged | 0.00 | 0.00 | unchanged | unchanged | Yes |

The eight new transactions: the transfer (debit on 13122, credit on 12900), the deposit, the withdrawal, the new account (a debit on 13122 and a credit on 13566, both described as "Funds Transfer Sent" and "Funds Transfer Received"), the loan down payment ("Down Payment for Loan # 13677", a debit on 13122), and the bill payment ("Bill Payment to Test Utility Co", a debit on 13122). The loan itself has no transaction.

Evidence: `reports/evidence/SQL_recon_accounts.png` and `SQL_recon_transactions.png`.

## 5. Findings

- The bookkeeping is consistent in every normal flow except one: a loan creates an account with a balance and no transaction (PBQ-18). The reconciliation found it without a human looking at the loan account.
- The reconciliation checks consistency, not business rules. A negative amount applied consistently (PBQ-3, PBQ-8, PBQ-14) would still reconcile, because the transaction and the balance change agree. It was not run after a bad-amount operation.
- Account and transaction numbers advance in steps of 111 (for example 14476, 14587, 14698), so IDs are never consecutive.
- Stored values explain the decimals failure (see `reports/root-cause-case-study.md`).
- The data in the database agrees with the browser and the REST API (balances, transactions, customer details).

## 6. Limits

- Only the sample customer and the accounts created in the test were examined. The positions, stock, company and news tables were not looked at.
- Only SELECT queries were run. Whether the default login can change data was not tested.
- Whether the database port can be reached from another computer was not tested.
- The reconciliation was run once, on one set of operations, from the baseline.