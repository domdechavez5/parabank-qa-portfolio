# PBQ-25: Account Activity of account 13122 shows a seeded transaction described as "Funds Transfer Received" with type Debit and amount $0.00

| Field | Value |
|---|---|
| Status | Open |
| Severity | Minor |
| Priority | Low |
| Feature | F-04 Accounts Overview |
| Related test case | TC-F04-06 |
| Related defects | PBQ-7 and PBQ-10 (zero-amount transactions created by Transfer Funds and Bill Pay) |
| Environment | ParaBank (parasoft/parabank, master) run locally on Windows 11, Java 21, default Admin settings, baseline data, user john, Firefox |
| Reproduced | 4 of 4: seen in every session where Account Activity of 13122 was viewed on baseline data (October 30, November 24, December 1, and a repeat) |

## Steps to reproduce
1. Restart ParaBank to the baseline and log in as john / demo.
2. Open Accounts Overview and click account 13122.
3. In Account Activity, find the entry described "Funds Transfer Received" that shows Debit $0.00.
4. Click the entry to open its Transaction Details.
5. Back on Account Activity, set Type to Debit.

## Expected result
The description, type and amount of an entry are consistent with each other, for example a credit for a received transfer (assumption: the type should match the description; ParaBank has no requirements document).

## Actual result
The Transaction Details show ID 13810, description "Funds Transfer Received", type Debit and amount $0.00. The entry is also listed under the Debit filter, next to real debits. The dates of the seeded entries change from run to run (they are set relative to the day ParaBank starts); the ID and the contents do not.

## Impact
One entry of ParaBank's startup data contradicts itself (a "received" transfer shown as a debit) and has a zero amount, so a customer reading the history cannot tell what the entry means. No balance is affected. Severity is Minor and priority Low because it comes from the startup data and has no money effect.

## Evidence
Account Activity of 13122 with the entry:

![Account Activity of 13122](../reports/evidence/TC-F04-06_activity.png)

Transaction Details of the entry:

![Transaction Details](../reports/evidence/TC-F04-06_details.png)

The entry listed under the Debit filter:

![Debit filter](../reports/evidence/TC-F04-04_type_3.png)