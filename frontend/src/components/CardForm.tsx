import type { FormEvent } from 'react';

/** Garante valor entre 1 e 31 (dia do mês) ou string vazia. */
function clampDay(value: string): string {
  if (value === '') return '';
  const n = parseInt(value, 10);
  if (Number.isNaN(n)) return '';
  return String(Math.min(31, Math.max(1, n)));
}

const inputClasses =
  'w-full px-3.5 py-2.5 text-base border border-slate-200 rounded-lg bg-white text-slate-800 placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition-colors';
const labelClasses = 'block text-sm font-medium text-slate-800 mb-1.5';

export type CardFormProps = {
  formId?: string;
  formName: string;
  formDueDay: string;
  formClosingDay: string;
  formLimit: string;
  formInvoiceAmount: string;
  onFormNameChange: (value: string) => void;
  onFormDueDayChange: (value: string) => void;
  onFormClosingDayChange: (value: string) => void;
  onFormLimitChange: (value: string) => void;
  onFormInvoiceAmountChange: (value: string) => void;
  onSubmit: (e: FormEvent) => void;
  error?: string;
  /** Se true, mostra a dica sobre valor da fatura (usado na página Cartões). */
  showInvoiceHint?: boolean;
};

export function CardForm({
  formId = 'card-form',
  formName,
  formDueDay,
  formClosingDay,
  formLimit,
  formInvoiceAmount,
  onFormNameChange,
  onFormDueDayChange,
  onFormClosingDayChange,
  onFormLimitChange,
  onFormInvoiceAmountChange,
  onSubmit,
  error,
  showInvoiceHint = true,
}: CardFormProps): JSX.Element {
  return (
    <form id={formId} onSubmit={onSubmit} className="space-y-3">
      {error && <p className="text-sm text-red-600 m-0" role="alert">{error}</p>}
      <div>
        <label className={labelClasses}>Nome</label>
        <input
          type="text"
          className={inputClasses}
          placeholder="Ex: Nubank, Itaú"
          value={formName}
          onChange={(e) => onFormNameChange(e.target.value)}
          required
        />
      </div>
      <div>
        <label className={labelClasses}>Vencimento (dia do mês 1–31)</label>
        <input
          type="number"
          min={1}
          max={31}
          className={inputClasses}
          placeholder="Ex: 10"
          value={formDueDay}
          onChange={(e) => onFormDueDayChange(clampDay(e.target.value))}
          required
        />
      </div>
      <div>
        <label className={labelClasses}>Fatura – fechamento (dia 1–31)</label>
        <input
          type="number"
          min={1}
          max={31}
          className={inputClasses}
          placeholder="Ex: 5"
          value={formClosingDay}
          onChange={(e) => onFormClosingDayChange(clampDay(e.target.value))}
          required
        />
      </div>
      <div>
        <label className={labelClasses}>Limite (R$)</label>
        <input
          type="text"
          inputMode="decimal"
          className={inputClasses}
          placeholder="0,00"
          value={formLimit}
          onChange={(e) => onFormLimitChange(e.target.value)}
          required
        />
      </div>
      <div>
        <label className={labelClasses}>Valor da fatura (R$)</label>
        <input
          type="text"
          inputMode="decimal"
          className={inputClasses}
          placeholder="0,00"
          value={formInvoiceAmount}
          onChange={(e) => onFormInvoiceAmountChange(e.target.value)}
        />
        {showInvoiceHint && (
          <p className="text-xs text-slate-500 mt-1">
            Valor atual da fatura deste mês. Pode ser atualizado ao linkar gastos ao cartão.
          </p>
        )}
      </div>
    </form>
  );
}
