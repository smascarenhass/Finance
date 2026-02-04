import type { FormEvent } from 'react';

export type BanksViewProps = {
  banks: { id: number; name: string; balance: number | string }[];
  formatBalance: (value: number | string | undefined) => string;
  error: string;
  success: string;
  editingId: number | null;
  editName: string;
  editBalance: string;
  onEditNameChange: (value: string) => void;
  onEditBalanceChange: (value: string) => void;
  onStartEdit: (bank: { id: number; name: string; balance: number | string }) => void;
  onCancelEdit: () => void;
  onSaveEdit: (e: FormEvent) => void;
  onDelete: (id: number) => void;
  isModalOpen: boolean;
  newName: string;
  newBalance: string;
  onNewNameChange: (value: string) => void;
  onNewBalanceChange: (value: string) => void;
  onOpenNew: () => void;
  onCloseNew: () => void;
  onSubmitNew: (e: FormEvent) => void;
};

const inputClasses =
  'w-full px-3.5 py-2.5 text-base border border-slate-200 rounded-lg bg-white text-slate-800 placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition-colors';
const labelClasses = 'block text-sm font-medium text-slate-800 mb-1.5';
const btnPrimary =
  'inline-flex items-center justify-center py-2.5 px-5 text-[0.9375rem] font-medium rounded-lg bg-sky-500 text-white border-0 cursor-pointer hover:bg-sky-600 transition-colors';

export function BanksView(props: BanksViewProps): JSX.Element {
  const {
    banks,
    formatBalance,
    error,
    success,
    editingId,
    editName,
    editBalance,
    onEditNameChange,
    onEditBalanceChange,
    onStartEdit,
    onCancelEdit,
    onSaveEdit,
    onDelete,
    isModalOpen,
    newName,
    newBalance,
    onNewNameChange,
    onNewBalanceChange,
    onOpenNew,
    onCloseNew,
    onSubmitNew,
  } = props;

  return (
    <div className="max-w-[520px] w-full">
      <h1 className="text-2xl font-semibold text-slate-800 m-0 mb-6">Bancos</h1>
      <p className="text-slate-500 text-sm mb-4">
        Cadastre seus bancos e quanto tem em cada um. O saldo total é a soma de todas as contas.
      </p>

      {error && <p className="text-sm text-red-600 mb-4 py-2" role="alert">{error}</p>}
      {success && <p className="text-sm text-green-600 mb-4 py-2" role="status">{success}</p>}

      <div className="bg-white rounded-xl p-5 mb-5 border border-slate-200 shadow-sm">
        <button
          type="button"
          onClick={onOpenNew}
          className="w-full py-3 px-5 text-[0.9375rem] font-medium rounded-lg border border-dashed border-slate-300 text-slate-600 hover:border-sky-500 hover:text-sky-600 transition-colors"
        >
          + Nova conta
        </button>
      </div>

      {banks.length === 0 ? (
        <p className="text-slate-500 text-sm">Nenhuma conta cadastrada. Adicione uma para começar.</p>
      ) : (
        <ul className="space-y-3 list-none p-0 m-0">
          {banks.map((bank) => (
            <li
              key={bank.id}
              className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm"
            >
              {editingId === bank.id ? (
                <form onSubmit={onSaveEdit} className="space-y-3">
                  <div>
                    <label className={labelClasses}>Nome</label>
                    <input
                      type="text"
                      className={inputClasses}
                      value={editName}
                      onChange={(e) => onEditNameChange(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <label className={labelClasses}>Saldo (R$)</label>
                    <input
                      type="text"
                      inputMode="decimal"
                      className={inputClasses}
                      value={editBalance}
                      onChange={(e) => onEditBalanceChange(e.target.value)}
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
                    <p className="font-semibold text-slate-800 m-0">{bank.name}</p>
                    <p className="text-slate-600 m-0">R$ {formatBalance(bank.balance)}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => onStartEdit(bank)}
                      className="py-2 px-3 text-slate-500 hover:text-sky-600 hover:bg-sky-50 rounded-lg text-sm"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(bank.id)}
                      className="py-2 px-3 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg text-sm"
                      title="Excluir (só permite se saldo for zero)"
                    >
                      Excluir
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={onCloseNew}>
          <div className="bg-white rounded-xl shadow-lg border border-slate-200 w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-semibold text-slate-800 m-0 mb-4">Nova conta</h2>
            <form onSubmit={onSubmitNew} className="space-y-3">
              <div>
                <label className={labelClasses}>Nome da conta</label>
                <input
                  type="text"
                  className={inputClasses}
                  placeholder="Ex: Nubank, Conta corrente"
                  value={newName}
                  onChange={(e) => onNewNameChange(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className={labelClasses}>Saldo inicial (R$)</label>
                <input
                  type="text"
                  inputMode="decimal"
                  className={inputClasses}
                  placeholder="0,00"
                  value={newBalance}
                  onChange={(e) => onNewBalanceChange(e.target.value)}
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={onCloseNew} className="flex-1 py-2.5 px-5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50">
                  Cancelar
                </button>
                <button type="submit" className={`flex-1 ${btnPrimary}`}>Criar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
