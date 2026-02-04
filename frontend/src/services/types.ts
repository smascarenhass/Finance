export type User = {
  id: number;
  name: string;
  email: string;
  balance?: number | string;
};

export type BalanceResponse = {
  balance: number | string;
};

export type TokenResponse = {
  access_token: string;
  token_type?: string;
};

export type TransactionType = 'income' | 'expense';

export type Transaction = {
  id: number;
  type: TransactionType;
  category: string;
  amount: number | string;
  description: string | null;
  created_at: string;
};

export type CategoryOption = {
  value: string;
  label: string;
};

export type CategoriesResponse = {
  income: CategoryOption[];
  expense: CategoryOption[];
};

export type TransactionCreatePayload = {
  type: TransactionType;
  category: string;
  amount: number;
  description?: string | null;
};
