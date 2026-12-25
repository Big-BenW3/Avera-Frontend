"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/lib/theme";

/**
 * The visible icon is driven by the html dataset in CSS (see globals.css),
 * not by React state, so the icon is correct on first paint in every tab
 * and never flashes while state catches up. The provider owns the value.
 */
export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const label = theme === "dark" ? "Switch to light theme" : "Switch to dark theme";

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggleTheme}
      aria-label={label}
      aria-pressed={theme === "dark"}
      title={label}
    >
      <Sun className="icon-sun" size={15} aria-hidden="true" />
      <Moon className="icon-moon" size={15} aria-hidden="true" />
    </button>
  );
}
