import React, { useEffect, useState } from 'react';
import { Sun, Moon } from 'lucide-react';

export default function ThemeToggle() {
  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('instakilo_theme');
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  // Apply theme on mount and whenever isDark changes
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
      localStorage.setItem('instakilo_theme', 'dark');
    } else {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
      localStorage.setItem('instakilo_theme', 'light');
    }
    // Also update body bg for consistency
    document.body.classList.toggle('dark', isDark);
  }, [isDark]);

  // Initialize theme on first mount
  useEffect(() => {
    const saved = localStorage.getItem('instakilo_theme');
    const root = document.documentElement;
    if (saved === 'dark') {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
    } else if (saved === 'light') {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
    }
  }, []);

  // Sync between tabs/instances
  useEffect(() => {
    const handleStorage = (e) => {
      if (e.key === 'instakilo_theme') {
        setIsDark(e.newValue === 'dark');
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const toggleTheme = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDark(prev => !prev);
  };

  return (
    <button
      onClick={toggleTheme}
      className="p-2 rounded-lg bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 transition-all duration-200 cursor-pointer text-gray-700 dark:text-gray-200 flex items-center justify-center shrink-0 active:scale-90"
      aria-label="Toggle theme"
      type="button"
    >
      {isDark ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-indigo-600" />}
    </button>
  );
}
