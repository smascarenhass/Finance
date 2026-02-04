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

export function RegisterView(props: RegisterViewProps): JSX.Element {
  const { name, email, password, error, onNameChange, onEmailChange, onPasswordChange, onSubmit } = props;

  return (
    <div className="app-page">
      <div className="app-card">
        <h1 className="app-title">Criar conta</h1>
        <p className="app-subtitle">Preencha os dados para se cadastrar.</p>

        <form onSubmit={onSubmit}>
          {error && <p className="app-error">{error}</p>}
          <div className="app-field">
            <label className="app-label" htmlFor="reg-name">Nome</label>
            <input
              id="reg-name"
              type="text"
              className="app-input"
              value={name}
              onChange={(e) => onNameChange(e.target.value)}
              required
              autoComplete="name"
              placeholder="Seu nome"
            />
          </div>
          <div className="app-field">
            <label className="app-label" htmlFor="reg-email">Email</label>
            <input
              id="reg-email"
              type="email"
              className="app-input"
              value={email}
              onChange={(e) => onEmailChange(e.target.value)}
              required
              autoComplete="email"
              placeholder="seu@email.com"
            />
          </div>
          <div className="app-field">
            <label className="app-label" htmlFor="reg-password">Senha</label>
            <input
              id="reg-password"
              type="password"
              className="app-input"
              value={password}
              onChange={(e) => onPasswordChange(e.target.value)}
              required
              autoComplete="new-password"
              placeholder="••••••••"
            />
          </div>
          <button type="submit" className="app-btn app-btn--primary">
            Cadastrar
          </button>
        </form>

        <p className="app-divider">ou</p>
        <Link to="/login" className="app-btn app-btn--ghost" style={{ display: 'block', textAlign: 'center' }}>
          Já tenho conta
        </Link>
      </div>
    </div>
  );
}
