import { create } from 'zustand';
import { roleService } from '@/modules/staff/services/roleService';
import { permissionService } from '@/modules/staff/services/permissionService';

export const useRoleStore = create((set, get) => ({
  roles: roleService.getRoles(),
  refreshRoles: () => set({ roles: roleService.getRoles() }),
  getRoleById: (id) => get().roles.find((r) => r.id === id || r.code === id) || null,
  createRole: (data, initialPermissions = []) => {
    const role = roleService.createRole(data);
    permissionService.setRolePermissions(role.id, initialPermissions);
    set({ roles: roleService.getRoles() });
    return role;
  },
  updateRole: (id, data, permissions) => {
    const updated = roleService.updateRole(id, data);
    if (Array.isArray(permissions)) {
      permissionService.setRolePermissions(updated.id, permissions);
    }
    set({ roles: roleService.getRoles() });
    return updated;
  },
  deleteRole: (id) => {
    const deleted = roleService.deleteRole(id);
    set({ roles: roleService.getRoles() });
    return deleted;
  },
}));
