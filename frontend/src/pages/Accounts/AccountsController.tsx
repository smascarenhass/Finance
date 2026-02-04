import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { fixedExpensesService } from '../../services';
import type { FixedExpense } from '../../services/types';
import { AccountsView } from './AccountsView';

function formatAmount(value: number | string | undefined): string {
  if (value === undefined || value === null) return '0,00';
  const n = typeof value === 'string' ? parseFloat(value) : value;
  return Number.isNaN(n) ? '0,00' : n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function AccountsController(): JSX.Element {
  const [items, setItems] = useState<FixedExpense[]>([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState('');
  const [editAmount, setEditAmount] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newAmount, setNewAmount] = useState('');

  const loadItems = useCallback(async () => {
    try {
      const list = await fixedExpensesService.getFixedExpenses();
      setItems(list);
    } catch {
      setItems([]);
    }
  }, []);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  function handleStartEdit(item: FixedExpense) {
    setEditingId(item.id);
    setEditName(item.name);
    setEditAmount(formatAmount(item.amount));
    setError('');
  }

  function handleCancelEdit() {
    setEditingId(null);
  }

  async function handleSaveEdit(e: FormEvent) {
    e.preventDefault();
    if (editingId == null) return;
    setError('');
    setSuccess('');
    const amountNum = editAmount.trim() === '' ? 0 : parseFloat(editAmount.replace(',', '.'));
    try {
      await fixedExpensesService.updateFixedExpense(editingId, {
        name: editName.trim(),
        amount: Number.isFinite(amountNum) && amountNum >= 0 ? amountNum : undefined,
      });
      setSuccess('Conta atualizada.');
      setEditingId(null);
      await loadItems();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar.');
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm('Excluir esta conta fixa?')) return;
    setError('');
    try {
      await fixedExpensesService.deleteFixedExpense(id);
      setSuccess('Conta excluída.');
      await loadItems();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao excluir.');
    }
  }

  function handleOpenNew() {
    setNewName('');
    setNewAmount('');
    setError('');
    setIsModalOpen(true);
  }

  function handleSelectStreaming(name: string, amount: number) {
    setNewName(name);
    setNewAmount(amount > 0 ? formatAmount(amount) : '');
    setError('');
    setIsModalOpen(true);
  }

  async function handleSubmitNew(e: FormEvent) {
    e.preventDefault();
    setError('');
    const amountNum = newAmount.trim() === '' ? 0 : parseFloat(newAmount.replace(',', '.'));
    if (!Number.isFinite(amountNum) || amountNum < 0) {
      setError('Informe um valor válido.');
      return;
    }
    try {
      await fixedExpensesService.createFixedExpense({
        name: newName.trim(),
        amount: amountNum,
      });
      setSuccess('Conta criada.');
      setIsModalOpen(false);
      await loadItems();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar.');
    }
  }

  return (
    <AccountsView
      items={items}
      formatAmount={formatAmount}
      error={error}
      success={success}
      editingId={editingId}
      editName={editName}
      editAmount={editAmount}
      onEditNameChange={setEditName}
      onEditAmountChange={setEditAmount}
      onStartEdit={handleStartEdit}
      onCancelEdit={handleCancelEdit}
      onSaveEdit={handleSaveEdit}
      onDelete={handleDelete}
      isModalOpen={isModalOpen}
      newName={newName}
      newAmount={newAmount}
      onNewNameChange={setNewName}
      onNewAmountChange={setNewAmount}
      onOpenNew={handleOpenNew}
      onCloseNew={() => setIsModalOpen(false)}
      onSubmitNew={handleSubmitNew}
      onSelectStreaming={handleSelectStreaming}
    />
  );
}
