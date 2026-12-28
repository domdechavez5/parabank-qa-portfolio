import { test, expect, type APIRequestContext } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { TransactionDetailsPage } from '../../pages/TransactionDetailsPage';

// Read-only API tests on john's baseline data. Restart ParaBank if john's data was changed.
// Paths have no leading slash, so they are added to the baseURL.
const API = 'services/bank';

const john = {
  id: 12212,
  firstName: 'John',
  lastName: 'Smith',
  address: { street: '1431 Main St', city: 'Beverly Hills', state: 'CA', zipCode: '90210' },
  phoneNumber: '310-447-4121',
  ssn: '622-11-9999',
};

// id, type, balance
const accounts: [number, string, number][] = [
  [12345, 'CHECKING', -2300],
  [12456, 'CHECKING', 10.45],
  [12567, 'CHECKING', 100],
  [12678, 'SAVINGS', -100],
  [12789, 'CHECKING', 100],
  [12900, 'CHECKING', 0],
  [13011, 'CHECKING', 100],
  [13122, 'CHECKING', 1100],
  [13233, 'CHECKING', 100],
  [13344, 'SAVINGS', 1231.1],
  [54321, 'CHECKING', 1351.12],
];

// Sends a GET request that asks for JSON
function get(request: APIRequestContext, path: string) {
  return request.get(`${API}/${path}`, { headers: { Accept: 'application/json' } });
}

test('TC-API-01: get customer details for john', { tag: '@api' }, async ({ request }) => {
  const response = await get(request, 'customers/12212');
  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual(john);
});

test('TC-API-02: get the accounts of john', { tag: '@api' }, async ({ request }) => {
  const response = await get(request, 'customers/12212/accounts');
  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual(
    accounts.map(([id, type, balance]) => ({ id, customerId: 12212, type, balance })),
  );
});

test('TC-API-03: get one account', { tag: '@api' }, async ({ request }) => {
  const response = await get(request, 'accounts/13122');
  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({
    id: 13122,
    customerId: 12212,
    type: 'CHECKING',
    balance: 1100,
  });
});

test('TC-API-04: get the transactions of an account', { tag: '@api' }, async ({ request }) => {
  const response = await get(request, 'accounts/13122/transactions');
  expect(response.status()).toBe(200);
  const transactions: { id: number; accountId: number }[] = await response.json();
  expect(transactions.map((t) => t.id)).toEqual([13366, 13588, 13810]);
  expect(transactions.every((t) => t.accountId === 13122)).toBe(true);
});

test('TC-API-05: get one transaction', { tag: '@api' }, async ({ request, page }) => {
  const response = await get(request, 'transactions/13366');
  expect(response.status()).toBe(200);
  const transaction = await response.json();
  expect(transaction).toMatchObject({
    id: 13366,
    accountId: 13122,
    type: 'Credit',
    amount: 100,
    description: 'Funds Transfer Received',
  });

  // The API gives milliseconds. The page shows the local date as MM-DD-YYYY.
  const date = new Date(transaction.date);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  const loginPage = new LoginPage(page);
  await loginPage.open();
  await loginPage.login('john', 'demo');
  await expect(page).toHaveURL(/overview\.htm/);
  await page.goto('transaction.htm?id=13366');
  await expect(new TransactionDetailsPage(page).valueOf('Date:')).toHaveText(
    `${month}-${day}-${date.getFullYear()}`,
  );
});

test("TC-API-06: log in with john's correct credentials", { tag: '@api' }, async ({ request }) => {
  const response = await get(request, 'login/john/demo');
  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual(john);
});

test(
  'TC-API-07 [PBQ-27]: log in with a wrong password',
  { tag: '@api', annotation: { type: 'issue', description: 'PBQ-27' } },
  async ({ request }) => {
    test.fail();
    const response = await get(request, 'login/john/wrong');
    expect(await response.text()).not.toContain('Smith');
    expect(response.status(), 'a failed login should answer 401').toBe(401);
  },
);

const missing = [
  { id: 'TC-API-08', title: 'get an account that does not exist', path: 'accounts/99999' },
  { id: 'TC-API-09', title: 'get a customer that does not exist', path: 'customers/99999' },
];

for (const row of missing) {
  test(
    `${row.id} [PBQ-27]: ${row.title}`,
    { tag: '@api', annotation: { type: 'issue', description: 'PBQ-27' } },
    async ({ request }) => {
      test.fail();
      const response = await get(request, row.path);
      expect(await response.text()).toContain('#99999');
      expect(response.status(), 'a missing resource should answer 404').toBe(404);
    },
  );
}

test(
  'TC-API-10 [PBQ-26]: read customer data without logging in',
  { tag: '@api', annotation: { type: 'issue', description: 'PBQ-26' } },
  async ({ request }) => {
    test.fail();
    // The request fixture has no cookies and sends no credentials
    for (const path of ['customers/12212', 'accounts/13122']) {
      const response = await get(request, path);
      expect([401, 403], `${path} should need a login`).toContain(response.status());
    }
  },
);

test('TC-API-11: ask for a JSON response', { tag: '@api' }, async ({ request }) => {
  const response = await get(request, 'accounts/13122');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('application/json');
  expect(await response.json()).toMatchObject({ id: 13122, balance: 1100 });
});
