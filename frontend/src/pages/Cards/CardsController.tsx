import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { cardsService } from '../../services';
import type { Card } from '../../services/types';
import { CardsView } from './CardsView';

function formatLimit(value: number | string | undefined): string {
  if (value === undefined || value === null) return '0,00';
  const n = typeof value === 'string' ? parseFloat(value) : value;
  return Number.isNaN(n) ? '0,00' : n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function CardsController(): JSX.Element {
  const [cards, setCards] = useState<Card[]>([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<Card | null>(null);
  const [formName, setFormName] = useState('');
  const [formDueDay, setFormDueDay] = useState('');
  const [formClosingDay, setFormClosingDay] = useState('');
  const [formLimit, setFormLimit] = useState('');

  const loadCards = useCallback(async () => {
    try {
      const list = await cardsService.getCards();
      setCards(list);
    } catch {
      setCards([]);
    }
  }, []);

  useEffect(() => {
    loadCards();
  }, [loadCards]);

  function openNew() {
    setEditingCard(null);
    setFormName('');
    setFormDueDay('');
    setFormClosingDay('');
    setFormLimit('');
    setError('');
    setIsModalOpen(true);
  }

  function openEdit(card: Card) {
    setEditingCard(card);
    setFormName(card.name);
    setFormDueDay(String(card.due_day));
    setFormClosingDay(String(card.closing_day));
    setFormLimit(formatLimit(card.limit));
    setError('');
    setIsModalOpen(true);
  }

  function closeModal() {
    setIsModalOpen(false);
    setEditingCard(null);
    setError('');
  }

  function parseDay(val: string): number {
    const n = parseInt(val, 10);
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
    try {
      if (editingCard) {
        await cardsService.updateCard(editingCard.id, {
          name: formName.trim(),
          due_day: dueDay,
          closing_day: closingDay,
          limit: limitNum,
        });
        setSuccess('Cartão atualizado.');
      } else {
        await cardsService.createCard({
          name: formName.trim(),
          due_day: dueDay,
          closing_day: closingDay,
          limit: limitNum,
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
      await loadCards();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao excluir.');
    }
  }

  return (
    <CardsView
      cards={cards}
      formatLimit={formatLimit}
      error={error}
      success={success}
      isModalOpen={isModalOpen}
      modalTitle={editingCard ? 'Editar cartão' : 'Novo cartão'}
      formName={formName}
      formDueDay={formDueDay}
      formClosingDay={formClosingDay}
      formLimit={formLimit}
      onFormNameChange={setFormName}
      onFormDueDayChange={setFormDueDay}
      onFormClosingDayChange={setFormClosingDay}
      onFormLimitChange={setFormLimit}
      onOpenNew={openNew}
      onCloseModal={closeModal}
      onSubmit={handleSubmit}
      onEdit={openEdit}
      onDelete={handleDelete}
      submitLabel={editingCard ? 'Salvar' : 'Criar'}
    />
  );
}
