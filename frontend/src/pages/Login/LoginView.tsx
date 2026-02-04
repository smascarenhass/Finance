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
    <div style={{ maxWidth: 320, margin: '2rem auto', padding: 16 }}>
      <h1>Entrar</h1>
      <form onSubmit={onSubmit}>
        {error && <p style={{ color: 'red' }}>{error}</p>}
        <div style={{ marginBottom: 8 }}>
          <label>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => onEmailChange(e.target.value)}
            required
            style={{ display: 'block', width: '100%', padding: 8 }}
          />
        </div>
        <div style={{ marginBottom: 8 }}>
          <label>Senha</label>
          <input
            type="password"
            value={password}
            onChange={(e) => onPasswordChange(e.target.value)}
            required
            style={{ display: 'block', width: '100%', padding: 8 }}
          />
        </div>
        <button type="submit" style={{ padding: '8px 16px', marginRight: 8 }}>Entrar</button>
        <Link to="/register">Criar conta</Link>
      </form>
    </div>
  );
}
