import { CardForm, Modal, TransactionsList } from '../../components';
import type { Card, Transaction } from '../../services/types';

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
          <CardForm
            formId="card-form"
            formName={formName}
            formDueDay={formDueDay}
            formClosingDay={formClosingDay}
            formLimit={formLimit}
            formInvoiceAmount={formInvoiceAmount}
            onFormNameChange={onFormNameChange}
            onFormDueDayChange={onFormDueDayChange}
            onFormClosingDayChange={onFormClosingDayChange}
            onFormLimitChange={onFormLimitChange}
            onFormInvoiceAmountChange={onFormInvoiceAmountChange}
            onSubmit={onSubmit}
            error={error}
            showInvoiceHint={true}
          />
        </Modal>
      )}
    </div>
  );
}
