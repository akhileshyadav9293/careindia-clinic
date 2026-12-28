import { create } from 'zustand';
import { STORAGE_KEYS } from '@/constants/app';
import { defaultOperatorPermissions, permissionOptions } from '@/modules/auth/constants/permissions';
import { storageService } from '@/services/storageService';

const validKeys = new Set(permissionOptions.map((item) => item.key));

function sanitizePermissions(value) {
  if (!Array.isArray(value)) return [...defaultOperatorPermissions];
  return [...new Set(value.filter((item) => validKeys.has(item)))];
}

export const usePermissionStore = create((set) => ({
  operatorPermissions: sanitizePermissions(
    storageService.getItem(STORAGE_KEYS.operatorPermissions, defaultOperatorPermissions),
  ),
  updateOperatorPermissions: (permissions) => {
    const sanitized = sanitizePermissions(permissions);
    if (!storageService.setItem(STORAGE_KEYS.operatorPermissions, sanitized)) {
      throw new Error('Permissions could not be saved. Please check browser storage access.');
    }
    set({ operatorPermissions: sanitized });
  },
}));
