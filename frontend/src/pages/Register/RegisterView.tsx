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
    <div style={{ maxWidth: 320, margin: '2rem auto', padding: 16 }}>
      <h1>Criar conta</h1>
      <form onSubmit={onSubmit}>
        {error && <p style={{ color: 'red' }}>{error}</p>}
        <div style={{ marginBottom: 8 }}>
          <label>Nome</label>
          <input
            type="text"
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            required
            style={{ display: 'block', width: '100%', padding: 8 }}
          />
        </div>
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
        <button type="submit" style={{ padding: '8px 16px', marginRight: 8 }}>Cadastrar</button>
        <Link to="/login">Já tenho conta</Link>
      </form>
    </div>
  );
}
