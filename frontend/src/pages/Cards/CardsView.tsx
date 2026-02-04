import { useRef, type FormEvent } from 'react';
import { Modal } from '../../components';
import type { Card } from '../../services/types';

/** Normaliza digitação para DD/MM: só dígitos e uma barra, no máximo 5 caracteres. */
function normalizeDDMM(value: string): string {
  const hasSlash = value.includes('/');
  const parts = value.split('/');
  const a = (parts[0] ?? '').replace(/\D/g, '').slice(0, 2);
  const b = (parts[1] ?? '').replace(/\D/g, '').slice(0, 2);
  if (b.length > 0) return a + (a.length ? '/' : '') + b;
  if (hasSlash && a.length > 0) return a + '/';
  return a;
}

/** Extrai dia (1-31) de "27", "27/03", "27/01" etc. (para enviar ao backend). */
function parseDayFromFormatted(value: string): string {
  const dayPart = value.includes('/') ? value.split('/')[0] : value;
  const digits = dayPart.replace(/\D/g, '').slice(0, 2);
  if (digits.length === 0) return '';
  const day = Math.min(31, Math.max(1, parseInt(digits, 10) || 1));
  return String(day);
}

/** Valor para exibição: se já tem barra (ex.: 27/03) mostra como está; senão só dia ou DD/01. */
function formatDayForDisplay(day: string): string {
  if (!day) return '';
  if (day.includes('/')) return day;
  const d = Math.min(31, Math.max(1, parseInt(day, 10) || 1));
  if (d >= 1 && d <= 9) return String(d);
  return `${String(d).padStart(2, '0')}/01`;
}

/** Extrai o dia (1-31) de uma data no formato YYYY-MM-DD, sem usar Date (evita fuso). */
function dayFromDateString(isoDate: string): string {
  const part = isoDate.trim().split('-')[2];
  if (!part) return '';
  const day = parseInt(part, 10);
  if (!Number.isInteger(day) || day < 1 || day > 31) return '';
  return String(day);
}

/** Monta YYYY-MM-DD com ano/mês atuais e o dia informado (para o calendário abrir na data atual). */
function dateValueForPicker(day: string): string {
  if (!day) return '';
  const d = Math.min(31, Math.max(1, parseInt(day, 10) || 1));
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(d).padStart(2, '0');
  return `${y}-${m}-${dd}`;
}

export type CardsViewProps = {
  cards: Card[];
  formatLimit: (value: number | string | undefined) => string;
  formatCurrency: (value: number | string | undefined) => string;
  error: string;
  success: string;
  isModalOpen: boolean;
  modalTitle: string;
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
  onOpenNew: () => void;
  onCloseModal: () => void;
  onSubmit: (e: FormEvent) => void;
  onEdit: (card: Card) => void;
  onDelete: (id: number) => void;
  submitLabel: string;
};

const inputClasses =
  'w-full px-3.5 py-2.5 text-base border border-slate-200 rounded-lg bg-white text-slate-800 placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition-colors';
const labelClasses = 'block text-sm font-medium text-slate-800 mb-1.5';
const btnPrimary =
  'inline-flex items-center justify-center py-2.5 px-5 text-[0.9375rem] font-medium rounded-lg bg-sky-500 text-white border-0 cursor-pointer hover:bg-sky-600 transition-colors';

export function CardsView(props: CardsViewProps): JSX.Element {
  const {
    cards,
    formatLimit,
    formatCurrency,
    error,
    success,
    isModalOpen,
    modalTitle,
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
    onOpenNew,
    onCloseModal,
    onSubmit,
    onEdit,
    onDelete,
    submitLabel,
  } = props;

  const dueDateInputRef = useRef<HTMLInputElement>(null);
  const closingDateInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="max-w-[520px] w-full">
      <h1 className="text-2xl font-semibold text-slate-800 m-0 mb-6">Cartões</h1>
      <p className="text-slate-500 text-sm mb-4">
        Cadastre seus cartões de crédito: nome, vencimento, fatura e limite.
      </p>

      {error && <p className="text-sm text-red-600 mb-4 py-2" role="alert">{error}</p>}
      {success && <p className="text-sm text-green-600 mb-4 py-2" role="status">{success}</p>}

      <div className="mb-5">
        <button
          type="button"
          onClick={onOpenNew}
          className="w-full py-3 px-5 text-[0.9375rem] font-medium rounded-xl border-2 border-dashed border-slate-300 text-slate-600 hover:border-sky-500 hover:text-sky-600 transition-colors bg-white"
        >
          + Novo cartão
        </button>
      </div>

      {cards.length === 0 ? (
        <p className="text-slate-500 text-sm">Nenhum cartão cadastrado. Adicione um para começar.</p>
      ) : (
        <ul className="space-y-4 list-none p-0 m-0">
          {cards.map((card) => (
            <li key={card.id}>
              <button
                type="button"
                onClick={() => onEdit(card)}
                className="w-full text-left rounded-2xl overflow-hidden shadow-md border-0 p-0 cursor-pointer block transition-transform hover:scale-[1.02] active:scale-[0.99]"
              >
                <div
                  className="p-5 text-white min-h-[120px] flex flex-col justify-between"
                  style={{ background: 'linear-gradient(135deg, #1e3a5f 0%, #2d5a87 50%, #1e3a5f 100%)' }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-semibold text-lg tracking-wide">{card.name}</span>
                    <span className="text-white/80 text-xs font-medium">CARTÃO</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-sm text-white/90 mt-3">
                    <div>
                      <span className="block text-white/60 text-xs">Vencimento</span>
                      <span>Dia {card.due_day}</span>
                    </div>
                    <div>
                      <span className="block text-white/60 text-xs">Fechamento</span>
                      <span>Dia {card.closing_day}</span>
                    </div>
                    <div>
                      <span className="block text-white/60 text-xs">Limite</span>
                      <span>R$ {formatLimit(card.limit)}</span>
                    </div>
                  </div>
                  <div className="mt-2 pt-2 border-t border-white/20">
                    <span className="text-white/60 text-xs">Valor da fatura (mês)</span>
                    <span className="block text-white font-medium">R$ {formatCurrency(card.invoice_amount)}</span>
                  </div>
                </div>
              </button>
              <div className="flex justify-end mt-1">
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); onDelete(card.id); }}
                  className="text-xs text-slate-500 hover:text-red-600 hover:bg-red-50 py-1.5 px-2 rounded"
                >
                  Excluir cartão
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {isModalOpen && (
        <Modal
          title={modalTitle}
          onClose={onCloseModal}
          footer={
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onCloseModal}
                className="flex-1 py-2.5 px-5 text-[0.9375rem] font-medium rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
              >
                Cancelar
              </button>
              <button type="submit" form="card-form" className={`flex-1 ${btnPrimary}`}>
                {submitLabel}
              </button>
            </div>
          }
        >
          <form id="card-form" onSubmit={onSubmit} className="space-y-3">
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
              <label className={labelClasses}>Vencimento</label>
              <div className="relative flex rounded-lg border border-slate-200 bg-white overflow-hidden focus-within:border-sky-500 focus-within:ring-2 focus-within:ring-sky-500/20">
                <input
                  type="text"
                  inputMode="numeric"
                  className="flex-1 min-w-0 px-3.5 py-2.5 text-base border-0 bg-transparent text-slate-800 placeholder-slate-500 focus:outline-none focus:ring-0"
                  placeholder="dd/mm"
                  value={formatDayForDisplay(formDueDay)}
                  onChange={(e) => onFormDueDayChange(normalizeDDMM(e.target.value))}
                  required
                />
                <input
                  ref={dueDateInputRef}
                  type="date"
                  aria-hidden
                  className="sr-only"
                  tabIndex={-1}
                  value={dateValueForPicker(formDueDay)}
                  onChange={(e) => {
                    const day = dayFromDateString(e.target.value);
                    if (day) onFormDueDayChange(day);
                  }}
                />
                <button
                  type="button"
                  onClick={() => {
                    const el = dueDateInputRef.current;
                    if (el) {
                      if (typeof el.showPicker === 'function') el.showPicker();
                      else el.click();
                    }
                  }}
                  className="flex items-center justify-center w-12 shrink-0 text-slate-500 hover:bg-slate-100 border-l border-slate-200"
                  aria-label="Abrir calendário"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                </button>
              </div>
            </div>
            <div>
              <label className={labelClasses}>Fatura (fechamento)</label>
              <div className="relative flex rounded-lg border border-slate-200 bg-white overflow-hidden focus-within:border-sky-500 focus-within:ring-2 focus-within:ring-sky-500/20">
                <input
                  type="text"
                  inputMode="numeric"
                  className="flex-1 min-w-0 px-3.5 py-2.5 text-base border-0 bg-transparent text-slate-800 placeholder-slate-500 focus:outline-none focus:ring-0"
                  placeholder="dd/mm"
                  value={formatDayForDisplay(formClosingDay)}
                  onChange={(e) => onFormClosingDayChange(normalizeDDMM(e.target.value))}
                  required
                />
                <input
                  ref={closingDateInputRef}
                  type="date"
                  aria-hidden
                  className="sr-only"
                  tabIndex={-1}
                  value={dateValueForPicker(formClosingDay)}
                  onChange={(e) => {
                    const day = dayFromDateString(e.target.value);
                    if (day) onFormClosingDayChange(day);
                  }}
                />
                <button
                  type="button"
                  onClick={() => {
                    const el = closingDateInputRef.current;
                    if (el) {
                      if (typeof el.showPicker === 'function') el.showPicker();
                      else el.click();
                    }
                  }}
                  className="flex items-center justify-center w-12 shrink-0 text-slate-500 hover:bg-slate-100 border-l border-slate-200"
                  aria-label="Abrir calendário"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                </button>
              </div>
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
              <p className="text-xs text-slate-500 mt-1">Valor atual da fatura deste mês. Pode ser atualizado ao linkar gastos ao cartão.</p>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
