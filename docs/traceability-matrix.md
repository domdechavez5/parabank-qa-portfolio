# ParaBank Traceability Matrix

Last updated: December 2, 2026

ParaBank has no requirements document, so traceability runs from the features in the feature inventory to the test cases to the defects, and from the risks in the test plan to the defects. The test cases are in `test-cases/parabank-test-cases.csv` and the defect reports are in the `bugs` folder.

## 1. Summary

- Test cases: 105, all executed: 67 passed, 38 failed, 0 not run.
- Defect reports: 23 (PBQ-3 to PBQ-25): 8 Critical, 4 Major, 11 Minor.
- Every failed test case is linked to a defect.
- Browser: Mozilla Firefox 153.0.1 (October 20-22), 158.0.1 (October 23 to November 30) and 161.0 (from November 30). Most cases ran on 158.0.1; the Log Out, Accounts Overview, Contact Us and Home links cases ran on 161.0.

## 2. Features, test cases and defects

| Feature | Name | Test cases | Cases | Passed | Failed | Defects |
|---|---|---|---|---|---|---|
| F-01 | Register | TC-F01-01 to 10 | 10 | 6 | 4 | PBQ-20, PBQ-21 |
| F-02 | Login | TC-F02-01 to 03 | 3 | 3 | 0 | none |
| F-03 | Open New Account | TC-F03-01 to 09 | 9 | 6 | 3 | PBQ-12 |
| F-04 | Accounts Overview | TC-F04-01 to 07 | 7 | 6 | 1 | PBQ-25 |
| F-05 | Transfer Funds | TC-F05-01 to 11 | 11 | 4 | 7 | PBQ-3, PBQ-4, PBQ-5, PBQ-6, PBQ-7 |
| F-06 | Bill Pay | TC-F06-01 to 12 | 12 | 8 | 4 | PBQ-8, PBQ-9, PBQ-10, PBQ-11 |
| F-07 | Find Transactions | TC-F07-01 to 13 | 13 | 12 | 1 | PBQ-19 (PBQ-20 was found through TC-F01-10) |
| F-08 | Update Contact Info | TC-F08-01 to 05 | 5 | 3 | 2 | PBQ-21 |
| F-09 | Request Loan | TC-F09-01 to 14 | 14 | 6 | 8 | PBQ-13, PBQ-14, PBQ-15, PBQ-16, PBQ-17, PBQ-18 |
| F-10 | Contact Us | TC-F10-01 to 06 | 6 | 4 | 2 | PBQ-24 |
| F-11 | Log Out | TC-F11-01 to 06 | 6 | 5 | 1 | PBQ-23 |
| F-12 | Forgot login info? | TC-F12-01 to 08 | 8 | 3 | 5 | PBQ-22 |
| P-01 | Home (service links) | TC-P01-01 | 1 | 1 | 0 | none |
| | **Total** | | **105** | **67** | **38** | **23 defects** |

F-12 was added after exploratory testing, because the feature was missing from the original feature inventory.

## 3. Defects and the test cases that found them

| Defect | Summary | Severity | Priority | Feature | Failed test cases |
|---|---|---|---|---|---|
| PBQ-3 | Transfer Funds accepts a negative amount and moves money in the reverse direction | Critical | High | F-05 | TC-F05-06 |
| PBQ-4 | Transfer Funds accepts an amount greater than the available balance | Major | Medium | F-05 | TC-F05-04 |
| PBQ-5 | More than two decimals in Transfer Funds, then most of the site shows an internal error until restart | Critical | High | F-05 | TC-F05-07 |
| PBQ-6 | Transfer Funds shows a generic internal error for a non-numeric or empty amount | Minor | Medium | F-05 | TC-F05-08, TC-F05-09 |
| PBQ-7 | Zero-amount and same-account transfers are accepted and recorded | Minor | Low | F-05 | TC-F05-05, TC-F05-10 |
| PBQ-8 | Bill Pay accepts a negative amount and adds money to the From account | Critical | High | F-06 | TC-F06-06 |
| PBQ-9 | Bill Pay accepts a payment greater than the available balance | Major | Medium | F-06 | TC-F06-04 |
| PBQ-10 | Bill Pay accepts a zero-amount payment and records it | Minor | Low | F-06 | TC-F06-05 |
| PBQ-11 | More than two decimals in Bill Pay, then most of the site shows an internal error until restart | Critical | High | F-06 | TC-F06-11 |
| PBQ-12 | Open New Account accepts a funding account below the $100.00 minimum and overdraws it | Major | Medium | F-03 | TC-F03-04, TC-F03-05, TC-F03-06 |
| PBQ-13 | Request Loan checks the down payment against the total of all accounts instead of the From account | Major | High | F-09 | TC-F09-04 |
| PBQ-14 | Request Loan accepts a negative down payment and adds money to the From account | Critical | High | F-09 | TC-F09-08 |
| PBQ-15 | More than two decimals in Request Loan, then most of the site shows an internal error until restart | Critical | High | F-09 | TC-F09-13 |
| PBQ-16 | Request Loan shows a generic internal error for a zero, non-numeric or empty loan amount | Minor | Medium | F-09 | TC-F09-09, TC-F09-11, TC-F09-12 |
| PBQ-17 | Request Loan approves a loan whose down payment is larger than the loan amount | Minor | Low | F-09 | TC-F09-10 |
| PBQ-18 | Request Loan creates a loan account with a balance but no transaction in its Account Activity | Minor | Medium | F-09 | TC-F09-14 |
| PBQ-19 | Find Transactions by transaction ID ignores the selected account | Minor | Low | F-07 | TC-F07-03 |
| PBQ-20 | Find Transactions by transaction ID shows transactions that belong to a different customer | Critical | High | F-07 (found through F-01) | TC-F01-10 |
| PBQ-21 | Register and Update Contact Info accept and store invalid SSN, phone and zip code | Minor | Medium | F-01, F-08 | TC-F01-05, TC-F01-06, TC-F01-07, TC-F08-03, TC-F08-04 |
| PBQ-22 | Forgot login info? displays the username and password in plain text and logs the user in | Critical | High | F-12 | TC-F12-01, TC-F12-02, TC-F12-06, TC-F12-07, TC-F12-08 |
| PBQ-23 | After logging out, the Back button shows the Accounts Overview page with accounts and balances | Minor | Medium | F-11 | TC-F11-02 |
| PBQ-24 | Contact Us accepts an invalid email address and phone number | Minor | Low | F-10 | TC-F10-04, TC-F10-05 |
| PBQ-25 | A seeded transaction described as "Funds Transfer Received" shows type Debit and amount $0.00 | Minor | Low | F-04 | TC-F04-06 |

## 4. Risks from the test plan

| Risk | What it was | Defects that confirmed it |
|---|---|---|
| R-01 | Transfers and bill payments accept negative amounts and amounts above the balance | PBQ-3, PBQ-4, PBQ-8, PBQ-9 |
| R-02 | Balances or the total become inconsistent | PBQ-8, PBQ-12, PBQ-14 (money created or accounts overdrawn), PBQ-18 (balance without history) |
| R-03 | Loan approval rules are unclear and inconsistent | PBQ-13, PBQ-14, PBQ-15, PBQ-16, PBQ-17, PBQ-18 |
| R-04 | Invalid amounts cause generic internal errors and break the site | PBQ-5, PBQ-11, PBQ-15 (site breaks), PBQ-6, PBQ-16 (generic errors) |
| R-05 | Find Transactions returns results that don't match the selected account | PBQ-19, PBQ-20 |
| R-06 | Personal data fields accept any text | PBQ-21, PBQ-24 |
| R-07 | Session handling | PBQ-22, PBQ-23 (lockout after repeated failed logins was not tested) |
| R-08 | Results are not repeatable without a reset | Managed by restarting to the baseline (see environment-notes.md) |

Two risks were not in the test plan and were found during testing: account recovery exposing passwords and logging users in (PBQ-22), and one customer reading another customer's transactions (PBQ-20). They will be added to the test plan.

## 5. Not covered by test cases

- Admin Page settings: tested only at default values, by design (see the test plan).
- Services (SOAP and REST): planned for the API testing phase. The Bookstore services are out of scope.
- About Us, Site Map, Products and Locations: static or external pages.
- Not tested: a lockout after repeated failed logins, browsers other than Firefox, whether Contact Us messages are stored or sent, performance, and the Loan Provider, Loan Processor, and Threshold settings on the Admin Page.