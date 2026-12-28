import { test, expect } from '../../../fixtures';
import { API, headers, getJson } from '../../../utils/api';

const markDefects = process.env.SHOW_DEFECTS !== '1';

test(
  'TC-API-31 [PBQ-32]: transfer an amount with more than two decimals',
  { tag: '@isolated', annotation: { type: 'issue', description: 'PBQ-32' } },
  async ({ request, registeredCustomer: c }) => {
    test.fail(markDefects);
    const { id } = await getJson(request, `login/${c.username}/${c.password}`);
    const created = await request.post(`${API}/createAccount`, {
      headers,
      params: { customerId: id, newAccountType: 0, fromAccountId: c.accountId },
    });
    const second = (await created.json()).id;

    await request.post(`${API}/transfer`, {
      headers,
      params: { fromAccountId: c.accountId, toAccountId: second, amount: '10.001' },
    });

    // Correct: rejected, or rounded once. Either way the accounts can still be read.
    const list = await request.get(`${API}/customers/${id}/accounts`, { headers });
    expect.soft(list.status(), 'the account list must still be readable').toBe(200);
    const one = await request.get(`${API}/accounts/${c.accountId}`, { headers });
    expect(one.status(), 'the account must still be readable').toBe(200);
  },
);

test(
  'TC-API-30 [PBQ-30]: clear the database without logging in',
  { tag: '@isolated', annotation: { type: 'issue', description: 'PBQ-30' } },
  async ({ request, baseURL }) => {
    test.skip(!baseURL?.includes('localhost'), 'wipes data: local ParaBank only');
    test.fail(markDefects);
    const path = `${API}/customers/12212/accounts`;
    const before = await (await request.get(path, { headers })).text();

    const response = await request.post(`${API}/cleanDB`, { headers });
    expect
      .soft([401, 403], 'clearing the database should need a login')
      .toContain(response.status());

    const after = await (await request.get(path, { headers })).text();
    expect(after, "john's accounts must not be lost").toBe(before);
  },
);
