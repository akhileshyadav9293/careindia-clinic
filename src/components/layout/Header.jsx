import { useEffect, useRef, useState } from 'react';
import { Bell, ChevronDown, LogOut, Menu, Search, Settings, ShieldCheck, UserRound } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { useAuthStore } from '@/store/authStore';
import { selectUnreadNotificationCount, useNotificationStore } from '@/store/notificationStore';
import { useUiStore } from '@/store/uiStore';
import { useIsAdmin, usePermission } from '@/hooks/usePermission';

export function Header() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const openMobileSidebar = useUiStore((state) => state.openMobileSidebar);
  const unreadCount = useNotificationStore(selectUnreadNotificationCount);
  const isAdmin = useIsAdmin();
  const canViewNotifications = usePermission('notifications.view');
  const [profileOpen, setProfileOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur md:px-6 lg:px-8">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          onClick={openMobileSidebar}
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </Button>
        <label className="group relative hidden w-full max-w-md sm:block">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 group-focus-within:text-primary"
            aria-hidden="true"
          />
          <span className="sr-only">Search CareIndia Clinic</span>
          <input
            type="search"
            placeholder="Search patients, appointments..."
            className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-foreground outline-none transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-primary focus:bg-white focus:ring-2 focus:ring-primary/10"
          />
        </label>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-3">
        <ThemeToggle className="text-slate-500" />
        {canViewNotifications && (
          <Button
            variant="ghost"
            size="icon"
            className="relative text-slate-500"
            aria-label={
              unreadCount > 0
                ? `View message center (${unreadCount} unread)`
                : 'View message center'
            }
            onClick={() => navigate('/notifications')}
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold leading-none text-white ring-2 ring-white">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </Button>
        )}

        <div className="h-7 w-px bg-slate-200" />

        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            className="flex items-center gap-2 rounded-lg p-1.5 text-left transition-colors hover:bg-slate-50"
            onClick={() => setProfileOpen((open) => !open)}
            aria-expanded={profileOpen}
            aria-haspopup="menu"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
              {user?.initials}
            </span>
            <span className="hidden md:block">
              <span className="block max-w-36 truncate text-sm font-semibold text-foreground">{user?.name}</span>
              <span className="block text-xs text-muted-foreground">{user?.roleLabel || user?.role}</span>
            </span>
            <ChevronDown className="hidden h-4 w-4 text-slate-400 md:block" />
          </button>

          {profileOpen && (
            <div
              className="absolute right-0 top-[calc(100%+10px)] w-56 overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl"
              role="menu"
            >
              <div className="border-b border-slate-100 px-3 py-2.5 md:hidden">
                <p className="text-sm font-semibold text-foreground">{user?.name}</p>
                <p className="text-xs text-muted-foreground">{user?.email}</p>
              </div>
              <Link
                to="/profile"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-mint hover:text-primary"
                role="menuitem"
              >
                <UserRound className="h-4 w-4" />
                My Profile
              </Link>
              {isAdmin && (
                <>
                  <Link
                    to="/permissions"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-mint hover:text-primary"
                    role="menuitem"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    Permissions
                  </Link>
                  <Link
                    to="/settings"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-mint hover:text-primary"
                    role="menuitem"
                  >
                    <Settings className="h-4 w-4" />
                    Settings
                  </Link>
                </>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                role="menuitem"
              >
                <LogOut className="h-4 w-4" />
                Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
