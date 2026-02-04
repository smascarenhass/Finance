import type { FormEvent } from 'react';
import type { CategoryOption, MonthSummary, Transaction } from '../../services/types';

export type HomeViewProps = {
  balance: number | string;
  monthSummary: MonthSummary | null;
  monthLabel: string;
  transactions: Transaction[];
  categoryLabels: Record<string, string>;
  incomeCategories: CategoryOption[];
  expenseCategories: CategoryOption[];
  type: 'income' | 'expense';
  category: string;
  amount: string;
  description: string;
  error: string;
  isModalOpen: boolean;
  hasSalaryConfig: boolean;
  formatBalance: (value: number | string | undefined) => string;
  formatDate: (iso: string) => string;
  onOpenModal: () => void;
  onCloseModal: () => void;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onRegisterSalaryClick: () => void;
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
    monthSummary,
    monthLabel,
    transactions,
    categoryLabels,
    type,
    category,
    amount,
    description,
    error,
    isModalOpen,
    hasSalaryConfig,
    formatBalance,
    formatDate,
    onOpenModal,
    onCloseModal,
    onPrevMonth,
    onNextMonth,
    onRegisterSalaryClick,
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
        <div className="flex items-center justify-between mb-3">
          <h3 className="m-0 text-[0.9375rem] font-semibold text-slate-800">Resumo do mês</h3>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onPrevMonth}
              className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg border-0 cursor-pointer text-sm"
              aria-label="Mês anterior"
            >
              ‹
            </button>
            <span className="text-sm font-medium text-slate-700 min-w-[120px] text-center">
              {monthLabel}
            </span>
            <button
              type="button"
              onClick={onNextMonth}
              className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg border-0 cursor-pointer text-sm"
              aria-label="Próximo mês"
            >
              ›
            </button>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3 text-center">
          <div>
            <p className="text-xs text-slate-500 m-0 mb-0.5">Entradas</p>
            <p className="text-green-600 font-semibold m-0">
              R$ {formatBalance(monthSummary?.total_income ?? 0)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 m-0 mb-0.5">Saídas</p>
            <p className="text-red-600 font-semibold m-0">
              R$ {formatBalance(monthSummary?.total_expense ?? 0)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 m-0 mb-0.5">Saldo do mês</p>
            <p className="text-slate-800 font-semibold m-0">
              R$ {formatBalance(monthSummary?.balance_month ?? 0)}
            </p>
          </div>
        </div>
      </section>

      <section className="bg-white rounded-xl p-5 mb-5 border border-slate-200 shadow-sm space-y-2">
        <button
          type="button"
          onClick={onOpenModal}
          className="w-full inline-flex items-center justify-center py-3 px-5 text-[0.9375rem] font-medium rounded-lg bg-sky-500 text-white border-0 cursor-pointer hover:bg-sky-600 transition-colors"
        >
          Novo registro
        </button>
        {hasSalaryConfig && (
          <button
            type="button"
            onClick={onRegisterSalaryClick}
            className="w-full inline-flex items-center justify-center py-3 px-5 text-[0.9375rem] font-medium rounded-lg border border-sky-500 text-sky-600 bg-transparent cursor-pointer hover:bg-sky-50 transition-colors"
          >
            Registrar salário deste mês
          </button>
        )}
      </section>

      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
          onClick={onCloseModal}
        >
          <div
            className="bg-white rounded-xl shadow-lg border border-slate-200 w-full max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b border-slate-200">
              <h2 id="modal-title" className="text-lg font-semibold text-slate-800 m-0">
                Novo registro
              </h2>
              <button
                type="button"
                onClick={onCloseModal}
                className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors border-0 cursor-pointer"
                aria-label="Fechar"
              >
                ✕
              </button>
            </div>
            <form onSubmit={onSubmit} className="p-4 space-y-3">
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
              <div>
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
              <div>
                <label className="block text-sm font-medium text-slate-800 mb-1.5">Descrição (opcional)</label>
                <input
                  type="text"
                  className={inputClasses}
                  placeholder="Ex: Pagamento cliente X"
                  value={description}
                  onChange={(e) => onDescriptionChange(e.target.value)}
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={onCloseModal}
                  className="flex-1 py-2.5 px-5 text-[0.9375rem] font-medium rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  Cancelar
                </button>
                <button type="submit" className={`flex-1 ${btnPrimary}`}>
                  Registrar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
