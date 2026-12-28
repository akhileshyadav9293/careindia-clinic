import { useEffect } from 'react';
import { X } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { BrandLogo } from '@/components/branding/BrandLogo';
import { Button } from '@/components/ui/Button';
import { navigationItems } from '@/constants/navigation';
import { useUiStore } from '@/store/uiStore';
import { cn } from '@/utils/cn';
import { useAuthStore } from '@/store/authStore';
import { usePermissionStore } from '@/store/permissionStore';
import { canPermission } from '@/hooks/usePermission';

export function MobileSidebar() {
  const { mobileSidebarOpen, closeMobileSidebar } = useUiStore();
  const role = useAuthStore((state) => state.user?.role);
  const operatorPermissions = usePermissionStore((state) => state.operatorPermissions);
  const allowedItems = navigationItems.filter((item) =>
    item.adminOnly ? role === 'admin' : canPermission(role, operatorPermissions, item.permission),
  );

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
        className="absolute inset-0 bg-slate-950/35 backdrop-blur-[2px]"
        onClick={closeMobileSidebar}
        aria-label="Close navigation"
      />
      <aside
        className="relative flex h-full w-[min(86vw,320px)] animate-slide-in flex-col bg-white shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
      >
        <div className="flex h-[76px] items-center justify-between border-b border-slate-100 px-5">
          <BrandLogo variant="compact" priority className="w-[158px]" />
          <Button variant="ghost" size="icon" onClick={closeMobileSidebar} aria-label="Close menu">
            <X className="h-5 w-5" />
          </Button>
        </div>
        <nav className="space-y-1 overflow-y-auto p-4" aria-label="Mobile main navigation">
          {allowedItems.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              onClick={closeMobileSidebar}
              className={({ isActive }) =>
                cn(
                  'flex h-12 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors',
                  isActive ? 'bg-mint text-primary' : 'text-slate-600 hover:bg-slate-50',
                )
              }
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
    </div>
  );
}
