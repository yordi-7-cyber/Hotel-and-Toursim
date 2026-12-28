import { useEffect, useState } from 'react';

export type Theme = 'light' | 'dark' | 'blonde';
export type ResolvedTheme = Theme;

const STORAGE_KEY = 'haramaya-theme';

function getStoredTheme(): Theme {
  if (typeof window === 'undefined') return 'light';
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'light' || stored === 'dark' || stored === 'blonde') {
      return stored;
    }
  } catch (e) {
    console.error('Failed to load theme preference:', e);
  }
  return 'light';
}

function applyTheme(theme: Theme) {
  const root = document.documentElement;

  root.classList.add('theme-transitioning');
  root.classList.toggle('dark', theme === 'dark');
  root.classList.toggle('blonde', theme === 'blonde');

  requestAnimationFrame(() => {
    setTimeout(() => root.classList.remove('theme-transitioning'), 0);
  });
}

export function initializeTheme() {
  applyTheme(getStoredTheme());
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => getStoredTheme());

  useEffect(() => {
    applyTheme(theme);

    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch (e) {
      console.error('Failed to save theme preference:', e);
    }
  }, [theme]);

  return { theme, setTheme };
}
