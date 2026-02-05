import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { notificationsService } from './services';

const navLinkBase =
  'flex items-center gap-3 px-4 py-3 rounded-lg text-slate-600 font-medium transition-colors no-underline';
const navLinkActive = 'bg-sky-50 text-sky-600';
const navLinkInactive = 'hover:bg-slate-100 hover:text-slate-800';

export function AppLayout(): JSX.Element {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [navOpen, setNavOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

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

      {/* Barra superior no mobile: logo + hambúrguer (z-50 para ficar acima do aside) */}
      <header className="fixed left-0 right-0 top-0 z-50 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 md:hidden">
        <span className="text-lg font-semibold text-slate-800">Finance</span>
        <button
          type="button"
          aria-label={navOpen ? 'Fechar menu' : 'Abrir menu'}
          aria-expanded={navOpen}
          className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100"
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
      </header>

      {/* Sidebar: no mobile fica escondido e desliza ao abrir (abaixo da barra); no desktop sempre visível */}
      <aside
        className={`
          fixed z-40 flex w-56 flex-col border-r border-slate-200 bg-white
          transition-transform duration-200 ease-out
          left-0 top-14 h-[calc(100vh-3.5rem)] md:top-0 md:h-full
          md:translate-x-0
          ${navOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        <div className="hidden border-b border-slate-200 p-4 md:block">
          <span className="text-xl font-semibold text-slate-800">Finance</span>
        </div>
        <nav className="flex-1 p-3 space-y-1" onClick={closeNav}>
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
          <NavLink
            to="/notifications"
            className={({ isActive }) =>
              `${navLinkBase} ${isActive ? navLinkActive : navLinkInactive}`
            }
          >
            <span className="flex items-center gap-2">
              Notificações
              {unreadCount > 0 && (
                <span className="min-w-[1.25rem] h-5 px-1.5 flex items-center justify-center rounded-full bg-sky-500 text-white text-xs font-medium">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </span>
          </NavLink>
          <NavLink
            to="/admin"
            className={({ isActive }) =>
              `${navLinkBase} ${isActive ? navLinkActive : navLinkInactive}`
            }
          >
            Admin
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

      {/* Conteúdo: no mobile com padding-top para a barra; no desktop com margin-left para a sidebar */}
      <main className="flex-1 min-h-screen pt-14 pl-0 md:pt-0 md:pl-56">
        <div className="p-4 md:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
