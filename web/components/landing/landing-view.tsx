"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Code2,
  Cpu,
  Database,
  GitFork,
  ListChecks,
  Table2,
} from "lucide-react";
import { AppShell } from "@/components/shell";
import {
  DAG_EDGES,
  DAG_NODES,
  getLocalizedProblems,
  getLocalizedSandboxExamples,
  type DagNodeId,
  type DagNodeSpec,
} from "@/lib/curriculum";
import { useLocale, useT } from "@/lib/locale";
import { useProgress } from "@/lib/progress-store";

interface MiniNodeStat {
  solved: number;
  total: number;
  completed: boolean;
  prereqsMet: boolean;
}

const DESKTOP_W = 960;
const DESKTOP_H = 760;
const DESKTOP_NODE_H = 68;

const MOBILE_W = 350;
const MOBILE_H = 640;
const MOBILE_NODE_H = 56;

function buildCubicPath(
  x1: number,
  y1: number,
  x2: number,
  y2: number
): string {
  const dy = Math.max(24, (y2 - y1) * 0.55);
  return `M ${x1} ${y1} C ${x1} ${y1 + dy}, ${x2} ${y2 - dy}, ${x2} ${y2}`;
}

export function LandingView() {
  const locale = useLocale();
  const t = useT();
  const progress = useProgress();

  const localizedProblems = useMemo(
    () => getLocalizedProblems(locale),
    [locale]
  );
  const localizedExamples = useMemo(
    () => getLocalizedSandboxExamples(locale),
    [locale]
  );

  const {
    totalProblems,
    solvedCount,
    overallPercent,
    nodeStats,
    recommendedNode,
  } = useMemo(() => {
    const solvedSet = new Set(progress.solvedIds);
    const total = localizedProblems.length;
    let solved = 0;

    const counts: Record<DagNodeId, { solved: number; total: number }> = {
      "program-kamus": { solved: 0, total: 0 },
      "tipe-konstanta": { solved: 0, total: 0 },
      "aritmetika-div-mod": { solved: 0, total: 0 },
      "io-format": { solved: 0, total: 0 },
      "relasional-boolean": { solved: 0, total: 0 },
      "percabangan-if": { solved: 0, total: 0 },
      "nested-if-validasi": { solved: 0, total: 0 },
      "for-loop": { solved: 0, total: 0 },
      "while-sentinel": { solved: 0, total: 0 },
      "repeat-until": { solved: 0, total: 0 },
      "alias-struct": { solved: 0, total: 0 },
    };

    for (const problem of localizedProblems) {
      const bucket = counts[problem.dagNodeId];
      if (bucket) {
        bucket.total += 1;
        if (solvedSet.has(problem.id)) {
          bucket.solved += 1;
          solved += 1;
        }
      }
    }

    const stats = {} as Record<DagNodeId, MiniNodeStat>;
    for (const node of DAG_NODES) {
      const c = counts[node.id];
      const completed = c.total > 0 && c.solved >= c.total;
      stats[node.id] = {
        solved: c.solved,
        total: c.total,
        completed,
        prereqsMet: false,
      };
    }

    for (const node of DAG_NODES) {
      stats[node.id].prereqsMet = node.prereqIds.every(
        (prereqId) => stats[prereqId]?.completed
      );
    }

    const recommended: DagNodeSpec =
      DAG_NODES.find((n) => stats[n.id].prereqsMet && !stats[n.id].completed) ??
      DAG_NODES.find((n) => !stats[n.id].completed) ??
      DAG_NODES[0];

    return {
      totalProblems: total,
      solvedCount: solved,
      overallPercent: total > 0 ? Math.round((solved / total) * 100) : 0,
      nodeStats: stats,
      recommendedNode: recommended,
    };
  }, [localizedProblems, progress.solvedIds]);

  const nodeMap = useMemo(() => {
    const map = new Map<DagNodeId, DagNodeSpec>();
    for (const node of DAG_NODES) {
      map.set(node.id, node);
    }
    return map;
  }, []);

  const previewSnippetLine = useMemo(() => {
    const lines = recommendedNode.syntaxSnippet
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);
    return lines.slice(0, 2).join("; ");
  }, [recommendedNode]);

  const recommendedLabel =
    locale === "en" ? recommendedNode.shortEn : recommendedNode.shortId;

  const statCards = [
    {
      icon: <BookOpen className="h-4 w-4 text-[var(--nc-brand-hover)] dark:text-[#5eead4]" />,
      iconBg: "bg-[var(--nc-brand-tint)] border-[var(--nc-brand)]/30",
      title: locale === "en" ? "16 Course Weeks" : "16 Minggu Kuliah",
      subtitle: t.hero.stats.weeksSubtitle,
    },
    {
      icon: <CheckCircle2 className="h-4 w-4 text-[var(--nc-emerald-bright)]" />,
      iconBg: "bg-[var(--nc-emerald-tint)] border-[var(--nc-emerald)]/30",
      title:
        locale === "en"
          ? `${totalProblems} Problems & ${localizedExamples.length} Fixtures`
          : `${totalProblems} Soal & ${localizedExamples.length} Fixture`,
      subtitle:
        locale === "en"
          ? "Shared examples/ & judge"
          : "Contoh examples/ & judge",
    },
    {
      icon: <Table2 className="h-4 w-4 text-[var(--nc-medium)]" />,
      iconBg: "bg-[var(--nc-medium-bg)] border-[var(--nc-medium)]/30",
      title: t.hero.stats.traceTitle,
      subtitle: t.hero.stats.traceSubtitle,
    },
    {
      icon: <Code2 className="h-4 w-4 text-sky-600 dark:text-sky-400" />,
      iconBg: "bg-sky-500/10 border-sky-500/30",
      title: t.hero.stats.goTitle,
      subtitle: t.hero.stats.goSubtitle,
    },
  ];

  return (
    <AppShell activeNav="home">
      <div className="mx-auto w-full max-w-[1320px] px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        {/* Hero 2-Column Section */}
        <section className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Curriculum Pill, Headline, Subtitle, CTAs, Privacy Note, 2x2 Stats */}
          <div className="nc-page-enter nc-stagger-1 flex flex-col lg:col-span-6">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[var(--nc-emerald)]/30 bg-[var(--nc-emerald-tint)] px-3 py-1 font-mono text-[11px] font-semibold tracking-wide text-[var(--nc-emerald-bright)]">
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 rounded-full bg-[var(--nc-emerald)]"
              />
              <span>{t.hero.curriculumBadge}</span>
            </div>

            <h1 className="mt-5 text-[30px] font-extrabold leading-[1.12] tracking-tight text-[var(--nc-fg)] sm:text-[42px] lg:text-[46px]">
              {t.hero.headline}
            </h1>

            <p className="mt-4 max-w-[560px] text-[15px] leading-relaxed text-[var(--nc-fg-muted)]">
              {t.hero.subheadline}
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/roadmap"
                className="nc-press group inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--nc-emerald)] px-5 text-sm font-bold text-[#041718] shadow-sm transition-opacity hover:opacity-90 sm:w-auto"
              >
                <GitFork className="h-4 w-4 shrink-0" />
                <span>{t.hero.primaryCta}</span>
                <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>

              <Link
                href="/practice"
                className="nc-press inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] px-5 text-sm font-semibold text-[var(--nc-fg)] transition-colors hover:border-[var(--nc-border-strong)] hover:bg-[var(--nc-bg-raised)] sm:w-auto"
              >
                <ListChecks className="h-4 w-4 shrink-0 text-[var(--nc-fg-secondary)]" />
                <span>{t.hero.secondaryCta}</span>
              </Link>
            </div>

            {/* Local Storage Privacy Note */}
            <div className="mt-4 flex items-center gap-2 text-xs text-[var(--nc-fg-muted)]">
              <Database className="h-3.5 w-3.5 shrink-0 text-[var(--nc-emerald-bright)]" />
              <span>{t.hero.localStorageNote}</span>
            </div>

            {/* 2x2 Stat Cards */}
            <div className="mt-6 grid grid-cols-2 gap-3">
              {statCards.map((card) => (
                <div
                  key={card.title}
                  className="nc-card-lift flex items-center gap-3 rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] p-3.5 shadow-xs hover:border-[var(--nc-border-strong)]"
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${card.iconBg}`}
                    aria-hidden="true"
                  >
                    {card.icon}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-bold text-[var(--nc-fg)]">
                      {card.title}
                    </p>
                    <p className="truncate text-[11px] text-[var(--nc-fg-muted)]">
                      {card.subtitle}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Interactive Mini-DAG Preview Window */}
          <div className="nc-page-enter nc-stagger-2 lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-[var(--nc-border)] bg-[var(--nc-bg-panel)] shadow-sm">
              {/* Window Title Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--nc-border-subtle)] bg-[var(--nc-bg-elevated-0)] px-4 py-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#ef4444]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#f59e0b]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#22c55e]" />
                  </div>
                  <span className="truncate text-xs font-bold text-[var(--nc-fg)]">
                    {t.hero.previewHeader}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="inline-flex items-center rounded-lg border border-[var(--nc-emerald)]/30 bg-[var(--nc-emerald-tint)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--nc-emerald-bright)] tabular-nums">
                    <span className="hidden sm:inline">
                      {solvedCount} / {totalProblems} {t.hero.previewSolvedSuffix}
                    </span>
                    <span className="sm:hidden">
                      {solvedCount}/{totalProblems} · {overallPercent}%
                    </span>
                  </span>
                  <span className="hidden items-center rounded-lg border border-[var(--nc-brand)]/35 bg-[var(--nc-brand-tint)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--nc-brand)] dark:text-[#5eead4] sm:inline-flex">
                    {t.hero.previewTopicsCount}
                  </span>
                </div>
              </div>

              {/* Interactive Mini-DAG Canvas (Desktop sm+) */}
              <div className="nc-dot-grid relative hidden w-full bg-[var(--nc-bg-canvas)]/70 p-3 sm:block">
                <div
                  className="relative mx-auto w-full"
                  style={{ aspectRatio: `${DESKTOP_W} / ${DESKTOP_H}` }}
                >
                  <svg
                    viewBox={`0 0 ${DESKTOP_W} ${DESKTOP_H}`}
                    className="pointer-events-none absolute inset-0 h-full w-full"
                    aria-hidden="true"
                  >
                    <defs>
                      <marker
                        id="mini-arrow-emerald"
                        viewBox="0 0 10 10"
                        refX="8"
                        refY="5"
                        markerWidth="6"
                        markerHeight="6"
                        orient="auto-start-reverse"
                      >
                        <path
                          d="M 1 1.5 L 8.5 5 L 1 8.5"
                          fill="none"
                          stroke="var(--nc-emerald)"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </marker>
                      <marker
                        id="mini-arrow-slate"
                        viewBox="0 0 10 10"
                        refX="8"
                        refY="5"
                        markerWidth="6"
                        markerHeight="6"
                        orient="auto-start-reverse"
                      >
                        <path
                          d="M 1 1.5 L 8.5 5 L 1 8.5"
                          fill="none"
                          stroke="var(--nc-border-strong)"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </marker>
                    </defs>

                    {DAG_EDGES.map((edge) => {
                      const fromNode = nodeMap.get(edge.from);
                      const toNode = nodeMap.get(edge.to);
                      if (!fromNode || !toNode) return null;

                      const isDone = nodeStats[edge.from].completed;
                      const startX = fromNode.x;
                      const startY = fromNode.y + DESKTOP_NODE_H / 2;
                      const endX = toNode.x;
                      const endY = toNode.y - DESKTOP_NODE_H / 2 - 2;

                      const pathD = buildCubicPath(startX, startY, endX, endY);

                      return (
                        <g key={`${edge.from}-${edge.to}`}>
                          <path
                            d={pathD}
                            fill="none"
                            stroke={
                              isDone
                                ? "var(--nc-emerald)"
                                : "var(--nc-border-strong)"
                            }
                            strokeWidth={isDone ? 2.4 : 1.8}
                            strokeOpacity={isDone ? 0.9 : 0.65}
                            markerEnd={
                              isDone
                                ? "url(#mini-arrow-emerald)"
                                : "url(#mini-arrow-slate)"
                            }
                          />
                          {isDone ? (
                            <path
                              d={pathD}
                              fill="none"
                              stroke="var(--nc-emerald-bright)"
                              strokeWidth={2.4}
                              strokeOpacity={0.7}
                              className="nc-dag-flow"
                            />
                          ) : null}
                        </g>
                      );
                    })}
                  </svg>

                  {DAG_NODES.map((node) => {
                    const stat = nodeStats[node.id];
                    const pct =
                      stat.total > 0
                        ? Math.round((stat.solved / stat.total) * 100)
                        : 0;
                    const isRecommended = node.id === recommendedNode.id;
                    const label =
                      locale === "en" ? node.shortEn : node.shortId;
                    const widthPct = node.tier === 5 ? 29 : 33;

                    return (
                      <Link
                        key={node.id}
                        href={`/roadmap?node=${node.id}`}
                        title={`${locale === "en" ? node.titleEn : node.titleId} (${stat.solved}/${stat.total})`}
                        style={{
                          left: `${(node.x / DESKTOP_W) * 100}%`,
                          top: `${(node.y / DESKTOP_H) * 100}%`,
                          width: `${widthPct}%`,
                        }}
                        className={`group absolute -translate-x-1/2 -translate-y-1/2 rounded-xl border bg-[#3b5bdb] px-2.5 py-2 text-white shadow-sm transition-all hover:-translate-y-[53%] hover:bg-[#4666e5] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--nc-emerald)] dark:bg-[#232F72] dark:hover:bg-[#2F578A] ${
                          isRecommended
                            ? "border-[var(--nc-emerald-bright)] ring-2 ring-[var(--nc-emerald)] shadow-[0_0_20px_rgba(34,197,94,0.3)] dark:shadow-[0_0_26px_rgba(54,173,163,0.45)]"
                            : "border-[#5c7cfa]/70 dark:border-[#2F578A]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="truncate text-[11px] font-semibold leading-tight">
                            {label}
                          </span>
                          <span className="shrink-0 font-mono text-[10px] font-medium text-blue-100/90 tabular-nums">
                            {stat.solved}/{stat.total}
                          </span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#152259]/75 dark:bg-[#121358]/85">
                          <div
                            className="h-full rounded-full bg-[var(--nc-emerald)] transition-all duration-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>

              {/* Interactive Mini-DAG Canvas (Mobile < sm) */}
              <div className="nc-dot-grid relative block w-full bg-[var(--nc-bg-canvas)]/70 p-2.5 sm:hidden">
                <div
                  className="relative mx-auto w-full"
                  style={{ aspectRatio: `${MOBILE_W} / ${MOBILE_H}` }}
                >
                  <svg
                    viewBox={`0 0 ${MOBILE_W} ${MOBILE_H}`}
                    className="pointer-events-none absolute inset-0 h-full w-full"
                    aria-hidden="true"
                  >
                    {DAG_EDGES.map((edge) => {
                      const fromNode = nodeMap.get(edge.from);
                      const toNode = nodeMap.get(edge.to);
                      if (!fromNode || !toNode) return null;

                      const isDone = nodeStats[edge.from].completed;
                      const startX = fromNode.mobileX;
                      const startY = fromNode.mobileY + MOBILE_NODE_H / 2;
                      const endX = toNode.mobileX;
                      const endY = toNode.mobileY - MOBILE_NODE_H / 2;

                      const pathD = buildCubicPath(startX, startY, endX, endY);

                      return (
                        <g key={`m-${edge.from}-${edge.to}`}>
                          <path
                            d={pathD}
                            fill="none"
                            stroke={
                              isDone
                                ? "var(--nc-emerald)"
                                : "var(--nc-border-strong)"
                            }
                            strokeWidth={isDone ? 2 : 1.5}
                            strokeOpacity={isDone ? 0.9 : 0.65}
                          />
                          {isDone ? (
                            <path
                              d={pathD}
                              fill="none"
                              stroke="var(--nc-emerald-bright)"
                              strokeWidth={2}
                              strokeOpacity={0.7}
                              className="nc-dag-flow"
                            />
                          ) : null}
                        </g>
                      );
                    })}
                  </svg>

                  {DAG_NODES.map((node) => {
                    const stat = nodeStats[node.id];
                    const pct =
                      stat.total > 0
                        ? Math.round((stat.solved / stat.total) * 100)
                        : 0;
                    const isRecommended = node.id === recommendedNode.id;
                    const label =
                      locale === "en" ? node.shortEn : node.shortId;
                    const widthPct =
                      node.tier === 1 || node.tier === 6
                        ? 54
                        : node.tier === 5
                          ? 31
                          : 44;

                    return (
                      <Link
                        key={`m-${node.id}`}
                        href={`/roadmap?node=${node.id}`}
                        style={{
                          left: `${(node.mobileX / MOBILE_W) * 100}%`,
                          top: `${(node.mobileY / MOBILE_H) * 100}%`,
                          width: `${widthPct}%`,
                        }}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-lg border bg-[#3b5bdb] px-2 py-1.5 text-white shadow-sm dark:bg-[#232F72] dark:hover:bg-[#2F578A] ${
                          isRecommended
                            ? "border-[var(--nc-emerald-bright)] ring-2 ring-[var(--nc-emerald)] dark:shadow-[0_0_20px_rgba(54,173,163,0.4)]"
                            : "border-[#5c7cfa]/70 dark:border-[#2F578A]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="truncate text-[10px] font-semibold leading-tight">
                            {label}
                          </span>
                          <span className="shrink-0 font-mono text-[9px] text-blue-100/90 tabular-nums">
                            {stat.solved}/{stat.total}
                          </span>
                        </div>
                        <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-[#152259]/75 dark:bg-[#121358]/85">
                          <div
                            className="h-full rounded-full bg-[var(--nc-emerald)] transition-all duration-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>

              {/* Preview Window Status Footer */}
              <div className="flex items-center justify-between gap-3 border-t border-[var(--nc-border-subtle)] bg-[var(--nc-bg-elevated-0)] px-4 py-2.5">
                <code className="min-w-0 truncate font-mono text-[11px] text-[var(--nc-fg-muted)]">
                  {previewSnippetLine}
                </code>
                <Link
                  href={`/roadmap?node=${recommendedNode.id}`}
                  className="nc-press group inline-flex shrink-0 items-center gap-1 text-xs font-bold text-[var(--nc-emerald-bright)] transition-opacity hover:opacity-85"
                >
                  <span>
                    {t.hero.previewContinuePrefix} {recommendedLabel}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Bottom 3-Column Bento Feature Row */}
        <section
          aria-label={locale === "en" ? "Platform modules" : "Modul platform"}
          className="nc-page-enter nc-stagger-3 mt-10 grid grid-cols-1 gap-4 md:grid-cols-3"
        >
          {/* Card 1: Courses */}
          <Link
            href="/courses"
            className="nc-card-lift group flex flex-col justify-between rounded-2xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] p-5 shadow-xs hover:border-[var(--nc-border-strong)] hover:shadow-md"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--nc-brand)]/30 bg-[var(--nc-brand-tint)] text-[var(--nc-brand)] dark:text-[#5eead4]">
                  <BookOpen className="h-4.5 w-4.5" />
                </span>
                <span className="rounded-md border border-[var(--nc-brand)]/30 bg-[var(--nc-brand-tint)] px-2.5 py-1 font-mono text-[10px] font-bold tracking-wide text-[var(--nc-brand)] dark:text-[#5eead4]">
                  {t.hero.cards.coursesBadge}
                </span>
              </div>

              <h2 className="mt-4 text-base font-bold text-[var(--nc-fg)]">
                {t.hero.cards.coursesTitle}
              </h2>
              <p className="mt-2 text-[13px] leading-relaxed text-[var(--nc-fg-muted)]">
                {t.hero.cards.coursesDesc}
              </p>
            </div>

            <div className="mt-5">
              <div className="flex flex-wrap gap-1.5">
                {[
                  locale === "en" ? "Weeks 1-16" : "Minggu 1-16",
                  locale === "en" ? "Concept Quizzes" : "Kuis Konsep",
                  locale === "en" ? "Runnable Examples" : "Slide & Contoh",
                ].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-interactive)] px-2 py-0.5 font-mono text-[11px] text-[var(--nc-fg-muted)]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-[var(--nc-border-subtle)] pt-3.5 text-xs font-bold text-[var(--nc-brand)] dark:text-[#5eead4]">
                <span>{t.hero.cards.coursesCta}</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </div>
            </div>
          </Link>

          {/* Card 2: Practice 143 Accordion */}
          <Link
            href="/practice"
            className="nc-card-lift group flex flex-col justify-between rounded-2xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] p-5 shadow-xs hover:border-[var(--nc-border-strong)] hover:shadow-md"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--nc-emerald)]/30 bg-[var(--nc-emerald-tint)] text-[var(--nc-emerald-bright)]">
                  <ListChecks className="h-4.5 w-4.5" />
                </span>
                <span className="rounded-md border border-[var(--nc-emerald)]/30 bg-[var(--nc-emerald-tint)] px-2.5 py-1 font-mono text-[10px] font-bold tracking-wide text-[var(--nc-emerald-bright)] tabular-nums">
                  {solvedCount} / {totalProblems} {t.hero.cards.practiceBadgeSuffix}
                </span>
              </div>

              <h2 className="mt-4 text-base font-bold text-[var(--nc-fg)]">
                {t.hero.cards.practiceTitle}
              </h2>
              <p className="mt-2 text-[13px] leading-relaxed text-[var(--nc-fg-muted)]">
                {t.hero.cards.practiceDesc}
              </p>
            </div>

            <div className="mt-5">
              <div className="flex flex-wrap gap-1.5">
                {[
                  `Alpro ${totalProblems}`,
                  locale === "en" ? "Difficulty Filter" : "Filter Tingkat",
                  locale === "en" ? "Local Progress" : "Progres Lokal",
                ].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-interactive)] px-2 py-0.5 font-mono text-[11px] text-[var(--nc-fg-muted)]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-[var(--nc-border-subtle)] pt-3.5 text-xs font-bold text-[var(--nc-emerald-bright)]">
                <span>{t.hero.cards.practiceCta}</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </div>
            </div>
          </Link>

          {/* Card 3: Dual-Engine Sandbox & Trace & Go */}
          <Link
            href="/sandbox"
            className="nc-card-lift group flex flex-col justify-between rounded-2xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] p-5 shadow-xs hover:border-[var(--nc-border-strong)] hover:shadow-md"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-500/30 bg-sky-500/10 text-sky-600 dark:text-sky-400">
                  <Cpu className="h-4.5 w-4.5" />
                </span>
                <span className="rounded-md border border-sky-500/30 bg-sky-500/10 px-2.5 py-1 font-mono text-[10px] font-bold tracking-wide text-sky-600 dark:text-sky-400">
                  {t.hero.cards.sandboxBadge}
                </span>
              </div>

              <h2 className="mt-4 text-base font-bold text-[var(--nc-fg)]">
                {t.hero.cards.sandboxTitle}
              </h2>
              <p className="mt-2 text-[13px] leading-relaxed text-[var(--nc-fg-muted)]">
                {t.hero.cards.sandboxDesc}
              </p>
            </div>

            <div className="mt-5">
              <div className="flex flex-wrap gap-1.5">
                {[
                  locale === "en" ? "Trace Table" : "Tabel Trace",
                  "Go int64/float64",
                  locale === "en" ? "Zero Cloud" : "Tanpa Cloud",
                ].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-interactive)] px-2 py-0.5 font-mono text-[11px] text-[var(--nc-fg-muted)]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-[var(--nc-border-subtle)] pt-3.5 text-xs font-bold text-sky-600 dark:text-sky-400">
                <span>{t.hero.cards.sandboxCta}</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </div>
            </div>
          </Link>
        </section>
      </div>
    </AppShell>
  );
}
