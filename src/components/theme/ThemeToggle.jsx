import { Moon, Sun, SunMoon } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useTheme } from '@/hooks/useTheme';

const themeDetails = {
  light: { label: 'Light theme. Switch to dark.', icon: Sun },
  dark: { label: 'Dark theme. Switch to system.', icon: Moon },
  system: { label: 'System theme. Switch to light.', icon: SunMoon },
};

export function ThemeToggle({ className = '' }) {
  const { theme, cycleTheme } = useTheme();
  const details = themeDetails[theme];
  const Icon = details.icon;

  return (
    <Button
      variant="ghost"
      size="icon"
      className={className}
      onClick={cycleTheme}
      aria-label={details.label}
      title={details.label}
    >
      <Icon className="h-5 w-5" />
    </Button>
  );
}
