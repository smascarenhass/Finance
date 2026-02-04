import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { balanceService } from '../services';

function formatBalance(value: number | string | undefined): string {
  if (value === undefined || value === null) return '0,00';
  const n = typeof value === 'string' ? parseFloat(value) : value;
  return Number.isNaN(n) ? '0,00' : n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function Home(): JSX.Element {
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
    <div style={{ maxWidth: 600, margin: '2rem auto', padding: 16 }}>
      <h1>Home</h1>
      <p>Olá, <strong>{user?.name}</strong> ({user?.email}).</p>

      <section style={{ marginTop: 24, marginBottom: 24 }}>
        <h2 style={{ fontSize: '1.1rem', marginBottom: 8 }}>Saldo</h2>
        <p style={{ fontSize: '1.5rem', fontWeight: 700 }}>R$ {formatBalance(balance)}</p>
      </section>

      {error && <p style={{ color: 'red', marginBottom: 8 }}>{error}</p>}

      <section style={{ marginBottom: 24 }}>
        <h3 style={{ fontSize: '1rem', marginBottom: 8 }}>Adicionar dinheiro</h3>
        <form onSubmit={handleAdd} style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            type="text"
            inputMode="decimal"
            placeholder="0,00"
            value={addAmount}
            onChange={(e) => setAddAmount(e.target.value)}
            style={{ width: 120, padding: 8 }}
          />
          <button type="submit">Adicionar</button>
        </form>
      </section>

      <section style={{ marginBottom: 24 }}>
        <h3 style={{ fontSize: '1rem', marginBottom: 8 }}>Remover dinheiro</h3>
        <form onSubmit={handleRemove} style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            type="text"
            inputMode="decimal"
            placeholder="0,00"
            value={removeAmount}
            onChange={(e) => setRemoveAmount(e.target.value)}
            style={{ width: 120, padding: 8 }}
          />
          <button type="submit">Remover</button>
        </form>
      </section>

      <button type="button" onClick={handleLogout}>Sair</button>
    </div>
  );
}
