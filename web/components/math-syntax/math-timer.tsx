"use client";

import { useEffect, useState } from "react";
import { Check, Minus, RotateCcw, Timer } from "lucide-react";
import { useLocale, useT } from "@/lib/locale";
import type { MathExercise } from "@/lib/math-syntax";

export interface TimedRun {
  startedAt: number;
  endsAt: number;
  /** Set when time runs out, when every exercise is solved, or when the student stops. */
  endedAt: number | null;
  /** Exercises answered correctly while the timer was running. */
  solvedIds: string[];
}

function formatClock(ms: number): string {
  const seconds = Math.ceil(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

const buttonClass =
  "nc-press inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] px-3 text-xs font-semibold text-[var(--nc-fg)] hover:border-[var(--nc-border-strong)]";

/** Optional countdown strip. Nothing is locked when it reaches zero. */
export function MathTimer({
  minutes,
  total,
  run,
  onStart,
  onEnd,
}: {
  minutes: number;
  total: number;
  run: TimedRun | null;
  onStart: () => void;
  onEnd: (at: number) => void;
}) {
  const t = useT();
  const text = t.mathSyntax.timer;
  const [now, setNow] = useState(0);

  const isRunning = run !== null && run.endedAt === null;
  const endsAt = run?.endsAt ?? 0;
  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (current >= endsAt) onEnd(endsAt);
    }, 250);
    return () => clearInterval(interval);
  }, [isRunning, endsAt, onEnd]);

  const ended = run !== null && run.endedAt !== null;
  const headline = !ended
    ? ""
    : run.solvedIds.length === total
      ? text.allSolved
      : run.endedAt === run.endsAt
        ? text.timeUp
        : text.stopped;

  return (
    <section
      aria-label={text.label}
      className="flex min-h-[52px] flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] px-4 py-2.5"
    >
      <div className="flex min-w-0 items-center gap-2.5 text-xs text-[var(--nc-fg-secondary)]">
        <Timer className="h-4 w-4 shrink-0 text-[var(--nc-medium)]" aria-hidden="true" />
        {run && !ended ? (
          <span
            role="timer"
            aria-label={text.remaining}
            className="font-mono text-base font-bold tabular-nums text-[var(--nc-fg)]"
          >
            {formatClock(Math.max(0, run.endsAt - Math.max(now, run.startedAt)))}
          </span>
        ) : null}
        {!run ? (
          <span>
            {text.offer} ({minutes} {t.mathSyntax.minutes}). {text.optional}
          </span>
        ) : null}
        <span role="status">
          {ended ? (
            <>
              <strong className="text-[var(--nc-fg)]">{headline}</strong>{" "}
              {run.solvedIds.length} / {total} {text.correct}.{" "}
              <a
                href="#math-timer-summary"
                className="font-semibold text-[var(--nc-brand)] underline dark:text-[#5eead4]"
              >
                {text.seeSummary}
              </a>
            </>
          ) : null}
        </span>
      </div>
      {run && !ended ? (
        <button type="button" onClick={() => onEnd(Date.now())} className={buttonClass}>
          {text.stop}
        </button>
      ) : (
        <button type="button" onClick={onStart} className={buttonClass}>
          {ended ? <RotateCcw className="h-3.5 w-3.5" /> : null}
          <span>{ended ? text.restart : text.start}</span>
        </button>
      )}
    </section>
  );
}

/** Result of a finished run. Shown below the exercise so the input does not move. */
export function MathTimerSummary({
  run,
  exercises,
  onOpen,
}: {
  run: TimedRun;
  exercises: MathExercise[];
  onOpen: (index: number) => void;
}) {
  const locale = useLocale();
  const t = useT();
  const text = t.mathSyntax.timer;
  const used = Math.max(0, (run.endedAt ?? run.endsAt) - run.startedAt);

  return (
    <section
      id="math-timer-summary"
      aria-labelledby="math-timer-summary-title"
      className="nc-slide-down scroll-mt-20 rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] p-4 sm:p-5"
    >
      <h2 id="math-timer-summary-title" className="text-sm font-bold text-[var(--nc-fg)]">
        {text.summaryTitle}
      </h2>
      <p className="mt-1 text-xs text-[var(--nc-fg-muted)]">
        {run.solvedIds.length} / {exercises.length} {text.correct} · {text.timeUsed}{" "}
        <span className="font-mono tabular-nums">{formatClock(used)}</span>. {text.keepGoing}
      </p>
      <ol className="mt-3 divide-y divide-[var(--nc-border-subtle)]">
        {exercises.map((exercise, index) => {
          const isSolved = run.solvedIds.includes(exercise.id);
          return (
            <li key={exercise.id}>
              <button
                type="button"
                onClick={() => onOpen(index)}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded px-1 py-2 text-left text-xs text-[var(--nc-fg-secondary)] hover:bg-[var(--nc-bg-interactive)] hover:text-[var(--nc-fg)]"
              >
                {isSolved ? (
                  <Check className="h-4 w-4 shrink-0 text-[var(--nc-emerald-bright)]" aria-hidden="true" />
                ) : (
                  <Minus className="h-4 w-4 shrink-0 text-[var(--nc-fg-muted)]" aria-hidden="true" />
                )}
                <span className="min-w-0 flex-1">
                  {index + 1}. {exercise.prompt[locale]}
                </span>
                <span
                  className={`shrink-0 font-semibold ${
                    isSolved ? "text-[var(--nc-emerald-bright)]" : "text-[var(--nc-fg-muted)]"
                  }`}
                >
                  {isSolved ? text.itemSolved : text.itemOpen}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
