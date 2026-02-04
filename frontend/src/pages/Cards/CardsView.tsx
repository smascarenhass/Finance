import type { FormEvent } from 'react';
import { Modal, TransactionsList } from '../../components';
import type { Card, Transaction } from '../../services/types';

/** Garante valor entre 1 e 31 (dia do mês) ou string vazia. */
function clampDay(value: string): string {
  if (value === '') return '';
  const n = parseInt(value, 10);
  if (Number.isNaN(n)) return '';
  return String(Math.min(31, Math.max(1, n)));
}

export type CardsViewProps = {
  cards: Card[];
  selectedCard: Card | null;
  cardTransactions: Transaction[];
  categoryLabels: Record<string, string>;
  formatLimit: (value: number | string | undefined) => string;
  formatCurrency: (value: number | string | undefined) => string;
  formatDate: (iso: string) => string;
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
  onCardClick: (card: Card) => void;
  onBackFromDetail: () => void;
  onEdit: (card: Card) => void;
  onDelete: (id: number) => void;
  onDeleteTransaction?: (id: number) => void;
  submitLabel: string;
};

const inputClasses =
  'w-full px-3.5 py-2.5 text-base border border-slate-200 rounded-lg bg-white text-slate-800 placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition-colors';
const labelClasses = 'block text-sm font-medium text-slate-800 mb-1.5';
const btnPrimary =
  'inline-flex items-center justify-center py-2.5 px-5 text-[0.9375rem] font-medium rounded-lg bg-sky-500 text-white border-0 cursor-pointer hover:bg-sky-600 transition-colors';

function CardBlock({
  card,
  formatLimit,
  formatCurrency,
  onClick,
  showEditButton,
  onEdit,
  onDelete,
}: {
  card: Card;
  formatLimit: (v: number | string | undefined) => string;
  formatCurrency: (v: number | string | undefined) => string;
  onClick?: () => void;
  showEditButton: boolean;
  onEdit: () => void;
  onDelete: () => void;
}): JSX.Element {
  const Wrapper = onClick ? 'button' : 'div';
  return (
    <>
      <Wrapper
        type={onClick ? 'button' : undefined}
        onClick={onClick}
        className="w-full text-left rounded-2xl overflow-hidden shadow-md border-0 p-0 block transition-transform hover:scale-[1.02] active:scale-[0.99]"
        style={onClick ? { cursor: 'pointer' } : undefined}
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
      </Wrapper>
      <div className="flex justify-end gap-2 mt-1">
        {showEditButton && (
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onEdit(); }}
            className="text-xs text-slate-500 hover:text-sky-600 hover:bg-sky-50 py-1.5 px-2 rounded"
          >
            Editar
          </button>
        )}
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
          className="text-xs text-slate-500 hover:text-red-600 hover:bg-red-50 py-1.5 px-2 rounded"
        >
          Excluir cartão
        </button>
      </div>
    </>
  );
}

export function CardsView(props: CardsViewProps): JSX.Element {
  const {
    cards,
    selectedCard,
    cardTransactions,
    categoryLabels,
    formatLimit,
    formatCurrency,
    formatDate,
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
    onCardClick,
    onBackFromDetail,
    onEdit,
    onDelete,
    onDeleteTransaction,
    submitLabel,
  } = props;

  if (selectedCard) {
    return (
      <div className="max-w-[520px] w-full">
        <h1 className="text-2xl font-semibold text-slate-800 m-0 mb-6">Cartões</h1>
        {error && <p className="text-sm text-red-600 mb-4 py-2" role="alert">{error}</p>}
        {success && <p className="text-sm text-green-600 mb-4 py-2" role="status">{success}</p>}
        <div className="flex gap-2 mb-4">
          <button
            type="button"
            onClick={onBackFromDetail}
            className="py-2 px-4 text-sm font-medium rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
          >
            ← Voltar
          </button>
          <button
            type="button"
            onClick={() => onEdit(selectedCard)}
            className="py-2 px-4 text-sm font-medium rounded-lg bg-sky-500 text-white hover:bg-sky-600"
          >
            Editar cartão
          </button>
        </div>
        <div className="mb-5">
          <CardBlock
            card={selectedCard}
            formatLimit={formatLimit}
            formatCurrency={formatCurrency}
            showEditButton={false}
            onEdit={() => onEdit(selectedCard)}
            onDelete={() => onDelete(selectedCard.id)}
          />
        </div>
        <TransactionsList
          transactions={cardTransactions}
          categoryLabels={categoryLabels}
          formatBalance={formatCurrency}
          formatDate={formatDate}
          title="Histórico de transações deste cartão"
          emptyMessage="Nenhuma transação neste cartão."
          onDelete={onDeleteTransaction}
        />
      </div>
    );
  }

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
              <CardBlock
                card={card}
                formatLimit={formatLimit}
                formatCurrency={formatCurrency}
                onClick={() => onCardClick(card)}
                showEditButton={true}
                onEdit={() => onEdit(card)}
                onDelete={() => onDelete(card.id)}
              />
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
              <p className="text-xs text-slate-500 mt-1">Valor atual da fatura deste mês. Pode ser atualizado ao linkar gastos ao cartão.</p>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
