import { create } from 'zustand';
import { STORAGE_KEYS } from '@/constants/app';
import { storageService } from '@/services/storageService';

export const availableThemes = ['light', 'dark', 'system'];

export const useUiStore = create((set) => ({
  sidebarCollapsed: storageService.getItem(STORAGE_KEYS.sidebar, false),
  mobileSidebarOpen: false,
  theme: availableThemes.includes(storageService.getItem(STORAGE_KEYS.theme, 'system'))
    ? storageService.getItem(STORAGE_KEYS.theme, 'system')
    : 'system',
  toggleSidebar: () =>
    set((state) => {
      const sidebarCollapsed = !state.sidebarCollapsed;
      storageService.setItem(STORAGE_KEYS.sidebar, sidebarCollapsed);
      return { sidebarCollapsed };
    }),
  openMobileSidebar: () => set({ mobileSidebarOpen: true }),
  closeMobileSidebar: () => set({ mobileSidebarOpen: false }),
  setTheme: (theme) => {
    if (!availableThemes.includes(theme)) return;
    storageService.setItem(STORAGE_KEYS.theme, theme);
    set({ theme });
  },
}));
