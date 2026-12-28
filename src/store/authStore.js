import { create } from 'zustand';
import { STORAGE_KEYS } from '@/constants/app';
import {
  authenticateDemoUser,
  getProfiles,
  resetProfile as resetProfileRecord,
  updateProfile as updateProfileRecord,
} from '@/modules/auth/services/authService';
import { storageService } from '@/services/storageService';

const initialProfiles = getProfiles();
const savedSession = storageService.getItem(STORAGE_KEYS.auth);
const resolvedRoleCode = savedSession?.user
  ? savedSession.user.roleCode === 'operator' ||
    savedSession.user.role === 'operator' ||
    savedSession.user.email === 'operator@careindia.com'
    ? 'operator'
    : 'admin'
  : null;

const savedUser = savedSession?.user && resolvedRoleCode
  ? {
      ...initialProfiles[resolvedRoleCode],
      ...savedSession.user,
      role: resolvedRoleCode,
      roleCode: resolvedRoleCode,
    }
  : null;

export const useAuthStore = create((set, get) => ({
  user: savedSession?.isAuthenticated ? savedUser : null,
  isAuthenticated: Boolean(savedSession?.isAuthenticated),
  profiles: initialProfiles,
  login: async (credentials) => {
    const result = await authenticateDemoUser(credentials);
    if (!result.success) return result;

    const session = { isAuthenticated: true, user: result.user };
    if (!storageService.setItem(STORAGE_KEYS.auth, session)) {
      return {
        success: false,
        message: 'Your browser could not save this session. Please enable local storage.',
      };
    }

    set({ user: result.user, isAuthenticated: true, profiles: getProfiles() });
    return { success: true };
  },
  updateProfile: (roleCode, updates) => {
    const updated = updateProfileRecord(roleCode, updates);
    const currentUser = get().user;
    const isCurrentUser = currentUser?.role === roleCode || currentUser?.roleCode === roleCode;
    if (isCurrentUser) {
      const nextUser = { ...currentUser, ...updated, role: roleCode, roleCode };
      storageService.setItem(STORAGE_KEYS.auth, { isAuthenticated: true, user: nextUser });
      set({ user: nextUser, profiles: getProfiles() });
    } else {
      set({ profiles: getProfiles() });
    }
    return updated;
  },
  resetProfile: (roleCode) => {
    const restored = resetProfileRecord(roleCode);
    const currentUser = get().user;
    const isCurrentUser = currentUser?.role === roleCode || currentUser?.roleCode === roleCode;
    if (isCurrentUser) {
      const nextUser = { ...currentUser, ...restored, role: roleCode, roleCode };
      storageService.setItem(STORAGE_KEYS.auth, { isAuthenticated: true, user: nextUser });
      set({ user: nextUser, profiles: getProfiles() });
    } else {
      set({ profiles: getProfiles() });
    }
    return restored;
  },
  logout: () => {
    storageService.removeItem(STORAGE_KEYS.auth);
    set({ user: null, isAuthenticated: false });
  },
}));
