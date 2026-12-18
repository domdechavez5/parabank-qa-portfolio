// Made-up customer details for the registration tests. No real personal data.
export type Customer = {
  firstName: string;
  lastName: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  phone: string;
  ssn: string;
  username: string;
  password: string;
};

// Builds a new customer with a username nobody has used, such as "pwm3k9a2b7q1x".
// ParaBank rejects a username that already exists, and registered users stay until
// ParaBank is restarted, so every test needs its own.
export function newCustomer(): Customer {
  // The time in base 36 plus a few random characters
  const unique = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  return {
    firstName: 'Test',
    lastName: 'User',
    address: '2 Test Ave',
    city: 'Testville',
    state: 'CA',
    zipCode: '90210',
    phone: '555-0101',
    ssn: '000-00-0000',
    username: `pw${unique}`,
    password: 'Test1234',
  };
}