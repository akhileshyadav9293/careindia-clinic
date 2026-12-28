import { useAuthStore } from '@/store/authStore';
import { usePermissionStore } from '@/store/permissionStore';
import {
  canApprove,
  canCreate,
  canDelete,
  canEdit,
  canExport,
  canManage,
  canPrint,
  canView,
  hasModuleAccess,
  hasPermission,
} from '@/modules/staff/utils/permissionHelpers';

export function usePermissions() {
  const user = useAuthStore((state) => state.user);
  const rolePermissions = usePermissionStore((state) => state.rolePermissions);
  const staffOverrides = usePermissionStore((state) => state.staffOverrides);
  const getEffectiveForUser = usePermissionStore((state) => state.getEffectiveForUser);

  const roleCode = user?.roleCode || user?.role || '';
  const isSuperAdmin = roleCode === 'super_admin';
  const isAdmin = roleCode === 'admin' || isSuperAdmin;
  const effectivePermissions = getEffectiveForUser(user);

  // Keep references to reactive slices so subscribers re-render on updates
  void rolePermissions;
  void staffOverrides;

  return {
    user,
    roleCode,
    isAdmin,
    isSuperAdmin,
    effectivePermissions,
    hasPermission: (key) => isSuperAdmin || isAdmin || hasPermission(effectivePermissions, key, roleCode),
    hasModuleAccess: (mod) => isSuperAdmin || isAdmin || hasModuleAccess(effectivePermissions, mod, roleCode),
    canView: (mod) => isSuperAdmin || isAdmin || canView(effectivePermissions, mod, roleCode),
    canCreate: (mod) => isSuperAdmin || isAdmin || canCreate(effectivePermissions, mod, roleCode),
    canEdit: (mod) => isSuperAdmin || isAdmin || canEdit(effectivePermissions, mod, roleCode),
    canDelete: (mod) => isSuperAdmin || isAdmin || canDelete(effectivePermissions, mod, roleCode),
    canExport: (mod) => isSuperAdmin || isAdmin || canExport(effectivePermissions, mod, roleCode),
    canPrint: (mod) => isSuperAdmin || isAdmin || canPrint(effectivePermissions, mod, roleCode),
    canApprove: (mod) => isSuperAdmin || isAdmin || canApprove(effectivePermissions, mod, roleCode),
    canManage: (mod) => isSuperAdmin || isAdmin || canManage(effectivePermissions, mod, roleCode),
  };
}
