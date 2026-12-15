"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Award,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronsDownUp,
  ChevronsUpDown,
  Circle,
  Code2,
  Filter,
  Layers,
  RotateCcw,
  Search,
  Shuffle,
  Star,
  Table2,
  X,
} from "lucide-react";
import { AppShell } from "@/components/shell/app-shell";
import {
  TOPIC_GROUPS,
  TRACK_DEFS,
  getLocalizedProblems,
  type Difficulty,
  type ProblemItem,
  type ProblemTrackId,
  type TopicCode,
} from "@/lib/curriculum";
import { useLocale, useT } from "@/lib/locale";
import {
  toggleSolvedManual,
  toggleStarred,
  useProgress,
} from "@/lib/progress-store";

type DifficultyFilter = "all" | Difficulty;
type StatusFilter = "all" | "solved" | "unsolved";

const VALID_TRACKS = new Set<ProblemTrackId>([
  "inti-15",
  "essential-50",
  "alpro-143",
  "uts-uas",
]);

const VALID_TOPICS = new Set<TopicCode>(TOPIC_GROUPS.map((g) => g.code));

function parseTrackParam(value: string | null): ProblemTrackId {
  if (value && VALID_TRACKS.has(value as ProblemTrackId)) {
    return value as ProblemTrackId;
  }
  return "alpro-143";
}

function parseDifficultyParam(value: string | null): DifficultyFilter {
  if (value === "easy" || value === "medium" || value === "hard") {
    return value;
  }
  return "all";
}

function parseStatusParam(value: string | null): StatusFilter {
  if (value === "solved" || value === "unsolved") {
    return value;
  }
  return "all";
}

function parseTopicParam(value: string | null): TopicCode | null {
  if (!value) return null;
  const upper = value.toUpperCase() as TopicCode;
  return VALID_TOPICS.has(upper) ? upper : null;
}

function TrackIcon({
  trackId,
  className,
}: {
  trackId: ProblemTrackId;
  className?: string;
}) {
  switch (trackId) {
    case "inti-15":
      return <Code2 className={className} />;
    case "essential-50":
      return <Star className={className} />;
    case "alpro-143":
      return <Layers className={className} />;
    case "uts-uas":
      return <Award className={className} />;
  }
}

function DifficultyBadge({
  difficulty,
  label,
}: {
  difficulty: Difficulty;
  label: string;
}) {
  const styles =
    difficulty === "easy"
      ? "border-[var(--nc-easy)]/25 bg-[var(--nc-easy-bg)] text-[var(--nc-easy)]"
      : difficulty === "medium"
        ? "border-[var(--nc-medium)]/25 bg-[var(--nc-medium-bg)] text-[var(--nc-medium)]"
        : "border-[var(--nc-hard)]/25 bg-[var(--nc-hard-bg)] text-[var(--nc-hard)]";

  return (
    <span
      className={`inline-flex min-w-[66px] items-center justify-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${styles}`}
    >
      {label}
    </span>
  );
}

export function PracticeView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const locale = useLocale();
  const t = useT();
  const progress = useProgress();

  const initialTopic = parseTopicParam(searchParams.get("topic"));

  const [activeTrack, setActiveTrack] = useState<ProblemTrackId>(() =>
    parseTrackParam(searchParams.get("track"))
  );
  const [searchQuery, setSearchQuery] = useState<string>(
    () => searchParams.get("q") ?? ""
  );
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyFilter>(
    () => parseDifficultyParam(searchParams.get("difficulty"))
  );
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(() =>
    parseStatusParam(searchParams.get("status"))
  );
  const [starredOnly, setStarredOnly] = useState<boolean>(
    () => searchParams.get("starred") === "1"
  );
  const [goReadyOnly, setGoReadyOnly] = useState<boolean>(false);
  const [topicFilter, setTopicFilter] = useState<TopicCode | null>(
    () => initialTopic
  );

  // First 2 topic accordions expanded by default (or the requested topic if deep-linked)
  const [expandedTopics, setExpandedTopics] = useState<Set<TopicCode>>(() => {
    if (initialTopic) {
      return new Set<TopicCode>([initialTopic]);
    }
    return new Set<TopicCode>(TOPIC_GROUPS.slice(0, 2).map((g) => g.code));
  });

  const solvedSet = useMemo(
    () => new Set<string>(progress.solvedIds),
    [progress.solvedIds]
  );
  const starredSet = useMemo(
    () => new Set<string>(progress.starredIds),
    [progress.starredIds]
  );

  const localizedProblems = useMemo(
    () => getLocalizedProblems(locale),
    [locale]
  );

  const trackCounts = useMemo(() => {
    const map: Record<ProblemTrackId, number> = {
      "inti-15": 0,
      "essential-50": 0,
      "alpro-143": localizedProblems.length,
      "uts-uas": 0,
    };
    for (const p of localizedProblems) {
      if (p.tracks.includes("inti-15")) map["inti-15"] += 1;
      if (p.tracks.includes("essential-50")) map["essential-50"] += 1;
      if (p.tracks.includes("uts-uas")) map["uts-uas"] += 1;
    }
    return map;
  }, [localizedProblems]);

  const activeTrackDef = useMemo(
    () => TRACK_DEFS.find((item) => item.id === activeTrack) ?? TRACK_DEFS[2],
    [activeTrack]
  );

  const trackProblems = useMemo(() => {
    if (activeTrack === "alpro-143") {
      return localizedProblems;
    }
    return localizedProblems.filter((problem) =>
      problem.tracks.includes(activeTrack)
    );
  }, [activeTrack, localizedProblems]);

  const trackStats = useMemo(() => {
    let solved = 0;
    let starred = 0;
    for (const p of trackProblems) {
      if (solvedSet.has(p.id)) solved += 1;
      if (starredSet.has(p.id)) starred += 1;
    }
    const total = trackProblems.length;
    const pct = total > 0 ? Math.round((solved / total) * 100) : 0;
    return {
      solved,
      unsolved: total - solved,
      starred,
      total,
      pct,
    };
  }, [trackProblems, solvedSet, starredSet]);

  const globalStats = useMemo(() => {
    let easySolved = 0;
    let mediumSolved = 0;
    let hardSolved = 0;
    for (const p of localizedProblems) {
      if (!solvedSet.has(p.id)) continue;
      if (p.difficulty === "easy") easySolved += 1;
      else if (p.difficulty === "medium") mediumSolved += 1;
      else hardSolved += 1;
    }
    const solvedTotal = easySolved + mediumSolved + hardSolved;
    const pct =
      localizedProblems.length > 0
        ? Math.round((solvedTotal / localizedProblems.length) * 100)
        : 0;
    return {
      solvedTotal,
      total: localizedProblems.length,
      pct,
      easySolved,
      mediumSolved,
      hardSolved,
    };
  }, [localizedProblems, solvedSet]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredProblems = useMemo(() => {
    return trackProblems.filter((problem) => {
      if (topicFilter && problem.code !== topicFilter) return false;
      if (difficultyFilter !== "all" && problem.difficulty !== difficultyFilter) {
        return false;
      }
      const isSolved = solvedSet.has(problem.id);
      if (statusFilter === "solved" && !isSolved) return false;
      if (statusFilter === "unsolved" && isSolved) return false;
      if (starredOnly && !starredSet.has(problem.id)) return false;
      if (normalizedQuery) {
        const hay =
          `${problem.id} ${problem.title} ${problem.code} ${problem.weekLabel} ${problem.source}`.toLowerCase();
        if (!hay.includes(normalizedQuery)) return false;
      }
      return true;
    });
  }, [
    trackProblems,
    topicFilter,
    difficultyFilter,
    statusFilter,
    starredOnly,
    normalizedQuery,
    solvedSet,
    starredSet,
  ]);

  const groupedSections = useMemo(() => {
    const byCode = new Map<TopicCode, ProblemItem[]>();
    for (const p of filteredProblems) {
      const existing = byCode.get(p.code);
      if (existing) {
        existing.push(p);
      } else {
        byCode.set(p.code, [p]);
      }
    }

    return TOPIC_GROUPS.map((group, idx) => {
      const items = byCode.get(group.code) ?? [];
      let solvedInGroup = 0;
      for (const item of items) {
        if (solvedSet.has(item.id)) solvedInGroup += 1;
      }
      return {
        index: idx + 1,
        group,
        items,
        solved: solvedInGroup,
        total: items.length,
      };
    }).filter((entry) => entry.total > 0);
  }, [filteredProblems, solvedSet]);

  const hasActiveFilters =
    normalizedQuery.length > 0 ||
    difficultyFilter !== "all" ||
    statusFilter !== "all" ||
    starredOnly ||
    topicFilter !== null;

  const allVisibleExpanded =
    groupedSections.length > 0 &&
    groupedSections.every((sec) => expandedTopics.has(sec.group.code));

  const toggleTopicAccordion = (code: TopicCode) => {
    setExpandedTopics((prev) => {
      const next = new Set(prev);
      if (next.has(code)) {
        next.delete(code);
      } else {
        next.add(code);
      }
      return next;
    });
  };

  const handleToggleExpandAll = () => {
    if (allVisibleExpanded) {
      setExpandedTopics(new Set<TopicCode>());
    } else {
      setExpandedTopics(
        new Set<TopicCode>(groupedSections.map((sec) => sec.group.code))
      );
    }
  };

  const handleClearFilters = () => {
    setSearchQuery("");
    setDifficultyFilter("all");
    setStatusFilter("all");
    setStarredOnly(false);
    setGoReadyOnly(false);
    setTopicFilter(null);
  };

  const handleRandomProblem = () => {
    const basePool =
      filteredProblems.length > 0 ? filteredProblems : trackProblems;
    if (basePool.length === 0) return;
    const unsolvedPool = basePool.filter((p) => !solvedSet.has(p.id));
    const pool = unsolvedPool.length > 0 ? unsolvedPool : basePool;
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    if (chosen) {
      router.push(`/problems/${chosen.id}`);
    }
  };

  const difficultyLabel = (difficulty: Difficulty): string => {
    if (difficulty === "easy") return t.common.easy;
    if (difficulty === "medium") return t.common.medium;
    return t.common.hard;
  };

  const trackTitle = (id: ProblemTrackId): string => {
    if (locale === "en") {
      switch (id) {
        case "inti-15":
          return "Core 15";
        case "essential-50":
          return "Alpro Essential 50";
        case "alpro-143":
          return "Full Alpro 143";
        case "uts-uas":
          return "Midterm & Final Exam";
      }
    }
    const def = TRACK_DEFS.find((d) => d.id === id);
    return def ? def.titleId : id;
  };

  const trackShortTabLabel = (id: ProblemTrackId): string => {
    if (locale === "en") {
      switch (id) {
        case "inti-15":
          return "Core 15";
        case "essential-50":
          return "Essential 50";
        case "alpro-143":
          return "Alpro 143";
        case "uts-uas":
          return "Midterm & Final";
      }
    }
    if (id === "uts-uas") {
      return "UTS & UAS";
    }
    return trackTitle(id);
  };

  return (
    <AppShell activeNav="practice">
      <div className="flex min-h-[calc(100dvh-3.5rem)] w-full">
        {/* Left Sidebar (Desktop lg+) */}
        <aside
          aria-label={locale === "en" ? "Practice tracks" : "Jalur latihan"}
          className="hidden w-[272px] shrink-0 flex-col justify-between border-r border-[var(--nc-border-subtle)] bg-[var(--nc-bg-elevated-0)] p-4 lg:flex"
        >
          <div className="space-y-6">
            {/* JALUR LATIHAN */}
            <div>
              <h2 className="mb-2.5 px-2 text-[11px] font-bold tracking-[0.08em] uppercase text-[var(--nc-fg-muted)]">
                {locale === "en" ? "Practice Tracks" : "Jalur Latihan"}
              </h2>
              <div className="space-y-1.5">
                {TRACK_DEFS.map((track) => {
                  const active = activeTrack === track.id;
                  const count = trackCounts[track.id];
                  const label = trackTitle(track.id);
                  const badgeText =
                    locale === "en" ? track.badgeEn : track.badge;
                  return (
                      <button
                        key={track.id}
                        type="button"
                        onClick={() => setActiveTrack(track.id)}
                        className={`nc-press group flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-colors ${
                          active
                            ? "border-[var(--nc-brand)] bg-[var(--nc-brand-tint)]/65 text-[var(--nc-fg)] shadow-sm"
                            : "border-transparent bg-transparent text-[var(--nc-fg-secondary)] hover:border-[var(--nc-border-subtle)] hover:bg-[var(--nc-bg-interactive)]"
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <TrackIcon
                            trackId={track.id}
                            className={`h-4 w-4 shrink-0 ${
                              active
                                ? "text-[var(--nc-brand)] dark:text-[#5eead4]"
                                : "text-[var(--nc-fg-muted)] group-hover:text-[var(--nc-fg)]"
                            }`}
                          />
                          <div className="min-w-0">
                            <div className="truncate text-[13px] font-semibold">
                              {label}
                            </div>
                            <div className="truncate text-[11px] text-[var(--nc-fg-muted)]">
                              {badgeText}
                            </div>
                          </div>
                        </div>
                        <span
                          className={`shrink-0 rounded-md px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums ${
                            active
                              ? "bg-[var(--nc-brand)] text-white"
                              : "bg-[var(--nc-bg-interactive)] text-[var(--nc-fg-muted)]"
                          }`}
                        >
                          {count}
                        </span>
                      </button>
                  );
                })}
              </div>
            </div>

            {/* FILTER CEPAT */}
            <div>
              <h2 className="mb-2.5 px-2 text-[11px] font-bold tracking-[0.08em] uppercase text-[var(--nc-fg-muted)]">
                {locale === "en" ? "Quick Filters" : "Filter Cepat"}
              </h2>
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() =>
                    setStatusFilter((prev) =>
                      prev === "unsolved" ? "all" : "unsolved"
                    )
                  }
                  className={`nc-press flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition-colors ${
                    statusFilter === "unsolved"
                      ? "bg-[var(--nc-bg-interactive)] font-semibold text-[var(--nc-fg)] ring-1 ring-[var(--nc-border-strong)]"
                      : "text-[var(--nc-fg-secondary)] hover:bg-[var(--nc-bg-interactive)]/70 hover:text-[var(--nc-fg)]"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Circle className="h-3.5 w-3.5 text-[var(--nc-fg-muted)]" />
                    <span>
                      {locale === "en" ? "Unsolved" : "Belum Selesai"}
                    </span>
                  </span>
                  <span className="font-mono text-[11px] tabular-nums text-[var(--nc-fg-muted)]">
                    {trackStats.unsolved}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setStarredOnly((prev) => !prev)}
                  className={`nc-press flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition-colors ${
                    starredOnly
                      ? "bg-[var(--nc-medium-bg)] font-semibold text-[var(--nc-medium)] ring-1 ring-[var(--nc-medium)]/40"
                      : "text-[var(--nc-fg-secondary)] hover:bg-[var(--nc-bg-interactive)]/70 hover:text-[var(--nc-fg)]"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Star
                      className={`h-3.5 w-3.5 ${
                        starredOnly
                          ? "fill-current text-[var(--nc-medium)]"
                          : "text-[var(--nc-medium)]"
                      }`}
                    />
                    <span>
                      {locale === "en" ? "Starred" : "Ditandai Bintang"}
                    </span>
                  </span>
                  <span className="font-mono text-[11px] tabular-nums text-[var(--nc-fg-muted)]">
                    {trackStats.starred}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setGoReadyOnly((prev) => !prev)}
                  className={`nc-press flex w-full cursor-pointer items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition-colors ${
                    goReadyOnly
                      ? "bg-sky-500/15 font-semibold text-sky-600 ring-1 ring-sky-500/35 dark:text-sky-400"
                      : "text-[var(--nc-fg-secondary)] hover:bg-[var(--nc-bg-interactive)]/70 hover:text-[var(--nc-fg)]"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Code2 className="h-3.5 w-3.5 text-sky-500 dark:text-sky-400" />
                    <span>
                      {locale === "en"
                        ? "Go Transpile Ready"
                        : "Siap Transpilasi Go"}
                    </span>
                  </span>
                  <span className="font-mono text-[11px] tabular-nums text-[var(--nc-fg-muted)]">
                    {localizedProblems.length}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Bottom PROGRES LOKAL Summary Card */}
          <div className="mt-6 rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] p-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold tracking-[0.08em] uppercase text-[var(--nc-fg-muted)]">
                {locale === "en" ? "Local Progress" : "Progres Lokal"}
              </span>
              <span className="rounded bg-sky-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-sky-600 dark:text-sky-400">
                localStorage
              </span>
            </div>

            <div className="mt-2.5 flex items-baseline justify-between">
              <div className="font-mono text-lg font-bold tabular-nums">
                <span className="text-[var(--nc-emerald-bright)]">
                  {globalStats.solvedTotal}
                </span>
                <span className="mx-1 text-[var(--nc-fg-muted)]">/</span>
                <span className="text-[var(--nc-fg)]">{globalStats.total}</span>
              </div>
              <span className="font-mono text-xs font-semibold tabular-nums text-[var(--nc-fg-secondary)]">
                {globalStats.pct}%
              </span>
            </div>

            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--nc-bg-raised)]">
              <div
                className="h-full rounded-full bg-[var(--nc-emerald)] transition-all duration-500"
                style={{ width: `${globalStats.pct}%` }}
              />
            </div>

            <div className="mt-3 flex items-center justify-between gap-1 text-[11px] font-semibold tabular-nums">
              <span className="text-[var(--nc-easy)]">
                {t.common.easy} {globalStats.easySolved}
              </span>
              <span className="text-[var(--nc-medium)]">
                {t.common.medium} {globalStats.mediumSolved}
              </span>
              <span className="text-[var(--nc-hard)]">
                {t.common.hard} {globalStats.hardSolved}
              </span>
            </div>

            <p className="mt-2.5 text-[11px] leading-relaxed text-[var(--nc-fg-muted)]">
              {locale === "en"
                ? "Saved automatically in your local browser without a cloud account."
                : "Tersimpan otomatis di browser lokal tanpa akun cloud."}
            </p>
          </div>
        </aside>

        {/* Main Practice Column */}
        <div className="min-w-0 flex-1 px-4 py-4 sm:px-6 sm:py-5 lg:px-7">
          <div className="mx-auto max-w-5xl space-y-4">
            {/* Top Track Pill Tabs + Curriculum Badge */}
            <div className="nc-page-enter flex flex-wrap items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label={locale === "en" ? "Study tracks" : "Jalur belajar"}
                className="no-visible-scrollbar flex max-w-full items-center gap-1.5 overflow-x-auto pb-0.5"
              >
                {TRACK_DEFS.map((track) => {
                  const active = activeTrack === track.id;
                  return (
                    <button
                      key={track.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setActiveTrack(track.id)}
                      className={`nc-press shrink-0 cursor-pointer rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        active
                          ? "border-[var(--nc-brand)] bg-[var(--nc-brand)] text-white shadow-sm"
                          : "border-[var(--nc-border)] bg-[var(--nc-bg-card)] text-[var(--nc-fg-secondary)] hover:border-[var(--nc-border-strong)] hover:text-[var(--nc-fg)]"
                      }`}
                    >
                      {trackShortTabLabel(track.id)}
                    </button>
                  );
                })}
              </div>

              <span className="hidden items-center gap-1.5 rounded-lg border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] px-3 py-1.5 font-mono text-[11px] font-medium text-[var(--nc-fg-muted)] md:inline-flex">
                <span>CAK1BAB3</span>
                <span aria-hidden="true">·</span>
                <span>
                  {locale === "en"
                    ? `${localizedProblems.length} Alpro 1 Problems`
                    : `${localizedProblems.length} Soal Alpro 1`}
                </span>
              </span>
            </div>

            {/* Track Progress Banner */}
            <section className="nc-page-enter nc-stagger-1 rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] px-4 py-3.5 sm:px-5">
              <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                  <h1 className="text-sm font-bold text-[var(--nc-fg)] sm:text-[15px]">
                    {trackTitle(activeTrackDef.id)}
                  </h1>
                  <p className="text-xs text-[var(--nc-fg-muted)]">
                    {locale === "en"
                      ? activeTrackDef.subtitleEn
                      : activeTrackDef.subtitleId}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2 font-mono text-xs tabular-nums">
                  <span className="font-bold text-[var(--nc-emerald-bright)]">
                    {trackStats.solved} / {trackStats.total}{" "}
                    {t.common.solved}
                  </span>
                  <span className="text-[var(--nc-fg-muted)]">
                    ({trackStats.pct}%)
                  </span>
                </div>
              </div>

              <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[var(--nc-bg-raised)]">
                <div
                  className="h-full rounded-full bg-[var(--nc-emerald)] transition-all duration-500"
                  style={{ width: `${trackStats.pct}%` }}
                />
              </div>
            </section>

            {/* Filter & Action Toolbar */}
            <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
              <div className="flex flex-1 flex-wrap items-center gap-2">
                {/* Search Input */}
                <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--nc-fg-muted)]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={
                      locale === "en"
                        ? "Search problem title or ID..."
                        : "Cari judul soal atau ID..."
                    }
                    aria-label={t.practice.filters.searchPlaceholder}
                    className="h-9 w-full rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-card)] pr-8 pl-8.5 text-xs text-[var(--nc-fg)] placeholder:text-[var(--nc-fg-muted)] focus:border-[var(--nc-brand)] focus:outline-none"
                  />
                  {searchQuery ? (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      aria-label={t.common.close}
                      className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer rounded p-0.5 text-[var(--nc-fg-muted)] hover:text-[var(--nc-fg)]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  ) : null}
                </div>

                {/* Difficulty Select */}
                <div className="relative inline-flex items-center">
                  <Filter className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[var(--nc-fg-muted)] sm:hidden" />
                  <select
                    aria-label={t.practice.table.difficulty}
                    value={difficultyFilter}
                    onChange={(e) =>
                      setDifficultyFilter(e.target.value as DifficultyFilter)
                    }
                    className="h-9 cursor-pointer appearance-none rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-card)] pr-8 pl-8 text-xs font-medium text-[var(--nc-fg)] focus:border-[var(--nc-brand)] focus:outline-none sm:pl-3"
                  >
                    <option value="all">
                      {locale === "en"
                        ? "Difficulty: All"
                        : "Kesulitan: Semua"}
                    </option>
                    <option value="easy">
                      {locale === "en" ? "Difficulty: Easy" : "Kesulitan: Mudah"}
                    </option>
                    <option value="medium">
                      {locale === "en"
                        ? "Difficulty: Medium"
                        : "Kesulitan: Sedang"}
                    </option>
                    <option value="hard">
                      {locale === "en" ? "Difficulty: Hard" : "Kesulitan: Sulit"}
                    </option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-[var(--nc-fg-muted)]" />
                </div>

                {/* Status Select */}
                <div className="relative inline-flex items-center">
                  <select
                    aria-label={t.practice.table.status}
                    value={statusFilter}
                    onChange={(e) =>
                      setStatusFilter(e.target.value as StatusFilter)
                    }
                    className="h-9 cursor-pointer appearance-none rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-card)] pr-8 pl-3 text-xs font-medium text-[var(--nc-fg)] focus:border-[var(--nc-brand)] focus:outline-none"
                  >
                    <option value="all">
                      {locale === "en" ? "Status: All" : "Status: Semua"}
                    </option>
                    <option value="solved">
                      {locale === "en" ? "Status: Solved" : "Status: Selesai"}
                    </option>
                    <option value="unsolved">
                      {locale === "en" ? "Status: Unsolved" : "Status: Belum"}
                    </option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-[var(--nc-fg-muted)]" />
                </div>

                {/* Mobile Starred Toggle (< lg) */}
                <button
                  type="button"
                  onClick={() => setStarredOnly((prev) => !prev)}
                  aria-pressed={starredOnly}
                  title={t.practice.filters.starredOnly}
                  className={`nc-press inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors lg:hidden ${
                    starredOnly
                      ? "border-[var(--nc-medium)]/40 bg-[var(--nc-medium-bg)] text-[var(--nc-medium)]"
                      : "border-[var(--nc-border)] bg-[var(--nc-bg-card)] text-[var(--nc-fg-secondary)]"
                  }`}
                >
                  <Star
                    className={`h-3.5 w-3.5 ${starredOnly ? "fill-current" : ""}`}
                  />
                  <span className="hidden sm:inline">{t.common.starred}</span>
                </button>
              </div>

              {/* Right Toolbar Buttons: Expand/Collapse + Acak Soal */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleToggleExpandAll}
                  className="nc-press inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-card)] px-3 text-xs font-medium text-[var(--nc-fg-secondary)] transition-colors hover:border-[var(--nc-border-strong)] hover:text-[var(--nc-fg)]"
                >
                  {allVisibleExpanded ? (
                    <ChevronsDownUp className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronsUpDown className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {allVisibleExpanded
                      ? t.practice.filters.collapseAll
                      : t.practice.filters.expandAll}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleRandomProblem}
                  className="nc-press group inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] px-3.5 text-xs font-semibold text-[var(--nc-fg)] transition-colors hover:border-[var(--nc-brand)] hover:bg-[var(--nc-brand-tint)]/50"
                >
                  <Shuffle className="h-3.5 w-3.5 text-[var(--nc-brand)] transition-transform duration-200 group-hover:rotate-12 dark:text-[#5eead4]" />
                  <span>
                    {locale === "en" ? "Random Problem" : "Acak Soal"}
                  </span>
                </button>
              </div>
            </div>

            {/* Active Topic / Quick Filter Chip Row */}
            {hasActiveFilters ? (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-panel)] px-3 py-2 text-xs">
                <div className="flex flex-wrap items-center gap-2 text-[var(--nc-fg-secondary)]">
                  <span>
                    {locale === "en"
                      ? `Showing ${filteredProblems.length} of ${trackProblems.length} problems`
                      : `Menampilkan ${filteredProblems.length} dari ${trackProblems.length} soal`}
                  </span>
                  {topicFilter ? (
                    <span className="inline-flex items-center gap-1 rounded-md bg-[var(--nc-brand-tint)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--nc-brand)] dark:text-[#5eead4]">
                      {topicFilter}
                      <button
                        type="button"
                        onClick={() => setTopicFilter(null)}
                        aria-label={
                          locale === "en"
                            ? "Clear topic filter"
                            : "Hapus filter topik"
                        }
                        className="cursor-pointer hover:opacity-75"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="inline-flex cursor-pointer items-center gap-1 font-semibold text-[var(--nc-brand)] hover:underline dark:text-[#5eead4]"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>{t.practice.filters.clearFilters}</span>
                </button>
              </div>
            ) : null}

            {/* Topic Accordions */}
            {groupedSections.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--nc-border)] bg-[var(--nc-bg-card)] px-6 py-12 text-center">
                <Search className="h-8 w-8 text-[var(--nc-fg-muted)]" />
                <h2 className="mt-3 text-sm font-semibold text-[var(--nc-fg)]">
                  {t.practice.emptyStateTitle}
                </h2>
                <p className="mt-1 max-w-md text-xs text-[var(--nc-fg-muted)]">
                  {t.practice.emptyStateDesc}
                </p>
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[var(--nc-brand)] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--nc-brand-hover)]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>{t.practice.filters.clearFilters}</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {groupedSections.map(({ index, group, items, solved, total }) => {
                  const isExpanded =
                    hasActiveFilters || expandedTopics.has(group.code);
                  const groupPct =
                    total > 0 ? Math.round((solved / total) * 100) : 0;
                  const isComplete = solved === total && total > 0;
                  const groupTitle =
                    locale === "en" ? group.titleEn : group.titleId;

                  return (
                    <section
                      key={group.code}
                      className="overflow-hidden rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)]"
                    >
                      {/* Accordion Header */}
                      <button
                        type="button"
                        onClick={() => toggleTopicAccordion(group.code)}
                        aria-expanded={isExpanded}
                        className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-[var(--nc-bg-interactive)]/50"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <ChevronRight
                            className={`h-4 w-4 shrink-0 text-[var(--nc-fg-muted)] transition-transform duration-200 ${
                              isExpanded ? "rotate-90" : ""
                            }`}
                          />
                          <h2 className="truncate text-[13px] font-bold text-[var(--nc-fg)] sm:text-sm">
                            {index}. {groupTitle}
                          </h2>
                          <span className="hidden shrink-0 rounded bg-[var(--nc-bg-interactive)] px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--nc-fg-muted)] sm:inline-block">
                            {locale === "en" ? group.weeksEn : group.weeks}
                          </span>
                        </div>

                        <div className="flex shrink-0 items-center gap-3">
                          <span
                            className={`font-mono text-xs font-semibold tabular-nums ${
                              isComplete
                                ? "text-[var(--nc-emerald-bright)]"
                                : solved > 0
                                  ? "text-[var(--nc-medium)]"
                                  : "text-[var(--nc-fg-muted)]"
                            }`}
                          >
                            {solved} / {total}
                          </span>
                          <div className="hidden h-1.5 w-24 overflow-hidden rounded-full bg-[var(--nc-bg-raised)] sm:block">
                            <div
                              className="h-full rounded-full bg-[var(--nc-emerald)] transition-all duration-500"
                              style={{ width: `${groupPct}%` }}
                            />
                          </div>
                        </div>
                      </button>

                      {/* Mobile Slim Progress Bar Under Header */}
                      <div className="h-[3px] w-full bg-[var(--nc-bg-raised)] sm:hidden">
                        <div
                          className="h-full bg-[var(--nc-emerald)] transition-all duration-500"
                          style={{ width: `${groupPct}%` }}
                        />
                      </div>

                      {/* Smooth Animated Problem Table Accordion */}
                      <div
                        className="nc-accordion-grid"
                        data-open={isExpanded}
                        aria-hidden={!isExpanded}
                      >
                        <div className="nc-accordion-inner">
                          <div className="border-t border-[var(--nc-border-subtle)]">
                            {/* Desktop Table Columns Header */}
                            <div className="hidden grid-cols-[52px_44px_minmax(0,1fr)_96px_156px] items-center gap-2 border-b border-[var(--nc-border-subtle)] bg-[var(--nc-bg-panel)] px-4 py-2 text-[11px] font-semibold text-[var(--nc-fg-muted)] md:grid">
                              <span>{t.practice.table.status}</span>
                              <span>{t.practice.table.star}</span>
                              <span>
                                {locale === "en"
                                  ? "Problem Title & ID"
                                  : "Judul Soal & ID"}
                              </span>
                              <span className="text-center">
                                {locale === "en" ? "Difficulty" : "Kesulitan"}
                              </span>
                              <span className="text-right">Trace &amp; Go</span>
                            </div>

                            <div className="divide-y divide-[var(--nc-border-subtle)]">
                              {items.map((problem) => {
                                const isSolved = solvedSet.has(problem.id);
                                const isStarred = starredSet.has(problem.id);

                                return (
                                  <div
                                    key={problem.id}
                                    className="flex items-center justify-between gap-2.5 px-3.5 py-2.5 transition-colors hover:bg-[var(--nc-bg-interactive)]/45 md:grid md:grid-cols-[52px_44px_minmax(0,1fr)_96px_156px] md:gap-2 md:px-4"
                                  >
                                    {/* Solved Checkbox */}
                                    <div className="flex shrink-0 items-center">
                                      <button
                                        key={isSolved ? "solved" : "unsolved"}
                                        type="button"
                                        onClick={() =>
                                          toggleSolvedManual(problem.id)
                                        }
                                        aria-label={
                                          isSolved
                                            ? t.roadmap.drawer.unmarkSolved
                                            : t.roadmap.drawer.markSolved
                                        }
                                        aria-pressed={isSolved}
                                        className={`nc-press flex h-5 w-5 cursor-pointer items-center justify-center rounded-md border transition-colors ${
                                          isSolved
                                            ? "nc-pop border-[var(--nc-emerald)] bg-[var(--nc-emerald)] text-[#041718]"
                                            : "border-[var(--nc-border-strong)] bg-transparent text-transparent hover:border-[var(--nc-emerald)]"
                                        }`}
                                      >
                                        <Check
                                          className="h-3.5 w-3.5"
                                          strokeWidth={3}
                                        />
                                      </button>
                                    </div>

                                    {/* Star Button (desktop visible) */}
                                    <div className="hidden shrink-0 items-center md:flex">
                                      <button
                                        type="button"
                                        onClick={() => toggleStarred(problem.id)}
                                        aria-label={t.practice.table.star}
                                        aria-pressed={isStarred}
                                        className={`nc-press cursor-pointer rounded p-1 transition-colors ${
                                          isStarred
                                            ? "text-[var(--nc-medium)]"
                                            : "text-[var(--nc-fg-muted)]/60 hover:text-[var(--nc-medium)]"
                                        }`}
                                      >
                                        <Star
                                          key={isStarred ? "starred" : "plain"}
                                          className={`h-4 w-4 ${
                                            isStarred
                                              ? "nc-pop fill-current"
                                              : ""
                                          }`}
                                        />
                                      </button>
                                    </div>

                                    {/* Clickable Problem Title + ID Badge */}
                                    <div className="flex min-w-0 flex-1 items-center gap-2">
                                      <Link
                                        href={`/problems/${problem.id}`}
                                        className="group flex min-w-0 flex-1 flex-wrap items-center gap-x-2.5 gap-y-1 focus:outline-none"
                                      >
                                        <span className="truncate text-[13px] font-semibold text-[var(--nc-fg)] transition-colors group-hover:text-[var(--nc-brand)] dark:group-hover:text-[#5eead4]">
                                          {problem.title}
                                        </span>
                                        <span className="shrink-0 rounded-md border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-panel)] px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--nc-fg-muted)] group-hover:border-[var(--nc-border)]">
                                          {problem.id}
                                        </span>
                                      </Link>
                                    </div>

                                    {/* Difficulty Pill */}
                                    <div className="flex shrink-0 items-center md:justify-center">
                                      <DifficultyBadge
                                        difficulty={problem.difficulty}
                                        label={difficultyLabel(
                                          problem.difficulty
                                        )}
                                      />
                                    </div>

                                    {/* Desktop Trace & Go Action Buttons */}
                                    <div className="hidden items-center justify-end gap-1.5 md:flex">
                                      <Link
                                        href={`/trace?problem=${problem.id}`}
                                        className="nc-press inline-flex h-7 items-center gap-1 rounded-md border border-[var(--nc-brand)]/35 bg-[var(--nc-brand-tint)]/70 px-2.5 text-[11px] font-semibold text-[var(--nc-brand)] transition-colors hover:bg-[var(--nc-brand)] hover:text-white dark:text-[#5eead4] dark:hover:text-white"
                                      >
                                        <Table2 className="h-3 w-3" />
                                        <span>Trace</span>
                                      </Link>
                                      <Link
                                        href={`/sandbox?problem=${problem.id}&tab=go`}
                                        className="nc-press inline-flex h-7 items-center gap-1 rounded-md border border-sky-500/35 bg-sky-500/12 px-2.5 text-[11px] font-semibold text-sky-600 transition-colors hover:bg-sky-500 hover:text-white dark:text-sky-400 dark:hover:text-white"
                                      >
                                        <Code2 className="h-3 w-3" />
                                        <span>Go</span>
                                      </Link>
                                    </div>

                                    {/* Mobile Right Arrow & Star */}
                                    <div className="flex shrink-0 items-center gap-1 md:hidden">
                                      <button
                                        type="button"
                                        onClick={() => toggleStarred(problem.id)}
                                        aria-label={t.practice.table.star}
                                        aria-pressed={isStarred}
                                        className={`nc-press cursor-pointer rounded p-1 ${
                                          isStarred
                                            ? "text-[var(--nc-medium)]"
                                            : "text-[var(--nc-fg-muted)]/60"
                                        }`}
                                      >
                                        <Star
                                          key={isStarred ? "starred" : "plain"}
                                          className={`h-3.5 w-3.5 ${
                                            isStarred
                                              ? "nc-pop fill-current"
                                              : ""
                                          }`}
                                        />
                                      </button>
                                      <Link
                                        href={`/problems/${problem.id}`}
                                        aria-label={`${t.roadmap.drawer.solveCta} ${problem.id}`}
                                        className="flex h-7 w-7 items-center justify-center rounded-md text-[var(--nc-fg-muted)] hover:bg-[var(--nc-bg-interactive)] hover:text-[var(--nc-fg)]"
                                      >
                                        <ArrowRight className="h-4 w-4" />
                                      </Link>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </div>
                    </section>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
