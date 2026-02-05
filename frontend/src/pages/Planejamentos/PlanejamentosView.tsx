import type { FormEvent } from 'react';
import type { Planning, PlanningDeposit } from '../../services/types';

export type PlanejamentosViewProps = {
  plannings: Planning[];
  depositsByPlanningId: Record<number, PlanningDeposit[]>;
  banks: { id: number; name: string }[];
  balance: number;
  monthlySurplus: number;
  formatBalance: (value: number | string | undefined) => string;
  formatDate: (iso: string) => string;
  error: string;
  success: string;
  isModalOpen: boolean;
  formName: string;
  formTarget: string;
  formMonths: string;
  onFormNameChange: (value: string) => void;
  onFormTargetChange: (value: string) => void;
  onFormMonthsChange: (value: string) => void;
  onOpenNew: () => void;
  onCloseModal: () => void;
  onSubmit: (e: FormEvent) => void;
  editingId: number | null;
  onEdit: (p: Planning) => void;
  onCancelEdit: () => void;
  onDelete: (id: number) => void;
  submitLabel: string;
  /** Modal de alocar valor à reserva do planejamento */
  depositModalPlanningId: number | null;
  depositAmount: string;
  depositBankId: string;
  onDepositAmountChange: (v: string) => void;
  onDepositBankIdChange: (v: string) => void;
  onOpenDeposit: (planningId: number) => void;
  onCloseDepositModal: () => void;
  onDepositSubmit: (e: FormEvent) => void;
  onRemoveDeposit: (planningId: number, depositId: number) => void;
  onNotifyToggle: (planningId: number, enabled: boolean) => void;
};

const inputClasses =
  'w-full px-3.5 py-2.5 text-base border border-slate-200 rounded-lg bg-white text-slate-800 placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition-colors';
const labelClasses = 'block text-sm font-medium text-slate-800 mb-1.5';
const btnPrimary =
  'inline-flex items-center justify-center py-2.5 px-5 text-[0.9375rem] font-medium rounded-lg bg-sky-500 text-white border-0 cursor-pointer hover:bg-sky-600 transition-colors';

function toNum(v: number | string | undefined | null): number {
  if (v === undefined || v === null) return 0;
  const n = typeof v === 'string' ? parseFloat(v) : v;
  return Number.isFinite(n) ? n : 0;
}

function PlanningCard({
  planning,
  deposits,
  balance,
  monthlySurplus,
  formatBalance,
  formatDate,
  onEdit,
  onDelete,
  onAddReserve,
  onRemoveDeposit,
  onNotifyToggle,
}: {
  planning: Planning;
  deposits: PlanningDeposit[];
  balance: number;
  monthlySurplus: number;
  formatBalance: (v: number | string | undefined) => string;
  formatDate: (iso: string) => string;
  onEdit: () => void;
  onDelete: () => void;
  onAddReserve: () => void;
  onRemoveDeposit: (depositId: number) => void;
  onNotifyToggle: (enabled: boolean) => void;
}): JSX.Element {
  const target = typeof planning.target_amount === 'string' ? parseFloat(planning.target_amount) : planning.target_amount;
  const targetNum = Number.isFinite(target) ? target : 0;
  const reserved = deposits.reduce((s, d) => s + toNum(d.amount), 0);
  const missing = Math.max(0, targetNum - reserved);
  const monthsGoal = planning.months_goal ?? null;

  const savingsPerMonthToReachInTime =
    monthsGoal != null && monthsGoal > 0 && missing > 0 ? missing / monthsGoal : null;
  const monthsToReachAtCurrentRate =
    monthlySurplus > 0 && missing > 0 ? Math.ceil(missing / monthlySurplus) : null;

  const reached = reserved >= targetNum;

  return (
    <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm">
      <div className="flex items-start justify-between gap-2 mb-3">
        <h3 className="text-lg font-semibold text-slate-800 m-0">{planning.name}</h3>
        <div className="flex gap-1">
          <button
            type="button"
            onClick={onEdit}
            className="text-xs text-slate-500 hover:text-sky-600 hover:bg-sky-50 py-1.5 px-2 rounded border-0 cursor-pointer"
          >
            Editar
          </button>
          <button
            type="button"
            onClick={() => window.confirm('Excluir este planejamento?') && onDelete()}
            className="text-xs text-slate-500 hover:text-red-600 hover:bg-red-50 py-1.5 px-2 rounded border-0 cursor-pointer"
          >
            Excluir
          </button>
        </div>
      </div>
      <p className="text-slate-600 text-sm m-0 mb-2">
        Meta: <strong>R$ {formatBalance(targetNum)}</strong>
        {monthsGoal != null && <span> em <strong>{monthsGoal}</strong> {monthsGoal === 1 ? 'mês' : 'meses'}</span>}
      </p>

      {reserved > 0 && (
        <div className="mb-3">
          <p className="text-slate-700 text-sm m-0">
            Reservado para este planejamento: <strong className="text-sky-600">R$ {formatBalance(reserved)}</strong>
          </p>
          <ul className="text-xs text-slate-500 mt-1 space-y-0.5 list-none p-0 m-0">
            {deposits.map((d) => (
              <li key={d.id} className="flex items-center gap-2 flex-wrap">
                <span>R$ {formatBalance(d.amount)} em {d.bank_name ?? 'Banco'}</span>
                <span className="text-slate-400">{formatDate(d.created_at)}</span>
                <button
                  type="button"
                  onClick={() => window.confirm('Remover este depósito da reserva?') && onRemoveDeposit(d.id)}
                  className="text-red-500 hover:text-red-700 hover:bg-red-50 px-1 rounded border-0 cursor-pointer"
                >
                  Remover
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 mb-3">
        <button
          type="button"
          onClick={onAddReserve}
          className="text-sm py-1.5 px-3 rounded-lg bg-sky-50 text-sky-600 hover:bg-sky-100 border-0 cursor-pointer"
        >
          Alocar valor à reserva
        </button>
        <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer">
          <input
            type="checkbox"
            checked={!!planning.notify_when_has_amount}
            onChange={(e) => onNotifyToggle(e.target.checked)}
            className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
          />
          Notificar quando tiver valor em conta
        </label>
      </div>

      {reached ? (
        <p className="text-green-600 font-medium text-sm m-0 py-2 px-3 bg-green-50 rounded-lg">
          Meta atingida (reservado R$ {formatBalance(reserved)}).
        </p>
      ) : (
        <div className="space-y-2 text-sm">
          {savingsPerMonthToReachInTime != null && (
            <p className="text-slate-700 m-0">
              Para atingir no prazo: <strong className="text-sky-600">economize R$ {formatBalance(savingsPerMonthToReachInTime)} por mês</strong>.
            </p>
          )}
          {monthsToReachAtCurrentRate != null && monthlySurplus > 0 && (
            <p className="text-slate-600 m-0">
              No ritmo atual (sobra de R$ {formatBalance(monthlySurplus)}/mês): você atinge em <strong>{monthsToReachAtCurrentRate} {monthsToReachAtCurrentRate === 1 ? 'mês' : 'meses'}</strong>.
            </p>
          )}
          {monthlySurplus <= 0 && missing > 0 && (
            <p className="text-amber-700 m-0">
              Com suas despesas atuais não há sobra mensal. Ajuste receitas ou gastos para conseguir poupar.
            </p>
          )}
          <p className="text-slate-500 text-xs m-0 pt-1">
            Falta R$ {formatBalance(missing)} para a meta{reserved > 0 ? ` (já reservado: R$ ${formatBalance(reserved)})` : ''}.
          </p>
        </div>
      )}
    </div>
  );
}

export function PlanejamentosView(props: PlanejamentosViewProps): JSX.Element {
  const {
    plannings,
    depositsByPlanningId,
    banks,
    balance,
    monthlySurplus,
    formatBalance,
    formatDate,
    error,
    success,
    isModalOpen,
    formName,
    formTarget,
    formMonths,
    onFormNameChange,
    onFormTargetChange,
    onFormMonthsChange,
    onOpenNew,
    onCloseModal,
    onSubmit,
    editingId,
    onEdit,
    onCancelEdit,
    onDelete,
    submitLabel,
    depositModalPlanningId,
    depositAmount,
    depositBankId,
    onDepositAmountChange,
    onDepositBankIdChange,
    onOpenDeposit,
    onCloseDepositModal,
    onDepositSubmit,
    onRemoveDeposit,
    onNotifyToggle,
  } = props;

  return (
    <div className="max-w-[520px] lg:max-w-2xl w-full">
      <h1 className="text-2xl font-semibold text-slate-800 m-0 mb-2">Planejamentos</h1>
      <p className="text-slate-500 text-sm mb-4">
        Defina metas de valor e prazo. Com base no seu saldo e no que sobra no mês (salário − faturas − contas fixas), mostramos quanto economizar ou em quantos meses você atinge a meta.
      </p>

      {error && <p className="text-sm text-red-600 mb-4 py-2" role="alert">{error}</p>}
      {success && <p className="text-sm text-green-600 mb-4 py-2" role="status">{success}</p>}

      <div className="bg-white rounded-xl p-5 mb-5 border border-slate-200 shadow-sm">
        <p className="text-xs text-slate-500 m-0 mb-2">Seu contexto atual</p>
        <p className="text-slate-800 font-medium m-0">Saldo: R$ {formatBalance(balance)}</p>
        <p className="text-slate-600 text-sm m-0 mt-0.5">
          Sobra mensal estimada: R$ {formatBalance(monthlySurplus)}/mês
        </p>
      </div>

      <div className="bg-white rounded-xl p-5 mb-5 border border-slate-200 shadow-sm">
        <button
          type="button"
          onClick={onOpenNew}
          className="w-full py-3 px-5 text-[0.9375rem] font-medium rounded-lg border border-dashed border-slate-300 text-slate-600 hover:border-sky-500 hover:text-sky-600 transition-colors"
        >
          + Novo planejamento
        </button>
      </div>

      {plannings.length === 0 ? (
        <p className="text-slate-500 text-sm">Nenhum planejamento. Adicione uma meta para ver quanto poupar e em quanto tempo atingir.</p>
      ) : (
        <ul className="space-y-4 list-none p-0 m-0">
          {plannings.map((p) => (
            <li key={p.id}>
              <PlanningCard
                planning={p}
                deposits={depositsByPlanningId[p.id] ?? []}
                balance={balance}
                monthlySurplus={monthlySurplus}
                formatBalance={formatBalance}
                formatDate={formatDate}
                onEdit={() => onEdit(p)}
                onDelete={() => onDelete(p.id)}
                onAddReserve={() => onOpenDeposit(p.id)}
                onRemoveDeposit={(depositId) => onRemoveDeposit(p.id, depositId)}
                onNotifyToggle={(enabled) => onNotifyToggle(p.id, enabled)}
              />
            </li>
          ))}
        </ul>
      )}

      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
          role="dialog"
          aria-modal="true"
          aria-labelledby="planning-modal-title"
        >
          <div className="bg-white rounded-xl shadow-lg border border-slate-200 w-full max-w-md p-5">
            <h2 id="planning-modal-title" className="text-lg font-semibold text-slate-800 m-0 mb-4">
              {editingId ? 'Editar planejamento' : 'Novo planejamento'}
            </h2>
            <form onSubmit={onSubmit} className="space-y-3">
              <div>
                <label className={labelClasses}>Nome</label>
                <input
                  type="text"
                  className={inputClasses}
                  placeholder="Ex: Viagem, Reserva de emergência"
                  value={formName}
                  onChange={(e) => onFormNameChange(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className={labelClasses}>Valor da meta (R$)</label>
                <input
                  type="text"
                  inputMode="decimal"
                  className={inputClasses}
                  placeholder="0,00"
                  value={formTarget}
                  onChange={(e) => onFormTargetChange(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className={labelClasses}>Em quantos meses quer atingir? (opcional)</label>
                <input
                  type="number"
                  min={1}
                  max={600}
                  className={inputClasses}
                  placeholder="Ex: 12"
                  value={formMonths}
                  onChange={(e) => onFormMonthsChange(e.target.value)}
                />
                <p className="text-xs text-slate-500 mt-1 m-0">Deixe em branco para ver só “no ritmo atual, atinge em X meses”.</p>
              </div>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={onCloseModal} className="flex-1 py-2.5 px-5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50">
                  Cancelar
                </button>
                <button type="submit" className={`flex-1 ${btnPrimary}`}>{submitLabel}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {depositModalPlanningId != null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
          role="dialog"
          aria-modal="true"
          aria-labelledby="deposit-modal-title"
        >
          <div className="bg-white rounded-xl shadow-lg border border-slate-200 w-full max-w-md p-5">
            <h2 id="deposit-modal-title" className="text-lg font-semibold text-slate-800 m-0 mb-4">
              Alocar valor à reserva
            </h2>
            <p className="text-slate-600 text-sm m-0 mb-3">
              Informe o valor que está separando para este planejamento e em qual conta (banco) esse dinheiro está.
            </p>
            {banks.length === 0 && (
              <p className="text-amber-700 text-sm mb-3 py-2 px-3 bg-amber-50 rounded-lg">
                Cadastre pelo menos uma conta em Bancos para poder alocar.
              </p>
            )}
            <form onSubmit={onDepositSubmit} className="space-y-3">
              <div>
                <label className={labelClasses}>Valor (R$)</label>
                <input
                  type="text"
                  inputMode="decimal"
                  className={inputClasses}
                  placeholder="0,00"
                  value={depositAmount}
                  onChange={(e) => onDepositAmountChange(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className={labelClasses}>Dinheiro está na conta</label>
                <select
                  className={inputClasses}
                  value={depositBankId}
                  onChange={(e) => onDepositBankIdChange(e.target.value)}
                  required
                >
                  <option value="">Selecione o banco</option>
                  {banks.map((b) => (
                    <option key={b.id} value={String(b.id)}>{b.name}</option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={onCloseDepositModal} className="flex-1 py-2.5 px-5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50">
                  Cancelar
                </button>
                <button type="submit" className={`flex-1 ${btnPrimary}`}>Alocar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
