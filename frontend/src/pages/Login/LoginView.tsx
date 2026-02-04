import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';

export type LoginViewProps = {
  email: string;
  password: string;
  error: string;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onSubmit: (e: FormEvent) => void;
};

export function LoginView(props: LoginViewProps): JSX.Element {
  const { email, password, error, onEmailChange, onPasswordChange, onSubmit } = props;

  return (
    <div className="app-page">
      <div className="app-card">
        <h1 className="app-title">Entrar</h1>
        <p className="app-subtitle">Use seu email e senha para acessar.</p>

        <form onSubmit={onSubmit}>
          {error && <p className="app-error">{error}</p>}
          <div className="app-field">
            <label className="app-label" htmlFor="login-email">Email</label>
            <input
              id="login-email"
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
            <label className="app-label" htmlFor="login-password">Senha</label>
            <input
              id="login-password"
              type="password"
              className="app-input"
              value={password}
              onChange={(e) => onPasswordChange(e.target.value)}
              required
              autoComplete="current-password"
              placeholder="••••••••"
            />
          </div>
          <button type="submit" className="app-btn app-btn--primary">
            Entrar
          </button>
        </form>

        <p className="app-divider">ou</p>
        <Link to="/register" className="app-btn app-btn--ghost" style={{ display: 'block', textAlign: 'center' }}>
          Criar conta
        </Link>
      </div>
    </div>
  );
}
