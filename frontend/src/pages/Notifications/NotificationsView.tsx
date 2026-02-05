import type { Notification } from '../../services/types';

export type NotificationsViewProps = {
  notifications: Notification[];
  loading: boolean;
  error: string;
  formatDate: (iso: string) => string;
  onMarkRead: (id: number) => void;
  /** Se true, não mostra título nem descrição (para uso dentro de modal). */
  embedded?: boolean;
};

export function NotificationsView(props: NotificationsViewProps): JSX.Element {
  const { notifications, loading, error, formatDate, onMarkRead, embedded } = props;

  return (
    <div className="max-w-[520px] lg:max-w-2xl w-full">
      {!embedded && (
        <>
          <h1 className="text-2xl font-semibold text-slate-800 m-0 mb-2">Notificações</h1>
          <p className="text-slate-500 text-sm mb-4">
            Mensagens enviadas para sua conta. Clique em &quot;Marcar como lida&quot; para atualizar.
          </p>
        </>
      )}

      {error && (
        <p className="text-sm text-red-600 mb-4 py-2" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p className="text-slate-500 text-sm">Carregando...</p>
      ) : notifications.length === 0 ? (
        <p className="text-slate-500 text-sm">Nenhuma notificação.</p>
      ) : (
        <ul className="space-y-3 list-none p-0 m-0">
          {notifications.map((n) => (
            <li
              key={n.id}
              className={`rounded-xl border p-4 ${
                n.read ? 'bg-white border-slate-200' : 'bg-sky-50/50 border-sky-200'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-slate-800 m-0">{n.title}</p>
                  {n.message && (
                    <p className="text-slate-600 text-sm mt-1 m-0 whitespace-pre-wrap">{n.message}</p>
                  )}
                  <p className="text-slate-400 text-xs mt-2 m-0">{formatDate(n.created_at)}</p>
                </div>
                {!n.read && (
                  <button
                    type="button"
                    onClick={() => onMarkRead(n.id)}
                    className="shrink-0 text-xs text-sky-600 hover:text-sky-700 hover:bg-sky-100 py-1.5 px-2 rounded border-0 cursor-pointer"
                  >
                    Marcar como lida
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
