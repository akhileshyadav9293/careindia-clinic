import { create } from 'zustand';
import { STORAGE_KEYS } from '@/constants/app';
import { defaultOperatorPermissions } from '@/modules/auth/constants/permissions';
import { activityLogService } from '@/modules/staff/services/activityLogService';
import { permissionService } from '@/modules/staff/services/permissionService';
import { resolveEffectivePermissions } from '@/modules/staff/utils/permissionHelpers';
import { storageService } from '@/services/storageService';

export const usePermissionStore = create((set, get) => ({
  rolePermissions: permissionService.getRolePermissionsMap(),
  staffOverrides: permissionService.getStaffOverridesMap(),
  operatorPermissions:
    permissionService.getRolePermissions('operator').length > 0
      ? permissionService.getRolePermissions('operator')
      : storageService.getItem(STORAGE_KEYS.operatorPermissions, defaultOperatorPermissions),

  refreshPermissions: () => {
    const rolePermissions = permissionService.getRolePermissionsMap();
    const staffOverrides = permissionService.getStaffOverridesMap();
    set({
      rolePermissions,
      staffOverrides,
      operatorPermissions: rolePermissions.operator || defaultOperatorPermissions,
    });
  },

  updateRolePermissions: (roleId, permissions) => {
    const saved = permissionService.setRolePermissions(roleId, permissions);
    const rolePermissions = permissionService.getRolePermissionsMap();
    set({
      rolePermissions,
      operatorPermissions: rolePermissions.operator || defaultOperatorPermissions,
    });
    activityLogService.logActivity({
      action: 'Permission updated by Admin',
      detail: `Updated default permissions for role "${roleId}"`,
      category: 'permission',
    });
    return saved;
  },

  resetRolePermissions: (roleId) => {
    const saved = permissionService.resetRolePermissions(roleId);
    const rolePermissions = permissionService.getRolePermissionsMap();
    set({
      rolePermissions,
      operatorPermissions: rolePermissions.operator || defaultOperatorPermissions,
    });
    return saved;
  },

  updateStaffOverrides: (staffMember, overrides) => {
    const saved = permissionService.setStaffOverrides(staffMember.id, overrides);
    set({ staffOverrides: permissionService.getStaffOverridesMap() });
    activityLogService.logActivity({
      staffId: staffMember.id,
      staffCode: staffMember.staffId,
      staffName: staffMember.fullName,
      action: 'Permission updated by Admin',
      detail: `Updated custom permission overrides for ${staffMember.fullName}`,
      category: 'permission',
    });
    return saved;
  },

  updateOperatorPermissions: (permissions) => {
    return get().updateRolePermissions('operator', permissions);
  },

  getEffectiveForUser: (user) => {
    if (!user) return [];
    const roleCode = user.roleCode || user.role || 'operator';
    const rolePerms = get().rolePermissions[roleCode] || [];
    const staffOverride = user.staffId
      ? get().staffOverrides[String(user.staffId)] || get().staffOverrides[String(user.id)]
      : null;
    return resolveEffectivePermissions(rolePerms, staffOverride, roleCode);
  },
}));
