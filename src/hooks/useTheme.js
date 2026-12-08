import { useCallback, useEffect, useState } from 'react';
import {
  getStoredValue,
  setStoredValue,
} from '../services/preferencesStorage';
import { THEME_STORAGE_KEY } from '../utils/constants';

function readInitialTheme() {
  const saved = getStoredValue(THEME_STORAGE_KEY, null);
  return saved === 'dark' || saved === 'light' ? saved : 'light';
}

/**
 * Manages light/dark theme preference and persists it via preferencesStorage
 * without modifying equipment inventory data.
 */
export function useTheme() {
  const [theme, setTheme] = useState(readInitialTheme);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('data-theme', theme);
    }
    setStoredValue(THEME_STORAGE_KEY, theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  return {
    theme,
    isDark: theme === 'dark',
    setTheme,
    toggleTheme,
  };
}
