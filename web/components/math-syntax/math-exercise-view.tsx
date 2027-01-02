"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, Check } from "lucide-react";
import { AppShell } from "@/components/shell/app-shell";
import { MathExerciseCard } from "@/components/math-syntax/math-exercise-card";
import { MathTimer, MathTimerSummary } from "@/components/math-syntax/math-timer";
import type { TimedRun } from "@/components/math-syntax/math-timer";
import { useLocale, useT } from "@/lib/locale";
import type { LocalizedText, MathSet } from "@/lib/math-syntax";
import { useProgress } from "@/lib/progress-store";
import { cn } from "@/lib/utils";

const navButton =
  "nc-press inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-card)] px-4 text-xs font-semibold text-[var(--nc-fg)] hover:border-[var(--nc-border-strong)] disabled:cursor-not-allowed disabled:opacity-50";

export function MathExerciseView({
  set,
  nextSet,
}: {
  set: MathSet;
  nextSet: { id: string; title: LocalizedText } | null;
}) {
  const locale = useLocale();
  const t = useT();
  const text = t.mathSyntax.exercise;
  const progress = useProgress();
  const { exercises } = set;

  // Until the student does something, open on the first unsolved exercise.
  const [picked, setPicked] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const [run, setRun] = useState<TimedRun | null>(null);

  const firstUnsolved = exercises.findIndex((ex) => !progress.mathSolvedIds.includes(ex.id));
  const index = picked ?? Math.max(0, firstUnsolved);
  const exercise = exercises[index];
  const solvedCount = exercises.filter((ex) => progress.mathSolvedIds.includes(ex.id)).length;
  const isLast = index === exercises.length - 1;

  const goTo = (next: number) => {
    setMoves((n) => n + 1);
    setPicked(next);
  };

  const startRun = () => {
    const startedAt = Date.now();
    setRun({
      startedAt,
      endsAt: startedAt + (set.timedMinutes ?? 0) * 60_000,
      endedAt: null,
      solvedIds: [],
    });
  };

  const endRun = useCallback((at: number) => {
    setRun((prev) =>
      prev && prev.endedAt === null ? { ...prev, endedAt: Math.min(at, prev.endsAt) } : prev
    );
  }, []);

  const handleSolved = (exerciseId: string) => {
    const now = Date.now();
    setRun((prev) => {
      if (!prev || prev.endedAt !== null || now >= prev.endsAt) return prev;
      if (prev.solvedIds.includes(exerciseId)) return prev;
      const solvedIds = [...prev.solvedIds, exerciseId];
      return {
        ...prev,
        solvedIds,
        endedAt: solvedIds.length === exercises.length ? now : null,
      };
    });
  };

  return (
    <AppShell activeNav="practice">
      <div className="mx-auto w-full max-w-3xl space-y-4 px-4 py-5 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
          <Link
            href="/practice?track=math"
            className="inline-flex items-center gap-1.5 text-[var(--nc-fg-muted)] hover:text-[var(--nc-fg)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.mathSyntax.title}</span>
          </Link>
          <Link
            href="/docs?tab=math"
            className="inline-flex items-center gap-1.5 text-[var(--nc-brand)] hover:underline dark:text-[#5eead4]"
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.mathSyntax.openGuide}</span>
          </Link>
        </div>

        <div>
          <h1 className="text-xl font-bold tracking-tight text-[var(--nc-fg)]">
            {set.title[locale]}
          </h1>
          <p className="mt-1 text-sm text-[var(--nc-fg-muted)]">{set.description[locale]}</p>
        </div>

        <nav
          aria-label={text.progressLabel}
          className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2"
        >
          <ol className="flex flex-wrap gap-1.5">
            {exercises.map((ex, i) => {
              const isSolved = progress.mathSolvedIds.includes(ex.id);
              const isCurrent = i === index;
              return (
                <li key={ex.id}>
                  <button
                    type="button"
                    onClick={() => goTo(i)}
                    aria-current={isCurrent ? "step" : undefined}
                    aria-label={`${text.exerciseLabel} ${i + 1}${isSolved ? `, ${t.common.solved}` : ""}`}
                    className={cn(
                      "nc-press relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border font-mono text-xs font-semibold tabular-nums",
                      isSolved
                        ? "border-[var(--nc-emerald)]/40 bg-[var(--nc-emerald-tint)] text-[var(--nc-emerald-bright)]"
                        : "border-[var(--nc-border)] bg-[var(--nc-bg-card)] text-[var(--nc-fg-secondary)] hover:text-[var(--nc-fg)]",
                      isCurrent &&
                        "ring-2 ring-[var(--nc-brand)] ring-offset-2 ring-offset-[var(--nc-bg-canvas)] dark:ring-[#5eead4]"
                    )}
                  >
                    {isSolved ? <Check className="h-4 w-4" strokeWidth={3} /> : i + 1}
                  </button>
                </li>
              );
            })}
          </ol>
          <span className="font-mono text-xs font-semibold tabular-nums text-[var(--nc-fg-muted)]">
            {solvedCount} / {exercises.length} {t.common.solved}
          </span>
        </nav>

        {set.timedMinutes ? (
          <MathTimer
            minutes={set.timedMinutes}
            total={exercises.length}
            run={run}
            onStart={startRun}
            onEnd={endRun}
          />
        ) : null}

        <MathExerciseCard
          key={exercise.id}
          exercise={exercise}
          position={index + 1}
          total={exercises.length}
          focusRequest={moves}
          onInteract={() => setPicked(index)}
          onSolved={handleSolved}
        />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            disabled={index === 0}
            onClick={() => goTo(index - 1)}
            className={navButton}
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.common.previous}</span>
          </button>
          {!isLast ? (
            <button type="button" onClick={() => goTo(index + 1)} className={navButton}>
              <span>{t.common.next}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : (
            <Link
              href={nextSet ? `/practice/math/${nextSet.id}` : "/practice?track=math"}
              className={navButton}
            >
              <span>
                {nextSet ? `${text.nextSet}: ${nextSet.title[locale]}` : text.backToSets}
              </span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          )}
        </div>

        {run && run.endedAt !== null ? (
          <MathTimerSummary run={run} exercises={exercises} onOpen={goTo} />
        ) : null}
      </div>
    </AppShell>
  );
}
