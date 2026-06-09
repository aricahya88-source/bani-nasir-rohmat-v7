'use client';

import { Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';

type ThemeMode = 'light' | 'dark';

const STORAGE_KEY = 'bani-nr-theme';

function applyTheme(theme: ThemeMode) {
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<ThemeMode>('light');

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY) as ThemeMode | null;
    const preferred: ThemeMode = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    const nextTheme = saved === 'dark' || saved === 'light' ? saved : preferred;
    setTheme(nextTheme);
    applyTheme(nextTheme);
  }, []);

  function toggleTheme() {
    const nextTheme: ThemeMode = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    applyTheme(nextTheme);
    window.localStorage.setItem(STORAGE_KEY, nextTheme);
  }

  return (
    <button className="button theme-toggle" type="button" onClick={toggleTheme} aria-label={`Aktifkan mode ${theme === 'dark' ? 'terang' : 'gelap'}`}>
      {theme === 'dark' ? <Sun size={17} strokeWidth={2.2} aria-hidden="true" /> : <Moon size={17} strokeWidth={2.2} aria-hidden="true" />}
      <span className="theme-toggle-label">{theme === 'dark' ? 'Terang' : 'Gelap'}</span>
    </button>
  );
}
