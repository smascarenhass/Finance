export type User = {
  id: number;
  name: string;
  email: string;
  balance?: number | string;
  salary_amount?: number | string | null;
  salary_day?: number | null;
};

export type BalanceResponse = {
  balance: number | string;
};

export type Bank = {
  id: number;
  name: string;
  balance: number | string;
};

export type BankCreatePayload = {
  name: string;
  initial_balance?: number;
};

export type BankUpdatePayload = {
  name?: string;
  balance?: number;
};

export type FixedExpense = {
  id: number;
  name: string;
  amount: number | string;
};

export type FixedExpenseCreatePayload = {
  name: string;
  amount: number;
};

export type FixedExpenseUpdatePayload = {
  name?: string;
  amount?: number;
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
  title?: string | null;
  description: string | null;
  created_at: string;
  card_id?: number | null;
  add_to_invoice?: boolean;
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
  bank_id: number;
  type: TransactionType;
  category: string;
  amount: number;
  title?: string | null;
  description?: string | null;
  card_id?: number | null;
  /** Se saída com cartão: true = somar na fatura; false = valor já está na fatura (só histórico). */
  add_to_invoice?: boolean;
};

export type MonthSummary = {
  year: number;
  month: number;
  total_income: number | string;
  total_expense: number | string;
  balance_month: number | string;
  transactions_count: number;
};

export type Card = {
  id: number;
  name: string;
  due_day: number;
  closing_day: number;
  limit: number | string;
  invoice_amount: number | string;
};

export type CardCreatePayload = {
  name: string;
  due_day: number;
  closing_day: number;
  limit: number;
  invoice_amount?: number;
};

export type CardUpdatePayload = {
  name?: string;
  due_day?: number;
  closing_day?: number;
  limit?: number;
  invoice_amount?: number;
};

export type Planning = {
  id: number;
  name: string;
  target_amount: number | string;
  months_goal: number | null;
  notify_when_has_amount?: boolean;
};

export type PlanningCreatePayload = {
  name: string;
  target_amount: number;
  months_goal?: number | null;
};

export type PlanningUpdatePayload = {
  name?: string;
  target_amount?: number;
  months_goal?: number | null;
  notify_when_has_amount?: boolean;
};

export type PlanningDeposit = {
  id: number;
  planning_id: number;
  bank_id: number;
  amount: number | string;
  created_at: string;
  bank_name?: string | null;
};

export type PlanningDepositCreatePayload = {
  amount: number;
  bank_id: number;
};

export type PlanningReminderPayload = {
  planning_id: number;
  planning_name: string;
  missing_amount: number;
  suggested_deposits: { bank_id: number; bank_name: string; amount: number }[];
};

export type Notification = {
  id: number;
  user_id: number;
  title: string;
  message: string | null;
  read: boolean;
  created_at: string;
  notification_type?: string | null;
  payload?: PlanningReminderPayload | Record<string, unknown> | null;
};

/** Admin: enviar notificação por user_id ou email (conta) */
export type NotificationSendPayload = {
  user_id?: number | null;
  email?: string | null;
  title: string;
  message?: string | null;
};
