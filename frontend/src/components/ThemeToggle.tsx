import { Moon, Sun, SunMedium } from 'lucide-react';
import { useTheme, Theme } from '../hooks/useTheme';

const nextTheme: Record<Theme, Theme> = {
  light: 'dark',
  dark: 'blonde',
  blonde: 'light',
};

const themeLabels: Record<Theme, string> = {
  light: 'Light',
  dark: 'Dark',
  blonde: 'Blonde',
};

const themeIcons = {
  light: Sun,
  dark: Moon,
  blonde: SunMedium,
};

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const Icon = themeIcons[theme];

  return (
    <button
      type="button"
      onClick={() => setTheme(nextTheme[theme])}
      className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md border border-border bg-surface-elevated px-2 py-2 text-xs font-medium text-text-primary hover:bg-surface-sunken sm:px-2.5"
      aria-label={`Current theme: ${themeLabels[theme]}. Switch to ${themeLabels[nextTheme[theme]]}`}
      title={`Theme: ${themeLabels[theme]} (click to change)`}
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
      <span>{themeLabels[theme]}</span>
    </button>
  );
}
