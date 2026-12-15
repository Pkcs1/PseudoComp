"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  CheckCircle2,
  FileText,
  Flame,
  GitFork,
  Home,
  Keyboard,
  ListChecks,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
  Table2,
  Terminal,
  X,
} from "lucide-react";
import { PROBLEMS } from "@/lib/curriculum";
import { toggleLocale, useLocale, useT } from "@/lib/locale";
import { getStreakDays, useProgress } from "@/lib/progress-store";
import { setThemePreference, useIsDark } from "@/lib/theme";
import { useAnimatedPresence } from "@/lib/use-animated-presence";
import { CommandPalette } from "./command-palette";
import { QuickSettingsModal } from "./quick-settings-modal";

export type NavSection =
  | "home"
  | "courses"
  | "practice"
  | "roadmap"
  | "sandbox"
  | "docs"
  | "trace"
  | "problem";

export interface AppShellProps {
  activeNav?: NavSection;
  showLeftRail?: boolean;
  fullHeight?: boolean;
  topSlot?: React.ReactNode;
  ctaSlot?: React.ReactNode;
  hideNavbarLinks?: boolean;
  children: React.ReactNode;
}

const commandPaletteListeners = new Set<() => void>();
const quickSettingsListeners = new Set<() => void>();

/** Programmatically open the global Command Palette from any client component. */
export function openCommandPalette(): void {
  commandPaletteListeners.forEach((listener) => listener());
}

/** Programmatically open the global Quick Settings modal from any client component. */
export function openQuickSettings(): void {
  quickSettingsListeners.forEach((listener) => listener());
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
  if (target.isContentEditable) return true;
  return Boolean(target.closest("[contenteditable='true']"));
}

function BrandMark() {
  return (
    <span
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#3b5bdb]/80 bg-[#141935] shadow-sm"
      aria-hidden="true"
    >
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M4.5 18V6.2H9.3C11.4 6.2 12.7 7.3 12.7 9.3C12.7 11.3 11.4 12.4 9.3 12.4H6.8V18H4.5ZM6.8 10.5H9C10 10.5 10.5 10 10.5 9.3C10.5 8.5 10 8.1 9 8.1H6.8V10.5Z"
          fill="#F8FAFC"
        />
        <path
          d="M18.6 15.8C17.8 16.9 16.5 17.6 14.9 17.6C12.3 17.6 10.7 15.8 10.7 13.3C10.7 10.8 12.3 9 14.9 9C16.4 9 17.6 9.6 18.4 10.6L16.8 11.9C16.3 11.3 15.7 10.9 14.9 10.9C13.6 10.9 12.8 11.9 12.8 13.3C12.8 14.7 13.6 15.7 14.9 15.7C15.8 15.7 16.4 15.3 16.9 14.6L18.6 15.8Z"
          fill="#60A5FA"
        />
        <path
          d="M15.4 5.2L19.6 8.3L15.4 11.4"
          stroke="#22C55E"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export function AppShell({
  activeNav,
  showLeftRail = false,
  fullHeight = false,
  topSlot,
  ctaSlot,
  hideNavbarLinks = false,
  children,
}: AppShellProps) {
  const router = useRouter();
  const locale = useLocale();
  const t = useT();
  const isDark = useIsDark();
  const progress = useProgress();

  const [paletteOpen, setPaletteOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [railVisible, setRailVisible] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileDrawer = useAnimatedPresence(mobileMenuOpen, 180);

  const solvedCount = progress.solvedIds.length;
  const totalProblems = PROBLEMS.length;
  const streak = progress.activeDays.length > 0 ? getStreakDays(progress) : 0;

  const handleOpenPalette = useCallback(() => {
    setSettingsOpen(false);
    setMobileMenuOpen(false);
    setPaletteOpen(true);
  }, []);

  const handleOpenSettings = useCallback(() => {
    setPaletteOpen(false);
    setMobileMenuOpen(false);
    setSettingsOpen(true);
  }, []);

  useEffect(() => {
    commandPaletteListeners.add(handleOpenPalette);
    quickSettingsListeners.add(handleOpenSettings);
    return () => {
      commandPaletteListeners.delete(handleOpenPalette);
      quickSettingsListeners.delete(handleOpenSettings);
    };
  }, [handleOpenPalette, handleOpenSettings]);

  // Global keyboard shortcuts: Ctrl+K/Cmd+K, Ctrl+E -> /sandbox, Ctrl+T -> /trace
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      if (!mod || e.altKey) return;
      const key = e.key.toLowerCase();

      if (key === "k") {
        e.preventDefault();
        setSettingsOpen(false);
        setMobileMenuOpen(false);
        setPaletteOpen((prev) => !prev);
        return;
      }

      if (isEditableTarget(e.target)) return;

      if (key === "e" && !e.shiftKey) {
        e.preventDefault();
        setPaletteOpen(false);
        setSettingsOpen(false);
        router.push("/sandbox");
        return;
      }

      if (key === "t" && !e.shiftKey) {
        e.preventDefault();
        setPaletteOpen(false);
        setSettingsOpen(false);
        router.push("/trace");
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [router]);

  const desktopNavItems: Array<{
    key: NavSection;
    href: string;
    label: string;
  }> = [
    { key: "courses", href: "/courses", label: t.nav.courses },
    { key: "practice", href: "/practice", label: t.nav.practice },
    { key: "roadmap", href: "/roadmap", label: t.nav.roadmap },
    { key: "sandbox", href: "/sandbox", label: t.nav.sandbox },
    { key: "docs", href: "/docs", label: t.nav.docs },
  ];

  const railTopItems: Array<{
    key: NavSection;
    href: string;
    label: string;
    icon: React.ReactNode;
  }> = [
    {
      key: "home",
      href: "/",
      label: t.mobileNav.home,
      icon: <Home className="h-[18px] w-[18px]" />,
    },
    {
      key: "roadmap",
      href: "/roadmap",
      label: t.nav.roadmap,
      icon: <GitFork className="h-[18px] w-[18px]" />,
    },
    {
      key: "practice",
      href: "/practice",
      label: t.nav.practice,
      icon: <ListChecks className="h-[18px] w-[18px]" />,
    },
    {
      key: "courses",
      href: "/courses",
      label: t.nav.courses,
      icon: <BookOpen className="h-[18px] w-[18px]" />,
    },
    {
      key: "sandbox",
      href: "/sandbox",
      label: t.nav.sandbox,
      icon: <Terminal className="h-[18px] w-[18px]" />,
    },
    {
      key: "docs",
      href: "/docs",
      label: t.nav.docs,
      icon: <FileText className="h-[18px] w-[18px]" />,
    },
  ];

  const mobileTabs: Array<{
    key: NavSection;
    href: string;
    label: string;
    icon: React.ReactNode;
  }> = [
    {
      key: "roadmap",
      href: "/roadmap",
      label: t.mobileNav.roadmap,
      icon: <GitFork className="h-[18px] w-[18px]" />,
    },
    {
      key: "practice",
      href: "/practice",
      label: t.mobileNav.practice,
      icon: <ListChecks className="h-[18px] w-[18px]" />,
    },
    {
      key: "courses",
      href: "/courses",
      label: t.mobileNav.courses,
      icon: <BookOpen className="h-[18px] w-[18px]" />,
    },
    {
      key: "sandbox",
      href: "/sandbox",
      label: t.mobileNav.sandbox,
      icon: <Terminal className="h-[18px] w-[18px]" />,
    },
    {
      key: "docs",
      href: "/docs",
      label: locale === "en" ? "Docs" : "Sheets",
      icon: <FileText className="h-[18px] w-[18px]" />,
    },
  ];

  const isNavActive = (key: NavSection) => {
    if (activeNav === key) return true;
    if (key === "practice" && activeNav === "problem") return true;
    return false;
  };

  const handleMenuButtonClick = () => {
    if (typeof window !== "undefined" && window.innerWidth >= 1024 && showLeftRail) {
      setRailVisible((prev) => !prev);
      return;
    }
    setMobileMenuOpen((prev) => !prev);
  };

  const defaultCtaHref = activeNav === "roadmap" ? "/sandbox" : "/roadmap";
  const defaultCtaLabel =
    activeNav === "roadmap" ? t.nav.openSandbox : t.nav.startRoadmap;

  return (
    <div
      className={
        fullHeight
          ? "flex h-dvh flex-col overflow-hidden bg-[var(--nc-bg-canvas)] text-[var(--nc-fg)]"
          : "flex min-h-dvh flex-col bg-[var(--nc-bg-canvas)] text-[var(--nc-fg)]"
      }
    >
      {/* Top Navbar (56px sticky) */}
      <header className="sticky top-0 z-40 h-14 shrink-0 border-b border-[var(--nc-border-subtle)] bg-[var(--nc-bg-elevated-0)]">
        <div className="flex h-full items-center justify-between gap-2 px-3 sm:px-4">
          {/* Left cluster: Menu/Rail toggle, Brand, Nav Links / topSlot */}
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={handleMenuButtonClick}
              aria-label={t.nav.menu}
              aria-expanded={mobileMenuOpen || (showLeftRail && railVisible)}
              className="nc-press flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] text-[var(--nc-fg-secondary)] transition-colors hover:border-[var(--nc-border-strong)] hover:text-[var(--nc-fg)]"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>

            <Link
              href="/"
              className="flex shrink-0 items-center gap-2 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--nc-brand)]"
            >
              <BrandMark />
              <span className="text-[15px] font-bold tracking-tight text-[var(--nc-fg)]">
                PseudoComp
              </span>
            </Link>

            {topSlot ? (
              <div className="flex min-w-0 items-center pl-1">{topSlot}</div>
            ) : !hideNavbarLinks ? (
              <nav
                aria-label="Main navigation"
                className="ml-2 hidden h-14 items-center gap-1 lg:flex"
              >
                {desktopNavItems.map((item) => {
                  const active = isNavActive(item.key);
                  return (
                    <Link
                      key={item.key}
                      href={item.href}
                      className={`relative flex h-full items-center px-3 text-[13px] font-medium transition-colors ${
                        active
                          ? "font-semibold text-[var(--nc-brand)] dark:text-[var(--nc-fg)]"
                          : "text-[var(--nc-fg-muted)] hover:text-[var(--nc-fg)]"
                      }`}
                    >
                      <span>{item.label}</span>
                      {active ? (
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-2 bottom-0 h-[2.5px] rounded-t-full bg-[var(--nc-brand)] dark:bg-[var(--nc-emerald)]"
                        />
                      ) : null}
                    </Link>
                  );
                })}
              </nav>
            ) : null}
          </div>

          {/* Right cluster: Search pill, Streak, Solved, Locale, Theme, Settings, CTA */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* Desktop Search Trigger */}
            <button
              type="button"
              onClick={handleOpenPalette}
              aria-label={`${t.nav.searchPlaceholder} (Ctrl+K)`}
              className="nc-press hidden h-8 cursor-pointer items-center gap-2 rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-card)] px-2.5 text-xs text-[var(--nc-fg-muted)] transition-colors hover:border-[var(--nc-border-strong)] hover:text-[var(--nc-fg)] md:inline-flex"
            >
              <Search className="h-3.5 w-3.5 shrink-0" />
              <span className="max-w-[110px] truncate">
                {t.nav.searchPlaceholder}
              </span>
              <kbd className="rounded border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--nc-fg-secondary)]">
                Ctrl K
              </kbd>
            </button>

            {/* Compact Search Icon (< md) */}
            <button
              type="button"
              onClick={handleOpenPalette}
              aria-label={t.common.search}
              className="nc-press flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] text-[var(--nc-fg-secondary)] transition-colors hover:border-[var(--nc-border-strong)] hover:text-[var(--nc-fg)] md:hidden"
            >
              <Search className="h-3.5 w-3.5" />
            </button>

            {/* Streak Badge */}
            <span
              title={`${streak} ${t.nav.streakDays}`}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--nc-medium)]/30 bg-[var(--nc-medium-bg)] px-2.5 text-xs font-semibold text-[var(--nc-medium)]"
            >
              <Flame className="h-3.5 w-3.5 shrink-0" />
              <span className="tabular-nums">
                {streak} {t.nav.streakDays}
              </span>
            </span>

            {/* Solved Counter Pill */}
            <Link
              key={solvedCount}
              href="/practice"
              title={`${solvedCount}/${totalProblems} ${t.nav.solvedRatio}`}
              className={`nc-press hidden h-8 items-center gap-1.5 rounded-lg border border-[var(--nc-emerald)]/30 bg-[var(--nc-emerald-tint)] px-2.5 font-mono text-xs font-semibold text-[var(--nc-emerald-bright)] transition-opacity hover:opacity-90 sm:inline-flex ${
                solvedCount > 0 ? "nc-pop" : ""
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              <span className="tabular-nums">
                {solvedCount}/{totalProblems}
              </span>
            </Link>

            {/* Locale Toggle (ID / EN) */}
            <button
              type="button"
              onClick={toggleLocale}
              aria-label={t.nav.toggleLocale}
              className="nc-press hidden h-8 min-w-[34px] cursor-pointer items-center justify-center rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] px-2 font-mono text-xs font-bold uppercase text-[var(--nc-fg-secondary)] transition-colors hover:border-[var(--nc-border-strong)] hover:text-[var(--nc-fg)] sm:inline-flex"
            >
              {locale.toUpperCase()}
            </button>

            {/* Light / Dark Quick Toggle */}
            <button
              type="button"
              onClick={() => setThemePreference(isDark ? "light" : "dark")}
              aria-label={t.nav.toggleTheme}
              className={`nc-press flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border transition-colors ${
                isDark
                  ? "border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] text-[var(--nc-fg-secondary)] hover:border-[var(--nc-border-strong)] hover:text-[var(--nc-fg)]"
                  : "border-[var(--nc-medium)]/30 bg-[var(--nc-medium-bg)] text-[var(--nc-medium)] hover:opacity-90"
              }`}
            >
              {isDark ? (
                <Moon className="h-4 w-4" />
              ) : (
                <Sun className="h-4 w-4" />
              )}
            </button>

            {/* Quick Settings Gear */}
            <button
              type="button"
              onClick={handleOpenSettings}
              aria-label={t.nav.openSettings}
              className="nc-press hidden h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] text-[var(--nc-fg-secondary)] transition-colors hover:border-[var(--nc-border-strong)] hover:text-[var(--nc-fg)] sm:flex"
            >
              <Settings className="h-4 w-4" />
            </button>

            {/* Primary CTA Slot or Default CTA */}
            {ctaSlot ? (
              <div className="hidden items-center md:flex">{ctaSlot}</div>
            ) : (
              <Link
                href={defaultCtaHref}
                className={`nc-press hidden h-8 items-center rounded-lg px-3.5 text-xs font-semibold transition-colors md:inline-flex ${
                  activeNav === "roadmap"
                    ? "bg-[var(--nc-brand)] text-white hover:bg-[var(--nc-brand-hover)]"
                    : "bg-[var(--nc-emerald)] text-[#041309] hover:opacity-90 dark:bg-[var(--nc-emerald)] dark:text-[#041309]"
                }`}
              >
                {defaultCtaLabel}
              </Link>
            )}
          </div>
        </div>

        {/* Mobile Slide-down Utility Drawer */}
        {mobileDrawer.mounted ? (
          <div
            className={`border-b border-[var(--nc-border)] bg-[var(--nc-bg-panel)] px-4 py-3 shadow-lg lg:hidden ${
              mobileDrawer.stage === "enter"
                ? "nc-modal-enter"
                : "nc-modal-exit pointer-events-none"
            }`}
          >
            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className="nc-press flex items-center gap-2 rounded-xl border border-[var(--nc-border)] bg-[var(--nc-bg-card)] px-3 py-2.5 text-xs font-semibold text-[var(--nc-fg)]"
              >
                <Home className="h-4 w-4 text-[var(--nc-brand)]" />
                <span>{t.mobileNav.home}</span>
              </Link>
              <Link
                href="/trace"
                onClick={() => setMobileMenuOpen(false)}
                className="nc-press flex items-center gap-2 rounded-xl border border-[var(--nc-border)] bg-[var(--nc-bg-card)] px-3 py-2.5 text-xs font-semibold text-[var(--nc-fg)]"
              >
                <Table2 className="h-4 w-4 text-[var(--nc-brand)]" />
                <span>{locale === "en" ? "Trace Debugger" : "Tabel Trace"}</span>
              </Link>
              <button
                type="button"
                onClick={toggleLocale}
                className="nc-press flex cursor-pointer items-center justify-between rounded-xl border border-[var(--nc-border)] bg-[var(--nc-bg-card)] px-3 py-2.5 text-xs font-semibold text-[var(--nc-fg)]"
              >
                <span>{t.nav.toggleLocale}</span>
                <span className="rounded bg-[var(--nc-bg-interactive)] px-1.5 py-0.5 font-mono text-[11px] uppercase">
                  {locale}
                </span>
              </button>
              <button
                type="button"
                onClick={handleOpenSettings}
                className="nc-press flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--nc-border)] bg-[var(--nc-bg-card)] px-3 py-2.5 text-xs font-semibold text-[var(--nc-fg)]"
              >
                <Settings className="h-4 w-4 text-[var(--nc-fg-muted)]" />
                <span>{t.settings.title}</span>
              </button>
            </div>
            <div className="mt-2.5 flex items-center justify-between rounded-xl border border-[var(--nc-emerald)]/30 bg-[var(--nc-emerald-tint)] px-3 py-2 text-xs font-semibold text-[var(--nc-emerald-bright)]">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>{t.roadmap.sidebar.progressLabel}</span>
              </span>
              <span className="font-mono">
                {solvedCount}/{totalProblems}
              </span>
            </div>
          </div>
        ) : null}
      </header>

      {/* Body Wrapper (Optional Left Rail + Main Content) */}
      <div
        className={
          fullHeight
            ? "flex min-h-0 flex-1 overflow-hidden"
            : "flex flex-1"
        }
      >
        {/* Optional Collapsible Left Icon Rail (Desktop lg+, 56px wide) */}
        {showLeftRail ? (
          <aside
            aria-label="Workspace rail"
            aria-hidden={!railVisible}
            className={`hidden shrink-0 flex-col items-center justify-between overflow-hidden bg-[var(--nc-bg-elevated-0)] py-3 transition-[width,opacity] duration-200 ease-[var(--nc-ease-out)] lg:flex ${
              railVisible
                ? "w-14 border-r border-[var(--nc-border-subtle)] opacity-100"
                : "pointer-events-none w-0 border-r-0 opacity-0"
            }`}
          >
            <div className="flex flex-col items-center gap-1.5">
              {railTopItems.map((item) => {
                const active = isNavActive(item.key);
                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    tabIndex={railVisible ? undefined : -1}
                    title={item.label}
                    aria-label={item.label}
                    aria-current={active ? "page" : undefined}
                    className={`nc-press flex h-9 w-9 items-center justify-center rounded-xl transition-colors ${
                      active
                        ? "bg-[var(--nc-brand)] text-white shadow-sm"
                        : "text-[var(--nc-fg-muted)] hover:bg-[var(--nc-bg-interactive)] hover:text-[var(--nc-fg)]"
                    }`}
                  >
                    {item.icon}
                  </Link>
                );
              })}
            </div>

            <div className="flex flex-col items-center gap-1.5">
              <Link
                href="/trace"
                tabIndex={railVisible ? undefined : -1}
                title={locale === "en" ? "Trace Table (Ctrl+T)" : "Tabel Trace (Ctrl+T)"}
                aria-label={locale === "en" ? "Trace Table" : "Tabel Trace"}
                aria-current={activeNav === "trace" ? "page" : undefined}
                className={`nc-press flex h-9 w-9 items-center justify-center rounded-xl transition-colors ${
                  activeNav === "trace"
                    ? "bg-[var(--nc-brand)] text-white shadow-sm"
                    : "text-[var(--nc-fg-muted)] hover:bg-[var(--nc-bg-interactive)] hover:text-[var(--nc-fg)]"
                }`}
              >
                <Table2 className="h-[18px] w-[18px]" />
              </Link>
              <button
                type="button"
                tabIndex={railVisible ? undefined : -1}
                onClick={handleOpenPalette}
                title={locale === "en" ? "Command Palette (Ctrl+K)" : "Palet Perintah (Ctrl+K)"}
                aria-label={locale === "en" ? "Open Command Palette" : "Buka Palet Perintah"}
                className="nc-press flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-[var(--nc-fg-muted)] transition-colors hover:bg-[var(--nc-bg-interactive)] hover:text-[var(--nc-fg)]"
              >
                <Keyboard className="h-[18px] w-[18px]" />
              </button>
              <button
                type="button"
                tabIndex={railVisible ? undefined : -1}
                onClick={handleOpenSettings}
                title={t.nav.openSettings}
                aria-label={t.nav.openSettings}
                className="nc-press flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-[var(--nc-fg-muted)] transition-colors hover:bg-[var(--nc-bg-interactive)] hover:text-[var(--nc-fg)]"
              >
                <Settings className="h-[18px] w-[18px]" />
              </button>
            </div>
          </aside>
        ) : null}

        {/* Main Viewport */}
        <main
          className={
            fullHeight
              ? "flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden pb-14 lg:pb-0"
              : "min-w-0 flex-1 pb-20 lg:pb-0"
          }
        >
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation (< lg, 5 tabs, >= 44px touch targets) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--nc-border-subtle)] bg-[var(--nc-bg-elevated-0)]/95 backdrop-blur-md lg:hidden"
      >
        <div className="grid grid-cols-5 gap-1 px-1.5 py-1.5">
          {mobileTabs.map((tab) => {
            const active = isNavActive(tab.key);
            return (
              <Link
                key={tab.key}
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={`nc-press flex min-h-[46px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[11px] font-medium transition-colors ${
                  active
                    ? "bg-[var(--nc-emerald-tint)] font-semibold text-[var(--nc-emerald-bright)]"
                    : "text-[var(--nc-fg-muted)] hover:text-[var(--nc-fg)]"
                }`}
              >
                {tab.icon}
                <span className="truncate">{tab.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Global Overlays (mounted once per AppShell) */}
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onOpenSettings={handleOpenSettings}
      />
      <QuickSettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  );
}
