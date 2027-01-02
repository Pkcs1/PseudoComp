"use client";

import { useMemo } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2, Star, Timer } from "lucide-react";
import { useLocale, useT } from "@/lib/locale";
import { MATH_SETS } from "@/lib/math-syntax/sets";
import { useProgress } from "@/lib/progress-store";

/** The Math Syntax track on the practice page: overall progress and one row per set. */
export function MathSetList() {
  const locale = useLocale();
  const t = useT();
  const progress = useProgress();
  const solvedSet = useMemo(() => new Set(progress.mathSolvedIds), [progress.mathSolvedIds]);
  const starredSet = useMemo(() => new Set(progress.mathStarredIds), [progress.mathStarredIds]);

  const rows = MATH_SETS.map((set) => ({
    set,
    solved: set.exercises.filter((ex) => solvedSet.has(ex.id)).length,
    starred: set.exercises.filter((ex) => starredSet.has(ex.id)).length,
    total: set.exercises.length,
  }));
  const solved = rows.reduce((sum, row) => sum + row.solved, 0);
  const total = rows.reduce((sum, row) => sum + row.total, 0);
  const pct = total > 0 ? Math.round((solved / total) * 100) : 0;

  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <section className="nc-page-enter nc-stagger-1 rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] px-4 py-3.5 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
          <h1 className="text-sm font-bold text-[var(--nc-fg)] sm:text-[15px]">
            {t.mathSyntax.title}
          </h1>
          <div className="flex shrink-0 items-center gap-2 font-mono text-xs tabular-nums">
            <span className="font-bold text-[var(--nc-emerald-bright)]">
              {solved} / {total} {t.common.solved}
            </span>
            <span className="text-[var(--nc-fg-muted)]">({pct}%)</span>
          </div>
        </div>

        <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[var(--nc-bg-raised)]">
          <div
            className="h-full rounded-full bg-[var(--nc-emerald)]"
            data-nc-bar
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <p className="max-w-2xl text-xs leading-relaxed text-[var(--nc-fg-muted)]">
            {t.mathSyntax.subtitle}
          </p>
          <Link
            href="/docs?tab=math"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--nc-brand)] hover:underline dark:text-[#5eead4]"
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>{t.mathSyntax.openGuide}</span>
          </Link>
        </div>
      </section>

      <ol className="space-y-3">
        {rows.map((row) => {
          const isComplete = row.solved === row.total;
          const setPct = Math.round((row.solved / row.total) * 100);
          return (
            <li key={row.set.id}>
              <Link
                href={`/practice/math/${row.set.id}`}
                className="group flex items-center gap-3 rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] px-4 py-3.5 transition-colors hover:border-[var(--nc-border-strong)] hover:bg-[var(--nc-bg-interactive)]/50"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <h2 className="text-[13px] font-bold text-[var(--nc-fg)] sm:text-sm">
                      {row.set.order}. {row.set.title[locale]}
                    </h2>
                    {row.set.timedMinutes ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-[var(--nc-medium-bg)] px-2 py-0.5 text-[11px] font-semibold text-[var(--nc-medium)]">
                        <Timer className="h-3 w-3" aria-hidden="true" />
                        {row.set.timedMinutes} {t.mathSyntax.minutes}
                      </span>
                    ) : null}
                    {row.starred > 0 ? (
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] tabular-nums text-[var(--nc-medium)]">
                        <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                        {row.starred}
                        <span className="sr-only">{t.common.starred}</span>
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--nc-fg-muted)]">
                    {row.set.description[locale]}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {row.set.syntax.map((item) => (
                      <code
                        key={item}
                        className="rounded border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-interactive)] px-1.5 py-px font-mono text-[11px] text-[var(--nc-fg-secondary)]"
                      >
                        {item}
                      </code>
                    ))}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <span
                    className={`inline-flex items-center gap-1.5 font-mono text-xs font-semibold tabular-nums ${
                      isComplete
                        ? "text-[var(--nc-emerald-bright)]"
                        : row.solved > 0
                          ? "text-[var(--nc-medium)]"
                          : "text-[var(--nc-fg-muted)]"
                    }`}
                  >
                    {isComplete ? <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> : null}
                    <span>
                      {row.solved} / {row.total}
                      <span className="sr-only"> {t.common.solved}</span>
                    </span>
                  </span>
                  <div className="hidden h-1.5 w-24 overflow-hidden rounded-full bg-[var(--nc-bg-raised)] sm:block">
                    <div
                      className="h-full rounded-full bg-[var(--nc-emerald)]"
                      data-nc-bar
                      style={{ width: `${setPct}%` }}
                    />
                  </div>
                  <ArrowRight
                    className="h-4 w-4 text-[var(--nc-fg-muted)] group-hover:text-[var(--nc-fg)]"
                    aria-hidden="true"
                  />
                </div>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
