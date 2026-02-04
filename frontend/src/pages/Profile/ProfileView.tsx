import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';

export type ProfileViewProps = {
  name: string;
  email: string;
  balanceFormatted: string;
  error: string;
  success: string;
  loading: boolean;
  onNameChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  onSubmit: (e: FormEvent) => void;
};

const inputClasses =
  'w-full px-3.5 py-2.5 text-base border border-slate-200 rounded-lg bg-white text-slate-800 placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition-colors';
const labelClasses = 'block text-sm font-medium text-slate-800 mb-1.5';
const fieldClasses = 'mb-5';

export function ProfileView(props: ProfileViewProps): JSX.Element {
  const {
    name,
    email,
    balanceFormatted,
    error,
    success,
    loading,
    onNameChange,
    onEmailChange,
    onSubmit,
  } = props;

  return (
    <div className="max-w-[520px] w-full mx-auto p-8">
      <header className="flex items-center justify-between flex-wrap gap-4 mb-8">
        <h1 className="text-2xl font-semibold text-slate-800 m-0">Perfil</h1>
        <Link
          to="/"
          className="py-2.5 px-5 text-slate-500 hover:text-sky-500 font-medium rounded-lg transition-colors"
        >
          Voltar
        </Link>
      </header>

      <div className="bg-white rounded-xl shadow-md p-8 border border-slate-200">
        <form onSubmit={onSubmit}>
          {error && (
            <p className="text-sm text-red-600 mb-4 py-2" role="alert">
              {error}
            </p>
          )}
          {success && (
            <p className="text-sm text-green-600 mb-4 py-2" role="status">
              {success}
            </p>
          )}

          <div className={fieldClasses}>
            <label className={labelClasses} htmlFor="profile-name">
              Nome
            </label>
            <input
              id="profile-name"
              type="text"
              className={inputClasses}
              value={name}
              onChange={(e) => onNameChange(e.target.value)}
              required
              autoComplete="name"
              placeholder="Seu nome"
            />
          </div>
          <div className={fieldClasses}>
            <label className={labelClasses} htmlFor="profile-email">
              Email
            </label>
            <input
              id="profile-email"
              type="email"
              className={inputClasses}
              value={email}
              onChange={(e) => onEmailChange(e.target.value)}
              required
              autoComplete="email"
              placeholder="seu@email.com"
            />
          </div>
          <div className="mb-6">
            <span className={labelClasses}>Saldo</span>
            <p className="m-0 text-slate-800 font-medium">R$ {balanceFormatted}</p>
            <p className="text-xs text-slate-500 mt-1">Alterações de saldo são feitas na página inicial.</p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center py-2.5 px-5 text-[0.9375rem] font-medium rounded-lg bg-sky-500 text-white w-full border-0 cursor-pointer hover:bg-sky-600 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Salvando...' : 'Salvar alterações'}
          </button>
        </form>
      </div>
    </div>
  );
}
