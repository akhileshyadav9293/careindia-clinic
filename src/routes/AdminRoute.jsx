import { Navigate, Outlet } from 'react-router-dom';
import { useIsAdmin } from '@/hooks/usePermission';

export function AdminRoute() {
  const isAdmin = useIsAdmin();
  return isAdmin ? <Outlet /> : <Navigate to="/access-denied" replace />;
}
