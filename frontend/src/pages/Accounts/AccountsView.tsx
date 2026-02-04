import type { FormEvent } from 'react';
import type { FixedExpense } from '../../services/types';
import { STREAMING_SERVICES } from './streamingOptions';

export type AccountsViewProps = {
  items: FixedExpense[];
  formatAmount: (value: number | string | undefined) => string;
  error: string;
  success: string;
  editingId: number | null;
  editName: string;
  editAmount: string;
  onEditNameChange: (value: string) => void;
  onEditAmountChange: (value: string) => void;
  onStartEdit: (item: FixedExpense) => void;
  onCancelEdit: () => void;
  onSaveEdit: (e: FormEvent) => void;
  onDelete: (id: number) => void;
  isModalOpen: boolean;
  newName: string;
  newAmount: string;
  onNewNameChange: (value: string) => void;
  onNewAmountChange: (value: string) => void;
  onOpenNew: () => void;
  onCloseNew: () => void;
  onSubmitNew: (e: FormEvent) => void;
  onSelectStreaming: (name: string, amount: number) => void;
};

const inputClasses =
  'w-full px-3.5 py-2.5 text-base border border-slate-200 rounded-lg bg-white text-slate-800 placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition-colors';
const labelClasses = 'block text-sm font-medium text-slate-800 mb-1.5';
const btnPrimary =
  'inline-flex items-center justify-center py-2.5 px-5 text-[0.9375rem] font-medium rounded-lg bg-sky-500 text-white border-0 cursor-pointer hover:bg-sky-600 transition-colors';

export function AccountsView(props: AccountsViewProps): JSX.Element {
  const {
    items,
    formatAmount,
    error,
    success,
    editingId,
    editName,
    editAmount,
    onEditNameChange,
    onEditAmountChange,
    onStartEdit,
    onCancelEdit,
    onSaveEdit,
    onDelete,
    isModalOpen,
    newName,
    newAmount,
    onNewNameChange,
    onNewAmountChange,
    onOpenNew,
    onCloseNew,
    onSubmitNew,
    onSelectStreaming,
  } = props;

  const total = items.reduce((sum, i) => {
    const n = typeof i.amount === 'string' ? parseFloat(i.amount) : i.amount;
    return sum + (Number.isFinite(n) ? n : 0);
  }, 0);

  return (
    <div className="max-w-[520px] w-full">
      <h1 className="text-2xl font-semibold text-slate-800 m-0 mb-6">Contas</h1>
      <p className="text-slate-500 text-sm mb-4">
        Contas fixas que você paga todo mês: energia, internet, streaming, aluguel, etc.
      </p>

      {error && <p className="text-sm text-red-600 mb-4 py-2" role="alert">{error}</p>}
      {success && <p className="text-sm text-green-600 mb-4 py-2" role="status">{success}</p>}

      <div className="bg-white rounded-xl p-5 mb-5 border border-slate-200 shadow-sm">
        <button
          type="button"
          onClick={onOpenNew}
          className="w-full py-3 px-5 text-[0.9375rem] font-medium rounded-lg border border-dashed border-slate-300 text-slate-600 hover:border-sky-500 hover:text-sky-600 transition-colors"
        >
          + Nova conta fixa
        </button>
      </div>

      {items.length === 0 ? (
        <p className="text-slate-500 text-sm">Nenhuma conta fixa. Adicione energia, internet, streaming, etc.</p>
      ) : (
        <>
          <ul className="space-y-3 list-none p-0 m-0 mb-5">
            {items.map((item) => (
              <li
                key={item.id}
                className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm"
              >
                {editingId === item.id ? (
                  <form onSubmit={onSaveEdit} className="space-y-3">
                    <div>
                      <label className={labelClasses}>Nome</label>
                      <input
                        type="text"
                        className={inputClasses}
                        placeholder="Ex: Energia, Internet"
                        value={editName}
                        onChange={(e) => onEditNameChange(e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <label className={labelClasses}>Valor mensal (R$)</label>
                      <input
                        type="text"
                        inputMode="decimal"
                        className={inputClasses}
                        placeholder="0,00"
                        value={editAmount}
                        onChange={(e) => onEditAmountChange(e.target.value)}
                      />
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={onCancelEdit} className="flex-1 py-2.5 px-5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50">
                        Cancelar
                      </button>
                      <button type="submit" className={`flex-1 ${btnPrimary}`}>Salvar</button>
                    </div>
                  </form>
                ) : (
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold text-slate-800 m-0">{item.name}</p>
                      <p className="text-slate-600 m-0">R$ {formatAmount(item.amount)} / mês</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => onStartEdit(item)}
                        className="py-2 px-3 text-slate-500 hover:text-sky-600 hover:bg-sky-50 rounded-lg text-sm"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(item.id)}
                        className="py-2 px-3 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg text-sm"
                      >
                        Excluir
                      </button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
          <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
            <p className="text-sm text-slate-500 m-0 mb-0.5">Total mensal (contas fixas)</p>
            <p className="text-xl font-semibold text-slate-800 m-0">R$ {formatAmount(total)}</p>
          </div>
        </>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={onCloseNew}>
          <div
            className="bg-white rounded-xl shadow-lg border border-slate-200 w-full max-w-md max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-slate-200 shrink-0">
              <h2 className="text-lg font-semibold text-slate-800 m-0">Nova conta fixa</h2>
            </div>
            <div className="p-4 overflow-y-auto flex-1 min-h-0">
              <section className="mb-4">
                <h3 className="text-[0.9375rem] font-semibold text-slate-800 m-0 mb-1.5">Streaming (por plano)</h3>
                <p className="text-xs text-slate-500 m-0 mb-3">
                  Clique no plano para preencher nome e valor. Ajuste se quiser abaixo e clique em Criar.
                </p>
                <div className="space-y-3 max-h-[240px] overflow-y-auto pr-1">
                  {STREAMING_SERVICES.map((service) => (
                    <div key={service.name}>
                      <p className="text-xs font-medium text-slate-600 m-0 mb-1">{service.name}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {service.plans.map((plan) => {
                          const displayName = service.plans.length > 1 ? `${service.name} – ${plan.label}` : service.name;
                          return (
                            <button
                              key={plan.label}
                              type="button"
                              onClick={() => onSelectStreaming(displayName, plan.amount)}
                              className="py-1.5 px-2.5 text-xs font-medium rounded-lg border border-slate-200 text-slate-700 bg-white hover:border-sky-400 hover:text-sky-600 hover:bg-sky-50 transition-colors"
                            >
                              {plan.label}
                              {plan.amount > 0 ? ` · R$ ${formatAmount(plan.amount)}` : ''}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
              <p className="text-xs text-slate-500 m-0 mb-2">Ou preencha manualmente:</p>
              <form id="new-fixed-expense-form" onSubmit={onSubmitNew} className="space-y-3">
                <div>
                  <label className={labelClasses}>Nome</label>
                  <input
                    type="text"
                    className={inputClasses}
                    placeholder="Ex: Energia, Internet, Streaming"
                    value={newName}
                    onChange={(e) => onNewNameChange(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className={labelClasses}>Valor mensal (R$)</label>
                  <input
                    type="text"
                    inputMode="decimal"
                    className={inputClasses}
                    placeholder="0,00"
                    value={newAmount}
                    onChange={(e) => onNewAmountChange(e.target.value)}
                  />
                </div>
              </form>
            </div>
            <div className="p-4 border-t border-slate-200 flex gap-2 shrink-0">
              <button type="button" onClick={onCloseNew} className="flex-1 py-2.5 px-5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50">
                Cancelar
              </button>
              <button type="submit" form="new-fixed-expense-form" className={`flex-1 ${btnPrimary}`}>
                Criar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
