import { Navigate, Outlet } from 'react-router-dom';
import { usePermission } from '@/hooks/usePermission';

export function PermissionRoute({ permission }) {
  const allowed = usePermission(permission);
  return allowed ? <Outlet /> : <Navigate to="/access-denied" replace />;
}
