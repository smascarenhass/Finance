import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { cardsService, transactionService } from '../../services';
import type { Card, CategoriesResponse, Transaction } from '../../services/types';
import { CardsView } from './CardsView';

function formatCurrency(value: number | string | undefined): string {
  if (value === undefined || value === null) return '0,00';
  const n = typeof value === 'string' ? parseFloat(value) : value;
  return Number.isNaN(n) ? '0,00' : n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch {
    return iso;
  }
}

function buildCategoryLabels(cats: CategoriesResponse | null): Record<string, string> {
  const map: Record<string, string> = {};
  if (!cats) return map;
  cats.income.forEach((c) => { map[c.value] = c.label; });
  cats.expense.forEach((c) => { map[c.value] = c.label; });
  return map;
}

export function CardsController(): JSX.Element {
  const [cards, setCards] = useState<Card[]>([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<Card | null>(null);
  const [selectedCard, setSelectedCard] = useState<Card | null>(null);
  const [cardTransactions, setCardTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<CategoriesResponse | null>(null);
  const [formName, setFormName] = useState('');
  const [formDueDay, setFormDueDay] = useState('');
  const [formClosingDay, setFormClosingDay] = useState('');
  const [formLimit, setFormLimit] = useState('');
  const [formInvoiceAmount, setFormInvoiceAmount] = useState('');

  const loadCards = useCallback(async () => {
    try {
      const list = await cardsService.getCards();
      setCards(list);
    } catch {
      setCards([]);
    }
  }, []);

  const loadCategories = useCallback(async () => {
    try {
      const cats = await transactionService.getCategories();
      setCategories(cats);
    } catch {
      setCategories(null);
    }
  }, []);

  const loadTransactionsForCard = useCallback(async (cardId: number) => {
    try {
      const list = await transactionService.getTransactions();
      setCardTransactions(list.filter((t) => t.card_id === cardId));
    } catch {
      setCardTransactions([]);
    }
  }, []);

  useEffect(() => {
    loadCards();
  }, [loadCards]);

  useEffect(() => {
    if (selectedCard) {
      loadCategories();
      loadTransactionsForCard(selectedCard.id);
    } else {
      setCardTransactions([]);
    }
  }, [selectedCard, loadCategories, loadTransactionsForCard]);

  function openNew() {
    setEditingCard(null);
    setFormName('');
    setFormDueDay('');
    setFormClosingDay('');
    setFormLimit('');
    setFormInvoiceAmount('');
    setError('');
    setIsModalOpen(true);
  }

  function openEdit(card: Card) {
    setEditingCard(card);
    setFormName(card.name);
    setFormDueDay(String(card.due_day));
    setFormClosingDay(String(card.closing_day));
    setFormLimit(formatCurrency(card.limit));
    setFormInvoiceAmount(formatCurrency(card.invoice_amount));
    setError('');
    setIsModalOpen(true);
  }

  function closeModal() {
    setIsModalOpen(false);
    setEditingCard(null);
    setError('');
  }

  function parseDay(val: string): number {
    const dayPart = val.includes('/') ? val.split('/')[0] : val;
    const n = parseInt(dayPart.replace(/\D/g, ''), 10);
    if (!Number.isInteger(n) || n < 1 || n > 31) return 1;
    return n;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    const dueDay = parseDay(formDueDay);
    const closingDay = parseDay(formClosingDay);
    const limitNum = formLimit.trim() === '' ? 0 : parseFloat(formLimit.replace(',', '.'));
    if (!Number.isFinite(limitNum) || limitNum < 0) {
      setError('Informe um limite válido.');
      return;
    }
    const invoiceNum = formInvoiceAmount.trim() === '' ? 0 : parseFloat(formInvoiceAmount.replace(',', '.'));
    if (!Number.isFinite(invoiceNum) || invoiceNum < 0) {
      setError('Valor da fatura deve ser um número não negativo.');
      return;
    }
    try {
      if (editingCard) {
        await cardsService.updateCard(editingCard.id, {
          name: formName.trim(),
          due_day: dueDay,
          closing_day: closingDay,
          limit: limitNum,
          invoice_amount: invoiceNum,
        });
        setSuccess('Cartão atualizado.');
      } else {
        await cardsService.createCard({
          name: formName.trim(),
          due_day: dueDay,
          closing_day: closingDay,
          limit: limitNum,
          invoice_amount: invoiceNum,
        });
        setSuccess('Cartão criado.');
      }
      closeModal();
      await loadCards();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar.');
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm('Excluir este cartão?')) return;
    setError('');
    try {
      await cardsService.deleteCard(id);
      setSuccess('Cartão excluído.');
      if (editingCard?.id === id) closeModal();
      if (selectedCard?.id === id) setSelectedCard(null);
      await loadCards();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao excluir.');
    }
  }

  async function handleDeleteTransaction(transactionId: number) {
    try {
      await transactionService.deleteTransaction(transactionId);
      if (selectedCard) await loadTransactionsForCard(selectedCard.id);
    } catch {
      setError('Erro ao excluir transação.');
    }
  }

  const categoryLabels = buildCategoryLabels(categories);

  return (
    <CardsView
      cards={cards}
      selectedCard={selectedCard}
      cardTransactions={cardTransactions}
      categoryLabels={categoryLabels}
      formatLimit={formatCurrency}
      formatCurrency={formatCurrency}
      formatDate={formatDate}
      error={error}
      success={success}
      isModalOpen={isModalOpen}
      modalTitle={editingCard ? 'Editar cartão' : 'Novo cartão'}
      formName={formName}
      formDueDay={formDueDay}
      formClosingDay={formClosingDay}
      formLimit={formLimit}
      formInvoiceAmount={formInvoiceAmount}
      onFormNameChange={setFormName}
      onFormDueDayChange={setFormDueDay}
      onFormClosingDayChange={setFormClosingDay}
      onFormLimitChange={setFormLimit}
      onFormInvoiceAmountChange={setFormInvoiceAmount}
      onOpenNew={openNew}
      onCloseModal={closeModal}
      onSubmit={handleSubmit}
      onCardClick={setSelectedCard}
      onBackFromDetail={() => setSelectedCard(null)}
      onEdit={openEdit}
      onDelete={handleDelete}
      onDeleteTransaction={handleDeleteTransaction}
      submitLabel={editingCard ? 'Salvar' : 'Criar'}
    />
  );
}
