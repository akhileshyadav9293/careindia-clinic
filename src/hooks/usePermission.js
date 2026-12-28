import { useAuthStore } from '@/store/authStore';
import { usePermissionStore } from '@/store/permissionStore';
import { hasPermission } from '@/modules/staff/utils/permissionHelpers';

export function usePermission(permission) {
  const user = useAuthStore((state) => state.user);
  const rolePermissions = usePermissionStore((state) => state.rolePermissions);
  const staffOverrides = usePermissionStore((state) => state.staffOverrides);
  const getEffectiveForUser = usePermissionStore((state) => state.getEffectiveForUser);

  void rolePermissions;
  void staffOverrides;

  const roleCode = user?.roleCode || user?.role || '';
  if (roleCode === 'admin' || roleCode === 'super_admin') return true;
  if (!user) return false;
  const effective = getEffectiveForUser(user);
  return hasPermission(effective, permission, roleCode);
}

export function useIsAdmin() {
  const role = useAuthStore((state) => state.user?.role);
  return role === 'admin' || role === 'super_admin';
}

export function canPermission(role, operatorPermissions, permission, user = null) {
  if (role === 'admin' || role === 'super_admin') return true;
  if (!role) return false;
  if (user) {
    const effective = usePermissionStore.getState().getEffectiveForUser(user);
    return hasPermission(effective, permission, role);
  }
  return Array.isArray(operatorPermissions) && operatorPermissions.includes(permission);
}
