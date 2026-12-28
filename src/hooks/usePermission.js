import { useAuthStore } from '@/store/authStore';
import { usePermissionStore } from '@/store/permissionStore';

export function usePermission(permission) {
  const user = useAuthStore((state) => state.user);
  const operatorPermissions = usePermissionStore((state) => state.operatorPermissions);

  if (user?.role === 'admin') return true;
  if (user?.role !== 'operator') return false;
  return operatorPermissions.includes(permission);
}

export function useIsAdmin() {
  return useAuthStore((state) => state.user?.role === 'admin');
}

export function canPermission(role, operatorPermissions, permission) {
  if (role === 'admin') return true;
  return role === 'operator' && operatorPermissions.includes(permission);
}
