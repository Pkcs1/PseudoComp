"use client";

import { useSyncExternalStore } from "react";

/** User's theme choice. "system" follows the OS light/dark setting. */
export type ThemePreference = "light" | "dark" | "system";

const STORAGE_KEY = "pseudo-theme";
const DARK_QUERY = "(prefers-color-scheme: dark)";

const listeners = new Set<() => void>();

function readPreference(): ThemePreference {
  if (typeof window === "undefined") return "dark";
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "light" || saved === "dark" || saved === "system") {
      return saved;
    }
    return "dark";
  } catch {
    return "dark";
  }
}

function resolveDark(pref: ThemePreference): boolean {
  if (pref === "dark") return true;
  if (pref === "light") return false;
  return typeof window !== "undefined" && window.matchMedia(DARK_QUERY).matches;
}

/** Put the `dark` class on <html> to match the preference. */
function apply(pref: ThemePreference) {
  if (typeof document !== "undefined") {
    document.documentElement.classList.toggle("dark", resolveDark(pref));
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (typeof window === "undefined") {
    return () => {
      listeners.delete(listener);
    };
  }
  const media = window.matchMedia(DARK_QUERY);
  const onSystemChange = () => {
    if (readPreference() === "system") {
      apply("system");
      listener();
    }
  };
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY || e.key === null) {
      apply(readPreference());
      listener();
    }
  };
  media.addEventListener("change", onSystemChange);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    media.removeEventListener("change", onSystemChange);
    window.removeEventListener("storage", onStorage);
  };
}

export function setThemePreference(pref: ThemePreference) {
  try {
    localStorage.setItem(STORAGE_KEY, pref);
  } catch {
    // Storage unavailable: the theme still applies for this page view.
  }
  apply(pref);
  listeners.forEach((l) => l());
}

/** The saved choice (light / dark / system). Defaults to "dark" when unset. */
export function useThemePreference(): ThemePreference {
  return useSyncExternalStore(subscribe, readPreference, () => "dark");
}

/** Whether the page is currently dark (after resolving "system"). Defaults to true. */
export function useIsDark(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => resolveDark(readPreference()),
    () => true
  );
}
