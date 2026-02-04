import { api } from './api';
import type { BalanceResponse } from './types';

export const balanceService = {
  async getBalance(): Promise<BalanceResponse> {
    return api.get<BalanceResponse>('/balance');
  },
};
