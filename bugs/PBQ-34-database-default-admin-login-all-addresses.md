# PBQ-34: The database server listens on all network addresses and accepts the default administrator login with an empty password

| Field | Value |
|---|---|
| Status | Open |
| Severity | Major (Critical if the port is reachable from other computers, which was not tested) |
| Priority | High |
| Feature | Database (HyperSQL server) |
| Related defects | PBQ-26 to PBQ-30 (the REST API also has no authentication), PBQ-35 (plain-text passwords and SSNs in the database) |
| Environment | ParaBank (parasoft/parabank, master) run locally on Windows 11, Java 21, default settings. Database: ParaBank's built-in HyperSQL 2.7.4 server, database name parabank. Client: HyperSQL's own Database Manager (from the Maven jar). All data is ParaBank's built-in sample data. |
| Reproduced | 4 of 4 sessions (all from the same computer) |

## Steps to reproduce
1. Start ParaBank.
2. In PowerShell, run:
   ```
   Get-NetTCPConnection -LocalPort 9001 -State Listen | Select-Object LocalAddress, LocalPort, State
   ```
3. Start HyperSQL's Database Manager (`java -cp hsqldb-2.7.4.jar org.hsqldb.util.DatabaseManagerSwing`) and connect with: type HSQL Database Engine Server, driver `org.hsqldb.jdbcDriver`, URL `jdbc:hsqldb:hsql://localhost/parabank`, user `sa`, password empty. These are the values in the project's `jdbc.properties` file (`jdbc.username=sa` and an empty `jdbc.password`).
4. Run:
   ```sql
   SELECT ID, USERNAME, PASSWORD, SSN FROM CUSTOMER WHERE ID = 12212
   ```

## Expected result
The database server accepts connections only from the application (localhost or a private network) and requires a non-default administrator account with a password (assumption: standard practice; ParaBank has no requirements document).

## Actual result
Port 9001 is listening on address `::` (all addresses). The connection succeeds with user `sa` and an empty password, and the query returns the customer's username, password and SSN. Connected in 4 of 4 sessions.

## Impact
Anyone who can reach port 9001 can read the whole database (customers, passwords, SSNs, accounts, transactions) with the well-known default login, and could probably change it too (only SELECT queries were run).

Not tested: whether another computer can reach the port (this depends on the firewall and the network), whether the login can change data, and whether the port is exposed when the application is not run locally.

## Evidence
The connection settings, filled in before connecting:

![Connect window](../reports/evidence/SQL_connect_window.png)

The tables, once connected:

![Tables](../reports/evidence/SQL_01_tables.png)

John's accounts, read directly from the database:

![Accounts](../reports/evidence/SQL_03_accounts.png)

The customer row with the password and SSN:

![Customer row](../reports/evidence/SQL_05_customer_repeat.png)