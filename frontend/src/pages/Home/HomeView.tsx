import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';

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

const inputClasses =
  'w-full px-3.5 py-2.5 text-base border border-slate-200 rounded-lg bg-white text-slate-800 placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition-colors';
const btnPrimary =
  'inline-flex items-center justify-center py-2.5 px-5 text-[0.9375rem] font-medium rounded-lg bg-sky-500 text-white border-0 cursor-pointer hover:bg-sky-600 transition-colors';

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
    <div className="max-w-[520px] w-full mx-auto p-8">
      <header className="flex items-center justify-between flex-wrap gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-slate-800 m-0">Finance</h1>
          <p className="text-[0.9375rem] text-slate-500 mt-0">
            Olá,{' '}
            <Link to="/profile" className="text-sky-500 hover:text-sky-600 font-semibold no-underline hover:underline">
              {userName}
            </Link>{' '}
            · {userEmail}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/profile"
            className="py-2.5 px-5 text-slate-500 hover:text-sky-500 font-medium rounded-lg transition-colors"
          >
            Perfil
          </Link>
          <button
            type="button"
            className="py-2.5 px-5 text-slate-500 hover:text-sky-500 bg-transparent font-medium rounded-lg cursor-pointer border-0 transition-colors"
            onClick={onLogout}
          >
            Sair
          </button>
        </div>
      </header>

      <section className="bg-white rounded-xl p-6 mb-6 border border-slate-200 shadow-sm">
        <p className="text-sm text-slate-500 mb-1">Saldo disponível</p>
        <p className="text-3xl font-bold text-slate-800 m-0">R$ {formatBalance(balance)}</p>
      </section>

      {error && (
        <p className="text-sm text-red-600 mb-4 py-2" role="alert">
          {error}
        </p>
      )}

      <section className="bg-white rounded-xl p-5 mb-5 border border-slate-200 shadow-sm">
        <h3 className="m-0 mb-3 text-[0.9375rem] font-semibold text-slate-800">Adicionar dinheiro</h3>
        <form onSubmit={onAddSubmit} className="flex gap-3 items-center flex-wrap">
          <input
            type="text"
            inputMode="decimal"
            className={`${inputClasses} w-[120px] flex-shrink-0`}
            placeholder="0,00"
            value={addAmount}
            onChange={(e) => onAddAmountChange(e.target.value)}
          />
          <button type="submit" className={btnPrimary}>
            Adicionar
          </button>
        </form>
      </section>

      <section className="bg-white rounded-xl p-5 mb-5 border border-slate-200 shadow-sm">
        <h3 className="m-0 mb-3 text-[0.9375rem] font-semibold text-slate-800">Remover dinheiro</h3>
        <form onSubmit={onRemoveSubmit} className="flex gap-3 items-center flex-wrap">
          <input
            type="text"
            inputMode="decimal"
            className={`${inputClasses} w-[120px] flex-shrink-0`}
            placeholder="0,00"
            value={removeAmount}
            onChange={(e) => onRemoveAmountChange(e.target.value)}
          />
          <button type="submit" className={btnPrimary}>
            Remover
          </button>
        </form>
      </section>
    </div>
  );
}
