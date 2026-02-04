import { useNavigate } from 'react-router-dom';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from './AuthContext';

const navLinkBase =
  'flex items-center gap-3 px-4 py-3 rounded-lg text-slate-600 font-medium transition-colors no-underline';
const navLinkActive = 'bg-sky-50 text-sky-600';
const navLinkInactive = 'hover:bg-slate-100 hover:text-slate-800';

export function AppLayout(): JSX.Element {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="fixed left-0 top-0 z-10 flex h-full w-56 flex-col border-r border-slate-200 bg-white">
        <div className="p-4 border-b border-slate-200">
          <span className="text-xl font-semibold text-slate-800">Finance</span>
        </div>
        <nav className="flex-1 p-3 space-y-1">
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
            Contas
          </NavLink>
          <NavLink
            to="/profile"
            className={({ isActive }) =>
              `${navLinkBase} ${isActive ? navLinkActive : navLinkInactive}`
            }
          >
            Perfil
          </NavLink>
        </nav>
        <div className="border-t border-slate-200 p-3">
          <p className="px-4 py-2 text-xs text-slate-500 truncate" title={user?.email}>
            {user?.name}
          </p>
          <p className="px-4 py-0 text-xs text-slate-400 truncate" title={user?.email}>
            {user?.email}
          </p>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-3 w-full flex items-center gap-3 px-4 py-3 rounded-lg text-slate-600 font-medium hover:bg-slate-100 hover:text-slate-800 transition-colors border-0 cursor-pointer text-left"
          >
            Sair
          </button>
        </div>
      </aside>
      <main className="flex-1 min-h-screen pl-56">
        <div className="p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
