"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import { CheckCircle2, Eye, Lightbulb, PencilLine, Star, TriangleAlert } from "lucide-react";
import { CopyButton } from "@/components/docs/copy-button";
import { MathAstFormula, MathFormula } from "@/components/math-syntax/math-formula";
import { useLocale, useT } from "@/lib/locale";
import { checkMathAnswer, listVariables, parseMath } from "@/lib/math-syntax";
import type { MathCheckResult, MathExercise } from "@/lib/math-syntax";
import { isUnfinished } from "@/lib/math-syntax/typing";
import {
  markMathSolved,
  saveMathDraft,
  toggleMathStarred,
  useProgress,
} from "@/lib/progress-store";
import { cn } from "@/lib/utils";

const DRAFT_SAVE_MS = 400;
/** Errors in a half-typed answer wait for this pause. */
const TYPING_PAUSE_MS = 800;

/** A formula to work out, rather than the formula to type. */
const ASKS_FOR_RESULT = /\b(?:int|diff|lim)\(/;

const secondaryButton =
  "nc-press inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] px-3.5 text-xs font-semibold text-[var(--nc-fg)] hover:border-[var(--nc-border-strong)] disabled:cursor-not-allowed disabled:opacity-50";

const fieldLabel = "text-xs font-semibold text-[var(--nc-fg-secondary)]";

/** One exercise. Mount it with `key={exercise.id}` so its state starts fresh. */
export function MathExerciseCard({
  exercise,
  position,
  total,
  focusRequest,
  onInteract,
  onSolved,
}: {
  exercise: MathExercise;
  position: number;
  total: number;
  /** Counts how often the student opened an exercise. Each change moves focus to the prompt. */
  focusRequest: number;
  onInteract: () => void;
  onSolved: (exerciseId: string) => void;
}) {
  const locale = useLocale();
  const t = useT();
  const text = t.mathSyntax.exercise;
  const progress = useProgress();

  const [typed, setTyped] = useState<string | null>(null);
  const [pausedOn, setPausedOn] = useState<string | null>(null);
  const [check, setCheck] = useState<{ attempt: number; result: MathCheckResult } | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [hintsShown, setHintsShown] = useState(0);
  const [answerShown, setAnswerShown] = useState(false);

  const promptRef = useRef<HTMLHeadingElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const unsavedDraft = useRef<string | null>(null);

  const value = typed ?? progress.mathDrafts[exercise.id] ?? "";
  const parsed = useMemo(() => parseMath(value), [value]);
  const isSolved = progress.mathSolvedIds.includes(exercise.id);
  const isStarred = progress.mathStarredIds.includes(exercise.id);

  useEffect(() => {
    if (focusRequest === 0) return;
    promptRef.current?.focus({ preventScroll: true });
    promptRef.current?.scrollIntoView({ block: "nearest" });
  }, [focusRequest]);

  useEffect(() => {
    const timeout = setTimeout(() => setPausedOn(value), TYPING_PAUSE_MS);
    return () => clearTimeout(timeout);
  }, [value]);

  // Saving rewrites the whole progress record, so wait for a short pause.
  useEffect(() => {
    if (typed === null) return;
    const timeout = setTimeout(() => {
      saveMathDraft(exercise.id, typed);
      unsavedDraft.current = null;
    }, DRAFT_SAVE_MS);
    return () => clearTimeout(timeout);
  }, [typed, exercise.id]);

  useEffect(() => {
    const flush = () => {
      if (unsavedDraft.current === null) return;
      saveMathDraft(exercise.id, unsavedDraft.current);
      unsavedDraft.current = null;
    };
    window.addEventListener("pagehide", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, [exercise.id]);

  const changeAnswer = (next: string) => {
    onInteract();
    unsavedDraft.current = next;
    setTyped(next);
    setCheck(null);
  };

  const handleCheck = (e: FormEvent) => {
    e.preventDefault();
    onInteract();
    const result = checkMathAnswer(exercise, value);
    setAttempts(attempts + 1);
    setCheck({ attempt: attempts + 1, result });
    if (result.status === "correct") {
      markMathSolved(exercise.id);
      onSolved(exercise.id);
    }
  };

  const kindLabel = text.kinds[exercise.kind];
  const difficultyLabel = t.common[exercise.difficulty];
  const isCorrect = check?.result.status === "correct";
  const variables = parsed.ok ? listVariables(parsed.ast) : [];

  const error = parsed.ok ? null : parsed.error;
  const showError =
    error !== null &&
    error.code !== "empty" &&
    (check !== null || (pausedOn === value && !isUnfinished(value, error)));

  return (
    <article className="rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] p-4 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[var(--nc-fg-muted)]">
          <span className="font-mono font-semibold tabular-nums text-[var(--nc-fg)]">
            {position} / {total}
          </span>
          <span>{kindLabel}</span>
          <span>{difficultyLabel}</span>
          {isSolved ? (
            <span className="inline-flex items-center gap-1 font-semibold text-[var(--nc-emerald-bright)]">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              {t.common.solved}
            </span>
          ) : null}
        </div>
        <button
          type="button"
          onClick={() => {
            onInteract();
            toggleMathStarred(exercise.id);
          }}
          aria-pressed={isStarred}
          aria-label={text.star}
          title={text.star}
          className={cn(
            "nc-press -m-1.5 cursor-pointer rounded p-2",
            isStarred
              ? "text-[var(--nc-medium)]"
              : "text-[var(--nc-fg-muted)] hover:text-[var(--nc-medium)]"
          )}
        >
          <Star
            key={isStarred ? "starred" : "plain"}
            className={cn("h-4 w-4", isStarred && "nc-pop fill-current")}
          />
        </button>
      </div>

      <h2
        ref={promptRef}
        tabIndex={-1}
        className="mt-3 scroll-my-24 text-base font-semibold leading-relaxed text-[var(--nc-fg)] outline-none"
      >
        {exercise.prompt[locale]}
      </h2>

      {exercise.broken ? (
        <div className="mt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className={fieldLabel}>{text.brokenLabel}</span>
            <button
              type="button"
              onClick={() => {
                changeAnswer(exercise.broken ?? "");
                inputRef.current?.focus();
              }}
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[var(--nc-brand)] hover:underline dark:text-[#5eead4]"
            >
              <PencilLine className="h-3.5 w-3.5" aria-hidden="true" />
              {text.editBroken}
            </button>
          </div>
          <code className="mt-1.5 block overflow-x-auto whitespace-pre rounded-lg border border-[var(--nc-hard)]/30 bg-[var(--nc-hard-bg)] px-3.5 py-2.5 font-mono text-sm text-[var(--nc-fg)]">
            {exercise.broken}
          </code>
        </div>
      ) : null}

      {exercise.display ? (
        <div className="mt-4">
          {exercise.broken ? (
            <span className={fieldLabel}>
              {ASKS_FOR_RESULT.test(exercise.display) ? text.questionLabel : text.targetLabel}
            </span>
          ) : null}
          <div className="mt-1.5 overflow-x-auto overflow-y-hidden rounded-lg bg-[var(--nc-bg-elevated-0)] px-4 py-5 text-center text-2xl text-[var(--nc-fg)]">
            <MathFormula source={exercise.display} display block locale={locale} />
          </div>
        </div>
      ) : null}

      <form onSubmit={handleCheck} className="mt-5">
        <label htmlFor="math-answer" className={fieldLabel}>
          {text.answerLabel}
        </label>
        <input
          ref={inputRef}
          id="math-answer"
          type="text"
          value={value}
          onChange={(e) => changeAnswer(e.target.value)}
          placeholder={text.placeholder}
          autoCapitalize="none"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          enterKeyHint="done"
          aria-invalid={check !== null && !isCorrect}
          aria-describedby="math-preview math-result"
          className="mt-1.5 h-12 w-full rounded-lg border border-[var(--nc-border-strong)] bg-[var(--nc-bg-elevated-0)] px-3.5 font-mono text-base text-[var(--nc-fg)] placeholder:text-[var(--nc-fg-muted)]/70 focus:border-[var(--nc-brand)] focus:outline-2 focus:outline-offset-1 focus:outline-[var(--nc-brand)] dark:focus:border-[#5eead4] dark:focus:outline-[#5eead4]"
        />

        <div id="math-preview" className="mt-3">
          <span className={fieldLabel}>{text.previewLabel}</span>
          <div className="mt-1.5 flex min-h-[76px] flex-col justify-center rounded-lg border border-dashed border-[var(--nc-border)] px-4 py-3">
            {parsed.ok ? (
              <div className="overflow-x-auto overflow-y-hidden py-1.5 text-xl text-[var(--nc-fg)]">
                <MathAstFormula ast={parsed.ast} locale={locale} />
              </div>
            ) : null}
            <div aria-live="polite" className="text-sm leading-6 text-[var(--nc-fg-secondary)]">
              {error && showError ? (
                <>
                  {error.length > 0 && error.code !== "too-long" ? (
                    <code className="block overflow-x-auto whitespace-pre font-mono text-sm text-[var(--nc-fg-muted)]">
                      {value.slice(0, error.position)}
                      <mark className="rounded-sm bg-[var(--nc-medium-bg)] text-[var(--nc-medium)] underline decoration-2 underline-offset-4">
                        {value.slice(error.position, error.position + error.length)}
                      </mark>
                      {value.slice(error.position + error.length)}
                    </code>
                  ) : null}
                  {/* After Check, the result below carries the message. */}
                  {check === null ? (
                    <span>{locale === "en" ? error.messageEn : error.messageId}</span>
                  ) : null}
                </>
              ) : null}
            </div>
            {error && !showError ? (
              <span className="text-sm text-[var(--nc-fg-muted)]">
                {value.trim() ? text.previewPending : text.previewEmpty}
              </span>
            ) : null}
          </div>
          {parsed.ok ? (
            <p className="mt-1.5 text-xs text-[var(--nc-fg-muted)]">
              {text.variablesLabel}{" "}
              {variables.length > 0 ? (
                <span className="font-mono font-semibold text-[var(--nc-fg)]">
                  {variables.join(", ")}
                </span>
              ) : (
                text.noVariables
              )}
            </p>
          ) : null}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="submit"
            className="nc-press inline-flex h-10 cursor-pointer items-center rounded-lg bg-[var(--nc-brand)] px-5 text-sm font-semibold text-white hover:bg-[var(--nc-brand-hover)]"
          >
            {text.check}
          </button>
          <button
            type="button"
            disabled={hintsShown >= exercise.hints.length}
            onClick={() => {
              onInteract();
              setHintsShown((n) => n + 1);
            }}
            className={secondaryButton}
          >
            <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {text.hint} ({hintsShown}/{exercise.hints.length})
            </span>
          </button>
          <button
            type="button"
            disabled={answerShown}
            onClick={() => {
              onInteract();
              setAnswerShown(true);
            }}
            className={secondaryButton}
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{text.showAnswer}</span>
          </button>
        </div>
      </form>

      <div id="math-result" aria-live="polite">
        {check ? (
          <div
            key={check.attempt}
            className={cn(
              "nc-slide-down mt-4 rounded-lg border px-4 py-3 text-sm leading-6 text-[var(--nc-fg)]",
              isCorrect
                ? "border-[var(--nc-emerald)]/40 bg-[var(--nc-emerald-tint)]"
                : "border-[var(--nc-medium)]/40 bg-[var(--nc-medium-bg)]"
            )}
          >
            <p className="flex items-start gap-2 font-semibold">
              {isCorrect ? (
                <CheckCircle2
                  className="mt-1 h-4 w-4 shrink-0 text-[var(--nc-emerald-bright)]"
                  aria-hidden="true"
                />
              ) : (
                <TriangleAlert
                  className="mt-1 h-4 w-4 shrink-0 text-[var(--nc-medium)]"
                  aria-hidden="true"
                />
              )}
              <span>{locale === "en" ? check.result.messageEn : check.result.messageId}</span>
            </p>
            {isCorrect ? <p className="mt-1 pl-6">{exercise.explanation[locale]}</p> : null}
          </div>
        ) : null}
      </div>

      <div aria-live="polite">
        {hintsShown > 0 ? (
          <ol className="mt-4 space-y-2">
            {exercise.hints.slice(0, hintsShown).map((hint, i) => (
              <li
                key={i}
                className="nc-slide-down flex gap-2.5 text-sm leading-6 text-[var(--nc-fg-secondary)]"
              >
                <span className="shrink-0 font-semibold text-[var(--nc-fg)]">
                  {text.hint} {i + 1}
                </span>
                <span>{hint[locale]}</span>
              </li>
            ))}
          </ol>
        ) : null}
      </div>

      <div aria-live="polite">
        {answerShown ? (
          <div className="nc-slide-down mt-4 rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-elevated-0)] px-4 py-3">
            <span className={fieldLabel}>{text.modelAnswer}</span>
            <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
              <code className="break-all font-mono text-sm font-semibold text-[var(--nc-fg)]">
                {exercise.answer}
              </code>
              <CopyButton text={exercise.answer} />
            </div>
            <p className="mt-1.5 text-xs text-[var(--nc-fg-muted)]">{text.showAnswerNote}</p>
          </div>
        ) : null}
      </div>
    </article>
  );
}
