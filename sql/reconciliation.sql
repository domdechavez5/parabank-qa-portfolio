-- ParaBank data validation queries (read-only: SELECT only).
-- Run against ParaBank's built-in HyperSQL database:
--   URL  jdbc:hsqldb:hsql://localhost/parabank   user sa   password (empty)
--   Client: HyperSQL's Database Manager (org.hsqldb.util.DatabaseManagerSwing)
--
-- Codes seen in the data:
--   ACCOUNT.TYPE:     0 = checking, 1 = savings, 2 = loan
--   TRANSACTION.TYPE: 0 = credit,   1 = debit
-- Amounts and balances are DECIMAL(19,4).
-- After a restart, the first new transaction gets ID 14476, so
-- "new transactions" below means ID >= 14476.

-- 1. Do a customer's balances add up to the Accounts Overview total? (expected 1692.67 on the baseline)
SELECT SUM(BALANCE) FROM ACCOUNT WHERE CUSTOMER_ID = 12212;

-- 2. Transactions that point at an account that does not exist (expected 0)
SELECT COUNT(*) FROM TRANSACTION T LEFT JOIN ACCOUNT A ON T.ACCOUNT_ID = A.ID WHERE A.ID IS NULL;

-- 3. Accounts that point at a customer that does not exist (expected 0)
SELECT COUNT(*) FROM ACCOUNT A LEFT JOIN CUSTOMER C ON A.CUSTOMER_ID = C.ID WHERE C.ID IS NULL;

-- 4. Reconciliation: for every account,
--      balance now - balance before = new credits - new debits.
--    The query lists balance, credits and debits; compare them with the balance before the run
--    (on the baseline: see docs/environment-notes.md; an account created during the run starts at 0).
SELECT A.ID, A.TYPE, A.BALANCE,
  COALESCE(SUM(CASE WHEN T.TYPE = 0 THEN T.AMOUNT END), 0) AS CREDITS,
  COALESCE(SUM(CASE WHEN T.TYPE = 1 THEN T.AMOUNT END), 0) AS DEBITS
FROM ACCOUNT A LEFT JOIN TRANSACTION T ON T.ACCOUNT_ID = A.ID AND T.ID >= 14476
WHERE A.CUSTOMER_ID = 12212
GROUP BY A.ID, A.TYPE, A.BALANCE
ORDER BY A.ID;

-- 5. The new transactions themselves
SELECT ID, ACCOUNT_ID, TYPE, AMOUNT, DESCRIPTION FROM TRANSACTION WHERE ID >= 14476 ORDER BY ID;

-- 6. How credentials are stored (expected: not readable text)
SELECT ID, USERNAME, PASSWORD, SSN FROM CUSTOMER WHERE ID = 12212;