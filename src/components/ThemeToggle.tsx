'use client';

import * as React from 'react';
import { useTheme } from 'next-themes';
import { Moon, Sun } from 'lucide-react';

export function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <button className="w-10 h-10 p-2 rounded-full glass-card hover:bg-white/10 dark:hover:bg-white/10 transition-colors flex items-center justify-center opacity-0">
        <span className="sr-only">Toggle theme</span>
      </button>
    );
  }

  const currentTheme = theme === 'system' ? resolvedTheme : theme;

  return (
    <button
      onClick={() => setTheme(currentTheme === 'dark' ? 'light' : 'dark')}
      className="relative w-10 h-10 rounded-full glass-card overflow-hidden hover:scale-105 active:scale-95 transition-all shadow-sm border border-black/5 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/10 flex items-center justify-center text-foreground group"
      aria-label="Toggle theme"
    >
      <div className="relative flex items-center justify-center w-full h-full">
        {/* Sun Icon */}
        <Sun 
          className="absolute w-5 h-5 transition-all duration-500 ease-in-out dark:scale-0 dark:-rotate-90 scale-100 rotate-0 text-amber-500" 
        />
        {/* Moon Icon */}
        <Moon 
          className="absolute w-5 h-5 transition-all duration-500 ease-in-out dark:scale-100 dark:rotate-0 scale-0 rotate-90 text-primary" 
        />
      </div>
    </button>
  );
}
