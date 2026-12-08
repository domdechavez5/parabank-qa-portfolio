# PBQ-29: The REST API lets anyone change a customer's password without logging in, which takes over the account

| Field | Value |
|---|---|
| Status | Open |
| Severity | Critical |
| Priority | High |
| Feature | REST API (customers/update) |
| Related test case | TC-API-29 |
| Related defects | PBQ-26 (customer data readable without authentication), PBQ-28 (money-moving calls need no authentication) |
| Environment | ParaBank (parasoft/parabank, master) run locally on Windows 11, Java 21, default Admin settings, baseline data. REST API at http://localhost:8080/parabank/services/bank. Tools: Postman and curl. All data is ParaBank's built-in sample data. |
| Reproduced | 2 of 2 attempts, each with a different new password (Changed1, then Changed2), both confirmed in Postman and in curl |

## Steps to reproduce
1. Restart ParaBank to the baseline. Do not log in to ParaBank in any browser.
2. In PowerShell, run a POST to /customers/update/12212, with firstName, lastName, street, city, state, zipCode, phoneNumber and ssn unchanged, username john, and password set to a new value (Changed2 was used).
3. Run: GET /login/john/demo
4. Run: GET /login/john/Changed2
5. In Firefox, try to log in as john with the new password.

## Expected result
The request is rejected with 401 Unauthorized (or 403 Forbidden) and the password does not change (assumption: only the customer, while logged in, or an administrator should be able to change a password; ParaBank has no requirements document).

## Actual result
The update returns 200, "Successfully updated customer profile", with no credentials supplied. Logging in afterwards with the old password (demo) fails with 400, "Invalid username and/or password". Logging in with the new password succeeds and returns John's customer record, in the API and in the browser.

## Impact
Anyone who can reach the API and knows a customer's number can replace their password and lock the real customer out, without ever knowing the original password. Combined with PBQ-26 (the customer number, name, address and SSN can be read with no login) and PBQ-28 (the same API accepts money transfers with no login), a customer number alone is enough to take over an account and move its money.

Not tested: whether the request also works for a different customer's own data (only customer 12212 was tried), and whether a password can be changed by sending only the password parameter rather than the whole profile.

## Evidence
The update request:

![Update customer, new password](../reports/evidence/API_s3_C_post.png)

Login with the old password fails:

![Login with old password](../reports/evidence/API_s3_C_login_old.png)

Login with the new password succeeds:

![Login with new password](../reports/evidence/API_s3_C_login_new.png)

The browser accepts the new password too:

![Browser login with new password](../reports/evidence/API_s3_C_browser.png)