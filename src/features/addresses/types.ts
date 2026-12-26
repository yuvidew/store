// A saved delivery address as returned by the addresses API.
export type Address = {
  id: string;
  fullName: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  // ISO timestamp.
  createdAt: string;
};

// The address fields copied onto an order, so later changes don't alter old orders.
export type AddressSnapshot = Omit<Address, "id" | "createdAt">;

// Bodies returned by GET and POST /addresses.
export type AddressesResponse = { addresses: Address[] };
export type CreateAddressResponse = { address: Address };
