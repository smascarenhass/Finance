import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../AuthContext';
import { authService, cardsService } from '../../services';
import { RegisterView } from './RegisterView';

function parseDay(val: string): number {
  const dayPart = val.includes('/') ? val.split('/')[0] : val;
  const n = parseInt(dayPart.replace(/\D/g, ''), 10);
  if (!Number.isInteger(n) || n < 1 || n > 31) return 1;
  return n;
}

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

  const [isCardModalOpen, setIsCardModalOpen] = useState(false);
  const [cardFormName, setCardFormName] = useState('');
  const [cardFormDueDay, setCardFormDueDay] = useState('');
  const [cardFormClosingDay, setCardFormClosingDay] = useState('');
  const [cardFormLimit, setCardFormLimit] = useState('');
  const [cardFormInvoiceAmount, setCardFormInvoiceAmount] = useState('');
  const [cardError, setCardError] = useState('');

  /** Etapa 1: só avança, não cria conta ainda. */
  function handleSubmitStep1(e: FormEvent) {
    e.preventDefault();
    setError('');
    setStep(2);
  }

  /** Etapa 2: cria a conta, atualiza perfil se tiver salário, avança para etapa 3 (já logado). */
  async function handleSubmitStep2(e: FormEvent) {
    e.preventDefault();
    setError('');
    try {
      await register(name, email, password);
      const amountNum = salaryAmount.trim() === '' ? null : parseFloat(salaryAmount.replace(',', '.'));
      const dayNum = salaryDay.trim() === '' ? null : parseInt(salaryDay, 10);
      const hasSalary = Number.isFinite(amountNum) && amountNum != null && amountNum > 0;
      const hasDay = Number.isInteger(dayNum) && dayNum != null && dayNum >= 1 && dayNum <= 31;
      if (hasSalary || hasDay) {
        const updates: { salary_amount?: number; salary_day?: number } = {};
        if (hasSalary) updates.salary_amount = amountNum!;
        if (hasDay) updates.salary_day = dayNum!;
        await authService.updateProfile(updates);
        await refreshUser();
      }
      setStep(3);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar conta');
    }
  }

  /** Etapa 3: só navega (conta já foi criada na etapa 2). */
  function handleFinish() {
    navigate('/');
  }

  function openCardModal() {
    setCardFormName('');
    setCardFormDueDay('');
    setCardFormClosingDay('');
    setCardFormLimit('');
    setCardFormInvoiceAmount('');
    setCardError('');
    setIsCardModalOpen(true);
  }

  function closeCardModal() {
    setIsCardModalOpen(false);
    setCardError('');
  }

  async function handleSubmitCard(e: FormEvent) {
    e.preventDefault();
    setCardError('');
    const dueDay = parseDay(cardFormDueDay);
    const closingDay = parseDay(cardFormClosingDay);
    const limitNum = cardFormLimit.trim() === '' ? 0 : parseFloat(cardFormLimit.replace(',', '.'));
    if (!Number.isFinite(limitNum) || limitNum < 0) {
      setCardError('Informe um limite válido.');
      return;
    }
    const invoiceNum = cardFormInvoiceAmount.trim() === '' ? 0 : parseFloat(cardFormInvoiceAmount.replace(',', '.'));
    if (!Number.isFinite(invoiceNum) || invoiceNum < 0) {
      setCardError('Valor da fatura deve ser um número não negativo.');
      return;
    }
    try {
      await cardsService.createCard({
        name: cardFormName.trim(),
        due_day: dueDay,
        closing_day: closingDay,
        limit: limitNum,
        invoice_amount: invoiceNum,
      });
      closeCardModal();
    } catch (err) {
      setCardError(err instanceof Error ? err.message : 'Erro ao salvar.');
    }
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
      isCardModalOpen={isCardModalOpen}
      onOpenCardModal={openCardModal}
      onCloseCardModal={closeCardModal}
      cardFormName={cardFormName}
      cardFormDueDay={cardFormDueDay}
      cardFormClosingDay={cardFormClosingDay}
      cardFormLimit={cardFormLimit}
      cardFormInvoiceAmount={cardFormInvoiceAmount}
      onCardFormNameChange={setCardFormName}
      onCardFormDueDayChange={setCardFormDueDay}
      onCardFormClosingDayChange={setCardFormClosingDay}
      onCardFormLimitChange={setCardFormLimit}
      onCardFormInvoiceAmountChange={setCardFormInvoiceAmount}
      onSubmitCard={handleSubmitCard}
      cardError={cardError}
    />
  );
}
