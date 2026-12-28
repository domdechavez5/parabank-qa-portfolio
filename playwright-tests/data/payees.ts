// Made-up payee for the Bill Pay tests. No real company, address or number.
export type Payee = {
  name: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  phone: string;
  accountNumber: string;
};

// The payee used in the manual Bill Pay cases.
export const testUtilityPayee: Payee = {
  name: 'Test Utility Co',
  address: '1 Test St',
  city: 'Testville',
  state: 'CA',
  zipCode: '90210',
  phone: '555-0100',
  accountNumber: '888888',
};
