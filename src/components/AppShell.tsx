import type { ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Briefcase,
  Calendar,
  CreditCard,
  Inbox,
  LayoutDashboard,
  LogOut,
  Scale,
  User,
} from 'lucide-react';
import type { RootState } from '../store/store';
import { logout } from '../features/auth/authSlice';
import { getUserDisplayName, getUserInitial } from '../features/auth/userDisplay';
import MobileNav from './MobileNav';

type NavItem = {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  matchPrefix?: boolean;
};

const workspaceNav: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/cases', label: 'My Cases', icon: Briefcase, matchPrefix: true },
  { to: '/hearings', label: 'Hearings', icon: Calendar },
  { to: '/leads', label: 'Leads', icon: Inbox, matchPrefix: true },
];

const accountNav: NavItem[] = [
  { to: '/subscription', label: 'Subscription', icon: CreditCard },
  { to: '/profile', label: 'Profile', icon: User },
];

const bottomNav: NavItem[] = [...workspaceNav, accountNav[1]];

type AppShellProps = {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  banner?: ReactNode;
  children: ReactNode;
};

const isItemActive = (item: NavItem, pathname: string) =>
  item.matchPrefix
    ? pathname === item.to || pathname.startsWith(`${item.to}/`)
    : pathname === item.to;

const AppShell = ({ title, subtitle, actions, banner, children }: AppShellProps) => {
  const { user } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const renderNavGroup = (items: NavItem[]) =>
    items.map((item) => {
      const Icon = item.icon;
      const active = isItemActive(item, location.pathname);

      return (
        <Link
          key={item.to}
          to={item.to}
          aria-current={active ? 'page' : undefined}
          className={`flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors duration-150 ease-out ${
            active
              ? 'bg-white/15 text-white'
              : 'text-white/75 hover:bg-white/10 hover:text-white'
          }`}
        >
          <Icon className="h-5 w-5 shrink-0" />
          <span>{item.label}</span>
        </Link>
      );
    });

  return (
    <div className="flex min-h-screen bg-canvas">
      <aside className="hidden w-60 shrink-0 flex-col bg-brand text-white md:flex">
        <Link to="/dashboard" className="flex items-center gap-3 px-6 py-6">
          <Scale className="h-8 w-8 shrink-0 text-seal" />
          <span className="text-lg font-semibold tracking-tight">LegisTrack</span>
        </Link>

        <nav className="flex-1 space-y-6 px-4 pb-4" aria-label="Main navigation">
          <div className="space-y-1">
            <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wider text-white/50">
              Workspace
            </p>
            {renderNavGroup(workspaceNav)}
          </div>
          <div className="space-y-1">
            <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wider text-white/50">
              Account
            </p>
            {renderNavGroup(accountNav)}
          </div>
        </nav>

        <div className="border-t border-white/10 p-4">
          <div className="flex items-center gap-3 rounded-lg px-2 py-2">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-sm font-semibold">
              {getUserInitial(user)}
            </span>
            <span className="min-w-0 flex-1 truncate text-sm text-white/85">
              {getUserDisplayName(user)}
            </span>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-1 flex min-h-11 w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-white/70 transition-colors duration-150 ease-out hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-5 w-5 shrink-0" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 border-b border-hairline bg-surface/95 backdrop-blur">
          <div className="flex min-h-16 items-center gap-3 px-4 py-3 md:px-8">
            <MobileNav onLogout={handleLogout} />
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-xl font-semibold leading-tight tracking-tight text-ink md:text-2xl">
                {title}
              </h1>
              {subtitle && <p className="truncate text-sm text-ink-mute">{subtitle}</p>}
            </div>
            {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
          </div>
        </header>

        {banner}

        <main className="mx-auto w-full max-w-[1440px] px-4 py-6 pb-24 md:px-8 md:py-8 md:pb-8">
          {children}
        </main>
      </div>

      <nav
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-hairline bg-surface md:hidden"
        aria-label="Primary navigation"
      >
        {bottomNav.map((item) => {
          const Icon = item.icon;
          const active = isItemActive(item, location.pathname);

          return (
            <Link
              key={item.to}
              to={item.to}
              aria-current={active ? 'page' : undefined}
              className={`flex min-h-14 flex-col items-center justify-center gap-1 text-[11px] transition-colors duration-150 ease-out ${
                active ? 'text-brand' : 'text-ink-mute'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
};

export default AppShell;
