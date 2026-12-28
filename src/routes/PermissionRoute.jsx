import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { usePermission } from '@/hooks/usePermission';
import { useAuthStore } from '@/store/authStore';
import { usePermissionStore } from '@/store/permissionStore';

export function PermissionRoute({ permission }) {
  const allowed = usePermission(permission);
  const location = useLocation();
  const role = useAuthStore((state) => state.user?.role);
  const operatorPermissions = usePermissionStore((state) => state.operatorPermissions);
  const fallback = [
    ['dashboard.view', '/dashboard'],
    ['patients.view', '/patients'],
    ['appointments.view', '/appointments'],
    ['consultations.view', '/consultations'],
    ['doctors.view', '/doctors'],
    ['billing.view', '/billing'],
    ['reports.view', '/reports'],
    ['notifications.view', '/notifications'],
  ].find(([key]) => role === 'operator' && operatorPermissions.includes(key) && key !== permission)?.[1] || '/access-denied';
  return allowed ? <Outlet /> : <Navigate to={fallback === location.pathname ? '/access-denied' : fallback} replace />;
}
