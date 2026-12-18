"use client";

import { useEffect } from "react";
import {
  Minus,
  Monitor,
  Moon,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Sun,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  FONT_SIZE_MAX,
  FONT_SIZE_MIN,
  clampFontSize,
  resetEditorSettings,
  updateEditorSettings,
  useEditorSettings,
} from "@/lib/editor-settings";
import { setLocale, useLocale, useT } from "@/lib/locale";
import { setSoundVolume, useSoundVolume } from "@/lib/sound-volume";
import {
  setThemePreference,
  useThemePreference,
  type ThemePreference,
} from "@/lib/theme";
import {
  useAnimatedPresence,
  type AnimatedPresenceStage,
} from "@/lib/use-animated-presence";

export interface QuickSettingsModalProps {
  open: boolean;
  onClose: () => void;
}

function ToggleSwitch({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-1.5">
      <div className="min-w-0">
        <p className="text-sm font-medium text-[var(--nc-fg)]">{label}</p>
        {description ? (
          <p className="text-xs text-[var(--nc-fg-muted)]">{description}</p>
        ) : null}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--nc-brand)] ${
          checked
            ? "border-transparent bg-[var(--nc-brand)] dark:bg-[var(--nc-emerald)]"
            : "border-transparent bg-[var(--nc-bg-raised)] dark:border-[var(--nc-border)] dark:bg-[#1a1a1a]"
        }`}
      >
        <span
          className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
            checked ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </button>
    </div>
  );
}

function QuickSettingsModalInner({
  stage,
  onClose,
}: {
  stage: AnimatedPresenceStage;
  onClose: () => void;
}) {
  const locale = useLocale();
  const t = useT();
  const themePref = useThemePreference();
  const editor = useEditorSettings();
  const soundVolume = useSoundVolume();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const themeOptions: Array<{
    value: ThemePreference;
    label: string;
    icon: React.ReactNode;
  }> = [
    { value: "light", label: t.settings.theme.light, icon: <Sun className="h-4 w-4" /> },
    { value: "dark", label: t.settings.theme.dark, icon: <Moon className="h-4 w-4" /> },
    {
      value: "system",
      label: t.settings.theme.system,
      icon: <Monitor className="h-4 w-4" />,
    },
  ];

  const tabSizes: Array<2 | 4 | 8> = [2, 4, 8];

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-[2px] p-3 sm:p-4 ${
        stage === "enter"
          ? "nc-backdrop-enter"
          : "nc-backdrop-exit pointer-events-none"
      }`}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.settings.title}
        className={`flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-[var(--nc-border)] bg-[var(--nc-bg-panel)] shadow-2xl ${
          stage === "enter" ? "nc-modal-enter" : "nc-modal-exit"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--nc-border-subtle)] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <SlidersHorizontal className="h-4 w-4 text-[var(--nc-brand)] dark:text-[#5eead4]" />
            <h2 className="text-base font-bold text-[var(--nc-fg)]">
              {t.settings.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="nc-press flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] text-[var(--nc-fg-muted)] transition-colors hover:border-[var(--nc-border-strong)] hover:text-[var(--nc-fg)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          {/* 1. Theme Mode */}
          <section>
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--nc-fg-muted)]">
                {locale === "en" ? "INTERFACE THEME" : "TEMA ANTARMUKA"}
              </span>
              <span className="rounded-md bg-[var(--nc-emerald-tint)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--nc-emerald-bright)]">
                WCAG AA+ 4.5:1
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {themeOptions.map((opt) => {
                const active = themePref === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setThemePreference(opt.value)}
                    className={`nc-press flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors ${
                      active
                        ? "border-[var(--nc-brand)] bg-[var(--nc-brand)] text-white shadow-sm"
                        : "border-[var(--nc-border)] bg-[var(--nc-bg-card)] text-[var(--nc-fg-secondary)] hover:border-[var(--nc-border-strong)] hover:text-[var(--nc-fg)]"
                    }`}
                  >
                    {opt.icon}
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2. Interface Language */}
          <section>
            <div className="mb-2.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--nc-fg-muted)]">
                {t.settings.sections.language.toUpperCase()}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setLocale("id")}
                className={`nc-press cursor-pointer rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors ${
                  locale === "id"
                    ? "border-[var(--nc-brand)] bg-[var(--nc-brand)] text-white shadow-sm"
                    : "border-[var(--nc-border)] bg-[var(--nc-bg-card)] text-[var(--nc-fg-secondary)] hover:border-[var(--nc-border-strong)] hover:text-[var(--nc-fg)]"
                }`}
              >
                Indonesia (ID)
              </button>
              <button
                type="button"
                onClick={() => setLocale("en")}
                className={`nc-press cursor-pointer rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors ${
                  locale === "en"
                    ? "border-[var(--nc-brand)] bg-[var(--nc-brand)] text-white shadow-sm"
                    : "border-[var(--nc-border)] bg-[var(--nc-bg-card)] text-[var(--nc-fg-secondary)] hover:border-[var(--nc-border-strong)] hover:text-[var(--nc-fg)]"
                }`}
              >
                English (EN)
              </button>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[var(--nc-fg-muted)]">
              {t.settings.language.contentLanguageNote}
            </p>
          </section>

          {/* 3. Editor & Sound Preferences */}
          <section className="border-t border-[var(--nc-border-subtle)] pt-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--nc-fg-muted)]">
                {locale === "en"
                  ? "EDITOR & SOUND PREFERENCES"
                  : "PREFERENSI EDITOR & SUARA"}
              </span>
              <button
                type="button"
                onClick={() => resetEditorSettings()}
                className="nc-press inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium text-[var(--nc-fg-muted)] transition-colors hover:bg-[var(--nc-bg-interactive)] hover:text-[var(--nc-fg)]"
              >
                <RotateCcw className="h-3 w-3" />
                <span>{t.common.reset}</span>
              </button>
            </div>

            <div className="space-y-3">
              {/* Font Size */}
              <div className="flex items-center justify-between gap-4">
                <span className="text-sm font-medium text-[var(--nc-fg)]">
                  {t.settings.editor.fontSize}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label={locale === "en" ? "Decrease font size" : "Perkecil huruf"}
                    onClick={() =>
                      updateEditorSettings((prev) => ({
                        ...prev,
                        fontSize: clampFontSize(prev.fontSize - 1),
                      }))
                    }
                    className="nc-press flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] text-[var(--nc-fg-secondary)] hover:border-[var(--nc-border-strong)]"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-11 text-center font-mono text-xs font-semibold text-[var(--nc-fg)]">
                    {editor.fontSize}px
                  </span>
                  <button
                    type="button"
                    aria-label={locale === "en" ? "Increase font size" : "Perbesar huruf"}
                    onClick={() =>
                      updateEditorSettings((prev) => ({
                        ...prev,
                        fontSize: clampFontSize(prev.fontSize + 1),
                      }))
                    }
                    className="nc-press flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] text-[var(--nc-fg-secondary)] hover:border-[var(--nc-border-strong)]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <input
                type="range"
                min={FONT_SIZE_MIN}
                max={FONT_SIZE_MAX}
                step={1}
                value={editor.fontSize}
                aria-label={t.settings.editor.fontSize}
                onChange={(e) =>
                  updateEditorSettings((prev) => ({
                    ...prev,
                    fontSize: clampFontSize(Number(e.target.value)),
                  }))
                }
                className="w-full cursor-pointer accent-[var(--nc-brand)] dark:accent-[var(--nc-emerald)]"
              />

              {/* Tab Size */}
              <div className="flex items-center justify-between gap-4">
                <span className="text-sm font-medium text-[var(--nc-fg)]">
                  {t.settings.editor.tabSize}
                </span>
                <div className="inline-flex rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] p-0.5">
                  {tabSizes.map((size) => {
                    const active = editor.tabSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() =>
                          updateEditorSettings((prev) => ({
                            ...prev,
                            tabSize: size,
                          }))
                        }
                        className={`nc-press cursor-pointer rounded-md px-3 py-1 font-mono text-xs font-semibold transition-colors ${
                          active
                            ? "bg-[var(--nc-brand)] text-white shadow-sm"
                            : "text-[var(--nc-fg-muted)] hover:text-[var(--nc-fg)]"
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Editor Boolean Switches */}
              <div className="divide-y divide-[var(--nc-border-subtle)]">
                <ToggleSwitch
                  checked={editor.intellisense}
                  onChange={(next) =>
                    updateEditorSettings((prev) => ({ ...prev, intellisense: next }))
                  }
                  label={t.settings.editor.intellisense}
                  description={
                    locale === "en"
                      ? "Show PseudoComp keyword & Kamus completions while typing"
                      : "Tampilkan saran kata kunci PseudoComp & variabel Kamus saat mengetik"
                  }
                />
                <ToggleSwitch
                  checked={editor.autoCloseBlocks}
                  onChange={(next) =>
                    updateEditorSettings((prev) => ({
                      ...prev,
                      autoCloseBlocks: next,
                    }))
                  }
                  label={t.settings.editor.autoCloseBlocks}
                  description={
                    locale === "en"
                      ? "Automatically append endif, endfor, endwhile, endprogram"
                      : "Otomatis menambahkan endif, endfor, endwhile, endprogram"
                  }
                />
                <ToggleSwitch
                  checked={editor.rainbow.enabled}
                  onChange={(next) =>
                    updateEditorSettings((prev) => ({
                      ...prev,
                      rainbow: { ...prev.rainbow, enabled: next },
                    }))
                  }
                  label={t.settings.editor.indentRainbow}
                  description={
                    locale === "en"
                      ? "Color-code nested indentation levels for readability"
                      : "Warnai tingkat indentasi bersarang agar blok mudah dibaca"
                  }
                />
              </div>

              {/* Sound Volume */}
              <div className="pt-1">
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSoundVolume(soundVolume > 0 ? 0 : 0.4)}
                      aria-label={t.settings.editor.keySound}
                      className="nc-press flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] text-[var(--nc-fg-secondary)] hover:border-[var(--nc-border-strong)]"
                    >
                      {soundVolume > 0 ? (
                        <Volume2 className="h-3.5 w-3.5 text-[var(--nc-brand)] dark:text-[#5eead4]" />
                      ) : (
                        <VolumeX className="h-3.5 w-3.5 text-[var(--nc-fg-muted)]" />
                      )}
                    </button>
                    <span className="text-sm font-medium text-[var(--nc-fg)]">
                      {t.settings.editor.keySound}
                    </span>
                  </div>
                  <span className="font-mono text-xs font-semibold text-[var(--nc-fg-muted)]">
                    {Math.round(soundVolume * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={Math.round(soundVolume * 100)}
                  aria-label={t.settings.editor.keySound}
                  onChange={(e) => setSoundVolume(Number(e.target.value) / 100)}
                  className="w-full cursor-pointer accent-[var(--nc-brand)] dark:accent-[var(--nc-emerald)]"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end border-t border-[var(--nc-border-subtle)] bg-[var(--nc-bg-elevated-0)] px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="nc-press cursor-pointer rounded-xl bg-[var(--nc-brand)] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--nc-brand-hover)]"
          >
            {locale === "en" ? "Done" : "Selesai"}
          </button>
        </div>
      </div>
    </div>
  );
}

export function QuickSettingsModal({ open, onClose }: QuickSettingsModalProps) {
  const { mounted, stage } = useAnimatedPresence(open, 260);
  if (!mounted) return null;
  return <QuickSettingsModalInner stage={stage} onClose={onClose} />;
}
