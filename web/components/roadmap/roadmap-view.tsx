"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Database,
  Download,
  GitFork,
  GraduationCap,
  RotateCcw,
} from "lucide-react";
import { AppShell } from "@/components/shell";
import {
  DAG_EDGES,
  DAG_NODES,
  WEEK_GROUPS,
  getLocalizedProblems,
  type DagNodeId,
  type DagNodeSpec,
  type ProblemItem,
} from "@/lib/curriculum";
import { useLocale, useT } from "@/lib/locale";
import {
  exportProgressJson,
  resetProgress,
  useProgress,
} from "@/lib/progress-store";
import { DagCanvas, type DagNodeStat } from "./dag-canvas";
import { TopicDrawer } from "./topic-drawer";

type RoadmapMode = "dag" | "weeks";

const VALID_NODE_IDS = new Set<string>(DAG_NODES.map((n) => n.id));

function parseNodeParam(raw: string | null): DagNodeId | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  return VALID_NODE_IDS.has(trimmed) ? (trimmed as DagNodeId) : null;
}

export function RoadmapView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const locale = useLocale();
  const t = useT();
  const progress = useProgress();

  const [mode, setMode] = useState<RoadmapMode>("dag");
  const [confirmReset, setConfirmReset] = useState(false);
  const [closingNodeId, setClosingNodeId] = useState<DagNodeId | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  // Optimistic URL sync without any useEffect setState:
  const rawNodeParam = searchParams.get("node");
  const urlNodeId = parseNodeParam(rawNodeParam);
  const [selectionOverride, setSelectionOverride] = useState<{
    forParam: string | null;
    nodeId: DagNodeId | null;
  } | null>(null);

  const selectedNodeId: DagNodeId | null =
    selectionOverride && selectionOverride.forParam === rawNodeParam
      ? selectionOverride.nodeId
      : urlNodeId;

  const handleSelectNode = useCallback(
    (nodeId: DagNodeId) => {
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      setClosingNodeId(null);
      setSelectionOverride({ forParam: rawNodeParam, nodeId });
      router.replace(`/roadmap?node=${nodeId}`, { scroll: false });
    },
    [rawNodeParam, router]
  );

  const handleCloseDrawer = useCallback(() => {
    if (selectedNodeId) {
      setClosingNodeId(selectedNodeId);
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
      }
      closeTimerRef.current = setTimeout(() => {
        setClosingNodeId(null);
        closeTimerRef.current = null;
      }, 210);
    }
    setSelectionOverride({ forParam: rawNodeParam, nodeId: null });
    router.replace("/roadmap", { scroll: false });
  }, [rawNodeParam, router, selectedNodeId]);

  const localizedProblems = useMemo(
    () => getLocalizedProblems(locale),
    [locale]
  );

  const {
    solvedSet,
    starredSet,
    totalProblems,
    totalSolved,
    overallPercent,
    difficultyStats,
    nodeStats,
    nodeMap,
    recommendedNode,
  } = useMemo(() => {
    const solved = new Set(progress.solvedIds);
    const starred = new Set(progress.starredIds);

    const byNode: Record<DagNodeId, ProblemItem[]> = {
      "program-kamus": [],
      "tipe-konstanta": [],
      "aritmetika-div-mod": [],
      "io-format": [],
      "relasional-boolean": [],
      "percabangan-if": [],
      "nested-if-validasi": [],
      "for-loop": [],
      "while-sentinel": [],
      "repeat-until": [],
      "alias-struct": [],
    };

    const diff = {
      easy: { solved: 0, total: 0 },
      medium: { solved: 0, total: 0 },
      hard: { solved: 0, total: 0 },
    };

    let solvedCount = 0;

    for (const problem of localizedProblems) {
      const isSolved = solved.has(problem.id);
      if (isSolved) solvedCount += 1;

      diff[problem.difficulty].total += 1;
      if (isSolved) diff[problem.difficulty].solved += 1;

      const list = byNode[problem.dagNodeId];
      if (list) list.push(problem);
    }

    const stats = {} as Record<DagNodeId, DagNodeStat>;
    const map = new Map<DagNodeId, DagNodeSpec>();

    for (const node of DAG_NODES) {
      map.set(node.id, node);
      const list = byNode[node.id];
      const nodeSolved = list.filter((p) => solved.has(p.id)).length;
      const total = list.length;
      const completed = total > 0 && nodeSolved >= total;
      stats[node.id] = {
        solved: nodeSolved,
        total,
        completed,
        inProgress: nodeSolved > 0 && !completed,
        prereqsMet: false,
        problems: list,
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

    const total = localizedProblems.length;
    return {
      solvedSet: solved,
      starredSet: starred,
      totalProblems: total,
      totalSolved: solvedCount,
      overallPercent: total > 0 ? Math.round((solvedCount / total) * 100) : 0,
      difficultyStats: diff,
      nodeStats: stats,
      nodeMap: map,
      recommendedNode: recommended,
    };
  }, [localizedProblems, progress.solvedIds, progress.starredIds]);

  const displayedNodeId = selectedNodeId ?? closingNodeId;
  const displayedNode = displayedNodeId
    ? nodeMap.get(displayedNodeId) ?? null
    : null;
  const drawerStage: "enter" | "exit" = selectedNodeId ? "enter" : "exit";
  const recommendedStat = nodeStats[recommendedNode.id];

  const handleExportJson = () => {
    const json = exportProgressJson();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "pseudocomp-progress.json";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  const handleConfirmReset = () => {
    resetProgress();
    setConfirmReset(false);
  };

  const difficultyRows = [
    {
      key: "easy" as const,
      label: t.common.easy,
      solved: difficultyStats.easy.solved,
      total: difficultyStats.easy.total,
      badgeClass:
        "border-[var(--nc-easy)]/30 bg-[var(--nc-easy-bg)] text-[var(--nc-easy)]",
      barClass: "bg-[var(--nc-easy)]",
    },
    {
      key: "medium" as const,
      label: t.common.medium,
      solved: difficultyStats.medium.solved,
      total: difficultyStats.medium.total,
      badgeClass:
        "border-[var(--nc-medium)]/30 bg-[var(--nc-medium-bg)] text-[var(--nc-medium)]",
      barClass: "bg-[var(--nc-medium)]",
    },
    {
      key: "hard" as const,
      label: t.common.hard,
      solved: difficultyStats.hard.solved,
      total: difficultyStats.hard.total,
      badgeClass:
        "border-[var(--nc-hard)]/30 bg-[var(--nc-hard-bg)] text-[var(--nc-hard)]",
      barClass: "bg-[var(--nc-hard)]",
    },
  ];

  const modeToggleButtons = (
    <div
      role="tablist"
      aria-label={locale === "en" ? "Roadmap view mode" : "Mode peta belajar"}
      className="grid grid-cols-2 gap-1 rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-interactive)] p-1"
    >
      <button
        type="button"
        role="tab"
        aria-selected={mode === "dag"}
        onClick={() => setMode("dag")}
        className={`nc-press cursor-pointer truncate rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors ${
          mode === "dag"
            ? "bg-[var(--nc-brand)] text-white shadow-xs"
            : "text-[var(--nc-fg-muted)] hover:text-[var(--nc-fg)]"
        }`}
      >
        {t.roadmap.viewAlgorithms}
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={mode === "weeks"}
        onClick={() => setMode("weeks")}
        className={`nc-press cursor-pointer truncate rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors ${
          mode === "weeks"
            ? "bg-[var(--nc-brand)] text-white shadow-xs"
            : "text-[var(--nc-fg-muted)] hover:text-[var(--nc-fg)]"
        }`}
      >
        {locale === "en" ? "Course Weeks 1-15" : t.roadmap.viewWeeks}
      </button>
    </div>
  );

  return (
    <AppShell activeNav="roadmap" fullHeight>
      <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
        {/* Mobile Compact Header Bar (< lg) */}
        <div className="shrink-0 space-y-2.5 border-b border-[var(--nc-border-subtle)] bg-[var(--nc-bg-panel)] px-3.5 py-2.5 lg:hidden">
          {modeToggleButtons}

          <div>
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-medium text-[var(--nc-fg-muted)]">
                {locale === "en" ? "Roadmap Progress" : "Progres Kurikulum"}
              </span>
              <span className="font-mono font-bold text-[var(--nc-emerald-bright)] tabular-nums">
                {totalSolved} / {totalProblems} {t.roadmap.sidebar.solvedSuffix} ·{" "}
                {overallPercent}%
              </span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--nc-bg-raised)]">
              <div
                className="h-full rounded-full bg-[var(--nc-emerald)] transition-all duration-500"
                style={{ width: `${overallPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Main Workspace + Right Progress Sidebar */}
        <div className="relative flex min-h-0 flex-1 overflow-hidden">
          {/* Left Canvas / Week Grid Area */}
          <div
            key={mode}
            className="nc-tab-panel-enter relative min-h-0 min-w-0 flex-1 overflow-hidden"
          >
            {mode === "dag" ? (
              <DagCanvas
                nodes={DAG_NODES}
                edges={DAG_EDGES}
                nodeStats={nodeStats}
                selectedNodeId={selectedNodeId}
                recommendedNodeId={recommendedNode.id}
                onSelectNode={handleSelectNode}
              />
            ) : (
              <div className="h-full overflow-y-auto bg-[var(--nc-bg-canvas)] px-4 py-5 sm:px-6 lg:px-7">
                <div className="mx-auto max-w-[1040px]">
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--nc-brand)]/30 bg-[var(--nc-brand-tint)] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wide text-[var(--nc-brand)] dark:text-[#5eead4]">
                        <CalendarDays className="h-3 w-3" />
                        <span>CAK1BAB3 · 16 {locale === "en" ? "Weeks" : "Minggu"}</span>
                      </div>
                      <h1 className="mt-2 text-lg font-extrabold text-[var(--nc-fg)] sm:text-xl">
                        {locale === "en"
                          ? "Weekly Curriculum Schedule (Weeks 1–16)"
                          : "Jadwal Kurikulum Mingguan Alpro 1 (Minggu 1–16)"}
                      </h1>
                    </div>

                    <button
                      type="button"
                      onClick={() => setMode("dag")}
                      className="nc-press inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-panel)] px-3 text-xs font-semibold text-[var(--nc-fg)] transition-colors hover:border-[var(--nc-border-strong)]"
                    >
                      <GitFork className="h-3.5 w-3.5 text-[var(--nc-brand)] dark:text-[#5eead4]" />
                      <span>
                        {locale === "en" ? "Back to DAG View" : "Kembali ke Peta DAG"}
                      </span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {WEEK_GROUPS.map((week) => {
                      const relatedNodes = week.dagNodeIds
                        .map((id) => nodeMap.get(id))
                        .filter((n): n is DagNodeSpec => Boolean(n));

                      const weekProblemsMap = new Map<string, ProblemItem>();
                      for (const p of localizedProblems) {
                        if (week.topicCodes.includes(p.code)) {
                          weekProblemsMap.set(p.id, p);
                        }
                      }
                      const weekProblems = Array.from(weekProblemsMap.values());
                      const weekSolved = weekProblems.filter((p) =>
                        solvedSet.has(p.id)
                      ).length;
                      const weekPct =
                        weekProblems.length > 0
                          ? Math.round((weekSolved / weekProblems.length) * 100)
                          : 0;

                      const primaryNode = relatedNodes[0];

                      return (
                        <article
                          key={week.weekNumber}
                          className={`nc-card-lift flex flex-col justify-between rounded-2xl border bg-[var(--nc-bg-card)] p-4 shadow-xs hover:border-[var(--nc-border-strong)] hover:shadow-md ${
                            week.isExam
                              ? "border-[var(--nc-medium)]/45"
                              : "border-[var(--nc-border-subtle)]"
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--nc-fg)]">
                                {locale === "en"
                                  ? week.weekLabelEn
                                  : week.weekLabel}
                              </span>

                              {week.isExam ? (
                                <span className="inline-flex items-center gap-1 rounded-md border border-[var(--nc-medium)]/35 bg-[var(--nc-medium-bg)] px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--nc-medium)]">
                                  <GraduationCap className="h-3 w-3 shrink-0" />
                                  <span>
                                    {week.weekNumber === 8
                                      ? locale === "en"
                                        ? "Midterm Exam"
                                        : "Ujian Tengah Semester"
                                      : locale === "en"
                                        ? "Final Exam"
                                        : "Ujian Akhir Semester"}
                                  </span>
                                </span>
                              ) : (
                                <div className="flex items-center gap-1">
                                  {week.topicCodes.map((code) => (
                                    <span
                                      key={code}
                                      className="rounded border border-[var(--nc-brand)]/25 bg-[var(--nc-brand-tint)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--nc-brand)] dark:text-[#5eead4]"
                                    >
                                      {code}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>

                            <h2 className="mt-3 text-sm font-bold leading-snug text-[var(--nc-fg)]">
                              {locale === "en" ? week.titleEn : week.titleId}
                            </h2>

                            {/* Related DAG Topics (click to open TopicDrawer) */}
                            <div className="mt-3 flex flex-wrap gap-1.5">
                              {relatedNodes.map((n) => {
                                const stat = nodeStats[n.id];
                                return (
                                  <button
                                    key={n.id}
                                    type="button"
                                    onClick={() => handleSelectNode(n.id)}
                                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] px-2 py-1 text-[11px] font-medium text-[var(--nc-fg-secondary)] transition-colors hover:border-[var(--nc-brand)] hover:text-[var(--nc-fg)]"
                                  >
                                    <span
                                      className={`h-1.5 w-1.5 rounded-full ${
                                        stat?.completed
                                          ? "bg-[var(--nc-emerald)]"
                                          : stat?.inProgress
                                            ? "bg-[var(--nc-brand)]"
                                            : "bg-[var(--nc-border-strong)]"
                                      }`}
                                    />
                                    <span>
                                      {locale === "en" ? n.shortEn : n.shortId}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <div className="mt-4 border-t border-[var(--nc-border-subtle)] pt-3">
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="text-[var(--nc-fg-muted)]">
                                {locale === "en"
                                  ? "Related problems"
                                  : "Soal terkait"}
                              </span>
                              <span className="font-mono font-semibold text-[var(--nc-emerald-bright)] tabular-nums">
                                {weekSolved}/{weekProblems.length} ({weekPct}%)
                              </span>
                            </div>
                            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--nc-bg-raised)]">
                              <div
                                className="h-full rounded-full bg-[var(--nc-emerald)] transition-all duration-500"
                                style={{ width: `${weekPct}%` }}
                              />
                            </div>

                            <div className="mt-3 flex items-center justify-between gap-2">
                              {primaryNode ? (
                                <Link
                                  href={primaryNode.courseHref}
                                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--nc-fg-muted)] transition-colors hover:text-[var(--nc-fg)]"
                                >
                                  <BookOpen className="h-3.5 w-3.5" />
                                  <span>{locale === "en" ? "Lesson" : "Materi"}</span>
                                </Link>
                              ) : (
                                <span />
                              )}

                              <Link
                                href={
                                  week.isExam
                                    ? "/practice?track=uts-uas"
                                    : `/practice?topic=${week.topicCodes[0] ?? "ALL"}`
                                }
                                className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--nc-brand)] transition-opacity hover:opacity-80 dark:text-[#5eead4]"
                              >
                                <span>
                                  {locale === "en"
                                    ? "Practice problems"
                                    : "Latihan soal"}
                                </span>
                                <ArrowRight className="h-3 w-3" />
                              </Link>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Progress Sidebar (Desktop lg+) */}
          <aside
            aria-label={t.roadmap.sidebar.progressLabel}
            className="hidden w-[320px] shrink-0 flex-col gap-4 overflow-y-auto border-l border-[var(--nc-border-subtle)] bg-[var(--nc-bg-panel)] p-4 lg:flex xl:w-[344px]"
          >
            {/* Top-Right Mode Toggle */}
            {modeToggleButtons}

            {/* Overall Progress Block */}
            <div className="rounded-2xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] p-4">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[var(--nc-fg-muted)]">
                  {t.roadmap.sidebar.progressLabel}
                </span>
                <span className="font-mono font-bold text-[var(--nc-emerald-bright)] tabular-nums">
                  {overallPercent}%
                </span>
              </div>

              <div className="mt-1.5 text-2xl font-extrabold tracking-tight text-[var(--nc-fg)] tabular-nums">
                {totalSolved} / {totalProblems}{" "}
                <span className="text-lg font-bold">
                  {t.roadmap.sidebar.solvedSuffix}
                </span>
              </div>

              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[var(--nc-bg-raised)]">
                <div
                  className="h-full rounded-full bg-[var(--nc-emerald)] transition-all duration-500"
                  style={{ width: `${overallPercent}%` }}
                />
              </div>

              {/* Difficulty Breakdown Bars */}
              <div className="mt-4 space-y-3 border-t border-[var(--nc-border-subtle)] pt-4">
                {difficultyRows.map((row) => {
                  const pct =
                    row.total > 0
                      ? Math.round((row.solved / row.total) * 100)
                      : 0;
                  return (
                    <div key={row.key}>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex rounded-md border px-2 py-0.5 text-[11px] font-bold ${row.badgeClass}`}
                        >
                          {row.label}
                        </span>
                        <span className="font-mono text-xs font-semibold text-[var(--nc-fg)] tabular-nums">
                          {row.solved}{" "}
                          <span className="text-[var(--nc-fg-muted)]">
                            / {row.total}
                          </span>
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--nc-bg-raised)]">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${row.barClass}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Next Recommended Topic Card */}
            <div className="rounded-2xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] p-4">
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--nc-fg-muted)]">
                {t.roadmap.sidebar.nextRecommended}
              </p>

              <h2 className="mt-1.5 text-sm font-extrabold text-[var(--nc-fg)]">
                {locale === "en"
                  ? recommendedNode.titleEn
                  : recommendedNode.titleId}
              </h2>

              <p className="mt-1 text-xs text-[var(--nc-fg-muted)]">
                {locale === "en" ? recommendedNode.weeksEn : recommendedNode.weeks} ·{" "}
                {recommendedStat.total} {t.roadmap.sidebar.practiceCountSuffix}
              </p>

              <button
                type="button"
                onClick={() => handleSelectNode(recommendedNode.id)}
                className="nc-press group mt-3.5 inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[var(--nc-brand)] px-4 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[var(--nc-brand-hover)]"
              >
                <span>{t.roadmap.sidebar.openTopicDrawer}</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
            </div>

            {/* Local Progress Storage Notice Card */}
            <div className="flex items-start gap-2.5 rounded-2xl border border-[var(--nc-emerald)]/30 bg-[var(--nc-emerald-tint)] p-3.5">
              <Database className="mt-0.5 h-4 w-4 shrink-0 text-[var(--nc-emerald-bright)]" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-[var(--nc-emerald-bright)]">
                  {t.roadmap.sidebar.localProgressTitle}
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-[var(--nc-fg-secondary)]">
                  {t.roadmap.sidebar.localProgressDesc}
                </p>
              </div>
            </div>

            {/* Bottom Utility Buttons: 2-Step Reset + Export JSON */}
            {confirmReset ? (
              <div className="nc-tab-panel-enter rounded-xl border border-[var(--nc-hard)]/40 bg-[var(--nc-hard-bg)] p-3">
                <p className="text-xs font-bold text-[var(--nc-hard)]">
                  {t.settings.storage.resetConfirmTitle}
                </p>
                <div className="mt-2.5 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="nc-press h-8 cursor-pointer rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-panel)] px-2.5 text-xs font-semibold text-[var(--nc-fg)] transition-colors hover:bg-[var(--nc-bg-interactive)]"
                  >
                    {t.common.cancel}
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmReset}
                    className="nc-press h-8 cursor-pointer rounded-lg bg-[var(--nc-hard)] px-2.5 text-xs font-bold text-white transition-opacity hover:opacity-90"
                  >
                    {t.common.confirm}
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="nc-press inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[var(--nc-hard)]/30 bg-[var(--nc-hard-bg)] px-3 text-xs font-semibold text-[var(--nc-hard)] transition-opacity hover:opacity-90"
                >
                  <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{t.roadmap.sidebar.resetProgress}</span>
                </button>

                <button
                  type="button"
                  onClick={handleExportJson}
                  className="nc-press inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] px-3 text-xs font-semibold text-[var(--nc-fg)] transition-colors hover:border-[var(--nc-border-strong)] hover:bg-[var(--nc-bg-raised)]"
                >
                  <Download className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{t.roadmap.sidebar.exportJson}</span>
                </button>
              </div>
            )}

            {/* Quick Practice Summary Link */}
            <Link
              href="/practice"
              className="mt-auto flex items-center justify-between rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-interactive)] px-3.5 py-2.5 text-xs font-semibold text-[var(--nc-fg-secondary)] transition-colors hover:border-[var(--nc-border-strong)] hover:text-[var(--nc-fg)]"
            >
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-[var(--nc-emerald-bright)]" />
                <span>
                  {locale === "en"
                    ? `View all ${totalProblems} problems`
                    : `Lihat semua ${totalProblems} soal`}
                </span>
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </aside>

          {/* Slide-Over Topic Drawer (Desktop) / Bottom Sheet (Mobile) */}
          <TopicDrawer
            node={displayedNode}
            stage={drawerStage}
            problems={displayedNode ? nodeStats[displayedNode.id].problems : []}
            allNodes={DAG_NODES}
            nodeStats={nodeStats}
            solvedSet={solvedSet}
            starredSet={starredSet}
            onClose={handleCloseDrawer}
            onSelectNode={handleSelectNode}
          />
        </div>
      </div>
    </AppShell>
  );
}
