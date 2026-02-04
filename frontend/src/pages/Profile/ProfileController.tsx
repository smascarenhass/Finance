import { useEffect, useState, type FormEvent } from 'react';
import { useAuth } from '../../AuthContext';
import { authService } from '../../services';
import { ProfileView } from './ProfileView';

function formatBalance(value: number | string | undefined): string {
  if (value === undefined || value === null) return '0,00';
  const n = typeof value === 'string' ? parseFloat(value) : value;
  return Number.isNaN(n) ? '0,00' : n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function ProfileController(): JSX.Element {
  const { user, refreshUser } = useAuth();
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
    }
  }, [user]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      await authService.updateProfile({ name, email });
      await refreshUser();
      setSuccess('Dados atualizados com sucesso.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <ProfileView
      name={name}
      email={email}
      balanceFormatted={formatBalance(user?.balance)}
      error={error}
      success={success}
      loading={loading}
      onNameChange={setName}
      onEmailChange={setEmail}
      onSubmit={handleSubmit}
    />
  );
}
