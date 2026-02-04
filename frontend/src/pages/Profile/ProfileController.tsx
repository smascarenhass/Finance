import { useEffect, useState, type FormEvent } from 'react';
import { useAuth } from '../../AuthContext';
import { authService } from '../../services';
import { ProfileView } from './ProfileView';

function formatBalance(value: number | string | undefined): string {
  if (value === undefined || value === null) return '0,00';
  const n = typeof value === 'string' ? parseFloat(value) : value;
  return Number.isNaN(n) ? '0,00' : n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatSalary(value: number | string | undefined | null): string {
  if (value === undefined || value === null) return '';
  const n = typeof value === 'string' ? parseFloat(value) : value;
  return Number.isNaN(n) ? '' : n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function ProfileController(): JSX.Element {
  const { user, refreshUser } = useAuth();
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [salaryAmount, setSalaryAmount] = useState(
    user?.salary_amount != null ? formatSalary(user.salary_amount) : ''
  );
  const [salaryDay, setSalaryDay] = useState(
    user?.salary_day != null ? String(user.salary_day) : ''
  );
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
      setSalaryAmount(user.salary_amount != null ? formatSalary(user.salary_amount) : '');
      setSalaryDay(user.salary_day != null ? String(user.salary_day) : '');
    }
  }, [user]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const salaryAmountNum =
        salaryAmount.trim() === '' ? null : parseFloat(salaryAmount.replace(',', '.'));
      const salaryDayNum =
        salaryDay.trim() === '' ? null : Math.min(31, Math.max(1, parseInt(salaryDay, 10)));
      await authService.updateProfile({
        name,
        email,
        salary_amount: salaryAmountNum != null && !Number.isNaN(salaryAmountNum) ? salaryAmountNum : null,
        salary_day: salaryDayNum != null && !Number.isNaN(salaryDayNum) ? salaryDayNum : null,
      });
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
      salaryAmount={salaryAmount}
      salaryDay={salaryDay}
      balanceFormatted={formatBalance(user?.balance)}
      error={error}
      success={success}
      loading={loading}
      onNameChange={setName}
      onEmailChange={setEmail}
      onSalaryAmountChange={setSalaryAmount}
      onSalaryDayChange={setSalaryDay}
      onSubmit={handleSubmit}
    />
  );
}
