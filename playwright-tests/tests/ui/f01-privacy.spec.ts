import { test, expect } from '../../fixtures';
import { MainMenu } from '../../pages/MainMenu';
import { FindTransactionsPage } from '../../pages/FindTransactionsPage';

// Automates manual test case TC-F01-10, which failed in manual testing: defect PBQ-20.
// A new customer searches for a transaction of another customer. 13366 is a seeded transaction
// of john's account 13122; seeded IDs are the same after every restart.
// The test states the CORRECT behaviour (nothing of john's is shown), so it fails while the
// defect exists. Once it is fixed, remove the test.fail() line.
test(
  "TC-F01-10 [PBQ-20]: search for another customer's transaction by ID",
  { tag: '@regression', annotation: { type: 'issue', description: 'PBQ-20' } },
  async ({ page, registeredCustomer }) => {
    test.fail();

    const menu = new MainMenu(page);
    const findPage = new FindTransactionsPage(page);
    // Either the result table or the error panel: a fix could answer with either one.
    // Both are always in the page, so only the visible one is kept.
    const outcome = findPage.resultPanel.or(findPage.errorPanel).filter({ visible: true }).first();

    // 1. Control: an ID that does not exist gives an empty result
    await menu.openItem('Find Transactions');
    await findPage.findById(registeredCustomer.accountId, '99999999');
    await expect(findPage.resultPanel).toBeVisible();
    await expect(findPage.resultRows).toHaveCount(0);

    // 2. Open the page again and search for john's transaction from the new customer's account
    await menu.openItem('Find Transactions');
    await findPage.findById(registeredCustomer.accountId, '13366');

    // 3. Expected: no transaction is shown. The outcome is checked first, so the page has
    //    reached its final state before the absence check.
    await expect(outcome).toBeVisible();
    await expect(
      findPage.resultRows,
      "a customer must not see another customer's transaction",
    ).toHaveCount(0);
  },
);
