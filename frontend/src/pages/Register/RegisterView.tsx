import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { CardForm, Modal } from '../../components';

export type RegisterViewProps = {
  step: 1 | 2 | 3;
  // Etapa 1 – Login
  name: string;
  email: string;
  password: string;
  onNameChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onSubmitStep1: (e: FormEvent) => void;
  // Etapa 2 – Financeiro
  salaryAmount: string;
  salaryDay: string;
  onSalaryAmountChange: (value: string) => void;
  onSalaryDayChange: (value: string) => void;
  onSubmitStep2: (e: FormEvent) => void;
  // Etapa 3 – Cartões (opcional)
  onFinish: () => void;
  isCardModalOpen: boolean;
  onOpenCardModal: () => void;
  onCloseCardModal: () => void;
  cardFormName: string;
  cardFormDueDay: string;
  cardFormClosingDay: string;
  cardFormLimit: string;
  cardFormInvoiceAmount: string;
  onCardFormNameChange: (value: string) => void;
  onCardFormDueDayChange: (value: string) => void;
  onCardFormClosingDayChange: (value: string) => void;
  onCardFormLimitChange: (value: string) => void;
  onCardFormInvoiceAmountChange: (value: string) => void;
  onSubmitCard: (e: FormEvent) => void;
  cardError: string;
  // Comum
  error: string;
};

const inputClasses =
  'w-full px-3.5 py-2.5 text-base border border-slate-200 rounded-lg bg-white text-slate-800 placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition-colors';
const labelClasses = 'block text-sm font-medium text-slate-800 mb-1.5';
const fieldClasses = 'mb-5';
const btnPrimary =
  'inline-flex items-center justify-center py-2.5 px-5 text-[0.9375rem] font-medium rounded-lg bg-sky-500 text-white border-0 cursor-pointer hover:bg-sky-600 transition-colors';

function StepIndicator({ step }: { step: 1 | 2 | 3 }): JSX.Element {
  return (
    <div className="flex justify-center gap-2 mb-6">
      {[1, 2, 3].map((s) => (
        <span
          key={s}
          className={`h-2 w-8 rounded-full transition-colors ${
            s === step ? 'bg-sky-500' : s < step ? 'bg-sky-300' : 'bg-slate-200'
          }`}
          aria-hidden
        />
      ))}
    </div>
  );
}

const btnPrimaryModal =
  'inline-flex items-center justify-center py-2.5 px-5 text-[0.9375rem] font-medium rounded-lg bg-sky-500 text-white border-0 cursor-pointer hover:bg-sky-600 transition-colors';

export function RegisterView(props: RegisterViewProps): JSX.Element {
  const {
    step,
    name,
    email,
    password,
    onNameChange,
    onEmailChange,
    onPasswordChange,
    onSubmitStep1,
    salaryAmount,
    salaryDay,
    onSalaryAmountChange,
    onSalaryDayChange,
    onSubmitStep2,
    onFinish,
    isCardModalOpen,
    onOpenCardModal,
    onCloseCardModal,
    cardFormName,
    cardFormDueDay,
    cardFormClosingDay,
    cardFormLimit,
    cardFormInvoiceAmount,
    onCardFormNameChange,
    onCardFormDueDayChange,
    onCardFormClosingDayChange,
    onCardFormLimitChange,
    onCardFormInvoiceAmountChange,
    onSubmitCard,
    cardError,
    error,
  } = props;

  return (
    <div className="min-h-screen p-8 flex flex-col items-center justify-center">
      <div className="w-full max-w-[400px] bg-white rounded-xl shadow-md p-8 border border-slate-200">
        <h1 className="text-2xl font-semibold text-slate-800 mt-0 mb-1 text-center">
          {step === 1 && 'Criar conta'}
          {step === 2 && 'Informações financeiras'}
          {step === 3 && 'Tudo pronto'}
        </h1>
        <StepIndicator step={step} />

        {error && (
          <p className="text-sm text-red-600 mb-4 py-2" role="alert">
            {error}
          </p>
        )}

        {/* Etapa 1 – Dados de login */}
        {step === 1 && (
          <>
            <p className="text-slate-500 text-[0.9375rem] mb-6">Nome, e-mail e senha para acessar o app.</p>
            <form onSubmit={onSubmitStep1}>
              <div className={fieldClasses}>
                <label className={labelClasses} htmlFor="reg-name">Nome</label>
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
                <label className={labelClasses} htmlFor="reg-email">Email</label>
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
                <label className={labelClasses} htmlFor="reg-password">Senha</label>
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
              <button type="submit" className={`w-full mt-2 ${btnPrimary}`}>
                Continuar
              </button>
            </form>
          </>
        )}

        {/* Etapa 2 – Salário (opcional) */}
        {step === 2 && (
          <>
            <p className="text-slate-500 text-[0.9375rem] mb-6">
              Opcional. Você pode preencher depois no Perfil.
            </p>
            <form onSubmit={onSubmitStep2}>
              <div className={fieldClasses}>
                <label className={labelClasses} htmlFor="reg-salary">Salário previsto (R$)</label>
                <input
                  id="reg-salary"
                  type="text"
                  inputMode="decimal"
                  className={inputClasses}
                  value={salaryAmount}
                  onChange={(e) => onSalaryAmountChange(e.target.value)}
                  placeholder="0,00"
                />
              </div>
              <div className={fieldClasses}>
                <label className={labelClasses} htmlFor="reg-salary-day">Dia do pagamento (1–31)</label>
                <input
                  id="reg-salary-day"
                  type="number"
                  min={1}
                  max={31}
                  className={inputClasses}
                  value={salaryDay}
                  onChange={(e) => onSalaryDayChange(e.target.value)}
                  placeholder="Ex: 27"
                />
              </div>
              <button type="submit" className={`w-full mt-4 ${btnPrimary}`}>
                Continuar
              </button>
            </form>
          </>
        )}

        {/* Etapa 3 – Concluído: opção de adicionar cartões */}
        {step === 3 && (
          <>
            <p className="text-slate-500 text-[0.9375rem] mb-4 text-center">
              Você passou pelas 3 etapas. Adicione cartões agora (opcional) ou depois em <strong>Cartões</strong> no menu.
            </p>
            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={onOpenCardModal}
                className="w-full py-3 px-5 text-[0.9375rem] font-medium rounded-xl border-2 border-dashed border-slate-300 text-slate-600 hover:border-sky-500 hover:text-sky-600 transition-colors bg-white"
              >
                + Adicionar cartões
              </button>
              <button
                type="button"
                onClick={onFinish}
                className={`w-full ${btnPrimary}`}
              >
                Ir para o app
              </button>
            </div>
          </>
        )}

        {isCardModalOpen && (
          <Modal
            title="Novo cartão"
            onClose={onCloseCardModal}
            footer={
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={onCloseCardModal}
                  className="flex-1 py-2.5 px-5 text-[0.9375rem] font-medium rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  Fechar
                </button>
                <button type="submit" form="register-card-form" className={`flex-1 ${btnPrimaryModal}`}>
                  Adicionar cartão
                </button>
              </div>
            }
          >
            <CardForm
              formId="register-card-form"
              formName={cardFormName}
              formDueDay={cardFormDueDay}
              formClosingDay={cardFormClosingDay}
              formLimit={cardFormLimit}
              formInvoiceAmount={cardFormInvoiceAmount}
              onFormNameChange={onCardFormNameChange}
              onFormDueDayChange={onCardFormDueDayChange}
              onFormClosingDayChange={onCardFormClosingDayChange}
              onFormLimitChange={onCardFormLimitChange}
              onFormInvoiceAmountChange={onCardFormInvoiceAmountChange}
              onSubmit={onSubmitCard}
              error={cardError}
              showInvoiceHint={false}
            />
          </Modal>
        )}

        {step === 1 && (
          <>
            <p className="text-center my-5 text-sm text-slate-500">ou</p>
            <Link
              to="/login"
              className="block text-center py-2.5 px-5 text-slate-500 hover:text-sky-500 bg-transparent font-medium rounded-lg transition-colors"
            >
              Já tenho conta
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
