import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../AuthContext';
import { authService } from '../../services';
import { RegisterView } from './RegisterView';

export function RegisterController(): JSX.Element {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [salaryAmount, setSalaryAmount] = useState('');
  const [salaryDay, setSalaryDay] = useState('');
  const [error, setError] = useState('');
  const { register, refreshUser } = useAuth();
  const navigate = useNavigate();

  async function handleSubmitStep1(e: FormEvent) {
    e.preventDefault();
    setError('');
    try {
      await register(name, email, password);
      setStep(2);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao cadastrar');
    }
  }

  function handleSkipStep2() {
    setError('');
    setStep(3);
  }

  async function handleSubmitStep2(e: FormEvent) {
    e.preventDefault();
    setError('');
    const amountNum = salaryAmount.trim() === '' ? null : parseFloat(salaryAmount.replace(',', '.'));
    const dayNum = salaryDay.trim() === '' ? null : parseInt(salaryDay, 10);
    const hasSalary = Number.isFinite(amountNum) && amountNum != null && amountNum > 0;
    const hasDay = Number.isInteger(dayNum) && dayNum != null && dayNum >= 1 && dayNum <= 31;
    try {
      if (hasSalary || hasDay) {
        const updates: { salary_amount?: number; salary_day?: number } = {};
        if (hasSalary) updates.salary_amount = amountNum!;
        if (hasDay) updates.salary_day = dayNum!;
        await authService.updateProfile(updates);
        await refreshUser();
      }
      setStep(3);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar');
    }
  }

  function handleFinish() {
    navigate('/');
  }

  return (
    <RegisterView
      step={step}
      name={name}
      email={email}
      password={password}
      onNameChange={setName}
      onEmailChange={setEmail}
      onPasswordChange={setPassword}
      onSubmitStep1={handleSubmitStep1}
      salaryAmount={salaryAmount}
      salaryDay={salaryDay}
      onSalaryAmountChange={setSalaryAmount}
      onSalaryDayChange={setSalaryDay}
      onSubmitStep2={handleSubmitStep2}
      onFinish={handleFinish}
      error={error}
    />
  );
}
