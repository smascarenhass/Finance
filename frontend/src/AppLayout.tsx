import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { notificationsService } from './services';
import type { Notification } from './services/types';
import { NotificationsView } from './pages/Notifications/NotificationsView';

const navLinkBase =
  'flex items-center gap-3 px-4 py-3 rounded-lg text-slate-600 font-medium transition-colors no-underline';
const navLinkActive = 'bg-sky-50 text-sky-600';
const navLinkInactive = 'hover:bg-slate-100 hover:text-slate-800';

function formatNotificationDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function AppLayout(): JSX.Element {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [navOpen, setNavOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [notificationsError, setNotificationsError] = useState('');

  const loadUnreadCount = useCallback(async () => {
    if (!user) return;
    try {
      const list = await notificationsService.list(true);
      setUnreadCount(list.length);
    } catch {
      setUnreadCount(0);
    }
  }, [user]);

  useEffect(() => {
    loadUnreadCount();
  }, [loadUnreadCount]);

  useEffect(() => {
    const handler = () => loadUnreadCount();
    window.addEventListener('notifications-updated', handler);
    return () => window.removeEventListener('notifications-updated', handler);
  }, [loadUnreadCount]);

  useEffect(() => {
    if (!notificationsOpen || !user) return;
    setNotificationsError('');
    setNotificationsLoading(true);
    notificationsService
      .list(false)
      .then(setNotifications)
      .catch((e) => setNotificationsError(e instanceof Error ? e.message : 'Erro ao carregar.'))
      .finally(() => setNotificationsLoading(false));
  }, [notificationsOpen, user]);

  async function handleMarkNotificationRead(id: number) {
    setNotificationsError('');
    try {
      await notificationsService.markRead(id);
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      loadUnreadCount();
      window.dispatchEvent(new CustomEvent('notifications-updated'));
    } catch (e) {
      setNotificationsError(e instanceof Error ? e.message : 'Erro ao marcar como lida.');
    }
  }

  async function handleApplyPlanning(notificationId: number) {
    setNotificationsError('');
    try {
      await notificationsService.applyPlanning(notificationId);
      setNotifications((prev) => prev.filter((n) => n.id !== notificationId));
      loadUnreadCount();
      window.dispatchEvent(new CustomEvent('notifications-updated'));
    } catch (e) {
      setNotificationsError(e instanceof Error ? e.message : 'Erro ao adicionar ao planejamento.');
    }
  }

  async function handleDeleteNotification(id: number) {
    setNotificationsError('');
    try {
      await notificationsService.delete(id);
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      loadUnreadCount();
      window.dispatchEvent(new CustomEvent('notifications-updated'));
    } catch (e) {
      setNotificationsError(e instanceof Error ? e.message : 'Erro ao apagar.');
    }
  }

  function handleLogout() {
    logout();
    navigate('/login');
  }

  function closeNav() {
    setNavOpen(false);
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Overlay no mobile quando o menu está aberto */}
      {navOpen && (
        <button
          type="button"
          aria-label="Fechar menu"
          className="fixed inset-0 z-20 bg-black/50 md:hidden"
          onClick={closeNav}
        />
      )}

      {/* Barra superior: logo + sino (notificações) + no mobile hambúrguer */}
      <header className="fixed left-0 right-0 top-0 z-50 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4">
        <span className="text-lg font-semibold text-slate-800">Finance</span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setNotificationsOpen(true)}
            className="relative flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 border-0 cursor-pointer"
            aria-label={unreadCount > 0 ? `${unreadCount} notificação(s) não lida(s)` : 'Notificações'}
          >
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
            {unreadCount > 0 && (
              <span
                className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-sky-500 ring-2 ring-white"
                aria-hidden
              />
            )}
          </button>
          <button
            type="button"
            aria-label={navOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={navOpen}
            className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 md:hidden"
            onClick={() => setNavOpen((o) => !o)}
          >
            {navOpen ? (
              <span className="text-2xl leading-none" aria-hidden>×</span>
            ) : (
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </header>

      {/* Sidebar: no mobile fica escondido e desliza ao abrir (abaixo da barra); no desktop sempre visível */}
      <aside
        className={`
          fixed z-40 flex w-56 flex-col border-r border-slate-200 bg-white
          transition-transform duration-200 ease-out
          left-0 top-14 h-[calc(100vh-3.5rem)]
          md:translate-x-0
          ${navOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        <nav className="flex-1 p-3 pt-4 space-y-1" onClick={closeNav}>
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `${navLinkBase} ${isActive ? navLinkActive : navLinkInactive}`
            }
          >
            Início
          </NavLink>
          <NavLink
            to="/banks"
            className={({ isActive }) =>
              `${navLinkBase} ${isActive ? navLinkActive : navLinkInactive}`
            }
          >
            Bancos
          </NavLink>
          <NavLink
            to="/cards"
            className={({ isActive }) =>
              `${navLinkBase} ${isActive ? navLinkActive : navLinkInactive}`
            }
          >
            Cartões
          </NavLink>
          <NavLink
            to="/accounts"
            className={({ isActive }) =>
              `${navLinkBase} ${isActive ? navLinkActive : navLinkInactive}`
            }
          >
            Contas
          </NavLink>
          <NavLink
            to="/planejamentos"
            className={({ isActive }) =>
              `${navLinkBase} ${isActive ? navLinkActive : navLinkInactive}`
            }
          >
            Planejamentos
          </NavLink>
        </nav>
        <div className="border-t border-slate-200 p-3">
          <NavLink
            to="/profile"
            onClick={closeNav}
            className={({ isActive }) =>
              `block px-4 py-2 rounded-lg no-underline transition-colors ${
                isActive ? 'bg-sky-50 text-sky-600' : 'text-slate-700 hover:bg-slate-100'
              }`
            }
          >
            <p className="text-sm font-medium truncate" title={user?.email}>
              {user?.name}
            </p>
            <p className="text-xs text-slate-500 truncate mt-0.5" title={user?.email}>
              {user?.email}
            </p>
          </NavLink>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-3 w-full flex items-center gap-3 px-4 py-3 rounded-lg text-slate-600 font-medium hover:bg-slate-100 hover:text-slate-800 transition-colors border-0 cursor-pointer text-left"
          >
            Sair
          </button>
        </div>
      </aside>

      {/* Conteúdo: padding-top para a barra; margin-left para a sidebar no desktop */}
      <main className="flex-1 min-h-screen pt-14 pl-0 md:pl-56">
        <div className="min-h-screen p-4 md:p-8">
          <Outlet />
        </div>
      </main>

      {/* Modal de notificações (por cima de tudo) */}
      {notificationsOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-start justify-center p-4 pt-20 bg-black/50 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="notifications-modal-title"
          onClick={() => setNotificationsOpen(false)}
        >
          <div
            className="bg-white rounded-xl shadow-xl border border-slate-200 w-full max-w-lg max-h-[calc(100vh-6rem)] overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 shrink-0">
              <h2 id="notifications-modal-title" className="text-lg font-semibold text-slate-800 m-0">
                Notificações
              </h2>
              <button
                type="button"
                onClick={() => setNotificationsOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 border-0 cursor-pointer"
                aria-label="Fechar"
              >
                <span className="text-xl leading-none" aria-hidden>×</span>
              </button>
            </div>
            <div className="p-4 overflow-y-auto flex-1 min-h-0">
              <NotificationsView
                notifications={notifications}
                loading={notificationsLoading}
                error={notificationsError}
                formatDate={formatNotificationDate}
                onMarkRead={handleMarkNotificationRead}
                onDelete={handleDeleteNotification}
                onApplyPlanning={handleApplyPlanning}
                embedded
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
