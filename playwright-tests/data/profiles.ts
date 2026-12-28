import { type Customer } from './customers';

// The seven details of the Update Contact Info form. Made-up data, no real personal details.
export type ProfileDetails = Pick<
  Customer,
  'firstName' | 'lastName' | 'address' | 'city' | 'state' | 'zipCode' | 'phone'
>;
export type ProfileField = keyof ProfileDetails;

// The field names in the order they appear on the form.
export const profileFields: ProfileField[] = [
  'firstName',
  'lastName',
  'address',
  'city',
  'state',
  'zipCode',
  'phone',
];

// The new values used in the manual cases for a valid update.
export const updatedProfile: ProfileDetails = {
  firstName: 'Johnny',
  lastName: 'Smythe',
  address: '99 New St',
  city: 'Newtown',
  state: 'NY',
  zipCode: '10001',
  phone: '555-0199',
};

// Takes the seven profile details out of a whole customer. (A customer also has an SSN,
// a username and a password, which are not part of this form.)
export function profileOf(customer: Customer): ProfileDetails {
  return {
    firstName: customer.firstName,
    lastName: customer.lastName,
    address: customer.address,
    city: customer.city,
    state: customer.state,
    zipCode: customer.zipCode,
    phone: customer.phone,
  };
}
