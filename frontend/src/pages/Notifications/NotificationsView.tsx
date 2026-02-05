import type { Notification, PlanningReminderPayload } from '../../services/types';

export type NotificationsViewProps = {
  notifications: Notification[];
  loading: boolean;
  error: string;
  formatDate: (iso: string) => string;
  onMarkRead: (id: number) => void;
  onDelete: (id: number) => void;
  /** Se true, não mostra título nem descrição (para uso dentro de modal). */
  embedded?: boolean;
  /** Para lembretes de planejamento: aplicar depósitos ao planejamento. */
  onApplyPlanning?: (id: number) => void;
};

function formatAmount(value: number): string {
  return value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function isPlanningReminderPayload(p: unknown): p is PlanningReminderPayload {
  return (
    p != null &&
    typeof p === 'object' &&
    'planning_id' in p &&
    'suggested_deposits' in p &&
    Array.isArray((p as PlanningReminderPayload).suggested_deposits)
  );
}

export function NotificationsView(props: NotificationsViewProps): JSX.Element {
  const { notifications, loading, error, formatDate, onMarkRead, onDelete, embedded, onApplyPlanning } = props;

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
          {notifications.map((n) => {
            const isReminder =
              !n.read &&
              n.notification_type === 'planning_reminder' &&
              n.payload &&
              isPlanningReminderPayload(n.payload);
            const payload = isReminder ? n.payload : null;

            return (
              <li
                key={n.id}
                className={`rounded-xl border p-4 ${
                  n.read ? 'bg-white border-slate-200' : 'bg-sky-50/50 border-sky-200'
                }`}
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-medium text-slate-800 m-0 flex-1">{n.title}</p>
                        <button
                          type="button"
                          onClick={() => onDelete(n.id)}
                          className="shrink-0 p-1.5 rounded text-slate-400 hover:text-red-600 hover:bg-red-50 border-0 cursor-pointer"
                          aria-label="Apagar notificação"
                        >
                          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                      {n.message && (
                        <p className="text-slate-600 text-sm mt-1 m-0 whitespace-pre-wrap">{n.message}</p>
                      )}
                      {payload && payload.suggested_deposits.length > 0 && (
                        <div className="mt-2 text-xs text-slate-600">
                          {payload.suggested_deposits.length === 1 ? (
                            <p className="m-0">
                              Em <strong>{payload.suggested_deposits[0].bank_name}</strong>: R$ {formatAmount(payload.suggested_deposits[0].amount)}
                            </p>
                          ) : (
                            <>
                              <p className="m-0 mb-1">Valor em cada conta:</p>
                              <ul className="m-0 pl-4 list-disc">
                                {payload.suggested_deposits.map((d, i) => (
                                  <li key={i}>
                                    {d.bank_name}: R$ {formatAmount(d.amount)}
                                  </li>
                                ))}
                              </ul>
                            </>
                          )}
                        </div>
                      )}
                      <p className="text-slate-400 text-xs mt-2 m-0">{formatDate(n.created_at)}</p>
                    </div>
                    {!n.read && !isReminder && (
                      <button
                        type="button"
                        onClick={() => onMarkRead(n.id)}
                        className="shrink-0 text-xs text-sky-600 hover:text-sky-700 hover:bg-sky-100 py-1.5 px-2 rounded border-0 cursor-pointer"
                      >
                        Marcar como lida
                      </button>
                    )}
                  </div>
                  {isReminder && onApplyPlanning && (
                    <div className="flex flex-wrap gap-2 pt-1 border-t border-sky-200 mt-1">
                      <button
                        type="button"
                        onClick={() => onApplyPlanning(n.id)}
                        className="text-sm py-1.5 px-3 rounded-lg bg-sky-500 text-white hover:bg-sky-600 border-0 cursor-pointer"
                      >
                        Adicionar ao planejamento
                      </button>
                      <button
                        type="button"
                        onClick={() => onMarkRead(n.id)}
                        className="text-sm py-1.5 px-3 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
                      >
                        Ignorar
                      </button>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
