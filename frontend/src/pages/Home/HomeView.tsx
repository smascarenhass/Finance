import type { FormEvent } from 'react';
import type { CategoryOption, Transaction } from '../../services/types';

export type HomeViewProps = {
  balance: number | string;
  transactions: Transaction[];
  categoryLabels: Record<string, string>;
  incomeCategories: CategoryOption[];
  expenseCategories: CategoryOption[];
  type: 'income' | 'expense';
  category: string;
  amount: string;
  description: string;
  error: string;
  formatBalance: (value: number | string | undefined) => string;
  formatDate: (iso: string) => string;
  onTypeChange: (value: 'income' | 'expense') => void;
  onCategoryChange: (value: string) => void;
  onAmountChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
  onSubmit: (e: FormEvent) => void;
};

const inputClasses =
  'w-full px-3.5 py-2.5 text-base border border-slate-200 rounded-lg bg-white text-slate-800 placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition-colors';
const btnPrimary =
  'inline-flex items-center justify-center py-2.5 px-5 text-[0.9375rem] font-medium rounded-lg bg-sky-500 text-white border-0 cursor-pointer hover:bg-sky-600 transition-colors';

export function HomeView(props: HomeViewProps): JSX.Element {
  const {
    balance,
    transactions,
    categoryLabels,
    type,
    category,
    amount,
    description,
    error,
    formatBalance,
    formatDate,
    onTypeChange,
    onCategoryChange,
    onAmountChange,
    onDescriptionChange,
    onSubmit,
  } = props;

  const categories = type === 'income' ? props.incomeCategories : props.expenseCategories;

  return (
    <div className="max-w-[520px] w-full">
      <h1 className="text-2xl font-semibold text-slate-800 m-0 mb-6">Início</h1>

      <section className="bg-white rounded-xl p-6 mb-6 border border-slate-200 shadow-sm">
        <p className="text-sm text-slate-500 mb-1">Saldo disponível</p>
        <p className="text-3xl font-bold text-slate-800 m-0">R$ {formatBalance(balance)}</p>
      </section>

      <section className="bg-white rounded-xl p-5 mb-5 border border-slate-200 shadow-sm">
        <h3 className="m-0 mb-3 text-[0.9375rem] font-semibold text-slate-800">Nova transação</h3>
        <form onSubmit={onSubmit} className="space-y-3">
          {error && (
            <p className="text-sm text-red-600 m-0" role="alert">
              {error}
            </p>
          )}
          <div>
            <label className="block text-sm font-medium text-slate-800 mb-1.5">Tipo</label>
            <select
              value={type}
              onChange={(e) => onTypeChange(e.target.value as 'income' | 'expense')}
              className={inputClasses}
            >
              <option value="income">Entrada</option>
              <option value="expense">Saída</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-800 mb-1.5">Categoria</label>
            <select value={category} onChange={(e) => onCategoryChange(e.target.value)} className={inputClasses}>
              <option value="">Selecione</option>
              {categories.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex gap-3 flex-wrap items-end">
            <div className="flex-1 min-w-[120px]">
              <label className="block text-sm font-medium text-slate-800 mb-1.5">Valor (R$)</label>
              <input
                type="text"
                inputMode="decimal"
                className={inputClasses}
                placeholder="0,00"
                value={amount}
                onChange={(e) => onAmountChange(e.target.value)}
              />
            </div>
            <div className="flex-1 min-w-[140px]">
              <label className="block text-sm font-medium text-slate-800 mb-1.5">Descrição (opcional)</label>
              <input
                type="text"
                className={inputClasses}
                placeholder="Ex: Pagamento cliente X"
                value={description}
                onChange={(e) => onDescriptionChange(e.target.value)}
              />
            </div>
            <button type="submit" className={btnPrimary}>
              Registrar
            </button>
          </div>
        </form>
      </section>

      <section className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
        <h3 className="m-0 mb-3 text-[0.9375rem] font-semibold text-slate-800">Últimas transações</h3>
        {transactions.length === 0 ? (
          <p className="text-sm text-slate-500 m-0">Nenhuma transação ainda.</p>
        ) : (
          <ul className="list-none p-0 m-0 space-y-2">
            {transactions.map((t) => (
              <li
                key={t.id}
                className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0"
              >
                <div>
                  <span className="font-medium text-slate-800">{categoryLabels[t.category] ?? t.category}</span>
                  {t.description && (
                    <span className="text-slate-500 text-sm block truncate max-w-[200px]">{t.description}</span>
                  )}
                  <span className="text-xs text-slate-400">{formatDate(t.created_at)}</span>
                </div>
                <span
                  className={
                    t.type === 'income'
                      ? 'text-green-600 font-semibold'
                      : 'text-red-600 font-semibold'
                  }
                >
                  {t.type === 'income' ? '+' : '-'} R$ {formatBalance(t.amount)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
