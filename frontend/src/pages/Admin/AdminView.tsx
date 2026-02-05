import type { FormEvent } from 'react';

export type AdminViewProps = {
  userId: string;
  email: string;
  title: string;
  message: string;
  loading: boolean;
  error: string;
  success: string;
  onUserIdChange: (v: string) => void;
  onEmailChange: (v: string) => void;
  onTitleChange: (v: string) => void;
  onMessageChange: (v: string) => void;
  onSubmit: (e: FormEvent) => void;
};

const inputClasses =
  'w-full px-3.5 py-2.5 text-base border border-slate-200 rounded-lg bg-white text-slate-800 placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20';
const labelClasses = 'block text-sm font-medium text-slate-800 mb-1.5';

export function AdminView(props: AdminViewProps): JSX.Element {
  const {
    userId,
    email,
    title,
    message,
    loading,
    error,
    success,
    onUserIdChange,
    onEmailChange,
    onTitleChange,
    onMessageChange,
    onSubmit,
  } = props;

  return (
    <div className="max-w-md w-full">
      <h1 className="text-2xl font-semibold text-slate-800 m-0 mb-2">Admin</h1>
      <p className="text-slate-500 text-sm mb-4">
        Enviar notificação para um usuário por <strong>ID</strong> ou <strong>e-mail</strong> (conta). Informe ao menos um dos dois.
      </p>

      {error && <p className="text-sm text-red-600 mb-4 py-2" role="alert">{error}</p>}
      {success && <p className="text-sm text-green-600 mb-4 py-2" role="status">{success}</p>}

      <form onSubmit={onSubmit} className="space-y-3">
        <div>
          <label className={labelClasses}>ID do usuário (opcional)</label>
          <input
            type="number"
            min={1}
            className={inputClasses}
            placeholder="Ex: 1"
            value={userId}
            onChange={(e) => onUserIdChange(e.target.value)}
          />
        </div>
        <div>
          <label className={labelClasses}>E-mail da conta (opcional)</label>
          <input
            type="email"
            className={inputClasses}
            placeholder="usuario@email.com"
            value={email}
            onChange={(e) => onEmailChange(e.target.value)}
          />
        </div>
        <div>
          <label className={labelClasses}>Título *</label>
          <input
            type="text"
            className={inputClasses}
            placeholder="Assunto da notificação"
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            required
          />
        </div>
        <div>
          <label className={labelClasses}>Mensagem (opcional)</label>
          <textarea
            className={`${inputClasses} min-h-[100px]`}
            placeholder="Texto da notificação"
            value={message}
            onChange={(e) => onMessageChange(e.target.value)}
            rows={3}
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 px-5 text-[0.9375rem] font-medium rounded-lg bg-sky-500 text-white border-0 cursor-pointer hover:bg-sky-600 disabled:opacity-60"
        >
          {loading ? 'Enviando...' : 'Enviar notificação'}
        </button>
      </form>
    </div>
  );
}
