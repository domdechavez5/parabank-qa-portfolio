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

// Builds a new customer with a username and an SSN nobody has used.
// ParaBank rejects a username that already exists, and registered users stay until
// ParaBank is restarted, so every test needs its own username.
// "Forgot login info?" finds a customer by SSN, so every test customer also needs its own SSN.
export function newCustomer(): Customer {
  // The time in base 36 plus a few random characters, for example "mxvfy0frc8gc"
  const unique = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  // Six digits from the clock, for example "123456" gives the SSN 000-12-3456.
  // The area number 000 is never issued to a real person, so the number is made up.
  const clock = (Date.now() % 1000000).toString().padStart(6, '0');

  return {
    firstName: 'Test',
    lastName: 'User',
    address: '2 Test Ave',
    city: 'Testville',
    state: 'CA',
    zipCode: '90210',
    phone: '555-0101',
    ssn: `000-${clock.slice(0, 2)}-${clock.slice(2)}`,
    username: `pw${unique}`,
    password: 'Test1234',
  };
}
