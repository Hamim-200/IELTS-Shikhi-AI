"use client";

import { Moon, Sun } from "lucide-react";
import type { DashboardTheme } from "@/lib/dashboard-theme";

type Props = { theme: DashboardTheme; onToggle: () => void };

// Sun / moon button in the dashboard top bar.
export function ThemeToggle({ theme, onToggle }: Props) {
  const dark = theme === "dark";
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      title={dark ? "Light theme" : "Dark theme"}
      className="relative inline-flex size-10 items-center justify-center overflow-hidden rounded-full text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Sun
        aria-hidden="true"
        className={`absolute size-5 transition-all duration-300 ${dark ? "rotate-90 scale-0 opacity-0" : "rotate-0 scale-100 opacity-100"}`}
      />
      <Moon
        aria-hidden="true"
        className={`absolute size-5 transition-all duration-300 ${dark ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-0 opacity-0"}`}
      />
    </button>
  );
}
