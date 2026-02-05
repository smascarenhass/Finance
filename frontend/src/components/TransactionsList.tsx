import type { Transaction } from '../services/types';

export type TransactionsListProps = {
  transactions: Transaction[];
  categoryLabels: Record<string, string>;
  formatBalance: (value: number | string | undefined) => string;
  formatDate: (iso: string) => string;
  title?: string;
  emptyMessage?: string;
  className?: string;
  onDelete?: (transactionId: number) => void;
};

export function TransactionsList(props: TransactionsListProps): JSX.Element {
  const {
    transactions,
    categoryLabels,
    formatBalance,
    formatDate,
    title = 'Últimas transações',
    emptyMessage = 'Nenhuma transação ainda.',
    className = '',
    onDelete,
  } = props;

  return (
    <section
      className={`bg-white rounded-xl p-5 border border-slate-200 shadow-sm ${className}`.trim()}
    >
      <h3 className="m-0 mb-3 text-[0.9375rem] font-semibold text-slate-800">{title}</h3>
      {transactions.length === 0 ? (
        <p className="text-sm text-slate-500 m-0">{emptyMessage}</p>
      ) : (
        <ul className="list-none p-0 m-0 space-y-2">
          {transactions.map((t) => (
            <li
              key={t.id}
              className="flex items-center justify-between gap-2 py-2 border-b border-slate-100 last:border-0"
            >
              <div className="min-w-0 flex-1">
                <span className="font-medium text-slate-800">
                  {t.title?.trim() || (categoryLabels[t.category] ?? t.category)}
                </span>
                {t.title?.trim() && (
                  <span className="text-slate-500 text-sm block truncate max-w-[200px]">
                    {categoryLabels[t.category] ?? t.category}
                  </span>
                )}
                {t.description && (
                  <span className="text-slate-500 text-sm block truncate max-w-[200px]">
                    {t.description}
                  </span>
                )}
                <span className="text-xs text-slate-400">{formatDate(t.created_at)}</span>
              </div>
              <span
                className={
                  t.type === 'income'
                    ? 'text-green-600 font-semibold shrink-0'
                    : 'text-red-600 font-semibold shrink-0'
                }
              >
                {t.type === 'income' ? '+' : '-'} R$ {formatBalance(t.amount)}
              </span>
              {onDelete && (
                <button
                  type="button"
                  onClick={() => onDelete(t.id)}
                  className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded border-0 cursor-pointer shrink-0"
                  aria-label="Excluir transação"
                  title="Excluir"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                    <line x1="10" y1="11" x2="10" y2="17" />
                    <line x1="14" y1="11" x2="14" y2="17" />
                  </svg>
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
