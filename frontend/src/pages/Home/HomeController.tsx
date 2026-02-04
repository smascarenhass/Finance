import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../AuthContext';
import { balanceService } from '../../services';
import { HomeView } from './HomeView';

function formatBalance(value: number | string | undefined): string {
  if (value === undefined || value === null) return '0,00';
  const n = typeof value === 'string' ? parseFloat(value) : value;
  return Number.isNaN(n) ? '0,00' : n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function HomeController(): JSX.Element {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [balance, setBalance] = useState<number | string>(user?.balance ?? 0);
  const [addAmount, setAddAmount] = useState('');
  const [removeAmount, setRemoveAmount] = useState('');
  const [error, setError] = useState('');

  const loadBalance = useCallback(async () => {
    try {
      const res = await balanceService.getBalance();
      setBalance(res.balance);
    } catch {
      setBalance(0);
    }
  }, []);

  useEffect(() => {
    loadBalance();
  }, [loadBalance]);

  async function handleAdd(e: FormEvent) {
    e.preventDefault();
    setError('');
    const value = parseFloat(addAmount.replace(',', '.'));
    if (!Number.isFinite(value) || value <= 0) {
      setError('Informe um valor válido.');
      return;
    }
    try {
      const res = await balanceService.addBalance(value);
      setBalance(res.balance);
      setAddAmount('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao adicionar.');
    }
  }

  async function handleRemove(e: FormEvent) {
    e.preventDefault();
    setError('');
    const value = parseFloat(removeAmount.replace(',', '.'));
    if (!Number.isFinite(value) || value <= 0) {
      setError('Informe um valor válido.');
      return;
    }
    try {
      const res = await balanceService.removeBalance(value);
      setBalance(res.balance);
      setRemoveAmount('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao remover.');
    }
  }

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <HomeView
      userName={user?.name ?? ''}
      userEmail={user?.email ?? ''}
      balance={balance}
      addAmount={addAmount}
      removeAmount={removeAmount}
      error={error}
      onAddAmountChange={setAddAmount}
      onRemoveAmountChange={setRemoveAmount}
      onAddSubmit={handleAdd}
      onRemoveSubmit={handleRemove}
      onLogout={handleLogout}
      formatBalance={formatBalance}
    />
  );
}
