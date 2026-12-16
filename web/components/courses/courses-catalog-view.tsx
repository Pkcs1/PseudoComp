"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Box,
  CheckCircle2,
  ChevronDown,
  Circle,
  Code2,
  Layers,
  RefreshCw,
} from "lucide-react";
import { AppShell } from "@/components/shell/app-shell";
import { MaskText } from "@/components/shell/mask-text";
import { getLocalizedCourseTracks, type CourseTrack } from "@/lib/curriculum";
import { useLocale, useT } from "@/lib/locale";
import { useProgress } from "@/lib/progress-store";

type TrackFilter = "all" | string;

interface AccentStyle {
  topBar: string;
  headerTint: string;
  iconBox: string;
  progressText: string;
  progressFill: string;
  primaryBtn: string;
}

const ACCENT_STYLES: Record<CourseTrack["accent"], AccentStyle> = {
  emerald: {
    topBar: "bg-[var(--nc-emerald)]",
    headerTint:
      "bg-gradient-to-b from-emerald-500/12 to-transparent dark:from-[#36ADA3]/20",
    iconBox:
      "border-emerald-500/30 bg-emerald-500/10 text-[var(--nc-emerald-bright)] dark:border-[#36ADA3]/40 dark:bg-[#36ADA3]/15",
    progressText: "text-[var(--nc-emerald-bright)]",
    progressFill: "bg-[var(--nc-emerald)]",
    primaryBtn:
      "bg-[var(--nc-brand)] text-white hover:bg-[var(--nc-brand-hover)]",
  },
  cobalt: {
    topBar: "bg-[var(--nc-brand)]",
    headerTint:
      "bg-gradient-to-b from-indigo-500/14 to-transparent dark:from-[#3e3e3e]/35",
    iconBox:
      "border-[var(--nc-brand)]/35 bg-[var(--nc-brand-tint)] text-[var(--nc-brand)] dark:text-[#5eead4]",
    progressText: "text-[var(--nc-brand)] dark:text-[#5eead4]",
    progressFill: "bg-[var(--nc-brand)]",
    primaryBtn:
      "bg-[var(--nc-brand)] text-white hover:bg-[var(--nc-brand-hover)]",
  },
  amber: {
    topBar: "bg-amber-500",
    headerTint:
      "bg-gradient-to-b from-amber-500/12 to-transparent dark:from-amber-500/14",
    iconBox: "border-amber-500/30 bg-amber-500/10 text-[var(--nc-medium)]",
    progressText: "text-[var(--nc-medium)]",
    progressFill: "bg-amber-500",
    primaryBtn:
      "bg-[var(--nc-bg-interactive)] text-[var(--nc-fg)] border border-[var(--nc-border)] hover:border-[var(--nc-border-strong)]",
  },
  cyan: {
    topBar: "bg-sky-500",
    headerTint:
      "bg-gradient-to-b from-sky-500/12 to-transparent dark:from-[#36ADA3]/20",
    iconBox:
      "border-sky-500/30 bg-sky-500/10 text-sky-600 dark:text-sky-400",
    progressText: "text-sky-600 dark:text-sky-400",
    progressFill: "bg-sky-500",
    primaryBtn:
      "bg-[var(--nc-brand)] text-white hover:bg-[var(--nc-brand-hover)]",
  },
};

function TrackCardIcon({
  accent,
  className,
}: {
  accent: CourseTrack["accent"];
  className?: string;
}) {
  switch (accent) {
    case "emerald":
      return <BookOpen className={className} />;
    case "cobalt":
      return <RefreshCw className={className} />;
    case "amber":
      return <Box className={className} />;
    case "cyan":
      return <Code2 className={className} />;
  }
}

function levelBadgeStyles(level: CourseTrack["level"]): string {
  switch (level) {
    case "Pemula":
      return "border-[var(--nc-easy)]/25 bg-[var(--nc-easy-bg)] text-[var(--nc-easy)]";
    case "Menengah":
      return "border-[var(--nc-medium)]/25 bg-[var(--nc-medium-bg)] text-[var(--nc-medium)]";
    case "Lanjutan":
      return "border-[var(--nc-hard)]/25 bg-[var(--nc-hard-bg)] text-[var(--nc-hard)]";
  }
}

export function CoursesCatalogView() {
  const locale = useLocale();
  const t = useT();
  const progress = useProgress();

  const [activeFilter, setActiveFilter] = useState<TrackFilter>("all");
  const [expandedSyllabus, setExpandedSyllabus] = useState<Set<string>>(
    () => new Set<string>()
  );

  const completedSet = useMemo(
    () => new Set<string>(progress.completedLessons),
    [progress.completedLessons]
  );

  const courseTracks = useMemo(
    () => getLocalizedCourseTracks(locale),
    [locale]
  );

  const overallStats = useMemo(() => {
    let totalLessons = 0;
    let completedLessons = 0;
    for (const track of courseTracks) {
      for (const lesson of track.lessons) {
        totalLessons += 1;
        if (completedSet.has(`${track.slug}/${lesson.slug}`)) {
          completedLessons += 1;
        }
      }
    }
    const pct =
      totalLessons > 0
        ? Math.round((completedLessons / totalLessons) * 100)
        : 0;
    return { totalLessons, completedLessons, pct };
  }, [courseTracks, completedSet]);

  const filterPills: Array<{ id: TrackFilter; label: string }> = [
    {
      id: "all",
      label: locale === "en" ? "All Tracks" : "Semua Jalur",
    },
    {
      id: "dasar-alpro-1",
      label: locale === "en" ? "Alpro 1 Basics" : "Dasar Alpro 1",
    },
    {
      id: "percabangan-perulangan",
      label: locale === "en" ? "Loops & Trace" : "Perulangan & Trace",
    },
    {
      id: "struct-tipe-data",
      label: locale === "en" ? "Structs & Types" : "Struct & Tipe Data",
    },
    {
      id: "transpilasi-go",
      label: locale === "en" ? "Go Transpilation" : "Transpilasi Go",
    },
  ];

  const visibleTracks = useMemo(() => {
    if (activeFilter === "all") return courseTracks;
    return courseTracks.filter((track) => track.slug === activeFilter);
  }, [activeFilter, courseTracks]);

  const toggleSyllabus = (slug: string) => {
    setExpandedSyllabus((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  };

  const localizedLevel = (level: CourseTrack["level"]): string => {
    if (level === "Pemula") return locale === "en" ? "Beginner" : "Pemula";
    if (level === "Menengah")
      return locale === "en" ? "Intermediate" : "Menengah";
    return locale === "en" ? "Advanced" : "Lanjutan";
  };

  const quickGuides = [
    {
      id: "precedence",
      title:
        locale === "en"
          ? "9 Operator Precedence Levels"
          : "9 Tingkat Presedensi Operator",
      desc:
        locale === "en"
          ? "Evaluation order for parentheses, not, div/mod, arithmetic, relational, and and/or per docs/SPEC.md."
          : "Urutan evaluasi tanda kurung, not, div/mod, aritmetika, relasional, hingga and/or sesuai docs/SPEC.md.",
      readTime: locale === "en" ? "5 Min Read" : "5 Menit Baca",
      href: "/courses/dasar-alpro-1/presedensi-operator-boolean",
      icon: (
        <Layers className="h-4 w-4 text-[var(--nc-brand)] dark:text-[#5eead4]" />
      ),
      iconBg: "border-[var(--nc-brand)]/25 bg-[var(--nc-brand-tint)]",
    },
    {
      id: "div-mod",
      title:
        locale === "en"
          ? "Division Rules: div/mod vs /"
          : "Aturan Pembagian div/mod vs /",
      desc:
        locale === "en"
          ? "Why -7 div 2 yields -3 (int64 truncate toward zero) while 7 / 2 always evaluates to real 3.5."
          : "Kenapa -7 div 2 menghasilkan -3 (int64 truncate menuju nol) sedangkan 7 / 2 selalu real 3.5.",
      readTime: locale === "en" ? "7 Min + Quiz" : "7 Menit + Kuis",
      href: "/courses/dasar-alpro-1/pembagian-div-mod-vs-real",
      icon: <Code2 className="h-4 w-4 text-[var(--nc-emerald-bright)]" />,
      iconBg: "border-[var(--nc-emerald)]/25 bg-[var(--nc-emerald-tint)]",
    },
    {
      id: "kamus-linter",
      title:
        locale === "en"
          ? "Reading Compiler Errors & Kamus Linter"
          : "Membaca Pesan Error & Linter Kamus",
      desc:
        locale === "en"
          ? "Fast diagnosis for undeclared Kamus variables, type mismatches, UNINITIALIZED reads, and endif/endwhile blocks."
          : "Diagnosis cepat variabel belum dideklarasikan di Kamus, ketidakcocokan tipe, dan blok endif/endwhile.",
      readTime: locale === "en" ? "6 Min Read" : "6 Menit Baca",
      href: "/docs",
      icon: <AlertTriangle className="h-4 w-4 text-[var(--nc-medium)]" />,
      iconBg: "border-[var(--nc-medium)]/25 bg-[var(--nc-medium-bg)]",
    },
  ];

  return (
    <AppShell
      activeNav="courses"
      ctaSlot={
        <Link
          href="/sandbox"
          className="inline-flex h-8 items-center rounded-lg bg-[var(--nc-brand)] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[var(--nc-brand-hover)]"
        >
          {t.nav.openSandbox}
        </Link>
      }
    >
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {/* Header + Overall Progress Card */}
        <header className="nc-page-enter flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-bold tracking-[0.12em] uppercase text-sky-600 dark:text-sky-400">
              {locale === "en"
                ? "ALPRO 1 CURRICULUM · CAK1BAB3 · TELKOM UNIVERSITY"
                : "KURIKULUM ALPRO 1 · CAK1BAB3 · TELKOM UNIVERSITY"}
            </p>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[var(--nc-fg)] sm:text-3xl">
              <MaskText
                text={
                  locale === "en"
                    ? "Course Catalog & Study Tracks"
                    : "Katalog Kursus & Jalur Kuliah"
                }
              />
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[var(--nc-fg-muted)]">
              {locale === "en"
                ? "Master pseudocode foundations, Kamus variable tracing, and 1-to-1 Go compilation parity step by step."
                : "Pelajari fondasi pseudocode, trace variabel Kamus, hingga paritas kompilasi bahasa Go secara bertahap."}
            </p>
          </div>

          <div className="w-full shrink-0 rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] p-4 lg:w-[290px]">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-medium text-[var(--nc-fg-secondary)]">
                {locale === "en"
                  ? "All Courses Progress"
                  : "Progres Semua Kursus"}
              </span>
              <span className="font-mono font-bold tabular-nums text-[var(--nc-emerald-bright)]">
                {overallStats.completedLessons} / {overallStats.totalLessons}{" "}
                {locale === "en" ? "Lessons" : "Materi"}
              </span>
            </div>

            <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[var(--nc-bg-raised)]">
              <div
                className="h-full rounded-full bg-[var(--nc-emerald)] transition-all duration-500"
                data-nc-bar style={{ width: `${overallStats.pct}%` }}
              />
            </div>

            <p className="mt-2.5 text-[11px] text-[var(--nc-fg-muted)]">
              {locale === "en"
                ? `${courseTracks.length} Structured Tracks · Saved in localStorage`
                : `${courseTracks.length} Jalur Terstruktur · Tersimpan di localStorage`}
            </p>
          </div>
        </header>

        {/* Track Filter Pills */}
        <div
          role="tablist"
          aria-label={locale === "en" ? "Filter courses" : "Filter kursus"}
          className="no-visible-scrollbar mt-6 flex items-center gap-2 overflow-x-auto pb-1"
        >
          {filterPills.map((pill) => {
            const active = activeFilter === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveFilter(pill.id)}
                className={`nc-press shrink-0 cursor-pointer rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? "border-[var(--nc-brand)] bg-[var(--nc-brand)] text-white shadow-sm"
                    : "border-[var(--nc-border)] bg-[var(--nc-bg-card)] text-[var(--nc-fg-secondary)] hover:border-[var(--nc-border-strong)] hover:text-[var(--nc-fg)]"
                }`}
              >
                {pill.label}
              </button>
            );
          })}
        </div>

        {/* 2x2 Grid of Course Track Cards */}
        <section
          aria-label={locale === "en" ? "Course tracks" : "Jalur kursus"}
          data-reveal-group
          className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2"
        >
          {visibleTracks.map((track, idx) => {
            const style = ACCENT_STYLES[track.accent];
            const totalInTrack = track.lessons.length;
            const completedInTrack = track.lessons.filter((l) =>
              completedSet.has(`${track.slug}/${l.slug}`)
            ).length;
            const pct =
              totalInTrack > 0
                ? Math.round((completedInTrack / totalInTrack) * 100)
                : 0;
            const nextUnfinished = track.lessons.find(
              (l) => !completedSet.has(`${track.slug}/${l.slug}`)
            );
            const targetLesson = nextUnfinished ?? track.lessons[0];
            const primaryHref = targetLesson
              ? `/courses/${track.slug}/${targetLesson.slug}`
              : "/courses";

            let primaryLabel: string;
            if (completedInTrack === 0) {
              primaryLabel = locale === "en" ? "Start Course" : "Mulai Kursus";
            } else if (completedInTrack === totalInTrack) {
              primaryLabel =
                locale === "en" ? "Review Track" : "Tinjau Ulang Materi";
            } else {
              primaryLabel =
                locale === "en"
                  ? `Continue Ch. ${targetLesson?.code ?? ""}`
                  : `Lanjutkan Bab ${targetLesson?.code ?? ""}`;
            }

            const syllabusOpen = expandedSyllabus.has(track.slug);
            const staggerClass =
              idx === 0
                ? "nc-stagger-1"
                : idx === 1
                  ? "nc-stagger-1"
                  : "nc-stagger-2";

            return (
              <article
                key={track.slug}
                className={`nc-page-enter nc-card-lift flex flex-col overflow-hidden rounded-2xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] hover:border-[var(--nc-border)] ${staggerClass}`}
              >
                {/* Top Colored Accent Strip */}
                <div className={`h-1 w-full ${style.topBar}`} />

                {/* Tinted Banner Header */}
                <div
                  className={`border-b border-[var(--nc-border-subtle)] px-5 py-5 ${style.headerTint}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3.5">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${style.iconBox}`}
                      >
                        <TrackCardIcon
                          accent={track.accent}
                          className="h-5 w-5"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="font-mono text-[11px] font-semibold tracking-wider uppercase text-[var(--nc-fg-muted)]">
                          {track.weeksLabel} · {track.hoursLabel} ·{" "}
                          {totalInTrack}{" "}
                          {locale === "en" ? "LESSONS" : "MATERI"}
                        </p>
                        <h2 className="mt-1 text-base font-bold leading-snug text-[var(--nc-fg)] sm:text-[17px]">
                          {track.title}
                        </h2>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-md border px-2.5 py-0.5 text-[11px] font-semibold ${levelBadgeStyles(
                        track.level
                      )}`}
                    >
                      {localizedLevel(track.level)}
                    </span>
                  </div>
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <p className="text-xs leading-relaxed text-[var(--nc-fg-muted)] sm:text-[13px]">
                      {track.description}
                    </p>

                    {/* Progress Row */}
                    <div className="mt-5">
                      <div className="flex items-center justify-between text-xs font-semibold tabular-nums">
                        <span className={style.progressText}>
                          {pct}% {t.courses.completedBadge} · {totalInTrack}{" "}
                          {locale === "en" ? "Lessons" : "Materi"}
                        </span>
                        <span className="font-mono text-[var(--nc-fg-muted)]">
                          {pct}%
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--nc-bg-raised)]">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${style.progressFill}`}
                          data-nc-bar style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Card Actions */}
                  <div className="mt-5 flex flex-wrap items-center gap-2.5">
                    <Link
                      href={primaryHref}
                      className={`nc-press group inline-flex h-9 items-center gap-2 rounded-lg px-4 text-xs font-semibold transition-colors ${
                        completedInTrack === totalInTrack && totalInTrack > 0
                          ? "border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] text-[var(--nc-fg)] hover:border-[var(--nc-border-strong)]"
                          : style.primaryBtn
                      }`}
                    >
                      <span>{primaryLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </Link>

                    <button
                      type="button"
                      onClick={() => toggleSyllabus(track.slug)}
                      aria-expanded={syllabusOpen}
                      className="nc-press inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-panel)] px-3.5 text-xs font-semibold text-[var(--nc-fg-secondary)] transition-colors hover:border-[var(--nc-border-strong)] hover:text-[var(--nc-fg)]"
                    >
                      <span>
                        {locale === "en" ? "View Syllabus" : "Lihat Silabus"}
                      </span>
                      <ChevronDown
                        className={`h-3.5 w-3.5 transition-transform duration-200 ${
                          syllabusOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {track.slug === "transpilasi-go" ? (
                      <Link
                        href="/sandbox?tab=go"
                        className="nc-press inline-flex h-9 items-center gap-1.5 rounded-lg border border-sky-500/30 bg-sky-500/10 px-3 text-xs font-semibold text-sky-600 transition-colors hover:bg-sky-500/20 dark:text-sky-400"
                      >
                        <Code2 className="h-3.5 w-3.5" />
                        <span>
                          {locale === "en" ? "Open Go IDE" : "Buka Go IDE"}
                        </span>
                      </Link>
                    ) : null}
                  </div>

                  {/* Smooth Expandable Syllabus Drawer */}
                  <div
                    className="nc-accordion-grid"
                    data-open={syllabusOpen}
                    aria-hidden={!syllabusOpen}
                  >
                    <div className="nc-accordion-inner">
                      <div className="mt-4 rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-panel)] p-3">
                        <p className="mb-2 px-1 text-[11px] font-bold tracking-wider uppercase text-[var(--nc-fg-muted)]">
                          {t.courses.lesson.syllabus} ({completedInTrack}/
                          {totalInTrack})
                        </p>
                        <ul className="space-y-1">
                          {track.lessons.map((lesson) => {
                            const done = completedSet.has(
                              `${track.slug}/${lesson.slug}`
                            );
                            return (
                              <li key={lesson.slug}>
                                <Link
                                  href={`/courses/${track.slug}/${lesson.slug}`}
                                  className="flex items-center justify-between gap-2 rounded-lg px-2 py-2 text-xs transition-colors hover:bg-[var(--nc-bg-interactive)]"
                                >
                                  <span className="flex min-w-0 items-center gap-2">
                                    {done ? (
                                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--nc-emerald-bright)]" />
                                    ) : (
                                      <Circle className="h-3.5 w-3.5 shrink-0 text-[var(--nc-fg-muted)]" />
                                    )}
                                    <span className="font-mono text-[11px] text-[var(--nc-fg-muted)]">
                                      {lesson.code}
                                    </span>
                                    <span className="truncate font-medium text-[var(--nc-fg)]">
                                      {lesson.title}
                                    </span>
                                  </span>
                                  <span className="shrink-0 font-mono text-[10px] text-[var(--nc-fg-muted)]">
                                    {lesson.durationMin}{" "}
                                    {locale === "en" ? "min" : "mnt"}
                                  </span>
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </section>

        {/* Bottom Quick Guides & Reference Section */}
        <section className="mt-10">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[var(--nc-fg)] sm:text-lg">
              {locale === "en"
                ? "Quick Guides & Supplementary Modules"
                : "Panduan Cepat & Modul Tambahan"}
            </h2>
            <Link
              href="/docs"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--nc-brand)] transition-colors hover:underline dark:text-[#5eead4]"
            >
              <span>
                {locale === "en"
                  ? "View All References"
                  : "Lihat Semua Referensi"}
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div data-reveal-group className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            {quickGuides.map((guide, idx) => (
              <Link
                key={guide.id}
                href={guide.href}
                className={`nc-page-enter nc-card-lift group flex flex-col justify-between rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] p-4 hover:border-[var(--nc-border-strong)] ${
                  idx === 0
                    ? "nc-stagger-1"
                    : idx === 1
                      ? "nc-stagger-2"
                      : "nc-stagger-3"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-lg border ${guide.iconBg}`}
                    >
                      {guide.icon}
                    </span>
                    <span className="rounded-md border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-panel)] px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--nc-fg-muted)]">
                      {guide.readTime}
                    </span>
                  </div>
                  <h3 className="mt-3.5 text-sm font-bold text-[var(--nc-fg)] transition-colors group-hover:text-[var(--nc-brand)] dark:group-hover:text-[#5eead4]">
                    {guide.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--nc-fg-muted)]">
                    {guide.desc}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
