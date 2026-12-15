"use client";

import { Moon, Sun } from "lucide-react";
import { setThemePreference, useIsDark } from "@/lib/theme";
import { useLocale } from "@/lib/locale";

interface ThemeToggleProps {
  onToggleSound?: () => void;
}

/** Quick light/dark switch (used on the docs page; the editor uses the settings popup). */
export function ThemeToggle({ onToggleSound }: ThemeToggleProps) {
  const isDark = useIsDark();
  const isEn = useLocale() === "en";

  const toggle = () => {
    onToggleSound?.();
    setThemePreference(isDark ? "light" : "dark");
  };

  return (
    <button
      type="button"
      onClick={toggle}
      title={
        isDark
          ? isEn
            ? "Switch to Light Mode"
            : "Ganti ke mode terang (Light Mode)"
          : isEn
          ? "Switch to Dark Mode"
          : "Ganti ke mode gelap (Dark Mode)"
      }
      aria-label={
        isDark
          ? isEn
            ? "Switch to Light Mode"
            : "Ganti ke mode terang"
          : isEn
          ? "Switch to Dark Mode"
          : "Ganti ke mode gelap"
      }
      className="inline-flex items-center justify-center w-8 h-8 rounded-xl border border-[#e2e2dc] bg-[#fbfbfa] hover:bg-[#edeef0] text-[#475569] hover:text-[#0f172a] transition-all cursor-pointer dark:border-[var(--nc-border)] dark:bg-[var(--nc-bg-interactive)] dark:text-[var(--nc-fg-secondary)] dark:hover:bg-[var(--nc-bg-raised)] dark:hover:border-[var(--nc-border-strong)] dark:hover:text-[var(--nc-fg)]"
    >
      {isDark ? (
        <Sun className="w-4 h-4 text-amber-300" />
      ) : (
        <Moon className="w-4 h-4 text-[#5b45ff]" />
      )}
    </button>
  );
}
