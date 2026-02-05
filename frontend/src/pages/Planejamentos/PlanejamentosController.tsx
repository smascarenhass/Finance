import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useAuth } from '../../AuthContext';
import { balanceService, cardsService, fixedExpensesService, planningsService } from '../../services';
import type { Planning } from '../../services/types';
import { PlanejamentosView } from './PlanejamentosView';

function formatBalance(value: number | string | undefined): string {
  if (value === undefined || value === null) return '0,00';
  const n = typeof value === 'string' ? parseFloat(value) : value;
  return Number.isNaN(n) ? '0,00' : n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function toNumber(v: number | string | undefined | null): number {
  if (v === undefined || v === null) return 0;
  const n = typeof v === 'string' ? parseFloat(v) : v;
  return Number.isFinite(n) ? n : 0;
}

export function PlanejamentosController(): JSX.Element {
  const { user } = useAuth();
  const [plannings, setPlannings] = useState<Planning[]>([]);
  const [balance, setBalance] = useState<number>(0);
  const [monthlySurplus, setMonthlySurplus] = useState<number>(0);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formName, setFormName] = useState('');
  const [formTarget, setFormTarget] = useState('');
  const [formMonths, setFormMonths] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);

  const loadBalance = useCallback(async () => {
    try {
      const res = await balanceService.getBalance();
      setBalance(toNumber(res.balance));
    } catch {
      setBalance(0);
    }
  }, []);

  const loadPlannings = useCallback(async () => {
    try {
      const list = await planningsService.list();
      setPlannings(list);
    } catch {
      setPlannings([]);
    }
  }, []);

  const loadMonthlySurplus = useCallback(async () => {
    try {
      const salary = toNumber(user?.salary_amount);
      const [fixedList, cardsList] = await Promise.all([
        fixedExpensesService.getFixedExpenses(),
        cardsService.getCards(),
      ]);
      const totalFixed = fixedList.reduce((s, e) => s + toNumber(e.amount), 0);
      const totalInvoices = cardsList.reduce((s, c) => s + toNumber(c.invoice_amount), 0);
      setMonthlySurplus(Math.max(0, salary - totalFixed - totalInvoices));
    } catch {
      setMonthlySurplus(0);
    }
  }, [user?.salary_amount]);

  useEffect(() => {
    loadBalance();
  }, [loadBalance]);
  useEffect(() => {
    loadPlannings();
  }, [loadPlannings]);
  useEffect(() => {
    loadMonthlySurplus();
  }, [loadMonthlySurplus]);

  const clearMessages = useCallback(() => {
    setError('');
    setSuccess('');
  }, []);

  const openNew = useCallback(() => {
    clearMessages();
    setEditingId(null);
    setFormName('');
    setFormTarget('');
    setFormMonths('');
    setIsModalOpen(true);
  }, [clearMessages]);

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
    setEditingId(null);
    setFormName('');
    setFormTarget('');
    setFormMonths('');
  }, []);

  const onEdit = useCallback((p: Planning) => {
    clearMessages();
    setEditingId(p.id);
    setFormName(p.name);
    setFormTarget(String(typeof p.target_amount === 'string' ? parseFloat(p.target_amount) : p.target_amount));
    setFormMonths(p.months_goal != null ? String(p.months_goal) : '');
    setIsModalOpen(true);
  }, [clearMessages]);

  const onCancelEdit = useCallback(() => {
    setEditingId(null);
    closeModal();
  }, [closeModal]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setSuccess('');
    const targetNum = parseFloat(formTarget.replace(',', '.'));
    if (!Number.isFinite(targetNum) || targetNum <= 0) {
      setError('Informe um valor de meta válido.');
      return;
    }
    const months = formMonths.trim() ? parseInt(formMonths, 10) : null;
    if (formMonths.trim() && (Number.isNaN(months) || months < 1 || months > 600)) {
      setError('Meses deve ser entre 1 e 600, ou deixe em branco.');
      return;
    }
    try {
      if (editingId) {
        await planningsService.update(editingId, {
          name: formName.trim(),
          target_amount: targetNum,
          months_goal: months ?? undefined,
        });
        setSuccess('Planejamento atualizado.');
      } else {
        await planningsService.create({
          name: formName.trim(),
          target_amount: targetNum,
          months_goal: months ?? undefined,
        });
        setSuccess('Planejamento criado.');
      }
      closeModal();
      await loadPlannings();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar planejamento.');
    }
  }

  async function handleDelete(id: number) {
    setError('');
    setSuccess('');
    try {
      await planningsService.delete(id);
      setSuccess('Planejamento excluído.');
      await loadPlannings();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao excluir.');
    }
  }

  return (
    <PlanejamentosView
      plannings={plannings}
      balance={balance}
      monthlySurplus={monthlySurplus}
      formatBalance={formatBalance}
      error={error}
      success={success}
      isModalOpen={isModalOpen}
      formName={formName}
      formTarget={formTarget}
      formMonths={formMonths}
      onFormNameChange={setFormName}
      onFormTargetChange={setFormTarget}
      onFormMonthsChange={setFormMonths}
      onOpenNew={openNew}
      onCloseModal={closeModal}
      onSubmit={handleSubmit}
      editingId={editingId}
      onEdit={onEdit}
      onCancelEdit={onCancelEdit}
      onDelete={handleDelete}
      submitLabel={editingId ? 'Salvar' : 'Criar'}
    />
  );
}
