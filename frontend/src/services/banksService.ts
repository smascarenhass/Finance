import { api } from './api';
import type { Bank, BankCreatePayload, BankUpdatePayload } from './types';

export const banksService = {
  async getBanks(): Promise<Bank[]> {
    return api.get<Bank[]>('/banks');
  },

  async createBank(data: BankCreatePayload): Promise<Bank> {
    return api.post<Bank>('/banks', data);
  },

  async updateBank(id: number, data: BankUpdatePayload): Promise<Bank> {
    return api.patch<Bank>(`/banks/${id}`, data);
  },

  async deleteBank(id: number): Promise<void> {
    return api.delete(`/banks/${id}`);
  },
};
