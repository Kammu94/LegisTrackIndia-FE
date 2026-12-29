import { useEffect, useId, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Briefcase, Calendar, CreditCard, Inbox, LayoutDashboard, LogOut, Menu, Scale, User, X } from 'lucide-react';

type MobileNavProps = {
  onLogout: () => void;
};

type MobileNavDrawerProps = MobileNavProps & {
  pathname: string;
};

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/cases', label: 'My Cases', icon: Briefcase },
  { to: '/hearings', label: 'Hearings', icon: Calendar },
  { to: '/leads', label: 'Leads', icon: Inbox },
  { to: '/subscription', label: 'Subscription', icon: CreditCard },
  { to: '/profile', label: 'Profile', icon: User },
];

const MobileNav = ({ onLogout }: MobileNavProps) => {
  const location = useLocation();
  return <MobileNavDrawer key={location.pathname} pathname={location.pathname} onLogout={onLogout} />;
};

const MobileNavDrawer = ({ onLogout, pathname }: MobileNavDrawerProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const drawerId = useId();

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const closeMenu = () => setIsOpen(false);

  return (
    <>
      <button
        type="button"
        className="md:hidden inline-flex h-11 w-11 items-center justify-center rounded-lg border border-hairline text-ink-soft transition-colors hover:bg-panel"
        aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
        aria-expanded={isOpen}
        aria-controls={drawerId}
        onClick={() => setIsOpen((open) => !open)}
      >
        {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {isOpen && (
        <div className="md:hidden fixed inset-0 z-[70]">
          <button
            type="button"
            className="absolute inset-0 h-full w-full bg-black/50 backdrop-blur-sm"
            aria-label="Close navigation menu"
            onClick={closeMenu}
          />

          <aside
            id={drawerId}
            className="relative h-full w-72 max-w-[85vw] bg-brand text-white shadow-xl flex flex-col"
            aria-label="Mobile navigation"
          >
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <div className="flex items-center gap-3">
                <Scale className="h-8 w-8 text-seal shrink-0" />
                <span className="text-xl font-bold tracking-tight">LegisTrack</span>
              </div>
              <button
                type="button"
                className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-white/70 transition-colors hover:bg-white/10 hover:text-white"
                aria-label="Close navigation menu"
                onClick={closeMenu}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex-1 px-4 py-6 space-y-2">
              {navItems.map(({ to, label, icon: Icon }) => {
                const isActive =
                    to === '/cases'
                    ? pathname === '/cases' || pathname.startsWith('/cases/')
                    : to === '/leads'
                      ? pathname === '/leads' || pathname.startsWith('/leads/')
                    : to === '/subscription'
                      ? pathname === '/subscription'
                    : to === '/profile'
                      ? pathname === '/profile'
                    : pathname === to;

                return (
                  <Link
                    key={to}
                    to={to}
                    className={`flex items-center gap-3 rounded-lg p-3 transition-colors ${
                      isActive
                        ? 'bg-white/15 text-white'
                        : 'text-white/75 hover:bg-white/10 hover:text-white'
                    }`}
                    onClick={closeMenu}
                  >
                    <Icon className="h-5 w-5 shrink-0" />
                    <span>{label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="p-4 border-t border-white/10">
              <button
                type="button"
                onClick={() => {
                  closeMenu();
                  onLogout();
                }}
                className="flex min-h-11 w-full items-center gap-3 rounded-lg p-3 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
              >
                <LogOut className="h-5 w-5 shrink-0" />
                <span>Logout</span>
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};

export default MobileNav;
