import { STORAGE_KEYS } from '@/constants/app';
import { storageService } from '@/services/storageService';

const systemThemeQuery = '(prefers-color-scheme: dark)';

export function getSystemTheme() {
  return window.matchMedia(systemThemeQuery).matches ? 'dark' : 'light';
}

export function applyTheme(theme) {
  const resolvedTheme = theme === 'system' ? getSystemTheme() : theme;
  document.documentElement.classList.toggle('dark', resolvedTheme === 'dark');
  document.documentElement.style.colorScheme = resolvedTheme;
  return resolvedTheme;
}

export function initializeTheme() {
  const savedTheme = storageService.getItem(STORAGE_KEYS.theme, 'system');
  applyTheme(['light', 'dark', 'system'].includes(savedTheme) ? savedTheme : 'system');
}

export function watchSystemTheme(callback) {
  const mediaQuery = window.matchMedia(systemThemeQuery);
  mediaQuery.addEventListener('change', callback);
  return () => mediaQuery.removeEventListener('change', callback);
}
