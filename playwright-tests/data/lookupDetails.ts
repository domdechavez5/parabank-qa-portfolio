import { type Customer } from './customers';

// The seven details the "Forgot login info?" form asks for. A whole Customer can be used
// where these are needed, because it has all seven.
export type LookupDetails = Pick<
  Customer,
  'firstName' | 'lastName' | 'address' | 'city' | 'state' | 'zipCode' | 'ssn'
>;

// ParaBank's built-in demo customer john. These details are part of ParaBank's own sample
// data and are listed in the manual test cases. They are not real personal data.
export const johnDetails: LookupDetails = {
  firstName: 'John',
  lastName: 'Smith',
  address: '1431 Main St',
  city: 'Beverly Hills',
  state: 'CA',
  zipCode: '90210',
  ssn: '622-11-9999',
};
