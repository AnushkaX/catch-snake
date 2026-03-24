"use client";

import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

export function ThemeToggle() {
  const [mounted, setMounted] = useState(false);
  const { theme, setTheme } = useTheme();

  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <div className="h-9 w-9 rounded-lg bg-forest-900/30 animate-pulse" />
    );
  }

  return (
    <button
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className="h-9 w-9 flex items-center justify-center rounded-lg
        bg-forest-900/30 hover:bg-forest-800/50 dark:bg-forest-900/50 dark:hover:bg-forest-800/70
        text-forest-300 dark:text-forest-400
        border border-forest-800/40 dark:border-forest-700/40
        transition-colors duration-200"
      aria-label="Toggle theme"
    >
      {theme === "dark" ? (
        <Sun size={18} className="text-safety-400" />
      ) : (
        <Moon size={18} className="text-forest-700" />
      )}
    </button>
  );
}
