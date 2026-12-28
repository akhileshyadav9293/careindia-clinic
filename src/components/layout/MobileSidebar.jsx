import { useEffect } from 'react';
import { X } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { BrandLogo } from '@/components/branding/BrandLogo';
import { Button } from '@/components/ui/Button';
import { APP_NAME } from '@/constants/app';
import { navigationItems } from '@/constants/navigation';
import { useUiStore } from '@/store/uiStore';
import { cn } from '@/utils/cn';
import { useAuthStore } from '@/store/authStore';
import { usePermissionStore } from '@/store/permissionStore';
import { canPermission } from '@/hooks/usePermission';

export function MobileSidebar() {
  const { mobileSidebarOpen, closeMobileSidebar } = useUiStore();
  const user = useAuthStore((state) => state.user);
  const role = user?.role;
  const operatorPermissions = usePermissionStore((state) => state.operatorPermissions);
  const rolePermissions = usePermissionStore((state) => state.rolePermissions);
  const staffOverrides = usePermissionStore((state) => state.staffOverrides);
  void rolePermissions;
  void staffOverrides;
  const allowedItems = navigationItems.filter((item) =>
    item.adminOnly
      ? role === 'admin' || role === 'super_admin'
      : canPermission(role, operatorPermissions, item.permission, user),
  );
  const currentYear = new Date().getFullYear();

  useEffect(() => {
    if (!mobileSidebarOpen) return undefined;

    const handleEscape = (event) => {
      if (event.key === 'Escape') closeMobileSidebar();
    };
    document.addEventListener('keydown', handleEscape);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [mobileSidebarOpen, closeMobileSidebar]);

  if (!mobileSidebarOpen) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <button
        type="button"
        className="absolute inset-0 bg-slate-950/45 backdrop-blur-[2px]"
        onClick={closeMobileSidebar}
        aria-label="Close navigation"
      />
      <aside
        className="sidebar-primary-dark relative flex h-full w-[min(86vw,320px)] animate-slide-in flex-col bg-gradient-to-b from-[#073B46] via-[#0B5261] to-[#084452] text-white shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
      >
        <div className="flex h-[76px] items-center justify-between border-b border-white/10 px-5">
          <BrandLogo variant="compactLight" priority className="w-[152px]" />
          <Button
            variant="ghost"
            size="icon"
            className="rounded-lg bg-white/10 text-cyan-100 hover:bg-white/20 hover:text-white focus-visible:ring-white/70 focus-visible:ring-offset-[#0B5261]"
            onClick={closeMobileSidebar}
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>
        <nav className="scrollbar-thin flex-1 space-y-1 overflow-y-auto p-4" aria-label="Mobile main navigation">
          {allowedItems.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              onClick={closeMobileSidebar}
              className={({ isActive }) =>
                cn(
                  'relative flex h-12 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors focus-visible:ring-white/70 focus-visible:ring-offset-[#0B5261]',
                  isActive
                    ? 'sidebar-nav-active bg-white/15 font-semibold text-white ring-1 ring-white/20'
                    : 'text-cyan-100/85 hover:bg-white/10 hover:text-white',
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span
                      className="sidebar-active-bar absolute inset-y-2.5 left-0 w-1 rounded-r-full bg-cyan-300"
                      aria-hidden="true"
                    />
                  )}
                  <Icon
                    className={cn('h-5 w-5', isActive ? 'text-cyan-200' : 'text-cyan-200/75')}
                    aria-hidden="true"
                  />
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <footer className="border-t border-white/10 px-4 py-3.5 text-center">
          <p className="text-xs font-medium text-white/90">© {currentYear} {APP_NAME}</p>
          <p className="text-[11px] text-cyan-100/75">All rights reserved.</p>
        </footer>
      </aside>
    </div>
  );
}
