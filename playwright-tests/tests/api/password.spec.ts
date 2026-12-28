import { test, expect } from '../../fixtures';
import { API, headers, getJson } from '../../utils/api';

const markDefects = process.env.SHOW_DEFECTS !== '1';

test(
  "TC-API-29 [PBQ-29]: change a customer's password without logging in",
  { tag: '@api', annotation: { type: 'issue', description: 'PBQ-29' } },
  async ({ request, registeredCustomer: c }) => {
    test.fail(markDefects);
    const { id } = await getJson(request, `login/${c.username}/${c.password}`);

    // Only ever this test's own customer. No credentials are sent.
    const response = await request.post(`${API}/customers/update/${id}`, {
      headers,
      params: {
        firstName: c.firstName,
        lastName: c.lastName,
        street: c.address,
        city: c.city,
        state: c.state,
        zipCode: c.zipCode,
        phoneNumber: c.phone,
        ssn: c.ssn,
        username: c.username,
        password: 'Changed1',
      },
    });
    expect.soft([401, 403], 'changing a password should need a login').toContain(response.status());

    const oldLogin = await request.get(`${API}/login/${c.username}/${c.password}`, { headers });
    expect(oldLogin.status(), 'the old password must still work').toBe(200);
  },
);
