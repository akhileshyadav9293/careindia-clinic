import { ChevronLeft, ChevronRight } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { BrandLogo } from '@/components/branding/BrandLogo';
import { Button } from '@/components/ui/Button';
import { navigationItems } from '@/constants/navigation';
import { useUiStore } from '@/store/uiStore';
import { cn } from '@/utils/cn';
import { useAuthStore } from '@/store/authStore';
import { usePermissionStore } from '@/store/permissionStore';
import { canPermission } from '@/hooks/usePermission';

export function Sidebar() {
  const { sidebarCollapsed, toggleSidebar } = useUiStore();
  const role = useAuthStore((state) => state.user?.role);
  const operatorPermissions = usePermissionStore((state) => state.operatorPermissions);
  const allowedItems = navigationItems.filter((item) =>
    item.adminOnly ? role === 'admin' : canPermission(role, operatorPermissions, item.permission),
  );

  return (
    <aside
      className={cn(
        'fixed inset-y-0 left-0 z-40 hidden border-r border-slate-200/80 bg-white transition-[width] duration-300 lg:flex lg:flex-col',
        sidebarCollapsed ? 'w-20' : 'w-64',
      )}
    >
      <div className="flex h-[76px] items-center justify-center border-b border-slate-100 px-4">
        <BrandLogo
          variant={sidebarCollapsed ? 'icon' : 'compact'}
          priority
          className={sidebarCollapsed ? 'h-10 w-10' : 'w-[150px]'}
        />
      </div>

      <nav className="scrollbar-thin flex-1 space-y-1 overflow-y-auto px-3 py-5" aria-label="Main navigation">
        {allowedItems.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            title={sidebarCollapsed ? label : undefined}
            className={({ isActive }) =>
              cn(
                'group relative flex h-11 items-center rounded-lg text-sm font-medium transition-all duration-200',
                sidebarCollapsed ? 'justify-center px-2' : 'gap-3 px-3',
                isActive
                  ? 'bg-mint text-primary'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-primary',
              )
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span className="absolute inset-y-2 left-0 w-1 rounded-r-full bg-primary" />
                )}
                <Icon
                  className={cn(
                    'h-[19px] w-[19px] shrink-0',
                    isActive ? 'text-primary' : 'text-slate-400 group-hover:text-primary',
                  )}
                  aria-hidden="true"
                />
                {!sidebarCollapsed && <span>{label}</span>}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-slate-100 p-3">
        <Button
          variant="ghost"
          className={cn('w-full text-slate-500', sidebarCollapsed && 'px-2')}
          onClick={toggleSidebar}
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {sidebarCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          {!sidebarCollapsed && <span>Collapse sidebar</span>}
        </Button>
      </div>
    </aside>
  );
}
