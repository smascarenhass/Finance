import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';

export type RegisterViewProps = {
  name: string;
  email: string;
  password: string;
  error: string;
  onNameChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onSubmit: (e: FormEvent) => void;
};

const inputClasses =
  'w-full px-3.5 py-2.5 text-base border border-slate-200 rounded-lg bg-white text-slate-800 placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition-colors';
const labelClasses = 'block text-sm font-medium text-slate-800 mb-1.5';
const fieldClasses = 'mb-5';

export function RegisterView(props: RegisterViewProps): JSX.Element {
  const { name, email, password, error, onNameChange, onEmailChange, onPasswordChange, onSubmit } = props;

  return (
    <div className="min-h-screen p-8 flex flex-col items-center justify-center">
      <div className="w-full max-w-[400px] bg-white rounded-xl shadow-md p-8 border border-slate-200">
        <h1 className="text-2xl font-semibold text-slate-800 mt-0 mb-1">Criar conta</h1>
        <p className="text-slate-500 text-[0.9375rem] mb-6">Preencha os dados para se cadastrar.</p>

        <form onSubmit={onSubmit}>
          {error && (
            <p className="text-sm text-red-600 mb-4 py-2" role="alert">
              {error}
            </p>
          )}
          <div className={fieldClasses}>
            <label className={labelClasses} htmlFor="reg-name">
              Nome
            </label>
            <input
              id="reg-name"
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
            <label className={labelClasses} htmlFor="reg-email">
              Email
            </label>
            <input
              id="reg-email"
              type="email"
              className={inputClasses}
              value={email}
              onChange={(e) => onEmailChange(e.target.value)}
              required
              autoComplete="email"
              placeholder="seu@email.com"
            />
          </div>
          <div className={fieldClasses}>
            <label className={labelClasses} htmlFor="reg-password">
              Senha
            </label>
            <input
              id="reg-password"
              type="password"
              className={inputClasses}
              value={password}
              onChange={(e) => onPasswordChange(e.target.value)}
              required
              autoComplete="new-password"
              placeholder="••••••••"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center py-2.5 px-5 text-[0.9375rem] font-medium rounded-lg bg-sky-500 text-white w-full mt-2 border-0 cursor-pointer hover:bg-sky-600 transition-colors"
          >
            Cadastrar
          </button>
        </form>

        <p className="text-center my-5 text-sm text-slate-500">ou</p>
        <Link
          to="/login"
          className="block text-center py-2.5 px-5 text-slate-500 hover:text-sky-500 bg-transparent font-medium rounded-lg transition-colors"
        >
          Já tenho conta
        </Link>
      </div>
    </div>
  );
}
