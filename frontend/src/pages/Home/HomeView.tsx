import type { FormEvent } from 'react';

export type HomeViewProps = {
  userName: string;
  userEmail: string;
  balance: number | string;
  addAmount: string;
  removeAmount: string;
  error: string;
  onAddAmountChange: (value: string) => void;
  onRemoveAmountChange: (value: string) => void;
  onAddSubmit: (e: FormEvent) => void;
  onRemoveSubmit: (e: FormEvent) => void;
  onLogout: () => void;
  formatBalance: (value: number | string | undefined) => string;
};

export function HomeView(props: HomeViewProps): JSX.Element {
  const {
    userName,
    userEmail,
    balance,
    addAmount,
    removeAmount,
    error,
    onAddAmountChange,
    onRemoveAmountChange,
    onAddSubmit,
    onRemoveSubmit,
    onLogout,
    formatBalance,
  } = props;

  return (
    <div style={{ maxWidth: 600, margin: '2rem auto', padding: 16 }}>
      <h1>Home</h1>
      <p>Olá, <strong>{userName}</strong> ({userEmail}).</p>

      <section style={{ marginTop: 24, marginBottom: 24 }}>
        <h2 style={{ fontSize: '1.1rem', marginBottom: 8 }}>Saldo</h2>
        <p style={{ fontSize: '1.5rem', fontWeight: 700 }}>R$ {formatBalance(balance)}</p>
      </section>

      {error && <p style={{ color: 'red', marginBottom: 8 }}>{error}</p>}

      <section style={{ marginBottom: 24 }}>
        <h3 style={{ fontSize: '1rem', marginBottom: 8 }}>Adicionar dinheiro</h3>
        <form onSubmit={onAddSubmit} style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            type="text"
            inputMode="decimal"
            placeholder="0,00"
            value={addAmount}
            onChange={(e) => onAddAmountChange(e.target.value)}
            style={{ width: 120, padding: 8 }}
          />
          <button type="submit">Adicionar</button>
        </form>
      </section>

      <section style={{ marginBottom: 24 }}>
        <h3 style={{ fontSize: '1rem', marginBottom: 8 }}>Remover dinheiro</h3>
        <form onSubmit={onRemoveSubmit} style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            type="text"
            inputMode="decimal"
            placeholder="0,00"
            value={removeAmount}
            onChange={(e) => onRemoveAmountChange(e.target.value)}
            style={{ width: 120, padding: 8 }}
          />
          <button type="submit">Remover</button>
        </form>
      </section>

      <button type="button" onClick={onLogout}>Sair</button>
    </div>
  );
}
