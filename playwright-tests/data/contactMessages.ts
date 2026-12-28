// Made-up message for the Contact Us tests. No real name, email address or phone number.
export type ContactMessage = {
  name: string;
  email: string;
  phone: string;
  message: string;
};

// The values used in the manual Contact Us cases.
export const validMessage: ContactMessage = {
  name: 'Test User',
  email: 'test@example.com',
  phone: '555-0101',
  message: 'This is a test message.',
};
