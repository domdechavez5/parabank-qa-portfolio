import { test, expect } from '@playwright/test';
import { loginAs } from './helpers/login';
import { toCents } from './helpers/money';

// Both tests only READ john's data, so they are safe to run at any time.
// Assumption for the baseline checks: ParaBank was restarted and no manual
// test has changed john's data since.

// Automates manual test case TC-F04-01 (test-cases/parabank-test-cases.csv).
test('TC-F04-01: the total equals the sum of the account balances', async ({ page }) => {
  await loginAs(page, 'john', 'demo');

  // All rows of the table body, then the account rows (they contain a link)
  // and the Total row (its first cell says "Total").
  const tableRows = page.locator('#accountTable tbody tr');
  const accountRows = tableRows.filter({ has: page.getByRole('link') });
  const totalRow = tableRows.filter({ hasText: 'Total' });

  // The page fills the table after it opens, so wait for the rows first.
  await expect(accountRows).toHaveCount(11);
  await expect(totalRow).toHaveCount(1);
  await expect(totalRow.locator('td:nth-child(2)')).toContainText('$');

  // Read the text of every Balance cell (the 2nd cell of each row) and the Total cell.
  const balanceTexts = await accountRows.locator('td:nth-child(2)').allTextContents();
  const totalText = await totalRow.locator('td:nth-child(2)').innerText();

  // Add up the balances in cents.
  const sumOfBalances = balanceTexts.map(toCents).reduce((sum, cents) => sum + cents, 0);

  // The rule being tested: the Total shown equals the sum of the balances.
  expect(toCents(totalText)).toBe(sumOfBalances);

  // Baseline fact from the manual case: the sum is 1692.67 (169267 cents).
  expect(sumOfBalances).toBe(169267);
});

// Automates manual test case TC-F04-02.
test("TC-F04-02: an account's details match its row in the overview", async ({ page }) => {
  await loginAs(page, 'john', 'demo');

  // Find the row of account 13122 and note its balance and available amount.
  const row = page
    .locator('#accountTable tbody tr')
    .filter({ has: page.getByRole('link', { name: '13122', exact: true }) });
  await expect(row).toHaveCount(1);
  const overviewBalance = (await row.locator('td').nth(1).innerText()).trim();
  const overviewAvailable = (await row.locator('td').nth(2).innerText()).trim();

  // Click the account number to open Account Details.
  await row.getByRole('link', { name: '13122', exact: true }).click();
  await expect(page).toHaveURL(/activity\.htm.*id=13122/);

  // The details page fills its cells after it opens, so these checks wait for them.
  await expect(page.locator('#accountId')).toHaveText('13122');
  // Baseline fact: 13122 is a CHECKING account.
  await expect(page.locator('#accountType')).toHaveText('CHECKING');
  // The rule being tested: same balance and available amount as the overview row.
  await expect(page.locator('#balance')).toHaveText(overviewBalance);
  await expect(page.locator('#availableBalance')).toHaveText(overviewAvailable);
});