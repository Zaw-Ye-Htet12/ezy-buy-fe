import { apiClient } from '../client';
import type { Address, CreateAddressPayload } from '../../types/api';

export const addressService = {
  getAll: async (): Promise<Address[]> => {
    const { data } = await apiClient.get<Address[]>('/addresses');
    return data;
  },

  create: async (payload: CreateAddressPayload): Promise<Address> => {
    const { data } = await apiClient.post<Address>('/addresses', payload);
    return data;
  },

  update: async (id: string, payload: Partial<CreateAddressPayload>): Promise<Address> => {
    const { data } = await apiClient.patch<Address>(`/addresses/${id}`, payload);
    return data;
  },

  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/addresses/${id}`);
  },
};
