import type { Transaction } from '../services/types';

export type TransactionsListProps = {
  transactions: Transaction[];
  categoryLabels: Record<string, string>;
  formatBalance: (value: number | string | undefined) => string;
  formatDate: (iso: string) => string;
  title?: string;
  emptyMessage?: string;
  className?: string;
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
              className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0"
            >
              <div>
                <span className="font-medium text-slate-800">
                  {categoryLabels[t.category] ?? t.category}
                </span>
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
  );
}
