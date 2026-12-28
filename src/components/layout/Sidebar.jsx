import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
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

export function Sidebar() {
  const { sidebarCollapsed, toggleSidebar } = useUiStore();
  const role = useAuthStore((state) => state.user?.role);
  const operatorPermissions = usePermissionStore((state) => state.operatorPermissions);
  const allowedItems = navigationItems.filter((item) =>
    item.adminOnly ? role === 'admin' : canPermission(role, operatorPermissions, item.permission),
  );
  const currentYear = new Date().getFullYear();

  return (
    <aside
      className={cn(
        'sidebar-primary-dark fixed inset-y-0 left-0 z-40 hidden border-r border-white/10 bg-gradient-to-b from-[#073B46] via-[#0B5261] to-[#084452] text-white shadow-xl shadow-[#073B46]/20 transition-[width] duration-300 lg:flex lg:flex-col',
        sidebarCollapsed ? 'w-20' : 'w-64',
      )}
    >
      <div
        className={cn(
          'flex h-[76px] items-center border-b border-white/10',
          sidebarCollapsed ? 'justify-center gap-1.5 px-2' : 'justify-between px-4',
        )}
      >
        <BrandLogo
          variant={sidebarCollapsed ? 'icon' : 'compactLight'}
          priority
          className={sidebarCollapsed ? 'h-8 w-8 shrink-0 rounded-lg bg-white/10 p-0.5' : 'w-[146px] shrink-0'}
        />
        <Button
          variant="ghost"
          size="icon"
          className={cn(
            'shrink-0 rounded-lg bg-white/10 text-cyan-100 hover:bg-white/20 hover:text-white focus-visible:ring-white/70 focus-visible:ring-offset-[#0B5261]',
            sidebarCollapsed ? 'h-8 w-8' : 'h-9 w-9',
          )}
          onClick={toggleSidebar}
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!sidebarCollapsed}
          title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {sidebarCollapsed ? (
            <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
          ) : (
            <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
          )}
        </Button>
      </div>

      <nav className="scrollbar-thin flex-1 space-y-1 overflow-y-auto px-3 py-5" aria-label="Main navigation">
        {allowedItems.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            title={sidebarCollapsed ? label : undefined}
            className={({ isActive }) =>
              cn(
                'group relative flex h-11 items-center rounded-lg text-sm font-medium transition-all duration-200 focus-visible:ring-white/70 focus-visible:ring-offset-[#0B5261]',
                sidebarCollapsed ? 'justify-center px-2' : 'gap-3 px-3',
                isActive
                  ? 'sidebar-nav-active bg-white/15 font-semibold text-white shadow-sm ring-1 ring-white/20'
                  : 'text-cyan-100/85 hover:bg-white/10 hover:text-white',
              )
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span
                    className="sidebar-active-bar absolute inset-y-2 left-0 w-1 rounded-r-full bg-cyan-300"
                    aria-hidden="true"
                  />
                )}
                <Icon
                  className={cn(
                    'h-[19px] w-[19px] shrink-0 transition-colors',
                    isActive ? 'text-cyan-200' : 'text-cyan-200/75 group-hover:text-white',
                  )}
                  aria-hidden="true"
                />
                {!sidebarCollapsed && <span className="truncate">{label}</span>}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <footer className="border-t border-white/10 px-3 py-3.5 text-center">
        {sidebarCollapsed ? (
          <p
            className="text-[11px] font-medium text-cyan-100/80"
            title={`© ${currentYear} ${APP_NAME}. All rights reserved.`}
          >
            © {currentYear}
          </p>
        ) : (
          <div className="space-y-0.5">
            <p className="text-xs font-medium text-white/90">© {currentYear} {APP_NAME}</p>
            <p className="text-[11px] text-cyan-100/75">All rights reserved.</p>
          </div>
        )}
      </footer>
    </aside>
  );
}
