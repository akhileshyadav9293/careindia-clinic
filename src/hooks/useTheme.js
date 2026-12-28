import { useEffect } from 'react';
import { useUiStore } from '@/store/uiStore';
import { applyTheme, watchSystemTheme } from '@/utils/theme';

export function useTheme() {
  const theme = useUiStore((state) => state.theme);
  const setTheme = useUiStore((state) => state.setTheme);

  useEffect(() => {
    applyTheme(theme);
    if (theme !== 'system') return undefined;
    return watchSystemTheme(() => applyTheme('system'));
  }, [theme]);

  const cycleTheme = () => {
    const themes = ['light', 'dark', 'system'];
    setTheme(themes[(themes.indexOf(theme) + 1) % themes.length]);
  };

  return { theme, setTheme, cycleTheme };
}
