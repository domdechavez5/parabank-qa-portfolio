# ParaBank User Acceptance Test (UAT) Scenarios

Date: December 2, 2026

These scenarios describe what a real customer would do, in plain language, so a business user can check whether the application is acceptable. Each scenario says what to do, what the customer should see, and how it came out when QA ran the related test cases. The related test cases are in `parabank-test-cases.csv`, and the defects in the `bugs` folder.

**Before each scenario:** start with a fresh copy of the application (restart it, so it holds only the demo data). Use only made-up information. The demo customer is **John Smith** (username `john`, password `demo`).

## Summary

| Scenario | What the customer does | Result in QA's run | Business decision |
|---|---|---|---|
| UAT-01 | Signs up and sees their first account | Pass | Accept / Reject: ______ |
| UAT-02 | Moves money between their own accounts | Pass | Accept / Reject: ______ |
| UAT-03 | Pays a bill | Pass | Accept / Reject: ______ |
| UAT-04 | Makes a mistake when typing an amount | **Fail** | Accept / Reject: ______ |
| UAT-05 | Applies for a loan | **Fail** | Accept / Reject: ______ |
| UAT-06 | Forgot their password and needs help | **Fail** | Accept / Reject: ______ |
| UAT-07 | Uses a shared computer and wants privacy | **Fail** | Accept / Reject: ______ |

QA's overall view: 3 scenarios acceptable, 4 not acceptable. See `reports/test-summary-report.md`.

## UAT-01: A new customer signs up

**The customer:** someone who has never used the bank.

**What to do**
1. Open the home page and click Register.
2. Fill in the form with made-up details (name, address, city, state, zip code, phone, SSN, a username, and a password typed twice).
3. Submit the form.
4. Click Log Out, then log in again with the new username and password.

**What the customer should see**
- A welcome message and a note that the account was created.
- One checking account with a starting balance of $515.50.
- After logging in again, the same account. Only the customer's own account is shown.

**QA's result: Pass.** Related test cases: TC-F01-01, TC-F01-08, TC-F01-09.

## UAT-02: A customer moves money between their own accounts

**The customer:** John, who wants to move $100 from account 13122 to account 12900.

**What to do**
1. Log in as John and note the balances of both accounts.
2. Click Transfer Funds, enter $100.00, choose the two accounts, and submit.
3. Open Accounts Overview, then open each account's activity list.

**What the customer should see**
- A confirmation saying $100.00 was transferred.
- Account 13122 down by $100.00 and account 12900 up by $100.00.
- A matching entry in each account's history, and the same overall total as before.

**QA's result: Pass.** Related test cases: TC-F05-01, TC-F05-11.

## UAT-03: A customer pays a bill

**The customer:** John, who wants to pay $50.00 to a utility company.

**What to do**
1. Log in as John and note the balance of account 13122.
2. Click Bill Pay and fill in the payee details (a made-up company name, address, phone, and account number typed twice).
3. Enter $50.00, choose account 13122, and send the payment.
4. Open Accounts Overview and the account's activity list.

**What the customer should see**
- A confirmation that the payment to the company was successful.
- Account 13122 down by $50.00, and the overall total down by $50.00 as well (the money has left the bank).
- An entry in the account's history that names the payee.

**QA's result: Pass.** Related test cases: TC-F06-01, TC-F06-12.

## UAT-04: A customer makes a mistake when typing an amount

**The customer:** John, who types a wrong amount in Transfer Funds or Bill Pay: a negative amount (-10), more than the account holds (one cent above the balance), or an amount with three decimals (10.001).

**What to do**
1. Log in as John and note the balances.
2. Try each mistake in turn, in Transfer Funds and in Bill Pay.
3. After each, open Accounts Overview.

**What the customer should see**
- A clear message saying what is wrong, and nothing is changed.
- Balances stay as they were, and the rest of the site keeps working.

**QA's result: Fail.**
- A negative transfer is accepted and moves the money the wrong way (PBQ-3). A negative bill payment is accepted and adds money to the account (PBQ-8).
- An amount above the balance is accepted and overdraws the account (PBQ-4, PBQ-9).
- An amount with three decimals is accepted, and afterwards most of the site shows an error until the application is restarted (PBQ-5, PBQ-11).

Related test cases: TC-F05-04, TC-F05-06, TC-F05-07, TC-F06-04, TC-F06-06, TC-F06-11.

## UAT-05: A customer applies for a loan

**The customer:** John, who wants a $500.00 loan with a $100.00 down payment from account 13122. He may also make mistakes: a down payment larger than the account holds, or a negative down payment.

**What to do**
1. Log in as John and note the balances.
2. Click Request Loan, enter the loan amount and the down payment, choose account 13122, and submit.
3. Open Accounts Overview and the activity lists of account 13122 and the new loan account.
4. Try the two mistakes, one at a time, starting from a fresh application each time.

**What the customer should see**
- An approval message and a new loan account holding $500.00.
- Account 13122 down by exactly the down payment ($100.00).
- Entries in the history of both accounts.
- For the mistakes: a clear refusal, and nothing changes.

**QA's result: Fail.**
- The approval and the balances are right, but the new loan account has no entries in its history (PBQ-18).
- A down payment larger than the account holds is approved as long as the customer's total across all accounts covers it, and the account is overdrawn (PBQ-13).
- A negative down payment is approved and adds money to the account (PBQ-14).

Related test cases: TC-F09-01, TC-F09-04, TC-F09-08, TC-F09-14.

## UAT-06: A customer forgot their password

**The customer:** someone who cannot remember their login and clicks "Forgot login info?".

**What to do**
1. Log out and click "Forgot login info?" on the home page.
2. Enter the customer's details (name, address, city, state, zip code, SSN) and submit.
3. Try again with a wrong SSN.

**What the customer should see**
- The password is never shown on the screen.
- The customer is not logged in automatically. They are told how to reset the password, for example through a link sent to their registered contact details.
- A wrong detail gives a general message that does not say which detail was wrong.

**QA's result: Fail.** The page shows the username and the password in plain text and logs the customer in without a password. It appears to need only a matching SSN (a wrong first name or zip code still worked). A wrong SSN is refused with a general message, which is correct (PBQ-22).

Related test cases: TC-F12-01, TC-F12-02, TC-F12-03, TC-F12-06, TC-F12-07, TC-F12-08.

## UAT-07: A customer uses a shared computer and wants privacy

**The customer:** John, who checks his accounts on a computer that someone else uses next, and a second customer who tries to look at John's information.

**What to do**
1. Log in as John, open Accounts Overview, then click Log Out.
2. As the next person at the computer, click the browser's Back button.
3. Register a second customer, open Find Transactions, and type in the number of one of John's transactions (for example 13366).

**What the customer should see**
- After logging out, going back does not show John's accounts.
- The second customer cannot see John's transactions.

**QA's result: Fail.**
- After logging out, the Back button shows John's accounts and balances (a saved copy of the page) in Firefox (PBQ-23).
- The second customer can see John's transaction details by typing in its number (PBQ-20).

Related test cases: TC-F11-02, TC-F01-10.

## Not covered by these scenarios

These scenarios follow the customer journeys that matter most for money and privacy. Updating contact details, Contact Us, and Find Transactions are covered by the test cases and the defect reports (PBQ-19, PBQ-21, PBQ-24), but are not written up as separate scenarios.