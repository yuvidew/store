import { api } from "@/lib/axios";
import type { AddressFormValues } from "../schema";
import type { AddressesResponse, CreateAddressResponse } from "../types";

// Fetches the signed-in user's saved addresses, newest first.
export const getAddresses = async () => {
  const { data } = await api.get<AddressesResponse>("/addresses");
  return data;
};

// Saves a new address.
export const createAddress = async (values: AddressFormValues) => {
  const { data } = await api.post<CreateAddressResponse>("/addresses", values);
  return data;
};
