import { api } from './api';
import type { CategoriesResponse, Transaction, TransactionCreatePayload } from './types';

export const transactionService = {
  async getCategories(): Promise<CategoriesResponse> {
    return api.get<CategoriesResponse>('/transactions/categories');
  },

  async getTransactions(limit = 100, offset = 0): Promise<Transaction[]> {
    return api.get<Transaction[]>('/transactions', {
      params: { limit: String(limit), offset: String(offset) },
    });
  },

  async createTransaction(data: TransactionCreatePayload): Promise<Transaction> {
    return api.post<Transaction>('/transactions', data);
  },
};
