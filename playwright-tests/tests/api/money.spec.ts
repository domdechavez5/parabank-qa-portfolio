import { test as base, expect } from '../../fixtures';
import { type APIRequestContext, type APIResponse } from '@playwright/test';

// API tests that change data. Every test uses its own new customer (one account, 515.50).
const API = 'services/bank';
const headers = { Accept: 'application/json' };

// Set SHOW_DEFECTS=1 to run without the expected-failure markers
const markDefects = process.env.SHOW_DEFECTS !== '1';

type Customer = { id: number; accountId: number };

// A fixture built on registeredCustomer: it adds the customer ID from the login call
const test = base.extend<{ customer: Customer }>({
  customer: async ({ registeredCustomer, request }, use) => {
    const { username, password, accountId } = registeredCustomer;
    const found = await getJson(request, `login/${username}/${password}`);
    await use({ id: found.id, accountId: Number(accountId) });
  },
});

async function getJson(request: APIRequestContext, path: string) {
  const response = await request.get(`${API}/${path}`, { headers });
  expect(response.status(), path).toBe(200);
  return response.json();
}

function post(
  request: APIRequestContext,
  path: string,
  params: Record<string, string | number> = {},
  data?: object,
) {
  return request.post(`${API}/${path}`, { headers, params, data });
}

// The customer's balances by account number, for example { 13566: 515.5 }
async function balances(
  request: APIRequestContext,
  customerId: number,
): Promise<Record<number, number>> {
  const list: { id: number; balance: number }[] = await getJson(
    request,
    `customers/${customerId}/accounts`,
  );
  return Object.fromEntries(list.map((a) => [a.id, a.balance]));
}

// Opens a second account funded with 100.00 and returns its number
async function openSecond(request: APIRequestContext, c: Customer): Promise<number> {
  const response = await post(request, 'createAccount', {
    customerId: c.id,
    newAccountType: 0,
    fromAccountId: c.accountId,
  });
  expect(response.status()).toBe(200);
  return (await response.json()).id;
}

// The correct behaviour for an invalid request: it is rejected and no balance changes
async function expectRejected(
  request: APIRequestContext,
  c: Customer,
  send: () => Promise<APIResponse>,
) {
  const before = await balances(request, c.id);
  const response = await send();
  expect
    .soft(response.ok(), `the request must be rejected (status ${response.status()})`)
    .toBe(false);
  expect(await balances(request, c.id), 'no balance may change').toEqual(before);
}

const payee = {
  name: 'Test Utility Co',
  address: { street: '1 Test St', city: 'Testville', state: 'CA', zipCode: '90210' },
  phoneNumber: '555-0100',
  accountNumber: 888888,
};

function tagged(defect: string) {
  return { tag: '@api', annotation: { type: 'issue', description: defect } };
}

test(
  'TC-API-12: transfer a valid amount between two accounts',
  { tag: '@api' },
  async ({ request, customer }) => {
    const second = await openSecond(request, customer);
    const response = await post(request, 'transfer', {
      fromAccountId: customer.accountId,
      toAccountId: second,
      amount: '100.00',
    });
    expect(response.status()).toBe(200);
    expect(await response.text()).toContain(
      `from account #${customer.accountId} to account #${second}`,
    );
    expect(await balances(request, customer.id)).toEqual({
      [customer.accountId]: 315.5,
      [second]: 200,
    });
  },
);

test(
  'TC-API-13 [PBQ-28]: move money without logging in',
  tagged('PBQ-28'),
  async ({ request, customer }) => {
    test.fail(markDefects);
    // The request fixture has no cookies and sends no credentials
    const from = customer.accountId;
    const second = await openSecond(request, customer);
    const calls: { path: string; params: Record<string, string | number>; data?: object }[] = [
      { path: 'transfer', params: { fromAccountId: from, toAccountId: second, amount: 1 } },
      { path: 'deposit', params: { accountId: from, amount: 1 } },
      { path: 'withdraw', params: { accountId: from, amount: 1 } },
      { path: 'billpay', params: { accountId: from, amount: 1 }, data: payee },
      {
        path: 'requestLoan',
        params: { customerId: customer.id, amount: 10, downPayment: 1, fromAccountId: from },
      },
      {
        path: 'createAccount',
        params: { customerId: customer.id, newAccountType: 0, fromAccountId: from },
      },
    ];
    for (const call of calls) {
      const response = await post(request, call.path, call.params, call.data);
      expect.soft([401, 403], `${call.path} should need a login`).toContain(response.status());
    }
  },
);

// Invalid amounts that the API accepts. "needsSecond" opens a second account first.
const invalid = [
  { id: 'TC-API-14', title: 'transfer a negative amount', path: 'transfer', amount: '-10.00' },
  {
    id: 'TC-API-15',
    title: 'transfer an amount far above the balance',
    path: 'transfer',
    amount: '5000.00',
  },
  {
    id: 'TC-API-20',
    title: 'withdraw far more than the balance',
    path: 'withdraw',
    amount: '5000.00',
  },
  { id: 'TC-API-21', title: 'withdraw a negative amount', path: 'withdraw', amount: '-50.00' },
  { id: 'TC-API-22', title: 'deposit a negative amount', path: 'deposit', amount: '-50.00' },
  {
    id: 'TC-API-24',
    title: 'pay a bill with a negative amount',
    path: 'billpay',
    amount: '-10.00',
  },
];

for (const row of invalid) {
  test(`${row.id} [PBQ-31]: ${row.title}`, tagged('PBQ-31'), async ({ request, customer }) => {
    test.fail(markDefects);
    const { amount, path } = row;
    let params: Record<string, string | number> = { accountId: customer.accountId, amount };
    // eslint-disable-next-line playwright/no-conditional-in-test -- only transfers need a second account
    if (path === 'transfer') {
      const second = await openSecond(request, customer);
      params = { fromAccountId: customer.accountId, toAccountId: second, amount };
    }
    await expectRejected(request, customer, () =>
      post(request, path, params, path === 'billpay' ? payee : undefined),
    );
  });
}

test(
  'TC-API-16 [PBQ-31]: transfer a zero amount',
  tagged('PBQ-31'),
  async ({ request, customer }) => {
    test.fail(markDefects);
    const second = await openSecond(request, customer);
    const path = `accounts/${customer.accountId}/transactions`;
    const before = await getJson(request, path);
    await post(request, 'transfer', {
      fromAccountId: customer.accountId,
      toAccountId: second,
      amount: '0.00',
    });
    expect(await getJson(request, path), 'no transaction should be recorded').toHaveLength(
      before.length,
    );
  },
);

test(
  'TC-API-17 [PBQ-33]: transfer a non-numeric amount',
  tagged('PBQ-33'),
  async ({ request, customer }) => {
    test.fail(markDefects);
    const second = await openSecond(request, customer);
    const before = await balances(request, customer.id);
    const response = await post(request, 'transfer', {
      fromAccountId: customer.accountId,
      toAccountId: second,
      amount: 'abc',
    });
    expect(await balances(request, customer.id)).toEqual(before);
    expect(response.status(), 'invalid input should answer 400').toBe(400);
    expect(await response.text(), 'with a message').not.toBe('');
  },
);

test('TC-API-18: deposit a valid amount', { tag: '@api' }, async ({ request, customer }) => {
  const response = await post(request, 'deposit', {
    accountId: customer.accountId,
    amount: '50.00',
  });
  expect(response.status()).toBe(200);
  expect(await balances(request, customer.id)).toEqual({ [customer.accountId]: 565.5 });
});

// The manual case used an overdrawn account. Here the account is emptied first,
// which is allowed, so the setup does not depend on a defect. Same rule: no funds.
test(
  'TC-API-19 [PBQ-31]: withdraw from an account with no funds',
  tagged('PBQ-31'),
  async ({ request, customer }) => {
    test.fail(markDefects);
    const params = { accountId: customer.accountId, amount: '515.50' };
    expect((await post(request, 'withdraw', params)).status()).toBe(200);
    await expectRejected(request, customer, () =>
      post(request, 'withdraw', { ...params, amount: '50.00' }),
    );
  },
);

test(
  'TC-API-23: pay a bill with a valid amount',
  { tag: '@api' },
  async ({ request, customer }) => {
    const response = await post(
      request,
      'billpay',
      { accountId: customer.accountId, amount: '50.00' },
      payee,
    );
    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({ payeeName: payee.name, amount: 50 });
    expect(await balances(request, customer.id)).toEqual({ [customer.accountId]: 465.5 });
  },
);

// A denial can answer 200, so this checks only that nothing changed
test(
  'TC-API-25 [PBQ-31]: request a loan with a negative down payment',
  tagged('PBQ-31'),
  async ({ request, customer }) => {
    test.fail(markDefects);
    const before = await balances(request, customer.id);
    await post(request, 'requestLoan', {
      customerId: customer.id,
      amount: '500.00',
      downPayment: '-100.00',
      fromAccountId: customer.accountId,
    });
    expect(await balances(request, customer.id), 'no account or balance may change').toEqual(
      before,
    );
  },
);

// A legitimate withdrawal leaves 10.45, as in the manual case
test(
  'TC-API-26 [PBQ-31]: create an account from an account below the minimum',
  tagged('PBQ-31'),
  async ({ request, customer }) => {
    test.fail(markDefects);
    expect(
      (
        await post(request, 'withdraw', { accountId: customer.accountId, amount: '505.05' })
      ).status(),
    ).toBe(200);
    await expectRejected(request, customer, () =>
      post(request, 'createAccount', {
        customerId: customer.id,
        newAccountType: 0,
        fromAccountId: customer.accountId,
      }),
    );
  },
);

test(
  'TC-API-27 [PBQ-33]: the create-account response matches the new account',
  tagged('PBQ-33'),
  async ({ request, customer }) => {
    test.fail(markDefects);
    const response = await post(request, 'createAccount', {
      customerId: customer.id,
      newAccountType: 0,
      fromAccountId: customer.accountId,
    });
    expect(response.status()).toBe(200);
    const created = await response.json();
    const stored = await getJson(request, `accounts/${created.id}`);
    expect(stored.balance).toBe(100);
    expect(created.balance, 'the response should show the real balance').toBe(stored.balance);
  },
);

test(
  'TC-API-28 [PBQ-31]: update a customer with an invalid zip code',
  tagged('PBQ-31'),
  async ({ request, customer, registeredCustomer }) => {
    test.fail(markDefects);
    const c = registeredCustomer;
    const response = await post(request, `customers/update/${customer.id}`, {
      firstName: c.firstName,
      lastName: c.lastName,
      street: c.address,
      city: c.city,
      state: c.state,
      zipCode: 'abc',
      phoneNumber: c.phone,
      ssn: c.ssn,
      username: c.username,
      password: c.password,
    });
    expect.soft(response.ok(), 'the update must be rejected').toBe(false);
    const stored = await getJson(request, `customers/${customer.id}`);
    expect(stored.address.zipCode, 'nothing may be stored').toBe(c.zipCode);
  },
);
