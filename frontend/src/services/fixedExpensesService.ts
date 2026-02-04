import { api } from './api';
import type { FixedExpense, FixedExpenseCreatePayload, FixedExpenseUpdatePayload } from './types';

export const fixedExpensesService = {
  async getFixedExpenses(): Promise<FixedExpense[]> {
    return api.get<FixedExpense[]>('/fixed-expenses');
  },

  async createFixedExpense(data: FixedExpenseCreatePayload): Promise<FixedExpense> {
    return api.post<FixedExpense>('/fixed-expenses', data);
  },

  async updateFixedExpense(id: number, data: FixedExpenseUpdatePayload): Promise<FixedExpense> {
    return api.patch<FixedExpense>(`/fixed-expenses/${id}`, data);
  },

  async deleteFixedExpense(id: number): Promise<void> {
    return api.delete(`/fixed-expenses/${id}`);
  },
};
