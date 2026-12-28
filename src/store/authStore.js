import { create } from 'zustand';
import { STORAGE_KEYS } from '@/constants/app';
import { authenticateDemoUser } from '@/modules/auth/services/authService';
import { storageService } from '@/services/storageService';

const savedSession = storageService.getItem(STORAGE_KEYS.auth);
const savedUser = savedSession?.user
  ? {
      ...savedSession.user,
      role: savedSession.user.email === 'operator@careindia.com' ? 'operator' : 'admin',
      roleLabel: savedSession.user.email === 'operator@careindia.com' ? 'Clinic Operator' : 'Clinic Administrator',
    }
  : null;

export const useAuthStore = create((set) => ({
  user: savedSession?.isAuthenticated ? savedUser : null,
  isAuthenticated: Boolean(savedSession?.isAuthenticated),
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

    set({ user: result.user, isAuthenticated: true });
    return { success: true };
  },
  logout: () => {
    storageService.removeItem(STORAGE_KEYS.auth);
    set({ user: null, isAuthenticated: false });
  },
}));
