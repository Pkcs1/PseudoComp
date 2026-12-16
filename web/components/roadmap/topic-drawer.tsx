"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Code2,
  Play,
  Star,
  X,
} from "lucide-react";
import type {
  DagNodeId,
  DagNodeSpec,
  Difficulty,
  ProblemItem,
} from "@/lib/curriculum";
import { useLocale, useT } from "@/lib/locale";
import { toggleSolvedManual, toggleStarred } from "@/lib/progress-store";
import type { DagNodeStat } from "./dag-canvas";

export interface TopicDrawerProps {
  node: DagNodeSpec | null;
  stage?: "enter" | "exit";
  problems: ProblemItem[];
  allNodes: DagNodeSpec[];
  nodeStats: Record<DagNodeId, DagNodeStat>;
  solvedSet: Set<string>;
  starredSet: Set<string>;
  onClose: () => void;
  onSelectNode: (id: DagNodeId) => void;
}

function getDifficultyBadge(
  difficulty: Difficulty,
  labels: { easy: string; medium: string; hard: string }
): { label: string; className: string } {
  if (difficulty === "easy") {
    return {
      label: labels.easy,
      className:
        "border-[var(--nc-easy)]/30 bg-[var(--nc-easy-bg)] text-[var(--nc-easy)]",
    };
  }
  if (difficulty === "medium") {
    return {
      label: labels.medium,
      className:
        "border-[var(--nc-medium)]/30 bg-[var(--nc-medium-bg)] text-[var(--nc-medium)]",
    };
  }
  return {
    label: labels.hard,
    className:
      "border-[var(--nc-hard)]/30 bg-[var(--nc-hard-bg)] text-[var(--nc-hard)]",
  };
}

export function TopicDrawer({
  node,
  stage = "enter",
  problems,
  allNodes,
  nodeStats,
  solvedSet,
  starredSet,
  onClose,
  onSelectNode,
}: TopicDrawerProps) {
  const locale = useLocale();
  const t = useT();

  useEffect(() => {
    if (!node || stage === "exit") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [node, stage, onClose]);

  const { prereqNodes, allPrereqsDone, nextNode, nextProblem } = useMemo(() => {
    if (!node) {
      return {
        prereqNodes: [] as DagNodeSpec[],
        allPrereqsDone: true,
        nextNode: null as DagNodeSpec | null,
        nextProblem: null as ProblemItem | null,
      };
    }

    const prereqs = node.prereqIds
      .map((id) => allNodes.find((n) => n.id === id))
      .filter((n): n is DagNodeSpec => Boolean(n));

    const prereqsDone = prereqs.every((p) => nodeStats[p.id]?.completed);

    const idx = allNodes.findIndex((n) => n.id === node.id);
    const followingNode =
      idx >= 0 && idx < allNodes.length - 1 ? allNodes[idx + 1] : null;

    const firstUnsolved =
      problems.find((p) => !solvedSet.has(p.id)) ?? problems[0] ?? null;

    return {
      prereqNodes: prereqs,
      allPrereqsDone: prereqsDone,
      nextNode: followingNode,
      nextProblem: firstUnsolved,
    };
  }, [allNodes, node, nodeStats, problems, solvedSet]);

  if (!node) return null;

  const stat = nodeStats[node.id];
  const solvedCount = stat?.solved ?? 0;
  const totalCount = stat?.total ?? problems.length;
  const percent =
    totalCount > 0 ? Math.round((solvedCount / totalCount) * 100) : 0;

  const nodeTitle = locale === "en" ? node.titleEn : node.titleId;
  const sandboxHref = nextProblem
    ? `/sandbox?problem=${nextProblem.id}`
    : "/sandbox";

  const prereqLabel =
    prereqNodes.length === 0
      ? t.roadmap.drawer.noPrerequisites
      : `${t.roadmap.drawer.prerequisites}: ${prereqNodes
          .map((p) => (locale === "en" ? p.shortEn : p.shortId))
          .join(", ")} (${
          allPrereqsDone
            ? t.common.solved
            : locale === "en"
              ? "In Progress"
              : "Berjalan"
        })`;

  const footerCtaPrefix =
    solvedCount >= totalCount && totalCount > 0
      ? locale === "en"
        ? "Review:"
        : "Ulas:"
      : locale === "en"
        ? "Continue:"
        : "Lanjut:";

  const isExiting = stage === "exit";

  return (
    <div
      className={`fixed inset-0 z-40 flex items-end justify-end lg:absolute lg:inset-0 ${
        isExiting ? "pointer-events-none" : ""
      }`}
      role="dialog"
      aria-modal="true"
      aria-label={nodeTitle}
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label={t.common.close}
        onClick={onClose}
        className={`absolute inset-0 bg-black/45 backdrop-blur-[1px] lg:bg-black/25 ${
          isExiting ? "nc-backdrop-exit" : "nc-backdrop-enter"
        }`}
      />

      {/* Drawer Panel (Desktop Slide-Over Right / Mobile Bottom Sheet) */}
      <aside
        className={`relative z-10 flex max-h-[85dvh] w-full flex-col overflow-hidden rounded-t-2xl border-t border-[var(--nc-border)] bg-[var(--nc-bg-panel)] shadow-2xl lg:h-full lg:max-h-none lg:w-[540px] lg:rounded-none lg:border-l lg:border-t-0 ${
          isExiting ? "nc-drawer-exit" : "nc-drawer-enter"
        }`}
      >
        {/* Mobile Bottom Sheet Handle */}
        <div className="flex justify-center pt-2.5 pb-1 lg:hidden" aria-hidden="true">
          <span className="h-1.5 w-11 rounded-full bg-[var(--nc-border-strong)]" />
        </div>

        {/* Sticky Drawer Header */}
        <div className="shrink-0 border-b border-[var(--nc-border-subtle)] px-5 pb-4 pt-3 lg:pt-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="inline-flex items-center rounded-md border border-[var(--nc-brand)]/35 bg-[var(--nc-brand-tint)] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--nc-brand)] dark:text-[#5eead4]">
                {locale === "en" ? "TIER" : "TINGKAT"} {node.tier} ·{" "}
                {(locale === "en" ? node.weeksEn : node.weeks).toUpperCase()}
              </div>

              <h2 className="mt-2.5 text-lg font-extrabold tracking-tight text-[var(--nc-fg)] sm:text-xl">
                {nodeTitle}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={t.common.close}
              className="nc-press flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] text-[var(--nc-fg-secondary)] transition-colors hover:border-[var(--nc-border-strong)] hover:text-[var(--nc-fg)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Prerequisite Status Pill */}
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                allPrereqsDone
                  ? "border-[var(--nc-emerald)]/30 bg-[var(--nc-emerald-tint)] text-[var(--nc-emerald-bright)]"
                  : "border-[var(--nc-medium)]/30 bg-[var(--nc-medium-bg)] text-[var(--nc-medium)]"
              }`}
            >
              {allPrereqsDone ? (
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <Clock className="h-3.5 w-3.5 shrink-0" />
              )}
              <span>{prereqLabel}</span>
            </span>
          </div>

          {/* Topic Progress Card & Primary Action Buttons */}
          <div className="mt-4 rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] p-3.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-[var(--nc-fg-secondary)]">
                {locale === "en" ? "Topic Progress" : "Progres Topik"}
              </span>
              <span className="font-mono font-bold text-[var(--nc-emerald-bright)] tabular-nums">
                {solvedCount} / {totalCount} {t.roadmap.sidebar.solvedSuffix} ({percent}%)
              </span>
            </div>

            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--nc-bg-raised)]">
              <div
                className="h-full rounded-full bg-[var(--nc-emerald)]"
                data-nc-bar style={{ width: `${percent}%` }}
              />
            </div>

            <div className="mt-3 flex items-center gap-2">
              <Link
                href={node.courseHref}
                className="nc-press inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] px-3 text-xs font-semibold text-[var(--nc-fg)] transition-colors hover:border-[var(--nc-border-strong)] hover:bg-[var(--nc-bg-raised)]"
              >
                <BookOpen className="h-3.5 w-3.5 shrink-0 text-[var(--nc-brand)] dark:text-[#5eead4]" />
                <span className="truncate">
                  {locale === "en"
                    ? "Read Lesson Notes"
                    : "Baca Ringkasan Materi"}
                </span>
              </Link>

              <Link
                href={sandboxHref}
                className="nc-press inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[var(--nc-brand)] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[var(--nc-brand-hover)]"
              >
                <Play className="h-3.5 w-3.5 shrink-0 fill-current" />
                <span>Sandbox</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Scrollable Body: Problem Table + Syntax Snippet */}
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
          {problems.length === 0 ? (
            <div className="rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] p-6 text-center text-xs text-[var(--nc-fg-muted)]">
              {t.roadmap.drawer.emptyTopic}
            </div>
          ) : (
            <>
              {/* Desktop Problem Table (sm+) */}
              <div className="hidden overflow-hidden rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] sm:block">
                <table className="w-full table-fixed border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[var(--nc-border-subtle)] bg-[var(--nc-bg-elevated-0)] text-[11px] font-semibold text-[var(--nc-fg-muted)]">
                      <th className="w-11 px-1.5 py-2.5 text-center">
                        {t.practice.table.status}
                      </th>
                      <th className="w-[52px] px-1 py-2.5 text-center">
                        {t.practice.table.star}
                      </th>
                      <th className="px-2 py-2.5">
                        {locale === "en" ? "Problem" : "Soal"}
                      </th>
                      <th className="w-[64px] px-1 py-2.5 text-center">
                        {t.practice.table.difficulty}
                      </th>
                      <th className="w-[86px] px-1.5 py-2.5 text-right">
                        {locale === "en" ? "Trace & Go" : "Trace & Go"}
                      </th>
                    </tr>
                  </thead>
                  <tbody style={{ "--nc-delay": "180ms" } as React.CSSProperties} className="nc-enter-group divide-y divide-[var(--nc-border-subtle)] text-xs">
                    {problems.map((problem) => {
                      const isSolved = solvedSet.has(problem.id);
                      const isStarred = starredSet.has(problem.id);
                      const diff = getDifficultyBadge(problem.difficulty, {
                        easy: t.common.easy,
                        medium: t.common.medium,
                        hard: t.common.hard,
                      });

                      return (
                        <tr
                          key={problem.id}
                          className="transition-colors hover:bg-[var(--nc-bg-interactive)]/60"
                        >
                          <td className="px-1.5 py-2.5 text-center">
                            <button
                              type="button"
                              onClick={() => toggleSolvedManual(problem.id)}
                              aria-label={
                                isSolved
                                  ? `${t.roadmap.drawer.unmarkSolved}: ${problem.title}`
                                  : `${t.roadmap.drawer.markSolved}: ${problem.title}`
                              }
                              aria-pressed={isSolved}
                              className={`nc-press mx-auto flex h-5 w-5 cursor-pointer items-center justify-center rounded-md border transition-colors ${
                                isSolved
                                  ? "border-[var(--nc-emerald)] bg-[var(--nc-emerald)] text-[#041718]"
                                  : "border-[var(--nc-border-strong)] bg-transparent text-transparent hover:border-[var(--nc-emerald)]"
                              }`}
                            >
                              <Check
                                key={isSolved ? "solved" : "unsolved"}
                                className={`h-3.5 w-3.5 stroke-[3] ${
                                  isSolved ? "nc-pop" : ""
                                }`}
                              />
                            </button>
                          </td>

                          <td className="px-1 py-2.5 text-center">
                            <button
                              type="button"
                              onClick={() => toggleStarred(problem.id)}
                              aria-label={`${locale === "en" ? "Star" : "Tandai bintang"} ${problem.title}`}
                              aria-pressed={isStarred}
                              className={`nc-press mx-auto flex h-6 w-6 cursor-pointer items-center justify-center rounded-md transition-colors hover:bg-[var(--nc-bg-raised)] ${
                                isStarred
                                  ? "text-amber-500 dark:text-amber-400"
                                  : "text-[var(--nc-fg-muted)] hover:text-[var(--nc-fg)]"
                              }`}
                            >
                              <Star
                                key={isStarred ? "starred" : "unstarred"}
                                className={`h-3.5 w-3.5 ${
                                  isStarred ? "nc-pop fill-current" : ""
                                }`}
                              />
                            </button>
                          </td>

                          <td className="min-w-0 px-2 py-2.5">
                            <Link
                              href={`/problems/${problem.id}`}
                              className="group block min-w-0"
                            >
                              <div className="truncate font-semibold text-[var(--nc-fg)] group-hover:text-[var(--nc-brand)] dark:group-hover:text-[#5eead4]">
                                {problem.title}
                              </div>
                              <div className="mt-0.5 truncate font-mono text-[10px] text-[var(--nc-fg-muted)]">
                                {problem.id} · {problem.weekLabel}
                              </div>
                            </Link>
                          </td>

                          <td className="px-1 py-2.5 text-center">
                            <span
                              className={`inline-flex rounded-md border px-1.5 py-0.5 text-[10px] font-bold ${diff.className}`}
                            >
                              {diff.label}
                            </span>
                          </td>

                          <td className="px-1.5 py-2.5">
                            <div className="flex items-center justify-end gap-1">
                              <Link
                                href={`/trace?problem=${problem.id}`}
                                className="nc-press rounded-md border border-[var(--nc-brand)]/30 bg-[var(--nc-brand-tint)] px-1.5 py-1 font-mono text-[10px] font-semibold text-[var(--nc-brand)] transition-opacity hover:opacity-85 dark:text-[#5eead4]"
                              >
                                Trace
                              </Link>
                              <Link
                                href={`/sandbox?problem=${problem.id}&tab=go`}
                                className="nc-press rounded-md border border-sky-500/30 bg-sky-500/10 px-1.5 py-1 font-mono text-[10px] font-semibold text-sky-700 transition-opacity hover:opacity-85 dark:text-sky-300"
                              >
                                Go
                              </Link>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Problem Cards (< sm) */}
              <div style={{ "--nc-delay": "180ms" } as React.CSSProperties} className="nc-enter-group space-y-2 sm:hidden">
                <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wide text-[var(--nc-fg-muted)]">
                  <span>{t.roadmap.drawer.problemsHeading}</span>
                  <span className="font-mono">{problems.length}</span>
                </div>

                {problems.map((problem) => {
                  const isSolved = solvedSet.has(problem.id);
                  const isStarred = starredSet.has(problem.id);
                  const diff = getDifficultyBadge(problem.difficulty, {
                    easy: t.common.easy,
                    medium: t.common.medium,
                    hard: t.common.hard,
                  });

                  return (
                    <div
                      key={`m-${problem.id}`}
                      className="flex items-center justify-between gap-2.5 rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] px-3 py-2.5"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => toggleSolvedManual(problem.id)}
                          aria-label={
                            isSolved
                              ? t.roadmap.drawer.unmarkSolved
                              : t.roadmap.drawer.markSolved
                          }
                          aria-pressed={isSolved}
                          className={`nc-press flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-colors ${
                            isSolved
                              ? "border-[var(--nc-emerald)] bg-[var(--nc-emerald-tint)] text-[var(--nc-emerald-bright)]"
                              : "border-[var(--nc-border-strong)] text-transparent"
                          }`}
                        >
                          <Check
                            key={isSolved ? "m-solved" : "m-unsolved"}
                            className={`h-3.5 w-3.5 stroke-[2.5] ${
                              isSolved ? "nc-pop" : ""
                            }`}
                          />
                        </button>

                        <Link
                          href={`/problems/${problem.id}`}
                          className="min-w-0"
                        >
                          <p className="truncate text-xs font-bold text-[var(--nc-fg)]">
                            {problem.title}
                          </p>
                          <p className="truncate font-mono text-[10px] text-[var(--nc-fg-muted)]">
                            {problem.id}
                          </p>
                        </Link>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleStarred(problem.id)}
                          aria-label={`${locale === "en" ? "Star" : "Tandai bintang"} ${problem.title}`}
                          aria-pressed={isStarred}
                          className={`nc-press flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg ${
                            isStarred
                              ? "text-amber-500 dark:text-amber-400"
                              : "text-[var(--nc-fg-muted)]"
                          }`}
                        >
                          <Star
                            key={isStarred ? "m-starred" : "m-unstarred"}
                            className={`h-3.5 w-3.5 ${
                              isStarred ? "nc-pop fill-current" : ""
                            }`}
                          />
                        </button>

                        <span
                          className={`rounded-md border px-1.5 py-0.5 text-[10px] font-bold ${diff.className}`}
                        >
                          {diff.label}
                        </span>

                        <Link
                          href={`/trace?problem=${problem.id}`}
                          className="rounded-md border border-[var(--nc-brand)]/30 bg-[var(--nc-brand-tint)] px-2 py-1 font-mono text-[10px] font-semibold text-[var(--nc-brand)] dark:text-[#5eead4]"
                        >
                          Trace
                        </Link>

                        <Link
                          href={`/sandbox?problem=${problem.id}&tab=go`}
                          className="rounded-md border border-sky-500/30 bg-sky-500/10 px-2 py-1 font-mono text-[10px] font-semibold text-sky-700 dark:text-sky-300"
                        >
                          Go
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* Syntax Pattern Box */}
          <div className="mt-4 rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] p-3.5">
            <div className="flex items-center gap-2 text-xs font-bold text-[var(--nc-fg)]">
              <Code2 className="h-3.5 w-3.5 text-[var(--nc-brand)] dark:text-[#5eead4]" />
              <span>
                {locale === "en"
                  ? "Syntax Pattern (CAK1BAB3)"
                  : "Pola Sintaks (CAK1BAB3)"}
              </span>
            </div>
            <pre className="mt-2.5 overflow-x-auto rounded-lg border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-elevated-0)] p-3 font-mono text-[11px] leading-relaxed text-[var(--nc-fg-secondary)]">
              <code>{node.syntaxSnippet}</code>
            </pre>
          </div>
        </div>

        {/* Sticky Drawer Footer */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-[var(--nc-border-subtle)] bg-[var(--nc-bg-elevated-0)] px-5 py-3.5">
          {nextNode ? (
            <button
              type="button"
              onClick={() => onSelectNode(nextNode.id)}
              className="nc-press min-w-0 cursor-pointer text-left transition-opacity hover:opacity-80"
            >
              <p className="text-[10px] font-medium uppercase tracking-wide text-[var(--nc-fg-muted)]">
                {locale === "en" ? "Next Topic" : "Topik Berikutnya"}
              </p>
              <p className="truncate text-xs font-bold text-[var(--nc-fg)]">
                {locale === "en" ? nextNode.titleEn : nextNode.titleId}
              </p>
            </button>
          ) : (
            <div className="min-w-0">
              <p className="text-[10px] font-medium uppercase tracking-wide text-[var(--nc-fg-muted)]">
                {locale === "en" ? "Final Tier" : "Tingkat Akhir"}
              </p>
              <p className="truncate text-xs font-bold text-[var(--nc-fg)]">
                {locale === "en" ? "Curriculum Complete" : "Kurikulum Lengkap"}
              </p>
            </div>
          )}

          {nextProblem ? (
            <Link
              href={`/problems/${nextProblem.id}`}
              className="nc-press group inline-flex h-10 max-w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--nc-emerald)] px-4 text-xs font-bold text-[#041718] shadow-sm transition-opacity hover:opacity-90"
            >
              <span className="truncate">
                {footerCtaPrefix} {nextProblem.title}
              </span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          ) : null}
        </div>
      </aside>
    </div>
  );
}
