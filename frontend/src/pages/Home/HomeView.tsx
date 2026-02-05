import { useState, type FormEvent } from 'react';
import { TransactionsList } from '../../components';
import type { Bank, Card, CategoryOption, FixedExpense, MonthSummary, Transaction } from '../../services/types';

export type HomeViewProps = {
  balance: number | string;
  banks: Bank[];
  cards: Card[];
  cardId: number | '';
  onCardChange: (value: number | '') => void;
  addToInvoice: boolean;
  onAddToInvoiceChange: (value: boolean) => void;
  salaryAmount: number | null;
  salaryDay: number | null;
  totalCardsInvoice: number;
  totalFixedExpenses: number;
  fixedExpensesList: FixedExpense[];
  monthSummary: MonthSummary | null;
  monthLabel: string;
  transactions: Transaction[];
  categoryLabels: Record<string, string>;
  incomeCategories: CategoryOption[];
  expenseCategories: CategoryOption[];
  type: 'income' | 'expense';
  category: string;
  amount: string;
  title: string;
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
  onTitleChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
  onSubmit: (e: FormEvent) => void;
  onDeleteTransaction?: (id: number) => void;
  onRefreshFixedExpenses?: () => void;
  monthlySurplus: number;
  projectionData: { month: number; balance: number }[];
  /** Total disponível no mês: saldo das contas + limite disponível dos cartões. null se não houver cartões. */
  totalDisponivelMes: number | null;
};

const inputClasses =
  'w-full px-3.5 py-2.5 text-base border border-slate-200 rounded-lg bg-white text-slate-800 placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition-colors';
const btnPrimary =
  'inline-flex items-center justify-center py-2.5 px-5 text-[0.9375rem] font-medium rounded-lg bg-sky-500 text-white border-0 cursor-pointer hover:bg-sky-600 transition-colors';

export function HomeView(props: HomeViewProps): JSX.Element {
  const {
    balance,
    banks,
    cards,
    cardId,
    onCardChange,
    addToInvoice,
    onAddToInvoiceChange,
    salaryAmount,
    salaryDay,
    totalCardsInvoice,
    totalFixedExpenses,
    fixedExpensesList,
    monthSummary,
    monthLabel,
    transactions,
    categoryLabels,
    type,
    category,
    amount,
    title,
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
    onTitleChange,
    onDescriptionChange,
    onSubmit,
    onDeleteTransaction,
    onRefreshFixedExpenses,
    monthlySurplus,
    projectionData,
    totalDisponivelMes,
  } = props;

  const categories = type === 'income' ? props.incomeCategories : props.expenseCategories;
  const [resumoDetalheExpandido, setResumoDetalheExpandido] = useState(false);
  const [disponivelDetalheExpandido, setDisponivelDetalheExpandido] = useState(false);
  const [fabOpen, setFabOpen] = useState(false);

  return (
    <div className="max-w-[520px] lg:max-w-6xl w-full relative pb-24">
      <h1 className="text-2xl font-semibold text-slate-800 m-0 mb-6">Início</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5 items-start">
        <section className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm min-w-0">
          <p className="text-sm text-slate-500 mb-1">Saldo disponível</p>
          <p className="text-3xl font-bold text-slate-800 m-0">R$ {formatBalance(balance)}</p>
          {(banks.length > 0 || cards.length > 0) && (
            <div className="text-sm text-slate-400 mt-3">
              {totalDisponivelMes != null && (
                <p className="m-0 font-medium">
                  Disponível no mês (contas + limite dos cartões): R$ {formatBalance(totalDisponivelMes)}
                </p>
              )}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setDisponivelDetalheExpandido((o) => !o)}
                  className="text-xs text-slate-500 hover:text-sky-600 flex items-center gap-1 border-0 bg-transparent cursor-pointer p-0"
                  aria-expanded={disponivelDetalheExpandido}
                >
                  {disponivelDetalheExpandido ? (
                    <>Ocultar detalhes <span aria-hidden>▲</span></>
                  ) : (
                    <>Ver detalhes (contas e limites) <span aria-hidden>▼</span></>
                  )}
                </button>
              </div>
              {disponivelDetalheExpandido && (
                <div className="mt-3 pt-3 border-t border-slate-100 space-y-3">
                  {banks.length > 0 && (
                    <div>
                      <p className="text-xs font-medium text-slate-600 m-0 mb-1">Contas</p>
                      <ul className="list-none p-0 m-0 space-y-1 text-sm">
                        {banks.map((b) => {
                          const val = typeof b.balance === 'string' ? parseFloat(b.balance) : b.balance;
                          const n = Number.isFinite(val) ? val : 0;
                          return (
                            <li key={b.id} className="flex justify-between items-baseline gap-2">
                              <span className="text-slate-700">{b.name}</span>
                              <span className="text-slate-600 font-medium shrink-0">R$ {formatBalance(n)}</span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}
                  {cards.length > 0 && (
                    <div>
                      <p className="text-xs font-medium text-slate-600 m-0 mb-1">Limites dos cartões</p>
                      <ul className="list-none p-0 m-0 space-y-1 text-sm">
                        {cards.map((c) => {
                          const limit = typeof c.limit === 'string' ? parseFloat(c.limit) : c.limit;
                          const inv = typeof c.invoice_amount === 'string' ? parseFloat(c.invoice_amount) : c.invoice_amount;
                          const disp = (Number.isFinite(limit) ? limit : 0) - (Number.isFinite(inv) ? inv : 0);
                          const limitNum = Number.isFinite(limit) ? limit : 0;
                          return (
                            <li key={c.id} className="flex justify-between items-baseline gap-2">
                              <span className="text-slate-700">{c.name}</span>
                              <span className="text-slate-600 shrink-0 text-right">
                                R$ {formatBalance(limitNum)} <span className="text-slate-500">(disp. R$ {formatBalance(disp)})</span>
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </section>

        {(salaryAmount != null && salaryAmount > 0) || totalCardsInvoice > 0 || totalFixedExpenses > 0 ? (
          <section className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm min-w-0">
            <h3 className="m-0 text-[0.9375rem] font-semibold text-slate-800">Previsões do mês</h3>
          <p className="text-xs text-slate-500 m-0 mb-3">Saldo de hoje + salário − faturas e contas fixas. Sempre atual.</p>
          <div className="space-y-2 text-sm">
            {salaryAmount != null && salaryAmount > 0 && (
              <div className="flex justify-between items-baseline gap-2">
                <span className="text-slate-600">Salário previsto</span>
                <span className="text-green-600 font-medium">
                  R$ {formatBalance(salaryAmount)}
                  {salaryDay != null ? ` (dia ${salaryDay})` : ''}
                </span>
              </div>
            )}
            {totalCardsInvoice > 0 && (
              <div className="flex justify-between items-baseline gap-2">
                <span className="text-slate-600">Faturas dos cartões</span>
                <span className="text-red-600 font-medium">R$ {formatBalance(totalCardsInvoice)}</span>
              </div>
            )}
            {totalFixedExpenses > 0 && (
              <div className="flex justify-between items-baseline gap-2">
                <span className="text-slate-600">Contas fixas do mês</span>
                <span className="text-red-600 font-medium">R$ {formatBalance(totalFixedExpenses)}</span>
              </div>
            )}
          </div>
          {(() => {
            const saldoNum = typeof balance === 'string' ? parseFloat(balance) : Number(balance);
            const salario = salaryAmount ?? 0;
            const previsto =
              (Number.isFinite(saldoNum) ? saldoNum : 0) +
              salario -
              totalCardsInvoice -
              totalFixedExpenses;
            return (
              <div className="mt-3 pt-3 border-t border-slate-200 flex justify-between items-baseline gap-2">
                <span className="text-slate-700 font-medium">Saldo após previsões (vai sobrar esse mês)</span>
                <span className={`font-semibold ${previsto >= 0 ? 'text-slate-800' : 'text-red-600'}`}>
                  R$ {formatBalance(previsto)}
                </span>
              </div>
            );
          })()}
        </section>
      ) : null}

        <section className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm min-w-0">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="m-0 text-[0.9375rem] font-semibold text-slate-800">Resumo do mês</h3>
              <p className="text-xs text-slate-500 m-0 mt-0.5">Entradas e saídas do mês selecionado (‹ ›). Projeção com salário e compromissos.</p>
            </div>
          <div className="flex items-center gap-2 shrink-0">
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
        {(salaryAmount != null && salaryAmount > 0) || totalCardsInvoice > 0 || totalFixedExpenses > 0 ? (
          <div className="mt-4 pt-4 border-t border-slate-200 space-y-3">
            <div className="grid grid-cols-2 gap-3 items-baseline">
              {salaryAmount != null && salaryAmount > 0 && (
                <div>
                  <p className="text-xs text-slate-500 m-0 mb-0.5">Salário a receber{salaryDay != null ? ` (dia ${salaryDay})` : ''}</p>
                  <p className="text-green-600 font-semibold m-0">
                    R$ {formatBalance(salaryAmount)}
                  </p>
                </div>
              )}
              {totalCardsInvoice > 0 && (
                <div>
                  <p className="text-xs text-slate-500 m-0 mb-0.5">Faturas dos cartões</p>
                  <p className="text-red-600 font-semibold m-0">
                    R$ {formatBalance(totalCardsInvoice)}
                  </p>
                </div>
              )}
              {totalFixedExpenses > 0 && (
                <div>
                  <p className="text-xs text-slate-500 m-0 mb-0.5">Contas fixas do mês</p>
                  <p className="text-red-600 font-semibold m-0">
                    R$ {formatBalance(totalFixedExpenses)}
                  </p>
                </div>
              )}
            </div>
            <div>
              <p className="text-xs text-slate-500 m-0 mb-0.5">Saldo após salário, faturas e contas fixas</p>
              <p className="text-slate-800 font-semibold m-0">
                R$ {formatBalance(
                  (Number(monthSummary?.balance_month ?? 0) || 0) +
                  (Number(salaryAmount) || 0) -
                  (Number(totalCardsInvoice) || 0) -
                  (Number(totalFixedExpenses) || 0)
                )}
              </p>
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  const next = !resumoDetalheExpandido;
                  setResumoDetalheExpandido(next);
                  if (next && fixedExpensesList.length === 0 && onRefreshFixedExpenses) {
                    onRefreshFixedExpenses();
                  }
                }}
                className="text-xs text-slate-500 hover:text-sky-600 flex items-center gap-1 border-0 bg-transparent cursor-pointer p-0"
                aria-expanded={resumoDetalheExpandido}
              >
                {resumoDetalheExpandido ? (
                  <>Ocultar detalhes <span aria-hidden>▲</span></>
                ) : (
                  <>Ver detalhes (gastos fixos e previsões) <span aria-hidden>▼</span></>
                )}
              </button>
            </div>
            {resumoDetalheExpandido && (
              <div className="mt-3 pt-3 border-t border-slate-100 space-y-2">
                <p className="text-xs font-medium text-slate-600 m-0">Contas fixas do mês</p>
                {fixedExpensesList.length === 0 ? (
                  <p className="text-xs text-slate-500 m-0">
                    {onRefreshFixedExpenses ? 'Nenhuma conta fixa ou carregando…' : 'Nenhuma conta fixa cadastrada.'}
                  </p>
                ) : (
                  <ul className="list-none p-0 m-0 space-y-1 text-sm">
                    {fixedExpensesList.map((item) => {
                      const val = typeof item.amount === 'string' ? parseFloat(item.amount) : item.amount;
                      const n = Number.isFinite(val) ? val : 0;
                      return (
                        <li key={item.id} className="flex justify-between items-baseline gap-2">
                          <span className="text-slate-700">{item.name}</span>
                          <span className="text-red-600 font-medium shrink-0">− R$ {formatBalance(n)}</span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            )}
          </div>
        ) : null}
        </section>

        {(salaryAmount != null && salaryAmount > 0) || totalCardsInvoice > 0 || totalFixedExpenses > 0 ? (
          <section className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm min-w-0">
            <h3 className="m-0 text-[0.9375rem] font-semibold text-slate-800">Projeção futura</h3>
            <p className="text-xs text-slate-500 m-0 mb-3">
              Se você continuar ganhando e pagando o mesmo (salário − faturas − contas fixas), seu saldo tende a:
            </p>
            <ul className="list-none p-0 m-0 space-y-2">
              {projectionData.map(({ month, balance }) => (
                <li key={month} className="flex justify-between items-baseline gap-2 text-sm">
                  <span className="text-slate-600">
                    Em {month} {month === 1 ? 'mês' : 'meses'}
                  </span>
                  <span
                    className={`font-semibold ${
                      balance > 0 ? 'text-green-600' : balance < 0 ? 'text-red-600' : 'text-slate-700'
                    }`}
                  >
                    R$ {formatBalance(balance)}
                  </span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-slate-500 mt-3 pt-3 border-t border-slate-100 m-0">
              {monthlySurplus > 0
                ? 'Superávit mensal estimado: sobra dinheiro todo mês.'
                : monthlySurplus < 0
                  ? 'Déficit mensal: gastos fixos e faturas superam o salário.'
                  : 'Receitas e compromissos fixos se equilibram.'}
            </p>
          </section>
        ) : null}
      </div>

      {/* FAB: botão flutuante redondo no canto inferior direito */}
      <div className="fixed bottom-6 right-6 z-30 flex flex-col items-end gap-2">
        {fabOpen && (
          <>
            <div
              className="fixed inset-0 z-30"
              aria-hidden
              onClick={() => setFabOpen(false)}
            />
            <div className="relative z-40 flex flex-col gap-1 rounded-xl border border-slate-200 bg-white py-1 shadow-lg min-w-[180px]">
              <button
                type="button"
                onClick={() => { onOpenModal(); setFabOpen(false); }}
                className="flex items-center gap-2 px-4 py-2.5 text-left text-sm font-medium text-slate-800 hover:bg-sky-50 transition-colors rounded-lg mx-1"
              >
                Novo registro
              </button>
              {hasSalaryConfig && (
                <button
                  type="button"
                  onClick={() => { onRegisterSalaryClick(); setFabOpen(false); }}
                  className="flex items-center gap-2 px-4 py-2.5 text-left text-sm font-medium text-sky-600 hover:bg-sky-50 transition-colors rounded-lg mx-1"
                >
                  Registrar salário
                </button>
              )}
            </div>
          </>
        )}
        <button
          type="button"
          onClick={() => setFabOpen((o) => !o)}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-sky-500 text-white shadow-lg border-0 cursor-pointer hover:bg-sky-600 transition-colors z-40"
          aria-label={fabOpen ? 'Fechar menu' : 'Abrir opções'}
          aria-expanded={fabOpen}
        >
          <span className="text-2xl font-light leading-none" aria-hidden>{fabOpen ? '×' : '+'}</span>
        </button>
      </div>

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
              {type === 'expense' && cards.length > 0 && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-slate-800 mb-1.5">Cartão</label>
                    <select
                      value={cardId === '' ? '' : String(cardId)}
                      onChange={(e) => onCardChange(e.target.value === '' ? '' : Number(e.target.value))}
                      className={inputClasses}
                    >
                      <option value="">Nenhum</option>
                      {cards.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  {cardId !== '' && (
                    <div>
                      <span className="block text-sm font-medium text-slate-800 mb-2">Este valor:</span>
                      <div className="flex flex-col gap-2">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="addToInvoice"
                            checked={addToInvoice === true}
                            onChange={() => onAddToInvoiceChange(true)}
                            className="rounded-full border-slate-300 text-sky-500 focus:ring-sky-500"
                          />
                          <span className="text-sm text-slate-700">Somando à fatura do cartão</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="addToInvoice"
                            checked={addToInvoice === false}
                            onChange={() => onAddToInvoiceChange(false)}
                            className="rounded-full border-slate-300 text-sky-500 focus:ring-sky-500"
                          />
                          <span className="text-sm text-slate-700">Valor já está na fatura (só histórico)</span>
                        </label>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        {addToInvoice
                          ? 'O valor será somado à fatura do cartão. Não pode ultrapassar o limite.'
                          : 'Só registra o gasto no histórico da fatura, sem alterar o total da fatura.'}
                      </p>
                    </div>
                  )}
                </>
              )}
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
                <label className="block text-sm font-medium text-slate-800 mb-1.5">Título (opcional)</label>
                <input
                  type="text"
                  className={inputClasses}
                  placeholder="Ex: Mercado, Posto Shell, Farmácia"
                  value={title}
                  onChange={(e) => onTitleChange(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-800 mb-1.5">Descrição (opcional)</label>
                <input
                  type="text"
                  className={inputClasses}
                  placeholder="Ex: Compras do mês, combustível"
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

      <TransactionsList
        transactions={transactions}
        categoryLabels={categoryLabels}
        formatBalance={formatBalance}
        formatDate={formatDate}
        onDelete={onDeleteTransaction}
      />
    </div>
  );
}
