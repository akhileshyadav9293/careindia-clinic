import { create } from 'zustand';
import { STORAGE_KEYS } from '@/constants/app';
import {
  authenticateDemoUser,
  getProfiles,
  resetProfile as resetProfileRecord,
  updateProfile as updateProfileRecord,
} from '@/modules/auth/services/authService';
import { staffService } from '@/modules/staff/services/staffService';
import { storageService } from '@/services/storageService';

const initialProfiles = getProfiles();
const savedSession = storageService.getItem(STORAGE_KEYS.auth);

function hydrateSavedUser() {
  if (!savedSession?.isAuthenticated || !savedSession?.user) return null;
  const u = savedSession.user;
  if (u.staffId) {
    const liveStaff = staffService.getStaffById(u.staffId);
    if (liveStaff && (liveStaff.status !== 'Active' || !liveStaff.loginAccess)) {
      storageService.removeItem(STORAGE_KEYS.auth);
      return null;
    }
    if (liveStaff) {
      return {
        ...u,
        name: liveStaff.fullName,
        profilePhoto: liveStaff.profilePhoto || u.profilePhoto || '',
        roleCode: liveStaff.roleId,
        role: liveStaff.roleId,
      };
    }
  }
  const roleCode =
    u.roleCode ||
    u.role ||
    (u.email === 'operator@careindia.com' ? 'operator' : 'admin');
  const baseProfile = initialProfiles[roleCode] || {};
  return {
    ...baseProfile,
    ...u,
    role: roleCode,
    roleCode,
  };
}

const savedUser = hydrateSavedUser();

export const useAuthStore = create((set, get) => ({
  user: savedUser,
  isAuthenticated: Boolean(savedUser),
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
