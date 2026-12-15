"use client";

import { useSyncExternalStore } from "react";
import { I18N_DICT } from "@/lib/i18n-dict";
import type { I18nDictionary, Locale } from "@/lib/i18n-dict";

export { I18N_DICT };
export type { I18nDictionary, Locale };

const STORAGE_KEY = "pseudo-locale";
const DEFAULT_LOCALE: Locale = "id";

let memoryLocale: Locale = DEFAULT_LOCALE;
let storageUnavailable = false;
const listeners = new Set<() => void>();

function readLocale(): Locale {
  if (typeof window === "undefined") return DEFAULT_LOCALE;
  if (storageUnavailable) return memoryLocale;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === "en" ? "en" : "id";
  } catch {
    return memoryLocale;
  }
}

function applyLocale(locale: Locale): void {
  if (typeof document !== "undefined") {
    document.documentElement.lang = locale;
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (typeof window === "undefined") {
    return () => {
      listeners.delete(listener);
    };
  }

  applyLocale(readLocale());

  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY || e.key === null) {
      storageUnavailable = false;
      applyLocale(readLocale());
      listener();
    }
  };

  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** Persist and apply the active UI locale ("id" | "en"). */
export function setLocale(locale: Locale): void {
  const next: Locale = locale === "en" ? "en" : "id";
  memoryLocale = next;
  try {
    localStorage.setItem(STORAGE_KEY, next);
    storageUnavailable = false;
  } catch {
    storageUnavailable = true;
  }
  applyLocale(next);
  listeners.forEach((listener) => listener());
}

/** Flip between Indonesian ("id") and English ("en") UI chrome. */
export function toggleLocale(): void {
  setLocale(readLocale() === "id" ? "en" : "id");
}

/** Reactive hook returning the current UI locale (hydration-safe, defaults to "id"). */
export function useLocale(): Locale {
  return useSyncExternalStore(subscribe, readLocale, () => DEFAULT_LOCALE);
}

/** Reactive hook returning the typed UI translation dictionary for the active locale. */
export function useT(): I18nDictionary {
  const locale = useLocale();
  return I18N_DICT[locale];
}
