import { api } from './api';
import type { BalanceResponse } from './types';

export const balanceService = {
  async getBalance(): Promise<BalanceResponse> {
    return api.get<BalanceResponse>('/balance');
  },

  async addBalance(amount: number): Promise<BalanceResponse> {
    return api.post<BalanceResponse>('/balance/add', { amount });
  },

  async removeBalance(amount: number): Promise<BalanceResponse> {
    return api.post<BalanceResponse>('/balance/remove', { amount });
  },
};
