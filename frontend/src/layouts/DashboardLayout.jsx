import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  CheckSquare2,
  ChevronDown,
  LayoutDashboard,
  ListTodo,
  LogOut,
  Menu,
  Shield,
  UserCircle2,
  Users,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuthStore } from '../store/useAuthStore';
import { useTodoStore } from '../store/useTodoStore';
import { Avatar } from '../components/ui/Avatar';
import { RoleBadge } from '../components/ui/Badges';
import { cn } from '../utils/helpers';

const USER_NAV = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'My Todos', to: '/todos', icon: ListTodo },
  { label: 'Profile', to: '/profile', icon: UserCircle2 },
];

const ADMIN_NAV = [
  { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Manage Users', to: '/admin/users', icon: Users },
  { label: 'Manage Todos', to: '/admin/todos', icon: ListTodo },
  { label: 'Admin Profile', to: '/admin/profile', icon: UserCircle2 },
];

export const DashboardLayout = ({ variant = 'user' }) => {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const isAdmin = useAuthStore((s) => s.isAdmin);
  const clearTodos = useTodoStore((s) => s.clearTodos);
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  const navItems = variant === 'admin' ? ADMIN_NAV : USER_NAV;
  const profilePath = variant === 'admin' ? '/admin/profile' : '/profile';

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!sidebarOpen) return;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [sidebarOpen]);

  const handleLogout = async () => {
    await logout();
    clearTodos();
    toast.success('You have been logged out.');
    navigate('/login', { replace: true });
  };

  const renderSidebarContent = (onItemClick) => (
    <div className="flex h-full flex-col">
      <div className="flex h-16 shrink-0 items-center gap-3 border-b border-slate-200 px-5">
        <div
          className={cn(
            'flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-sm',
            variant === 'admin' ? 'bg-slate-900' : 'bg-brand-600'
          )}
        >
          {variant === 'admin' ? (
            <Shield className="h-5 w-5" />
          ) : (
            <CheckSquare2 className="h-5 w-5" />
          )}
        </div>
        <div className="min-w-0">
          <p className="truncate text-base font-bold text-slate-900">TaskFlow</p>
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            {variant === 'admin' ? 'Admin Panel' : 'User Workspace'}
          </p>
        </div>
      </div>

      <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-5 scrollbar-thin">
        {navItems.map(({ label, to, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onItemClick}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              )
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}

        {isAdmin && variant === 'admin' && (
          <div className="mt-4 border-t border-slate-200 pt-4">
            <Link
              to="/dashboard"
              onClick={onItemClick}
              className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            >
              <CheckSquare2 className="h-4 w-4 shrink-0" />
              <span>User Workspace</span>
            </Link>
          </div>
        )}
        {isAdmin && variant === 'user' && (
          <div className="mt-4 border-t border-slate-200 pt-4">
            <Link
              to="/admin/dashboard"
              onClick={onItemClick}
              className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-brand-600 hover:bg-brand-50"
            >
              <Shield className="h-4 w-4 shrink-0" />
              <span>Admin Panel</span>
            </Link>
          </div>
        )}
      </nav>

      <div className="shrink-0 border-t border-slate-200 p-4">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-slate-50">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-slate-200 bg-white lg:block">
        {renderSidebarContent()}
      </aside>

      {/* Mobile sidebar drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 overflow-hidden lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 z-50 h-[100dvh] w-72 border-r border-slate-200 bg-white shadow-xl">
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="absolute right-3 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              aria-label="Close sidebar"
            >
              <X className="h-5 w-5" />
            </button>
            {renderSidebarContent(() => setSidebarOpen(false))}
          </aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex min-h-screen min-w-0 flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden min-w-0 sm:block">
              <p className="truncate text-sm font-medium text-slate-500">
                Welcome back,{' '}
                <span className="font-semibold text-slate-900">
                  {user?.name?.split(' ')[0]}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white py-1.5 pl-1.5 pr-3 transition-colors hover:bg-slate-50"
              >
                <Avatar src={user?.profileImage} name={user?.name} size="sm" />
                <div className="hidden text-left sm:block">
                  <p className="max-w-[140px] truncate text-sm font-medium text-slate-900">
                    {user?.name}
                  </p>
                </div>
                <ChevronDown className="h-4 w-4 text-slate-400" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
                  <div className="border-b border-slate-100 px-4 py-3">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {user?.name}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {user?.email}
                    </p>
                    <div className="mt-2">
                      <RoleBadge role={user?.role} />
                    </div>
                  </div>
                  <div className="p-1.5">
                    <Link
                      to={profilePath}
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
                    >
                      <UserCircle2 className="h-4 w-4" />
                      Profile settings
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-rose-600 hover:bg-rose-50"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-7xl min-w-0">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};
