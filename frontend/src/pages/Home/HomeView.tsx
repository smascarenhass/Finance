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
    <div className="app-home">
      <header className="app-home__header">
        <div>
          <h1 className="app-title" style={{ margin: 0 }}>Finance</h1>
          <p className="app-home__user">Olá, <strong>{userName}</strong> · {userEmail}</p>
        </div>
        <button type="button" className="app-btn app-btn--ghost" onClick={onLogout}>
          Sair
        </button>
      </header>

      <section className="app-balance-card">
        <p className="app-balance-label">Saldo disponível</p>
        <p className="app-balance-value">R$ {formatBalance(balance)}</p>
      </section>

      {error && <p className="app-error">{error}</p>}

      <section className="app-actions-card">
        <h3>Adicionar dinheiro</h3>
        <form onSubmit={onAddSubmit} className="app-actions-row">
          <input
            type="text"
            inputMode="decimal"
            className="app-input"
            placeholder="0,00"
            value={addAmount}
            onChange={(e) => onAddAmountChange(e.target.value)}
          />
          <button type="submit" className="app-btn app-btn--primary">
            Adicionar
          </button>
        </form>
      </section>

      <section className="app-actions-card">
        <h3>Remover dinheiro</h3>
        <form onSubmit={onRemoveSubmit} className="app-actions-row">
          <input
            type="text"
            inputMode="decimal"
            className="app-input"
            placeholder="0,00"
            value={removeAmount}
            onChange={(e) => onRemoveAmountChange(e.target.value)}
          />
          <button type="submit" className="app-btn app-btn--primary">
            Remover
          </button>
        </form>
      </section>
    </div>
  );
}
