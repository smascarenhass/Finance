import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { banksService } from '../../services';
import type { Bank } from '../../services/types';
import { BanksView } from './BanksView';

function formatBalance(value: number | string | undefined): string {
  if (value === undefined || value === null) return '0,00';
  const n = typeof value === 'string' ? parseFloat(value) : value;
  return Number.isNaN(n) ? '0,00' : n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function BanksController(): JSX.Element {
  const [banks, setBanks] = useState<Bank[]>([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState('');
  const [editBalance, setEditBalance] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newBalance, setNewBalance] = useState('');

  const loadBanks = useCallback(async () => {
    try {
      const list = await banksService.getBanks();
      setBanks(list);
    } catch {
      setBanks([]);
    }
  }, []);

  useEffect(() => {
    loadBanks();
  }, [loadBanks]);

  function handleStartEdit(bank: Bank) {
    setEditingId(bank.id);
    setEditName(bank.name);
    setEditBalance(formatBalance(bank.balance));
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
    const balanceNum = editBalance.trim() === '' ? 0 : parseFloat(editBalance.replace(',', '.'));
    try {
      await banksService.updateBank(editingId, {
        name: editName.trim(),
        balance: Number.isFinite(balanceNum) ? balanceNum : undefined,
      });
      setSuccess('Conta atualizada.');
      setEditingId(null);
      await loadBanks();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar.');
    }
  }

  async function handleDelete(id: number) {
    if (!window.confirm('Excluir esta conta? Só é possível se o saldo for zero.')) return;
    setError('');
    try {
      await banksService.deleteBank(id);
      setSuccess('Conta excluída.');
      await loadBanks();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao excluir.');
    }
  }

  function handleOpenNew() {
    setNewName('');
    setNewBalance('');
    setError('');
    setIsModalOpen(true);
  }

  async function handleSubmitNew(e: FormEvent) {
    e.preventDefault();
    setError('');
    const balanceNum = newBalance.trim() === '' ? 0 : parseFloat(newBalance.replace(',', '.'));
    try {
      await banksService.createBank({
        name: newName.trim(),
        initial_balance: Number.isFinite(balanceNum) ? balanceNum : 0,
      });
      setSuccess('Conta criada.');
      setIsModalOpen(false);
      await loadBanks();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar.');
    }
  }

  return (
    <BanksView
      banks={banks}
      formatBalance={formatBalance}
      error={error}
      success={success}
      editingId={editingId}
      editName={editName}
      editBalance={editBalance}
      onEditNameChange={setEditName}
      onEditBalanceChange={setEditBalance}
      onStartEdit={handleStartEdit}
      onCancelEdit={handleCancelEdit}
      onSaveEdit={handleSaveEdit}
      onDelete={handleDelete}
      isModalOpen={isModalOpen}
      newName={newName}
      newBalance={newBalance}
      onNewNameChange={setNewName}
      onNewBalanceChange={setNewBalance}
      onOpenNew={handleOpenNew}
      onCloseNew={() => setIsModalOpen(false)}
      onSubmitNew={handleSubmitNew}
    />
  );
}
