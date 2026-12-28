import { Outlet } from 'react-router-dom';
import { Breadcrumbs } from './Breadcrumbs';
import { Header } from './Header';
import { MobileSidebar } from './MobileSidebar';
import { Sidebar } from './Sidebar';
import { useUiStore } from '@/store/uiStore';
import { cn } from '@/utils/cn';

export function AppLayout() {
  const sidebarCollapsed = useUiStore((state) => state.sidebarCollapsed);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <MobileSidebar />
      <div className={cn('transition-[padding] duration-300', sidebarCollapsed ? 'lg:pl-20' : 'lg:pl-64')}>
        <Header />
        <main className="mx-auto w-full max-w-[1680px] p-4 md:p-6 lg:p-8">
          <Breadcrumbs />
          <Outlet />
        </main>
      </div>
    </div>
  );
}
