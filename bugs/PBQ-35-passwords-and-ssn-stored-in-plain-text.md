# PBQ-35: Customer passwords and SSNs are stored as plain readable text in the database

| Field | Value |
|---|---|
| Status | Open |
| Severity | Critical |
| Priority | High |
| Feature | Database (CUSTOMER table) |
| Related defects | PBQ-22 (account recovery shows the password), PBQ-26 (the REST API returns the SSN), PBQ-34 (the database is reachable with the default login) |
| Environment | ParaBank (parasoft/parabank, master) run locally on Windows 11, Java 21, default settings. Database: built-in HyperSQL 2.7.4. All data is ParaBank's built-in sample data. |
| Reproduced | 2 of 2 queries (the original query and a repeat) |

## Steps to reproduce
1. Start ParaBank and connect to its database (see PBQ-34).
2. Run:
   ```sql
   SELECT ID, USERNAME, PASSWORD, SSN FROM CUSTOMER WHERE ID = 12212
   ```
3. Compare with the application: log in as john with the password demo; use Forgot login info? with John's details; and read the application's console log after a login.

## Expected result
Passwords are stored only as a salted hash that cannot be turned back into the password, and SSNs are stored encrypted or at least not shown in full to every part of the system (assumption: standard practice for credentials and national identifiers; ParaBank has no requirements document).

## Actual result
The PASSWORD column holds the readable text `demo` and the SSN column holds the full number. The same plain values appear in the "Forgot login info?" page (PBQ-22), in the REST responses (the SSN, PBQ-26), and in the application's console log after a login.

## Impact
Anyone with read access to the database, a backup or the log can read every customer's password and SSN. Storing a readable password is also what allows the application to display it on the recovery page. Only one customer's row was read in this test; the other customers were not checked, so it is not known whether every row is stored this way, although a customer registered during testing (tester01) had the same behavior in the recovery page (PBQ-22).

## Evidence
The customer row, original query:

![Customer row](../reports/evidence/SQL_05_customer.png)

The same query repeated:

![Customer row, repeat](../reports/evidence/SQL_05_customer_repeat.png)