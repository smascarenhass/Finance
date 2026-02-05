import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useAuth } from '../../AuthContext';
import { balanceService, banksService, cardsService, fixedExpensesService, planningsService } from '../../services';
import type { Planning, PlanningDeposit } from '../../services/types';
import { PlanejamentosView } from './PlanejamentosView';

function formatBalance(value: number | string | undefined): string {
  if (value === undefined || value === null) return '0,00';
  const n = typeof value === 'string' ? parseFloat(value) : value;
  return Number.isNaN(n) ? '0,00' : n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  } catch {
    return iso;
  }
}

function toNumber(v: number | string | undefined | null): number {
  if (v === undefined || v === null) return 0;
  const n = typeof v === 'string' ? parseFloat(v) : v;
  return Number.isFinite(n) ? n : 0;
}

export function PlanejamentosController(): JSX.Element {
  const { user } = useAuth();
  const [plannings, setPlannings] = useState<Planning[]>([]);
  const [depositsByPlanningId, setDepositsByPlanningId] = useState<Record<number, PlanningDeposit[]>>({});
  const [banks, setBanks] = useState<{ id: number; name: string }[]>([]);
  const [balance, setBalance] = useState<number>(0);
  const [monthlySurplus, setMonthlySurplus] = useState<number>(0);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formName, setFormName] = useState('');
  const [formTarget, setFormTarget] = useState('');
  const [formMonths, setFormMonths] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [depositModalPlanningId, setDepositModalPlanningId] = useState<number | null>(null);
  const [depositAmount, setDepositAmount] = useState('');
  const [depositBankId, setDepositBankId] = useState('');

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
      return list;
    } catch {
      setPlannings([]);
      return [];
    }
  }, []);

  const loadBanks = useCallback(async () => {
    try {
      const list = await banksService.getBanks();
      setBanks(list.map((b) => ({ id: b.id, name: b.name })));
    } catch {
      setBanks([]);
    }
  }, []);

  const loadDepositsForPlannings = useCallback(async (planningIds: number[]) => {
    if (planningIds.length === 0) {
      setDepositsByPlanningId({});
      return;
    }
    const results = await Promise.all(planningIds.map((id) => planningsService.getDeposits(id)));
    const next: Record<number, PlanningDeposit[]> = {};
    planningIds.forEach((id, i) => {
      next[id] = results[i] ?? [];
    });
    setDepositsByPlanningId(next);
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
    loadBanks();
  }, [loadBanks]);
  useEffect(() => {
    let mounted = true;
    loadPlannings().then(async (list) => {
      if (mounted && list.length > 0) {
        await loadDepositsForPlannings(list.map((p) => p.id));
        planningsService.checkReminders().then(() => {
          window.dispatchEvent(new CustomEvent('notifications-updated'));
        });
      }
    });
    return () => { mounted = false; };
  }, [loadPlannings, loadDepositsForPlannings]);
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
      const list = await loadPlannings();
      if (list.length > 0) await loadDepositsForPlannings(list.map((p) => p.id));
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
      const list = await loadPlannings();
      if (list.length > 0) await loadDepositsForPlannings(list.map((p) => p.id));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao excluir.');
    }
  }

  function openDepositModal(planningId: number) {
    setError('');
    setSuccess('');
    setDepositModalPlanningId(planningId);
    setDepositAmount('');
    setDepositBankId(banks.length > 0 ? String(banks[0].id) : '');
  }

  function closeDepositModal() {
    setDepositModalPlanningId(null);
    setDepositAmount('');
    setDepositBankId('');
  }

  async function handleDepositSubmit(e: FormEvent) {
    e.preventDefault();
    if (depositModalPlanningId == null) return;
    setError('');
    setSuccess('');
    const value = parseFloat(depositAmount.replace(',', '.'));
    if (!Number.isFinite(value) || value <= 0) {
      setError('Informe um valor válido.');
      return;
    }
    const bankId = depositBankId === '' ? 0 : parseInt(depositBankId, 10);
    if (!banks.some((b) => b.id === bankId)) {
      setError('Selecione a conta onde está o dinheiro.');
      return;
    }
    try {
      await planningsService.addDeposit(depositModalPlanningId, { amount: value, bank_id: bankId });
      setSuccess('Valor alocado à reserva.');
      closeDepositModal();
      await loadDepositsForPlannings([depositModalPlanningId]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao alocar.');
    }
  }

  async function handleRemoveDeposit(planningId: number, depositId: number) {
    setError('');
    setSuccess('');
    try {
      await planningsService.removeDeposit(planningId, depositId);
      setSuccess('Depósito removido da reserva.');
      await loadDepositsForPlannings([planningId]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao remover.');
    }
  }

  async function handleNotifyToggle(planningId: number, enabled: boolean) {
    setError('');
    setSuccess('');
    try {
      await planningsService.update(planningId, { notify_when_has_amount: enabled });
      setPlannings((prev) => prev.map((p) => (p.id === planningId ? { ...p, notify_when_has_amount: enabled } : p)));
      if (enabled) {
        await planningsService.checkReminders();
        window.dispatchEvent(new CustomEvent('notifications-updated'));
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro ao ativar notificação.');
    }
  }

  return (
    <PlanejamentosView
      plannings={plannings}
      depositsByPlanningId={depositsByPlanningId}
      banks={banks}
      balance={balance}
      monthlySurplus={monthlySurplus}
      formatBalance={formatBalance}
      formatDate={formatDate}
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
      depositModalPlanningId={depositModalPlanningId}
      depositAmount={depositAmount}
      depositBankId={depositBankId}
      onDepositAmountChange={setDepositAmount}
      onDepositBankIdChange={setDepositBankId}
      onOpenDeposit={openDepositModal}
      onCloseDepositModal={closeDepositModal}
      onDepositSubmit={handleDepositSubmit}
      onRemoveDeposit={handleRemoveDeposit}
      onNotifyToggle={handleNotifyToggle}
    />
  );
}
