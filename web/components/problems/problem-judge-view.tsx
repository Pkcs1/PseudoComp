"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Code2,
  Copy,
  Database,
  Eye,
  EyeOff,
  FileCode2,
  FileText,
  FlaskConical,
  History,
  Layers,
  Lightbulb,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Star,
  TerminalSquare,
  X,
  XCircle,
  Zap,
} from "lucide-react";
import { AppShell } from "@/components/shell/app-shell";
import { GoView } from "@/components/sandbox/go-view";
import {
  PseudocodeEditor,
  type JumpRequest,
} from "@/components/sandbox/pseudocode-editor";
import { TraceView } from "@/components/sandbox/trace-view";
import {
  getLocalizedProblemById,
  localizeProblem,
  type ProblemItem,
  type TopicGroupSpec,
} from "@/lib/curriculum";
import { inspectSource, transpileToGo } from "@/lib/engine";
import type { ExecutionTrace } from "@/lib/engine";
import {
  judgeSubmission,
  runSingleCaseWithTrace,
  type CaseJudgeResult,
  type JudgeTestCaseInput,
  type JudgeVerdict,
  type JudgeVerdictType,
} from "@/lib/judge";
import { useLocale, useT } from "@/lib/locale";
import {
  clearDraft,
  recordSubmission,
  saveDraft,
  toggleStarred,
  useProgress,
} from "@/lib/progress-store";
import { TOKEN_STYLE, tokenizeLine } from "@/lib/syntax-highlighter";
import { formatPseudocode } from "./pseudocode-formatter";

export interface AdjacentProblemLink {
  id: string;
  title: string;
}

export interface ProblemJudgeViewProps {
  problem: ProblemItem;
  topic: TopicGroupSpec | null;
  prevProblem: AdjacentProblemLink | null;
  nextProblem: AdjacentProblemLink | null;
}

type LeftTab = "description" | "editorial" | "submissions";
type ConsoleTab = "testcases" | "result" | "trace" | "go";
type MobileTab = "question" | "code" | "console";
type EditorialViewMode = "all" | "pseudo" | "go";

interface SingleRunState {
  mode: "sample" | "custom";
  caseIndex: number;
  result: CaseJudgeResult;
}

const QUICK_SYMBOLS: Array<{ label: string; insert: string; accent?: boolean }> = [
  { label: "<-", insert: " <- ", accent: true },
  { label: ":", insert: " : " },
  { label: "(", insert: "(" },
  { label: ")", insert: ")" },
  { label: "and", insert: " and " },
  { label: "==", insert: " == " },
  { label: "if", insert: "if " },
  { label: "Tab", insert: "    " },
];

function formatStopwatch(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function formatTimestamp(ts: number, locale: "id" | "en"): string {
  try {
    return new Intl.DateTimeFormat(locale === "en" ? "en-US" : "id-ID", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(ts));
  } catch {
    return new Date(ts).toISOString().slice(0, 16).replace("T", " ");
  }
}

/** Lightweight inline markdown renderer supporting `code` and **bold** safely. */
function renderInlineMd(text: string): React.ReactNode[] {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
      return (
        <code
          key={idx}
          className="rounded border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-interactive)] px-1.5 py-0.5 font-mono text-[12px] text-[var(--nc-fg)]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
      return (
        <strong key={idx} className="font-semibold text-[var(--nc-fg)]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function renderMarkdownParagraphs(markdown: string): React.ReactNode {
  const blocks = markdown
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);
  return (
    <div className="space-y-2.5 text-[13.5px] leading-relaxed text-[var(--nc-fg-secondary)]">
      {blocks.map((block, i) => (
        <p key={i} className="whitespace-pre-line">
          {renderInlineMd(block)}
        </p>
      ))}
    </div>
  );
}

function HighlightedPseudoBlock({ code }: { code: string }) {
  const lines = useMemo(() => code.replace(/\n$/, "").split("\n"), [code]);
  return (
    <pre
      className="m-0 overflow-x-auto py-3 font-mono text-[12px] leading-5"
      style={{ tabSize: 4 }}
    >
      {lines.map((line, idx) => (
        <div key={idx} className="flex">
          <span className="w-10 shrink-0 select-none pr-3 text-right text-[var(--nc-fg-muted)]/60">
            {String(idx + 1).padStart(2, "0")}
          </span>
          <code className="whitespace-pre pr-4">
            {tokenizeLine(line).map((tok, tIdx) => {
              const style = TOKEN_STYLE[tok.type];
              return (
                <span
                  key={tIdx}
                  style={{
                    color: style.color,
                    fontWeight: style.fontWeight,
                    fontStyle: style.fontStyle,
                  }}
                >
                  {tok.text}
                </span>
              );
            })}
            {line === "" && " "}
          </code>
        </div>
      ))}
    </pre>
  );
}

function verdictPillStyle(verdict: JudgeVerdictType): string {
  switch (verdict) {
    case "ACCEPTED":
      return "border-[var(--nc-emerald)]/40 bg-[var(--nc-emerald-tint)] text-[var(--nc-emerald-bright)]";
    case "TIME_LIMIT_EXCEEDED":
      return "border-[var(--nc-medium)]/40 bg-[var(--nc-medium-bg)] text-[var(--nc-medium)]";
    case "COMPILE_ERROR":
    case "RUNTIME_ERROR":
    case "WRONG_ANSWER":
      return "border-[var(--nc-hard)]/40 bg-[var(--nc-hard-bg)] text-[var(--nc-hard)]";
  }
}

function verdictShortCode(verdict: JudgeVerdictType, isEn: boolean): string {
  switch (verdict) {
    case "ACCEPTED":
      return isEn ? "ACCEPTED" : "DITERIMA (ACCEPTED)";
    case "WRONG_ANSWER":
      return isEn ? "WRONG ANSWER" : "JAWABAN SALAH";
    case "COMPILE_ERROR":
      return isEn ? "COMPILE ERROR" : "GALAT KOMPILASI";
    case "RUNTIME_ERROR":
      return isEn ? "RUNTIME ERROR" : "GALAT RUNTIME";
    case "TIME_LIMIT_EXCEEDED":
      return isEn ? "TIME LIMIT EXCEEDED" : "BATAS WAKTU (TLE)";
  }
}

export function ProblemJudgeView({
  problem,
  topic,
  prevProblem,
  nextProblem,
}: ProblemJudgeViewProps) {
  const locale = useLocale();
  const t = useT();
  const progress = useProgress();

  const isEn = locale === "en";
  const localizedProblem = useMemo(
    () => localizeProblem(problem, locale),
    [problem, locale]
  );
  const localizedIdProblem = useMemo(
    () => localizeProblem(problem, "id"),
    [problem]
  );
  const localizedEnProblem = useMemo(
    () => localizeProblem(problem, "en"),
    [problem]
  );
  const localizedPrevTitle = useMemo(
    () =>
      prevProblem
        ? (getLocalizedProblemById(prevProblem.id, locale)?.title ?? prevProblem.title)
        : null,
    [prevProblem, locale]
  );
  const localizedNextTitle = useMemo(
    () =>
      nextProblem
        ? (getLocalizedProblemById(nextProblem.id, locale)?.title ?? nextProblem.title)
        : null,
    [nextProblem, locale]
  );

  const isSolved = progress.solvedIds.includes(problem.id);
  const isStarred = progress.starredIds.includes(problem.id);
  const submissions = progress.submissions[problem.id] ?? [];
  const savedDraft = progress.drafts[problem.id];

  const isUnmodifiedStarter = useCallback(
    (value: string | null | undefined): boolean =>
      value === null ||
      value === undefined ||
      value === problem.starterCode ||
      value === localizedIdProblem.starterCode ||
      value === localizedEnProblem.starterCode,
    [
      localizedEnProblem.starterCode,
      localizedIdProblem.starterCode,
      problem.starterCode,
    ]
  );

  // Derived draft state avoids synchronous setState in useEffect while staying 0ms on keystrokes.
  // When no custom draft exists (or code matches either ID/EN starter), follow active locale's starterCode.
  const [localCode, setLocalCode] = useState<string | null>(null);
  const effectiveDraft = isUnmodifiedStarter(savedDraft) ? undefined : savedDraft;
  const effectiveLocalCode = isUnmodifiedStarter(localCode) ? null : localCode;
  const code = effectiveLocalCode ?? effectiveDraft ?? localizedProblem.starterCode;

  const [debouncedCode, setDebouncedCode] = useState<string | null>(null);
  const [isSavingDraft, setIsSavingDraft] = useState(false);

  const pendingDraftRef = useRef<string | null>(null);
  const draftTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mobileEditorRef = useRef<HTMLDivElement | null>(null);

  // Flush pending draft on unmount so switching prev/next never loses edits.
  useEffect(() => {
    const problemId = problem.id;
    return () => {
      if (draftTimerRef.current) {
        clearTimeout(draftTimerRef.current);
      }
      if (pendingDraftRef.current !== null) {
        saveDraft(problemId, pendingDraftRef.current);
        pendingDraftRef.current = null;
      }
    };
  }, [problem.id]);

  // Debounced code snapshot for static Kamus inspection & Go preview.
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedCode(code);
    }, 220);
    return () => clearTimeout(timer);
  }, [code]);

  const inspectedCode = isUnmodifiedStarter(debouncedCode)
    ? (effectiveDraft ?? localizedProblem.starterCode)
    : (debouncedCode ?? localizedProblem.starterCode);
  const inspection = useMemo(() => inspectSource(inspectedCode), [inspectedCode]);

  const errorDiagnostics = useMemo(
    () => inspection.diagnostics.filter((d) => d.severity === "error"),
    [inspection.diagnostics]
  );
  const warningCount = inspection.diagnostics.length - errorDiagnostics.length;
  const kamusVarCount = Object.keys(inspection.kamus.variables).length;

  // Navigation & layout state
  const [leftTab, setLeftTab] = useState<LeftTab>("description");
  const [consoleTab, setConsoleTab] = useState<ConsoleTab>("testcases");
  const [mobileTab, setMobileTab] = useState<MobileTab>("question");
  const [consoleCollapsed, setConsoleCollapsed] = useState(false);

  // Resizable split ratios (desktop lg+)
  const [leftWidthPct, setLeftWidthPct] = useState(44);
  const [editorHeightPct, setEditorHeightPct] = useState(58);
  const [draggingAxis, setDraggingAxis] = useState<"horizontal" | "vertical" | null>(null);
  const workspaceRef = useRef<HTMLDivElement | null>(null);
  const rightPaneRef = useRef<HTMLDivElement | null>(null);

  // Study stopwatch timer (MM:SS)
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    if (!timerRunning) return;
    const interval = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning]);

  // Hints & Editorial state
  const [openHints, setOpenHints] = useState<Record<number, boolean>>({});
  const [spoilerRevealed, setSpoilerRevealed] = useState(false);
  const [editorialView, setEditorialView] = useState<EditorialViewMode>("all");
  const [copiedSolution, setCopiedSolution] = useState(false);
  const [copiedGoSolution, setCopiedGoSolution] = useState(false);
  const [loadedSubmissionId, setLoadedSubmissionId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  // Judge & Trace execution state
  const [selectedCaseIndex, setSelectedCaseIndex] = useState<number>(0);
  const [useCustomInput, setUseCustomInput] = useState(false);
  const [customInput, setCustomInput] = useState<string>(
    problem.testCases[0]?.input ?? ""
  );
  const [isRunning, setIsRunning] = useState(false);
  const [lastExecutionMs, setLastExecutionMs] = useState<number | null>(null);
  const [verdict, setVerdict] = useState<JudgeVerdict | null>(null);
  const [singleRun, setSingleRun] = useState<SingleRunState | null>(null);
  const [verdictAnimKey, setVerdictAnimKey] = useState(0);
  const [resultCaseIndex, setResultCaseIndex] = useState(0);

  const [traceData, setTraceData] = useState<ExecutionTrace | null>(null);
  const [traceDeclared, setTraceDeclared] = useState<Record<string, string>>({});
  const [traceCode, setTraceCode] = useState<string | null>(null);
  const [traceCaseLabel, setTraceCaseLabel] = useState<string>("");

  const [jumpTo, setJumpTo] = useState<JumpRequest | null>(null);

  // Live Go transpilation of reference solution (for Pembahasan & Go tab)
  const solutionGoResult = useMemo(
    () => transpileToGo(problem.solutionCode),
    [problem.solutionCode]
  );

  const handleJumpTo = useCallback((line: number, col: number) => {
    setJumpTo({ line, col, nonce: Date.now() });
    setMobileTab("code");
  }, []);

  const handleCodeChange = useCallback(
    (nextCode: string, immediate = false) => {
      setLocalCode(nextCode);
      setConfirmReset(false);
      if (immediate) {
        setDebouncedCode(nextCode);
      }

      pendingDraftRef.current = nextCode;
      setIsSavingDraft(true);
      if (draftTimerRef.current) {
        clearTimeout(draftTimerRef.current);
      }
      draftTimerRef.current = setTimeout(() => {
        if (pendingDraftRef.current !== null) {
          saveDraft(problem.id, pendingDraftRef.current);
          pendingDraftRef.current = null;
        }
        setIsSavingDraft(false);
      }, 300);
    },
    [problem.id]
  );

  const handleFormatCode = useCallback(() => {
    const formatted = formatPseudocode(code);
    if (formatted && formatted !== code) {
      handleCodeChange(formatted, true);
    }
  }, [code, handleCodeChange]);

  const handleConfirmReset = useCallback(() => {
    if (draftTimerRef.current) {
      clearTimeout(draftTimerRef.current);
    }
    pendingDraftRef.current = null;
    setIsSavingDraft(false);
    clearDraft(problem.id);
    setLocalCode(null);
    setDebouncedCode(null);
    setConfirmReset(false);
  }, [problem.id]);

  const handleInsertQuickSymbol = useCallback(
    (snippet: string) => {
      const ta = mobileEditorRef.current?.querySelector("textarea") ?? null;
      if (ta) {
        const start = ta.selectionStart ?? code.length;
        const end = ta.selectionEnd ?? code.length;
        const next = code.slice(0, start) + snippet + code.slice(end);
        const caret = start + snippet.length;
        handleCodeChange(next);
        requestAnimationFrame(() => {
          ta.focus();
          ta.setSelectionRange(caret, caret);
        });
        return;
      }
      handleCodeChange(code + snippet);
    },
    [code, handleCodeChange]
  );

  const runTraceForTarget = useCallback(
    async (
      targetCase: JudgeTestCaseInput,
      mode: "sample" | "custom",
      caseIndex: number,
      switchToTab: ConsoleTab | null
    ) => {
      if (isRunning) return;
      setIsRunning(true);
      setConsoleCollapsed(false);
      if (switchToTab) {
        setConsoleTab(switchToTab);
      }
      try {
        const res = await runSingleCaseWithTrace(code, targetCase);
        setLastExecutionMs(res.caseResult.durationMs);
        setTraceData(res.trace);
        setTraceDeclared(res.kamus.variables);
        setTraceCode(code);
        setTraceCaseLabel(res.caseResult.label);
        if (switchToTab === "result") {
          setVerdict(null);
          setSingleRun({ mode, caseIndex, result: res.caseResult });
          setVerdictAnimKey((k) => k + 1);
        }
      } finally {
        setIsRunning(false);
      }
    },
    [code, isRunning]
  );

  const handleRunSingle = useCallback(async () => {
    const sampleCase =
      localizedProblem.testCases[selectedCaseIndex] ?? localizedProblem.testCases[0];
    if (useCustomInput || !sampleCase) {
      const customTarget: JudgeTestCaseInput = {
        id: "custom",
        label: isEn ? "Custom Input" : "Input Kustom",
        input: customInput,
        expected: "",
      };
      await runTraceForTarget(customTarget, "custom", -1, "result");
      return;
    }

    const target: JudgeTestCaseInput = {
      id: sampleCase.id,
      label: `${isEn ? "Case" : "Kasus"} ${selectedCaseIndex + 1}`,
      input: sampleCase.input,
      expected: sampleCase.expected,
      ...(sampleCase.tolerance !== undefined ? { tolerance: sampleCase.tolerance } : {}),
    };
    await runTraceForTarget(target, "sample", selectedCaseIndex, "result");
  }, [
    customInput,
    isEn,
    localizedProblem.testCases,
    runTraceForTarget,
    selectedCaseIndex,
    useCustomInput,
  ]);

  const handleSubmit = useCallback(async () => {
    if (isRunning) return;
    setIsRunning(true);
    setConsoleCollapsed(false);
    setConsoleTab("result");
    setDebouncedCode(code);
    try {
      const judgeInput: JudgeTestCaseInput[] = localizedProblem.testCases.map((tc, idx) => ({
        id: tc.id,
        label: `${isEn ? "Case" : "Kasus"} ${idx + 1}`,
        input: tc.input,
        expected: tc.expected,
        ...(tc.tolerance !== undefined ? { tolerance: tc.tolerance } : {}),
      }));
      const result = await judgeSubmission(code, judgeInput);
      setVerdict(result);
      setSingleRun(null);
      setVerdictAnimKey((k) => k + 1);
      setLastExecutionMs(result.totalDurationMs);

      const firstFailIdx = result.cases.findIndex((c) => !c.passed);
      setResultCaseIndex(firstFailIdx >= 0 ? firstFailIdx : 0);

      recordSubmission(problem.id, {
        verdict: result.verdict,
        passedCases: result.passedCases,
        totalCases: result.totalCases,
        durationMs: result.totalDurationMs,
        code,
      });
    } finally {
      setIsRunning(false);
    }
  }, [code, isEn, isRunning, localizedProblem.testCases, problem.id]);

  const handleSelectConsoleTab = useCallback(
    (tab: ConsoleTab) => {
      setConsoleTab(tab);
      setConsoleCollapsed(false);
      if (tab === "trace" && !traceData && !isRunning) {
        const firstSample = localizedProblem.testCases[0];
        if (firstSample) {
          void runTraceForTarget(
            {
              id: firstSample.id,
              label: isEn ? "Case 1" : "Kasus 1",
              input: firstSample.input,
              expected: firstSample.expected,
              ...(firstSample.tolerance !== undefined
                ? { tolerance: firstSample.tolerance }
                : {}),
            },
            "sample",
            0,
            null
          );
        }
      }
    },
    [isEn, isRunning, localizedProblem.testCases, runTraceForTarget, traceData]
  );

  // Desktop split divider dragging
  useEffect(() => {
    if (!draggingAxis) return;
    const onPointerMove = (e: PointerEvent) => {
      if (draggingAxis === "horizontal" && workspaceRef.current) {
        const rect = workspaceRef.current.getBoundingClientRect();
        if (rect.width <= 0) return;
        const pct = ((e.clientX - rect.left) / rect.width) * 100;
        setLeftWidthPct(Math.min(68, Math.max(26, pct)));
      } else if (draggingAxis === "vertical" && rightPaneRef.current) {
        const rect = rightPaneRef.current.getBoundingClientRect();
        if (rect.height <= 0) return;
        const pct = ((e.clientY - rect.top) / rect.height) * 100;
        setEditorHeightPct(Math.min(78, Math.max(26, pct)));
      }
    };
    const onPointerUp = () => setDraggingAxis(null);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, [draggingAxis]);

  const copyText = async (text: string, which: "solution" | "go") => {
    try {
      await navigator.clipboard.writeText(text);
      if (which === "solution") {
        setCopiedSolution(true);
        setTimeout(() => setCopiedSolution(false), 1600);
      } else {
        setCopiedGoSolution(true);
        setTimeout(() => setCopiedGoSolution(false), 1600);
      }
    } catch {
      // Clipboard blocked in sandboxed iframe.
    }
  };

  const topicLabel = topic
    ? isEn
      ? topic.titleEn
      : topic.titleId
    : problem.code;

  const difficultyLabel =
    problem.difficulty === "easy"
      ? t.common.easy
      : problem.difficulty === "medium"
        ? t.common.medium
        : t.common.hard;

  const difficultyStyle =
    problem.difficulty === "easy"
      ? "border-[var(--nc-easy)]/30 bg-[var(--nc-easy-bg)] text-[var(--nc-easy)]"
      : problem.difficulty === "medium"
        ? "border-[var(--nc-medium)]/30 bg-[var(--nc-medium-bg)] text-[var(--nc-medium)]"
        : "border-[var(--nc-hard)]/30 bg-[var(--nc-hard-bg)] text-[var(--nc-hard)]";

  const consoleBadge = useMemo(() => {
    if (verdict) {
      return {
        label: `${verdict.passedCases}/${verdict.totalCases}`,
        passed: verdict.verdict === "ACCEPTED",
      };
    }
    if (singleRun) {
      return {
        label:
          singleRun.mode === "custom"
            ? isEn
              ? "Custom"
              : "Kustom"
            : singleRun.result.passed
              ? "1/1"
              : "0/1",
        passed: singleRun.result.passed,
      };
    }
    return null;
  }, [isEn, singleRun, verdict]);

  const activeResultCase: CaseJudgeResult | null = useMemo(() => {
    if (verdict && verdict.cases.length > 0) {
      return verdict.cases[Math.min(resultCaseIndex, verdict.cases.length - 1)] ?? null;
    }
    if (singleRun) {
      return singleRun.result;
    }
    return null;
  }, [resultCaseIndex, singleRun, verdict]);

  const filename = `${problem.id.toLowerCase()}.pseudo`;

  // --- Custom Top Navbar Slot ---
  const topSlot = (
    <div className="flex min-w-0 items-center gap-2 sm:gap-3">
      {/* Desktop Breadcrumb */}
      <nav
        aria-label={isEn ? "Problem breadcrumb" : "Navigasi soal"}
        className="hidden min-w-0 items-center gap-2 text-xs md:flex"
      >
        <Link
          href="/practice"
          className="shrink-0 font-medium text-[var(--nc-fg-muted)] transition-colors hover:text-[var(--nc-fg)]"
        >
          {topicLabel}
        </Link>
        <span className="text-[var(--nc-border-strong)]" aria-hidden="true">
          /
        </span>
        <span className="max-w-[220px] truncate font-semibold text-[var(--nc-fg)] xl:max-w-[340px]">
          {localizedProblem.id}. {localizedProblem.title}
        </span>
      </nav>

      {/* Prev / Next Problem Links (compact pill on mobile, icon buttons on desktop) */}
      <div className="flex shrink-0 items-center gap-1">
        {prevProblem ? (
          <Link
            href={`/problems/${prevProblem.id}`}
            title={`${t.judge.actions.prevProblem}: ${prevProblem.id}. ${localizedPrevTitle ?? prevProblem.title}`}
            aria-label={t.judge.actions.prevProblem}
            className="nc-press flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] text-[var(--nc-fg-secondary)] transition-colors hover:border-[var(--nc-border-strong)] hover:text-[var(--nc-fg)]"
          >
            <ChevronLeft className="h-4 w-4" />
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-panel)] text-[var(--nc-fg-muted)]/40"
          >
            <ChevronLeft className="h-4 w-4" />
          </span>
        )}

        <span className="max-w-[92px] truncate font-mono text-xs font-semibold text-[var(--nc-fg)] md:hidden">
          {localizedProblem.id}
        </span>

        {nextProblem ? (
          <Link
            href={`/problems/${nextProblem.id}`}
            title={`${t.judge.actions.nextProblem}: ${nextProblem.id}. ${localizedNextTitle ?? nextProblem.title}`}
            aria-label={t.judge.actions.nextProblem}
            className="nc-press flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] text-[var(--nc-fg-secondary)] transition-colors hover:border-[var(--nc-border-strong)] hover:text-[var(--nc-fg)]"
          >
            <ChevronRight className="h-4 w-4" />
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-panel)] text-[var(--nc-fg-muted)]/40"
          >
            <ChevronRight className="h-4 w-4" />
          </span>
        )}
      </div>

      {/* Interactive Study Stopwatch Timer Pill */}
      <div className="inline-flex h-7 shrink-0 items-center gap-1 rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-card)] px-2 font-mono text-xs text-[var(--nc-fg-secondary)]">
        <button
          type="button"
          onClick={() => setTimerRunning((r) => !r)}
          title={
            timerRunning
              ? isEn
                ? "Pause study timer"
                : "Jeda stopwatch belajar"
              : isEn
                ? "Start study timer"
                : "Mulai stopwatch belajar"
          }
          aria-label={
            timerRunning
              ? isEn
                ? "Pause stopwatch"
                : "Jeda stopwatch"
              : isEn
                ? "Start stopwatch"
                : "Mulai stopwatch"
          }
          className="inline-flex cursor-pointer items-center gap-1.5 text-[var(--nc-fg)] transition-colors hover:text-[var(--nc-brand-hover)]"
        >
          {timerRunning ? (
            <Pause className="h-3.5 w-3.5 text-[var(--nc-emerald-bright)]" />
          ) : (
            <Clock className="h-3.5 w-3.5 text-[var(--nc-brand-hover)]" />
          )}
          <span className="tabular-nums font-semibold">
            {formatStopwatch(elapsedSeconds)}
          </span>
        </button>
        {elapsedSeconds > 0 && (
          <button
            type="button"
            onClick={() => {
              setTimerRunning(false);
              setElapsedSeconds(0);
            }}
            title={isEn ? "Reset timer" : "Reset stopwatch"}
            aria-label={isEn ? "Reset stopwatch" : "Reset stopwatch"}
            className="ml-0.5 flex h-5 w-5 cursor-pointer items-center justify-center rounded text-[var(--nc-fg-muted)] transition-colors hover:bg-[var(--nc-bg-interactive)] hover:text-[var(--nc-fg)]"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
        )}
      </div>
    </div>
  );

  // --- Shared Left Pane Content (Soal / Pembahasan & Go / Riwayat Submit) ---
  const renderLeftPane = () => (
    <section className="flex h-full min-h-0 flex-col overflow-hidden rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-panel)]">
      {/* Left Pane Tabs */}
      <div
        role="tablist"
        aria-label={isEn ? "Problem information tabs" : "Tab informasi soal"}
        className="flex shrink-0 items-center gap-1 border-b border-[var(--nc-border-subtle)] bg-[var(--nc-bg-elevated-0)]/60 px-2.5"
      >
        {(
          [
            {
              id: "description" as const,
              label: isEn ? "Problem" : "Soal",
              icon: FileText,
            },
            {
              id: "editorial" as const,
              label: isEn ? "Editorial & Go" : "Pembahasan & Go",
              icon: BookOpen,
            },
            {
              id: "submissions" as const,
              label: isEn ? "Submissions" : "Riwayat Submit",
              icon: History,
              count: submissions.length,
            },
          ] as const
        ).map((tab) => {
          const active = leftTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => setLeftTab(tab.id)}
              className={`relative flex h-10 cursor-pointer items-center gap-1.5 px-2.5 text-xs font-medium transition-colors ${
                active
                  ? "font-semibold text-[var(--nc-fg)]"
                  : "text-[var(--nc-fg-muted)] hover:text-[var(--nc-fg)]"
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span className="whitespace-nowrap">{tab.label}</span>
              {"count" in tab && (
                <span className="rounded-full bg-[var(--nc-bg-interactive)] px-1.5 py-0.2 font-mono text-[10px] font-semibold text-[var(--nc-fg-secondary)]">
                  {tab.count}
                </span>
              )}
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-1.5 bottom-0 h-[2px] rounded-t-full bg-[var(--nc-brand)]"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Left Pane Scrollable Body */}
      <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5">
        <div key={leftTab} className="nc-tab-panel-enter">
        {leftTab === "description" && (
          <div className="space-y-4">
            {/* Title + Solved Pill + Star Toggle */}
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 space-y-2">
                <h1 className="text-lg font-bold tracking-tight text-[var(--nc-fg)] sm:text-xl">
                  {localizedProblem.id}. {localizedProblem.title}
                </h1>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${difficultyStyle}`}
                  >
                    {difficultyLabel}
                  </span>
                  <span className="inline-flex items-center rounded-full border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--nc-fg-secondary)]">
                    {topicLabel}
                  </span>
                  <span className="inline-flex items-center rounded-full border border-[var(--nc-brand)]/35 bg-[var(--nc-brand-tint)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--nc-brand)] dark:text-[#5eead4]">
                    {localizedProblem.weekLabel} · CAK1BAB3
                  </span>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                {isSolved && (
                  <span
                    key="solved-badge"
                    className="nc-pop inline-flex items-center gap-1 rounded-full border border-[var(--nc-emerald)]/40 bg-[var(--nc-emerald-tint)] px-2.5 py-1 text-[11px] font-semibold text-[var(--nc-emerald-bright)]"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>{t.common.solved}</span>
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => toggleStarred(problem.id)}
                  aria-label={
                    isStarred
                      ? isEn
                        ? "Remove bookmark"
                        : "Hapus tanda bintang"
                      : isEn
                        ? "Bookmark problem"
                        : "Tandai soal"
                  }
                  title={t.common.starred}
                  className={`nc-press flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border transition-colors ${
                    isStarred
                      ? "border-[var(--nc-medium)]/40 bg-[var(--nc-medium-bg)] text-[var(--nc-medium)]"
                      : "border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] text-[var(--nc-fg-muted)] hover:border-[var(--nc-border-strong)] hover:text-[var(--nc-fg)]"
                  }`}
                >
                  <Star
                    key={isStarred ? "starred" : "unstarred"}
                    className={`h-4 w-4 ${isStarred ? "fill-current nc-pop" : ""}`}
                  />
                </button>
              </div>
            </div>

            {/* Description Prose */}
            {renderMarkdownParagraphs(localizedProblem.descriptionMd)}

            {/* Input / Output Spec Summary */}
            {(localizedProblem.inputSpec || localizedProblem.outputSpec) && (
              <div className="grid gap-2.5 rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] p-3.5 sm:grid-cols-2">
                {localizedProblem.inputSpec && (
                  <div className="space-y-1">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--nc-fg-muted)]">
                      {t.judge.sections.inputSpec}
                    </div>
                    <div className="text-xs leading-relaxed text-[var(--nc-fg-secondary)]">
                      {renderInlineMd(localizedProblem.inputSpec)}
                    </div>
                  </div>
                )}
                {localizedProblem.outputSpec && (
                  <div className="space-y-1">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--nc-fg-muted)]">
                      {t.judge.sections.outputSpec}
                    </div>
                    <div className="text-xs leading-relaxed text-[var(--nc-fg-secondary)]">
                      {renderInlineMd(localizedProblem.outputSpec)}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Structured Sample Test Case Cards */}
            <div className="space-y-3">
              {localizedProblem.testCases.map((tc, idx) => {
                const trimmedLabel = tc.label.trim().toLowerCase();
                const hasCustomLabel =
                  trimmedLabel !== "" &&
                  trimmedLabel !== `contoh ${idx + 1}` &&
                  trimmedLabel !== `example ${idx + 1}`;
                return (
                  <div
                    key={tc.id}
                    className="rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] p-3.5"
                  >
                    <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[var(--nc-fg)]">
                        {isEn ? `Example ${idx + 1}` : `Contoh ${idx + 1}`}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {hasCustomLabel && (
                          <span className="rounded-md border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] px-2 py-0.5 text-[11px] font-medium text-[var(--nc-fg-secondary)]">
                            {tc.label}
                          </span>
                        )}
                        {tc.tolerance !== undefined && (
                          <span className="rounded-md border border-[var(--nc-brand)]/35 bg-[var(--nc-brand-tint)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--nc-brand)] dark:text-[#5eead4]">
                            tol=±{tc.tolerance}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="space-y-1.5 rounded-lg border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-elevated-0)] p-3 font-mono text-xs">
                      <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-2">
                        <span className="w-20 shrink-0 text-[var(--nc-fg-muted)]">
                          {isEn ? "Input   :" : "Masukan :"}
                        </span>
                        <pre className="m-0 whitespace-pre-wrap break-all font-mono text-[var(--nc-fg)]">
                          {tc.input || (isEn ? "(none)" : "(kosong)")}
                        </pre>
                      </div>
                      <div className="flex flex-col gap-0.5 sm:flex-row sm:gap-2">
                        <span className="w-20 shrink-0 text-[var(--nc-fg-muted)]">
                          {isEn ? "Output  :" : "Keluaran:"}
                        </span>
                        <pre className="m-0 whitespace-pre-wrap break-all font-mono font-semibold text-[var(--nc-emerald-bright)]">
                          {tc.expected}
                        </pre>
                      </div>
                    </div>

                    {tc.explanation && (
                      <p className="mt-2 text-xs leading-relaxed text-[var(--nc-fg-muted)]">
                        {renderInlineMd(tc.explanation)}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Batasan Kamus & Ketentuan Card */}
            {localizedProblem.constraints.length > 0 && (
              <div className="rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] p-3.5">
                <h2 className="mb-2 text-xs font-bold text-[var(--nc-fg)]">
                  {isEn ? "Kamus Constraints & Rules" : "Batasan Kamus & Ketentuan"}
                </h2>
                <ul className="space-y-1.5 text-xs leading-relaxed text-[var(--nc-fg-secondary)]">
                  {localizedProblem.constraints.map((constraint, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span
                        aria-hidden="true"
                        className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--nc-brand)]"
                      />
                      <span>{renderInlineMd(constraint)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* 3-Tier NeetCode Hint Accordions */}
            {localizedProblem.hints.length > 0 && (
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--nc-fg-muted)]">
                    {isEn
                      ? "HINTS & COMPLEXITY (NEETCODE ACCORDION)"
                      : "PETUNJUK & KOMPLEKSITAS (NEETCODE ACCORDION)"}
                  </span>
                  <span className="font-mono text-[11px] text-[var(--nc-fg-muted)]">
                    {localizedProblem.complexity.time} · {localizedProblem.complexity.space}
                  </span>
                </div>

                {localizedProblem.hints.map((hint) => {
                  const isOpen = Boolean(openHints[hint.tier]);
                  return (
                    <div
                      key={hint.tier}
                      className={`overflow-hidden rounded-xl border transition-colors ${
                        isOpen
                          ? "border-[var(--nc-brand)]/45 bg-[var(--nc-brand-tint)]/30"
                          : "border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)]"
                      }`}
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() =>
                          setOpenHints((prev) => ({
                            ...prev,
                            [hint.tier]: !prev[hint.tier],
                          }))
                        }
                        className="flex w-full cursor-pointer items-center justify-between gap-2 px-3.5 py-2.5 text-left transition-colors hover:bg-[var(--nc-bg-interactive)]/50"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <ChevronRight
                            className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                              isOpen
                                ? "rotate-90 text-[var(--nc-brand-hover)]"
                                : "text-[var(--nc-fg-muted)]"
                            }`}
                          />
                          <Lightbulb className="h-3.5 w-3.5 shrink-0 text-[var(--nc-medium)]" />
                          <span className="truncate text-xs font-semibold text-[var(--nc-fg)]">
                            {isEn ? `Hint ${hint.tier}` : `Petunjuk ${hint.tier}`} —{" "}
                            {hint.title}
                          </span>
                        </div>
                        <span
                          className={`shrink-0 rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold transition-colors ${
                            isOpen
                              ? "border-[var(--nc-brand)]/40 bg-[var(--nc-brand-tint)] text-[var(--nc-brand)] dark:text-[#5eead4]"
                              : "border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] text-[var(--nc-fg-muted)]"
                          }`}
                        >
                          {isOpen ? (isEn ? "Open" : "Terbuka") : hint.badge}
                        </span>
                      </button>
                      <div
                        className="nc-accordion-grid"
                        data-open={isOpen}
                        aria-hidden={!isOpen}
                      >
                        <div className="nc-accordion-inner">
                          <div className="border-t border-[var(--nc-border-subtle)] px-4 py-3 text-xs leading-relaxed text-[var(--nc-fg-secondary)]">
                            <p>{renderInlineMd(hint.content)}</p>
                            {hint.tier === 3 && (
                              <div className="mt-2.5 flex flex-wrap gap-2">
                                <span className="rounded-md border border-[var(--nc-border)] bg-[var(--nc-bg-elevated-0)] px-2 py-0.5 font-mono text-[11px] text-[var(--nc-fg)]">
                                  {t.judge.sections.timeComplexity}:{" "}
                                  <strong>{problem.complexity.time}</strong>
                                </span>
                                <span className="rounded-md border border-[var(--nc-border)] bg-[var(--nc-bg-elevated-0)] px-2 py-0.5 font-mono text-[11px] text-[var(--nc-fg)]">
                                  {t.judge.sections.spaceComplexity}:{" "}
                                  <strong>{problem.complexity.space}</strong>
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Source Attribution */}
            <div className="pt-1 text-[11px] text-[var(--nc-fg-muted)]">
              {isEn ? "Curriculum source:" : "Sumber kurikulum:"} {localizedProblem.source}
            </div>
          </div>
        )}

        {leftTab === "editorial" && (
          <div
            key={spoilerRevealed || isSolved ? "revealed" : "locked"}
            className="nc-tab-panel-enter space-y-4"
          >
            {!isSolved && !spoilerRevealed ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-[var(--nc-border)] bg-[var(--nc-bg-card)] px-6 py-10 text-center">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--nc-brand)]/35 bg-[var(--nc-brand-tint)] text-[var(--nc-brand)] dark:text-[#5eead4]">
                  <EyeOff className="h-6 w-6" />
                </div>
                <h2 className="text-sm font-bold text-[var(--nc-fg)]">
                  {isEn
                    ? "Reference Solution Hidden"
                    : "Pembahasan Referensi Tersembunyi"}
                </h2>
                <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[var(--nc-fg-muted)]">
                  {t.judge.spoiler.warning}
                </p>
                <button
                  type="button"
                  onClick={() => setSpoilerRevealed(true)}
                  className="nc-press mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[var(--nc-brand)] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--nc-brand-hover)]"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>
                    {isEn ? "Reveal Editorial" : "Tampilkan Pembahasan"}
                  </span>
                </button>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] px-2 py-0.5 font-mono text-[11px] text-[var(--nc-fg-secondary)]">
                      {t.judge.sections.timeComplexity}: {problem.complexity.time}
                    </span>
                    <span className="rounded-md border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] px-2 py-0.5 font-mono text-[11px] text-[var(--nc-fg-secondary)]">
                      {t.judge.sections.spaceComplexity}: {problem.complexity.space}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <div className="inline-flex rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-card)] p-0.5 text-[11px]">
                      {(
                        [
                          { id: "all" as const, label: isEn ? "Both" : "Semua" },
                          { id: "pseudo" as const, label: "Pseudocode" },
                          { id: "go" as const, label: "Go" },
                        ] as const
                      ).map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setEditorialView(m.id)}
                          className={`cursor-pointer rounded-md px-2 py-0.5 font-medium transition-colors ${
                            editorialView === m.id
                              ? "bg-[var(--nc-brand)] text-white"
                              : "text-[var(--nc-fg-muted)] hover:text-[var(--nc-fg)]"
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                    {!isSolved && (
                      <button
                        type="button"
                        onClick={() => setSpoilerRevealed(false)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] px-2 py-1 text-[11px] font-medium text-[var(--nc-fg-muted)] transition-colors hover:text-[var(--nc-fg)]"
                      >
                        <EyeOff className="h-3 w-3" />
                        <span>{t.judge.spoiler.hideButton}</span>
                      </button>
                    )}
                  </div>
                </div>

                {localizedProblem.editorialNotes && (
                  <div className="rounded-xl border border-[var(--nc-brand)]/35 bg-[var(--nc-brand-tint)]/35 p-3.5 text-xs leading-relaxed text-[var(--nc-fg-secondary)]">
                    <div className="mb-1 flex items-center gap-1.5 font-semibold text-[var(--nc-fg)]">
                      <BookOpen className="h-3.5 w-3.5 text-[var(--nc-brand-hover)]" />
                      <span>{isEn ? "Editorial Notes" : "Catatan Pembahasan"}</span>
                    </div>
                    <p>{renderInlineMd(localizedProblem.editorialNotes)}</p>
                  </div>
                )}

                {(editorialView === "all" || editorialView === "pseudo") && (
                  <div className="overflow-hidden rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)]">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--nc-border-subtle)] bg-[var(--nc-bg-elevated-0)]/70 px-3 py-2">
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[var(--nc-fg)]">
                        <FileCode2 className="h-3.5 w-3.5 text-[var(--nc-brand-hover)]" />
                        <span>
                          {isEn ? "Reference Pseudocode" : "Pseudocode Referensi"}
                        </span>
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => copyText(problem.solutionCode, "solution")}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] px-2 py-1 text-[11px] font-medium text-[var(--nc-fg-secondary)] transition-colors hover:border-[var(--nc-border-strong)] hover:text-[var(--nc-fg)]"
                        >
                          {copiedSolution ? (
                            <Check className="h-3 w-3 text-[var(--nc-emerald-bright)]" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                          <span>
                            {copiedSolution ? t.common.copied : t.common.copy}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            handleCodeChange(problem.solutionCode, true);
                            setMobileTab("code");
                          }}
                          className="nc-press inline-flex cursor-pointer items-center gap-1 rounded-md bg-[var(--nc-brand)] px-2.5 py-1 text-[11px] font-semibold text-white transition-colors hover:bg-[var(--nc-brand-hover)]"
                        >
                          <ArrowRight className="h-3 w-3" />
                          <span>
                            {isEn ? "Copy to Editor" : "Salin ke Editor"}
                          </span>
                        </button>
                      </div>
                    </div>
                    <HighlightedPseudoBlock code={problem.solutionCode} />
                  </div>
                )}

                {(editorialView === "all" || editorialView === "go") && (
                  <div className="overflow-hidden rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)]">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--nc-border-subtle)] bg-[var(--nc-bg-elevated-0)]/70 px-3 py-2">
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[var(--nc-fg)]">
                        <Code2 className="h-3.5 w-3.5 text-[var(--nc-emerald-bright)]" />
                        <span>
                          {isEn
                            ? "Go (package main) · 1:1 Parity"
                            : "Go (package main) · Paritas 1:1"}
                        </span>
                      </span>
                      {solutionGoResult.ok && (
                        <button
                          type="button"
                          onClick={() => copyText(solutionGoResult.code, "go")}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] px-2 py-1 text-[11px] font-medium text-[var(--nc-fg-secondary)] transition-colors hover:border-[var(--nc-border-strong)] hover:text-[var(--nc-fg)]"
                        >
                          {copiedGoSolution ? (
                            <Check className="h-3 w-3 text-[var(--nc-emerald-bright)]" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                          <span>
                            {copiedGoSolution
                              ? t.common.copied
                              : t.sandbox.go.copyGo}
                          </span>
                        </button>
                      )}
                    </div>
                    {solutionGoResult.ok ? (
                      <pre
                        className="m-0 overflow-x-auto p-3 font-mono text-[12px] leading-5 text-[var(--nc-fg-secondary)]"
                        style={{ tabSize: 4 }}
                      >
                        {solutionGoResult.code}
                      </pre>
                    ) : (
                      <div className="p-3 text-xs text-[var(--nc-hard)]">
                        {solutionGoResult.error.message}
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {leftTab === "submissions" && (
          <div className="space-y-3">
            <p className="text-[11px] text-[var(--nc-fg-muted)]">
              {t.judge.submissions.historyLimitNote}
            </p>
            {submissions.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[var(--nc-border)] bg-[var(--nc-bg-card)] px-5 py-10 text-center text-xs text-[var(--nc-fg-muted)]">
                <History className="mx-auto mb-2 h-6 w-6 opacity-60" />
                <p>{t.judge.submissions.empty}</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {submissions.map((sub) => {
                  const wasLoaded = loadedSubmissionId === sub.id;
                  return (
                    <div
                      key={sub.id}
                      className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] p-3"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-[11px] font-bold ${verdictPillStyle(sub.verdict)}`}
                          >
                            {verdictShortCode(sub.verdict, isEn)}
                          </span>
                          <span className="font-mono text-xs font-semibold text-[var(--nc-fg)]">
                            {sub.passedCases}/{sub.totalCases}{" "}
                            {isEn ? "cases" : "kasus"}
                          </span>
                          <span className="font-mono text-[11px] text-[var(--nc-fg-muted)]">
                            {sub.durationMs} ms
                          </span>
                        </div>
                        <div className="text-[11px] text-[var(--nc-fg-muted)]">
                          {formatTimestamp(sub.timestamp, locale)}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          handleCodeChange(sub.code, true);
                          setLoadedSubmissionId(sub.id);
                          setMobileTab("code");
                          setTimeout(() => {
                            setLoadedSubmissionId((cur) =>
                              cur === sub.id ? null : cur
                            );
                          }, 1600);
                        }}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] px-2.5 py-1.5 text-xs font-medium text-[var(--nc-fg-secondary)] transition-colors hover:border-[var(--nc-border-strong)] hover:text-[var(--nc-fg)]"
                      >
                        {wasLoaded ? (
                          <Check className="h-3.5 w-3.5 text-[var(--nc-emerald-bright)]" />
                        ) : (
                          <RotateCcw className="h-3.5 w-3.5" />
                        )}
                        <span>
                          {wasLoaded
                            ? isEn
                              ? "Loaded"
                              : "Dimuat"
                            : isEn
                              ? "Load Code"
                              : "Muat Kode"}
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
        </div>
      </div>
    </section>
  );

  // --- Shared Right Top Pane (Judge Editor Header + PseudocodeEditor + Mobile Symbols + Status Bar) ---
  const renderEditorPane = (isMobileView: boolean) => (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-panel)]">
      {/* Editor Top Toolbar matching nc-05 */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[var(--nc-border-subtle)] bg-[var(--nc-bg-elevated-0)]/80 px-3 py-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-[var(--nc-brand)]/40 bg-[var(--nc-brand-tint)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--nc-brand)] dark:text-[#5eead4]">
            <Code2 className="h-3 w-3" />
            <span>Alpro 1 Pseudocode</span>
          </span>
          <span className="truncate font-mono text-xs font-medium text-[var(--nc-fg-secondary)]">
            {filename}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Live Error Count Badge */}
          <button
            type="button"
            onClick={() => {
              const firstErr = errorDiagnostics[0];
              if (firstErr) {
                handleJumpTo(firstErr.line, firstErr.col);
              }
            }}
            title={
              errorDiagnostics.length > 0
                ? errorDiagnostics[0].message
                : t.sandbox.toolbar.diagnosticsOk
            }
            className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 font-mono text-[11px] font-semibold transition-colors ${
              errorDiagnostics.length === 0
                ? "border-[var(--nc-emerald)]/35 bg-[var(--nc-emerald-tint)] text-[var(--nc-emerald-bright)]"
                : "cursor-pointer border-[var(--nc-hard)]/40 bg-[var(--nc-hard-bg)] text-[var(--nc-hard)] hover:opacity-90"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                errorDiagnostics.length === 0
                  ? "bg-[var(--nc-emerald)]"
                  : "bg-[var(--nc-hard)]"
              }`}
            />
            <span>
              {isEn ? "Error" : "Galat"}: {errorDiagnostics.length}
            </span>
          </button>

          {/* Format Button */}
          <button
            type="button"
            onClick={handleFormatCode}
            title={
              isEn
                ? "Format Alpro 1 indentation (4 spaces)"
                : "Rapikan indentasi Alpro 1 (4 spasi)"
            }
            className="nc-press inline-flex cursor-pointer items-center gap-1 rounded-md border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] px-2 py-1 text-[11px] font-medium text-[var(--nc-fg-secondary)] transition-colors hover:border-[var(--nc-border-strong)] hover:text-[var(--nc-fg)]"
          >
            <Sparkles className="h-3 w-3 text-[var(--nc-brand-hover)]" />
            <span>Format</span>
          </button>

          {/* Reset Button with Inline Confirm */}
          {confirmReset ? (
            <div className="nc-tab-panel-enter inline-flex items-center gap-1 rounded-md border border-[var(--nc-hard)]/40 bg-[var(--nc-hard-bg)] px-1.5 py-0.5 text-[11px]">
              <span className="font-medium text-[var(--nc-hard)]">
                {isEn ? "Reset?" : "Reset?"}
              </span>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="nc-press cursor-pointer rounded bg-[var(--nc-hard)] px-1.5 py-0.5 font-semibold text-white hover:opacity-90"
              >
                {isEn ? "Yes" : "Ya"}
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="nc-press cursor-pointer rounded px-1 py-0.5 text-[var(--nc-fg-secondary)] hover:text-[var(--nc-fg)]"
              >
                {t.common.cancel}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              title={t.judge.actions.resetStarter}
              className="nc-press inline-flex cursor-pointer items-center gap-1 rounded-md border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] px-2 py-1 text-[11px] font-medium text-[var(--nc-fg-secondary)] transition-colors hover:border-[var(--nc-border-strong)] hover:text-[var(--nc-fg)]"
            >
              <RotateCcw className="h-3 w-3" />
              <span>{t.common.reset}</span>
            </button>
          )}
        </div>
      </div>

      {/* Reused PseudocodeEditor */}
      <div
        ref={isMobileView ? mobileEditorRef : undefined}
        className="min-h-0 flex-1 overflow-hidden"
      >
        <PseudocodeEditor
          code={code}
          onChange={(val) => handleCodeChange(val)}
          onRun={() => {
            void handleRunSingle();
          }}
          onRunTests={() => {
            void handleSubmit();
          }}
          isRunning={isRunning}
          diagnostics={inspection.diagnostics}
          jumpTo={jumpTo}
          fileName={filename}
          lastExecutionMs={lastExecutionMs}
        />
      </div>

      {/* Mobile Quick Symbol Bar (< lg, matching nc-m06) */}
      {isMobileView && (
        <div className="shrink-0 border-t border-[var(--nc-border-subtle)] bg-[var(--nc-bg-elevated-0)] px-2.5 py-2">
          <div className="grid grid-cols-8 gap-1.5">
            {QUICK_SYMBOLS.map((sym) => (
              <button
                key={sym.label}
                type="button"
                onClick={() => handleInsertQuickSymbol(sym.insert)}
                className={`nc-press flex h-9 cursor-pointer items-center justify-center rounded-lg border font-mono text-xs font-semibold transition-colors ${
                  sym.accent
                    ? "border-[var(--nc-brand)]/50 bg-[var(--nc-brand-tint)] text-[var(--nc-brand)] dark:text-[#5eead4]"
                    : "border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] text-[var(--nc-fg)] hover:border-[var(--nc-border-strong)]"
                }`}
              >
                {sym.label}
              </button>
            ))}
          </div>

          {/* Mobile Compact Verdict Summary Card (matching nc-m06) */}
          {verdict && (
            <button
              key={verdictAnimKey}
              type="button"
              onClick={() => {
                setConsoleTab("result");
                setMobileTab("console");
              }}
              className={`nc-press mt-2 flex w-full cursor-pointer flex-col gap-2 rounded-xl border p-2.5 text-left ${verdictPillStyle(verdict.verdict)} ${
                verdict.verdict === "ACCEPTED"
                  ? "nc-verdict-accepted"
                  : "nc-verdict-shake"
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs font-bold">
                <span className="inline-flex items-center gap-1.5">
                  {verdict.verdict === "ACCEPTED" ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    <XCircle className="h-4 w-4" />
                  )}
                  <span>
                    {verdictShortCode(verdict.verdict, isEn)} — {verdict.passedCases}/
                    {verdict.totalCases} {isEn ? "Passed" : "Lulus"}
                  </span>
                </span>
                <span className="font-mono text-[11px]">
                  {verdict.totalDurationMs} ms
                </span>
              </div>

              {verdict.cases.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {verdict.cases.map((c, idx) => (
                    <span
                      key={c.caseId}
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold ${
                        c.passed
                          ? "border-[var(--nc-emerald)]/40 bg-[var(--nc-emerald-tint)] text-[var(--nc-emerald-bright)]"
                          : "border-[var(--nc-hard)]/40 bg-[var(--nc-hard-bg)] text-[var(--nc-hard)]"
                      }`}
                    >
                      {c.passed ? (
                        <Check className="h-3 w-3" />
                      ) : (
                        <X className="h-3 w-3" />
                      )}
                      <span>
                        {isEn ? "Case" : "Kasus"} {idx + 1}
                      </span>
                    </span>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold">
                <span className="inline-flex items-center gap-1 rounded-md border border-[var(--nc-border)] bg-[var(--nc-bg-card)] px-2 py-0.5 text-[var(--nc-fg-secondary)]">
                  <ShieldCheck className="h-3 w-3 text-[var(--nc-emerald-bright)]" />
                  <span>
                    {verdict.zeroUninitialized
                      ? "0 UNINITIALIZED"
                      : "UNINITIALIZED"}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1 rounded-md border border-[var(--nc-brand)]/35 bg-[var(--nc-brand-tint)] px-2 py-0.5 text-[var(--nc-brand)] dark:text-[#5eead4]">
                  <Zap className="h-3 w-3" />
                  <span>{isEn ? "Go Parity 100%" : "Paritas Go 100%"}</span>
                </span>
              </div>
            </button>
          )}
        </div>
      )}

      {/* Judge Editor Status Bar */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-[var(--nc-border-subtle)] bg-[var(--nc-bg-elevated-0)] px-3 py-1.5 font-mono text-[11px] text-[var(--nc-fg-muted)]">
        <div className="flex items-center gap-2">
          <span>
            Kamus:{" "}
            <strong className="text-[var(--nc-fg-secondary)]">
              {kamusVarCount} {isEn ? "variables" : "variabel"}
            </strong>{" "}
            · Alpro 1 (CAK1BAB3)
          </span>
          {warningCount > 0 && (
            <span className="rounded bg-[var(--nc-medium-bg)] px-1.5 py-0.2 text-[10px] font-semibold text-[var(--nc-medium)]">
              {warningCount} {isEn ? "warnings" : "peringatan"}
            </span>
          )}
        </div>
        <span className="font-medium text-[var(--nc-emerald-bright)]">
          {isEn
            ? "Go Parity: 100% · localStorage active"
            : "Paritas Go: 100% · localStorage aktif"}
        </span>
      </div>
    </div>
  );

  // --- Shared Right Bottom Pane (Judge Console — 4 Tabs) ---
  const renderConsolePane = () => (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-panel)]">
      {/* Console Tab Bar */}
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[var(--nc-border-subtle)] bg-[var(--nc-bg-elevated-0)]/80 px-2.5">
        <div
          role="tablist"
          aria-label={isEn ? "Judge console tabs" : "Tab konsol judge"}
          className="flex min-w-0 items-center gap-1 overflow-x-auto no-visible-scrollbar"
        >
          {(
            [
              {
                id: "testcases" as const,
                label: isEn ? "Test Case" : "Kasus Uji",
                icon: TerminalSquare,
              },
              {
                id: "result" as const,
                label: verdict
                  ? `${isEn ? "Test Results" : "Hasil Uji"} (${verdict.passedCases}/${verdict.totalCases})`
                  : singleRun
                    ? `${isEn ? "Test Results" : "Hasil Uji"} (${singleRun.result.passed ? "1/1" : "0/1"})`
                    : isEn
                      ? "Test Results"
                      : "Hasil Uji",
                icon: FlaskConical,
                dot: consoleBadge,
              },
              {
                id: "trace" as const,
                label: t.judge.tabs.trace,
                icon: Layers,
              },
              {
                id: "go" as const,
                label: isEn ? "Go Transpile" : "Transpilasi Go",
                icon: Code2,
              },
            ] as const
          ).map((tab) => {
            const active = consoleTab === tab.id;
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => handleSelectConsoleTab(tab.id)}
                className={`relative flex h-9 shrink-0 cursor-pointer items-center gap-1.5 px-2.5 text-xs font-medium transition-colors ${
                  active
                    ? "font-semibold text-[var(--nc-fg)]"
                    : "text-[var(--nc-fg-muted)] hover:text-[var(--nc-fg)]"
                }`}
              >
                {"dot" in tab && tab.dot ? (
                  <span
                    className={`h-2 w-2 rounded-full ${
                      tab.dot.passed
                        ? "bg-[var(--nc-emerald)]"
                        : "bg-[var(--nc-hard)]"
                    }`}
                  />
                ) : (
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                )}
                <span className="whitespace-nowrap">{tab.label}</span>
                {active && (
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-1.5 bottom-0 h-[2px] rounded-t-full ${
                      tab.id === "result" && verdict?.verdict === "ACCEPTED"
                        ? "bg-[var(--nc-emerald)]"
                        : "bg-[var(--nc-brand)]"
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>

        {lastExecutionMs !== null && (
          <span className="hidden shrink-0 font-mono text-[11px] text-[var(--nc-fg-muted)] sm:inline">
            {isEn ? "Runtime:" : "Waktu Uji:"}{" "}
            <strong className="text-[var(--nc-fg-secondary)]">
              {lastExecutionMs} ms
            </strong>
          </span>
        )}
      </div>

      {/* Console Tab Body */}
      <div className="min-h-0 flex-1 overflow-hidden">
        <div key={consoleTab} className="nc-tab-panel-enter h-full min-h-0">
        {/* TAB 1: Test Case */}
        {consoleTab === "testcases" && (
          <div className="h-full space-y-3 overflow-y-auto p-3.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {localizedProblem.testCases.map((tc, idx) => {
                const active = !useCustomInput && selectedCaseIndex === idx;
                return (
                  <button
                    key={tc.id}
                    type="button"
                    onClick={() => {
                      setUseCustomInput(false);
                      setSelectedCaseIndex(idx);
                    }}
                    className={`cursor-pointer rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                      active
                        ? "border-[var(--nc-brand)] bg-[var(--nc-brand-tint)] text-[var(--nc-brand)] dark:text-[#5eead4]"
                        : "border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] text-[var(--nc-fg-secondary)] hover:border-[var(--nc-border-strong)]"
                    }`}
                  >
                    {isEn ? "Case" : "Kasus"} {idx + 1}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setUseCustomInput(true)}
                className={`cursor-pointer rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                  useCustomInput
                    ? "border-[var(--nc-brand)] bg-[var(--nc-brand-tint)] text-[var(--nc-brand)] dark:text-[#5eead4]"
                    : "border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] text-[var(--nc-fg-secondary)] hover:border-[var(--nc-border-strong)]"
                }`}
              >
                {isEn ? "Custom" : "Kustom"}
              </button>
            </div>

            {useCustomInput ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <label
                    htmlFor={`custom-stdin-${problem.id}`}
                    className="font-semibold text-[var(--nc-fg-secondary)]"
                  >
                    {t.judge.sections.customInput} (stdin)
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setCustomInput(localizedProblem.testCases[0]?.input ?? "")
                    }
                    className="cursor-pointer text-[11px] text-[var(--nc-brand-hover)] hover:underline"
                  >
                    {isEn ? "Load Case 1" : "Isi dari Kasus 1"}
                  </button>
                </div>
                <textarea
                  id={`custom-stdin-${problem.id}`}
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                  rows={4}
                  placeholder={
                    isEn
                      ? "Enter custom stdin values separated by spaces or newlines..."
                      : "Masukkan nilai stdin kustom dipisahkan spasi atau baris baru..."
                  }
                  className="w-full resize-y rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-card)] p-3 font-mono text-xs text-[var(--nc-fg)] outline-none focus:border-[var(--nc-brand)]"
                />
                <p className="text-[11px] text-[var(--nc-fg-muted)]">
                  {isEn
                    ? "Click Run to test your program against this custom input and capture its Trace Table."
                    : "Klik Jalankan untuk menguji program dengan input kustom ini dan merekam Tabel Trace."}
                </p>
              </div>
            ) : (
              (() => {
                const sample =
                  localizedProblem.testCases[selectedCaseIndex] ??
                  localizedProblem.testCases[0];
                if (!sample) return null;
                return (
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-medium text-[var(--nc-fg-muted)]">
                        <span>{t.judge.sections.input}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setCustomInput(sample.input);
                            setUseCustomInput(true);
                          }}
                          className="cursor-pointer text-[var(--nc-brand-hover)] hover:underline"
                        >
                          {isEn ? "Edit as Custom" : "Ubah sebagai Kustom"}
                        </button>
                      </div>
                      <pre className="m-0 overflow-x-auto rounded-lg border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] px-3 py-2 font-mono text-xs text-[var(--nc-fg)]">
                        {sample.input || (isEn ? "(empty)" : "(kosong)")}
                      </pre>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-medium text-[var(--nc-fg-muted)]">
                        <span>{t.judge.sections.expected}</span>
                        {sample.tolerance !== undefined && (
                          <span className="font-mono text-[10px] text-[var(--nc-brand-hover)]">
                            tol=±{sample.tolerance}
                          </span>
                        )}
                      </div>
                      <pre className="m-0 overflow-x-auto rounded-lg border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] px-3 py-2 font-mono text-xs font-semibold text-[var(--nc-emerald-bright)]">
                        {sample.expected}
                      </pre>
                    </div>
                  </div>
                );
              })()
            )}
          </div>
        )}

        {/* TAB 2: Hasil Uji */}
        {consoleTab === "result" && (
          <div className="h-full space-y-3 overflow-y-auto p-3.5">
            {isRunning ? (
              <div className="flex h-36 flex-col items-center justify-center gap-2 text-xs text-[var(--nc-fg-muted)]">
                <Loader2 className="h-5 w-5 animate-spin text-[var(--nc-brand-hover)]" />
                <span>{t.judge.actions.running}</span>
              </div>
            ) : !verdict && !singleRun ? (
              <div className="flex h-36 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--nc-border)] bg-[var(--nc-bg-card)] p-4 text-center text-xs text-[var(--nc-fg-muted)]">
                <FlaskConical className="h-5 w-5 opacity-60" />
                <p>
                  {isEn
                    ? "Click Run to test a single case, or Submit to grade all test cases."
                    : "Klik Jalankan untuk menguji satu kasus, atau Submit untuk menilai semua kasus uji."}
                </p>
              </div>
            ) : (
              <>
                {/* Formal Verdict Banner */}
                {verdict && (
                  <div
                    key={verdictAnimKey}
                    className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2 ${
                      verdict.verdict === "ACCEPTED"
                        ? "nc-verdict-accepted border-[var(--nc-emerald)]/35 bg-[var(--nc-emerald-tint)]/35"
                        : verdict.verdict === "TIME_LIMIT_EXCEEDED"
                          ? "nc-verdict-shake border-[var(--nc-medium)]/35 bg-[var(--nc-medium-bg)]/35"
                          : "nc-verdict-shake border-[var(--nc-hard)]/35 bg-[var(--nc-hard-bg)]/35"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {verdict.verdict === "ACCEPTED" ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--nc-emerald-bright)]" />
                      ) : verdict.verdict === "TIME_LIMIT_EXCEEDED" ? (
                        <Clock className="h-4 w-4 shrink-0 text-[var(--nc-medium)]" />
                      ) : (
                        <XCircle className="h-4 w-4 shrink-0 text-[var(--nc-hard)]" />
                      )}
                      <span
                        className={`text-sm font-bold ${
                          verdict.verdict === "ACCEPTED"
                            ? "text-[var(--nc-emerald-bright)]"
                            : verdict.verdict === "TIME_LIMIT_EXCEEDED"
                              ? "text-[var(--nc-medium)]"
                              : "text-[var(--nc-hard)]"
                        }`}
                      >
                        {verdictShortCode(verdict.verdict, isEn)}
                        {verdict.verdict !== "COMPILE_ERROR" && (
                          <>
                            {" "}
                            — {verdict.passedCases}/{verdict.totalCases}{" "}
                            {isEn ? "Test Cases Passed" : "Kasus Uji Lulus"} (
                            {verdict.totalDurationMs} ms)
                          </>
                        )}
                      </span>
                    </div>

                    {verdict.kamusValid && verdict.zeroUninitialized ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[var(--nc-emerald)]/40 bg-[var(--nc-emerald-tint)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--nc-emerald-bright)]">
                        0 UNINITIALIZED · {t.judge.badges.kamusValid}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[var(--nc-hard)]/40 bg-[var(--nc-hard-bg)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--nc-hard)]">
                        <AlertTriangle className="h-3 w-3" />
                        <span>
                          {!verdict.kamusValid
                            ? t.judge.badges.kamusInvalid
                            : t.judge.badges.uninitializedWarning}
                        </span>
                      </span>
                    )}
                  </div>
                )}

                {/* Single Run Banner (non-submission) */}
                {!verdict && singleRun && (
                  <div
                    key={verdictAnimKey}
                    className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2 ${
                      singleRun.result.passed
                        ? "nc-verdict-accepted border-[var(--nc-emerald)]/35 bg-[var(--nc-emerald-tint)]/35"
                        : "nc-verdict-shake border-[var(--nc-hard)]/35 bg-[var(--nc-hard-bg)]/35"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {singleRun.result.passed ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--nc-emerald-bright)]" />
                      ) : (
                        <XCircle className="h-4 w-4 shrink-0 text-[var(--nc-hard)]" />
                      )}
                      <span
                        className={`text-sm font-bold ${
                          singleRun.result.passed
                            ? "text-[var(--nc-emerald-bright)]"
                            : "text-[var(--nc-hard)]"
                        }`}
                      >
                        {singleRun.mode === "custom"
                          ? isEn
                            ? `Custom Run Finished (${singleRun.result.durationMs} ms)`
                            : `Uji Kustom Selesai (${singleRun.result.durationMs} ms)`
                          : singleRun.result.passed
                            ? `${singleRun.result.label} — ${isEn ? "Passed" : "Lulus"} (${singleRun.result.durationMs} ms)`
                            : `${singleRun.result.label} — ${isEn ? "Mismatch / Error" : "Belum Cocok / Galat"} (${singleRun.result.durationMs} ms)`}
                      </span>
                    </div>
                    <span className="rounded-full border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--nc-fg-muted)]">
                      {isEn ? "Preview Run (Not Submitted)" : "Uji Coba (Belum Dikirim)"}
                    </span>
                  </div>
                )}

                {/* Compile Error Box */}
                {verdict?.compileError && (
                  <div className="rounded-xl border border-[var(--nc-hard)]/40 bg-[var(--nc-hard-bg)] p-3 text-xs text-[var(--nc-hard)]">
                    <div className="flex flex-wrap items-center justify-between gap-2 font-semibold">
                      <span>
                        {isEn ? "Line" : "Baris"} {verdict.compileError.line},{" "}
                        {isEn ? "Col" : "Kol"} {verdict.compileError.col}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          if (verdict.compileError) {
                            handleJumpTo(
                              verdict.compileError.line,
                              verdict.compileError.col
                            );
                          }
                        }}
                        className="cursor-pointer rounded border border-[var(--nc-hard)]/40 px-2 py-0.5 text-[11px] font-semibold hover:bg-[var(--nc-hard)] hover:text-white"
                      >
                        {isEn ? "Jump to Line" : "Lompat ke Baris"}
                      </button>
                    </div>
                    <p className="mt-1.5 font-mono leading-relaxed">
                      {verdict.compileError.message}
                    </p>
                  </div>
                )}

                {/* Clickable Case 1..K Pills */}
                {verdict && verdict.cases.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {verdict.cases.map((c, idx) => {
                      const active = resultCaseIndex === idx;
                      return (
                        <button
                          key={c.caseId}
                          type="button"
                          onClick={() => setResultCaseIndex(idx)}
                          className={`inline-flex cursor-pointer items-center gap-1 rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                            c.passed
                              ? active
                                ? "border-[var(--nc-emerald)] bg-[var(--nc-emerald-tint)] text-[var(--nc-emerald-bright)]"
                                : "border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] text-[var(--nc-emerald-bright)] hover:border-[var(--nc-emerald)]/50"
                              : active
                                ? "border-[var(--nc-hard)] bg-[var(--nc-hard-bg)] text-[var(--nc-hard)]"
                                : "border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] text-[var(--nc-hard)] hover:border-[var(--nc-hard)]/50"
                          }`}
                        >
                          {c.passed ? (
                            <Check className="h-3 w-3" />
                          ) : (
                            <X className="h-3 w-3" />
                          )}
                          <span>
                            {isEn ? "Case" : "Kasus"} {idx + 1}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Active Case Details */}
                {activeResultCase && (
                  <div className="space-y-2.5">
                    <div className="space-y-1">
                      <div className="text-[11px] font-medium text-[var(--nc-fg-muted)]">
                        {t.judge.sections.input}
                      </div>
                      <pre className="m-0 overflow-x-auto rounded-lg border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] px-3 py-2 font-mono text-xs text-[var(--nc-fg)]">
                        {activeResultCase.input || (isEn ? "(empty)" : "(kosong)")}
                      </pre>
                    </div>

                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <div className="space-y-1">
                        <div className="text-[11px] font-medium text-[var(--nc-fg-muted)]">
                          {isEn ? "Program Output" : "Output Program"}
                        </div>
                        <pre
                          className={`m-0 min-h-[38px] overflow-x-auto rounded-lg border px-3 py-2 font-mono text-xs ${
                            activeResultCase.passed
                              ? "border-[var(--nc-emerald)]/40 bg-[var(--nc-emerald-tint)]/35 text-[var(--nc-emerald-bright)]"
                              : "border-[var(--nc-hard)]/40 bg-[var(--nc-hard-bg)]/40 text-[var(--nc-hard)]"
                          }`}
                        >
                          {activeResultCase.actualOutput ||
                            (isEn ? "(empty output)" : "(output kosong)")}
                        </pre>
                      </div>

                      {activeResultCase.expectedOutput.trim() !== "" && (
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[11px] font-medium text-[var(--nc-fg-muted)]">
                            <span>
                              {isEn ? "Expected Judge" : "Ekspektasi Judge"}
                            </span>
                            {activeResultCase.tolerance !== undefined && (
                              <span className="font-mono text-[10px] text-[var(--nc-brand-hover)]">
                                tol=±{activeResultCase.tolerance}
                              </span>
                            )}
                          </div>
                          <pre className="m-0 min-h-[38px] overflow-x-auto rounded-lg border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] px-3 py-2 font-mono text-xs font-semibold text-[var(--nc-fg)]">
                            {activeResultCase.expectedOutput}
                          </pre>
                        </div>
                      )}
                    </div>

                    {(activeResultCase.error || activeResultCase.mismatchDetail) && (
                      <div className="rounded-lg border border-[var(--nc-hard)]/35 bg-[var(--nc-hard-bg)]/70 px-3 py-2 font-mono text-xs text-[var(--nc-hard)]">
                        {activeResultCase.error ? (
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span>
                              {activeResultCase.errorLine
                                ? `${isEn ? "Line" : "Baris"} ${activeResultCase.errorLine}: `
                                : ""}
                              {activeResultCase.error}
                            </span>
                            {activeResultCase.errorLine && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleJumpTo(activeResultCase.errorLine!, 1)
                                }
                                className="cursor-pointer rounded border border-[var(--nc-hard)]/40 px-2 py-0.5 text-[10px] font-semibold hover:bg-[var(--nc-hard)] hover:text-white"
                              >
                                {isEn ? "Jump" : "Lompat"}
                              </button>
                            )}
                          </div>
                        ) : (
                          <span>{activeResultCase.mismatchDetail}</span>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Result Footer: Hint + Trace Links */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-[var(--nc-fg-muted)]">
                  <span>
                    {verdict
                      ? t.judge.verdictHints[verdict.verdict]
                      : isEn
                        ? "Inspect every variable transition in the Trace Table."
                        : "Lacak setiap perubahan variabel di Tabel Trace."}
                  </span>
                  <div className="flex items-center gap-3">
                    {activeResultCase && (
                      <button
                        type="button"
                        onClick={() => {
                          void runTraceForTarget(
                            {
                              id: activeResultCase.caseId,
                              label: activeResultCase.label,
                              input: activeResultCase.input,
                              expected: activeResultCase.expectedOutput,
                              ...(activeResultCase.tolerance !== undefined
                                ? { tolerance: activeResultCase.tolerance }
                                : {}),
                            },
                            "sample",
                            resultCaseIndex,
                            "trace"
                          );
                        }}
                        className="cursor-pointer font-semibold text-[var(--nc-fg-secondary)] hover:text-[var(--nc-fg)] hover:underline"
                      >
                        {isEn ? "Trace Inline" : "Trace di Sini"}
                      </button>
                    )}
                    <Link
                      href={`/trace?problem=${problem.id}`}
                      className="inline-flex items-center gap-1 font-semibold text-[var(--nc-brand-hover)] hover:underline"
                    >
                      <span>
                        {isEn ? "Open Trace Table" : "Buka Tabel Trace"}
                      </span>
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              </>
            )}
          </div>
        )}

        {/* TAB 3: Tabel Trace */}
        {consoleTab === "trace" && (
          <div className="flex h-full min-h-0 flex-col">
            <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] px-3 py-1.5 text-[11px] text-[var(--nc-fg-muted)]">
              <div className="flex items-center gap-2">
                <span>
                  {traceCaseLabel
                    ? `${isEn ? "Traced on:" : "Trace dari:"} ${traceCaseLabel}`
                    : isEn
                      ? "Auto-traces Case 1 when opened"
                      : "Otomatis melacak Kasus 1 saat dibuka"}
                </span>
                <button
                  type="button"
                  disabled={isRunning}
                  onClick={() => {
                    const targetSample =
                      localizedProblem.testCases[selectedCaseIndex] ??
                      localizedProblem.testCases[0];
                    if (targetSample) {
                      void runTraceForTarget(
                        {
                          id: targetSample.id,
                          label: `${isEn ? "Case" : "Kasus"} ${selectedCaseIndex + 1}`,
                          input: targetSample.input,
                          expected: targetSample.expected,
                          ...(targetSample.tolerance !== undefined
                            ? { tolerance: targetSample.tolerance }
                            : {}),
                        },
                        "sample",
                        selectedCaseIndex,
                        null
                      );
                    }
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 rounded border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] px-2 py-0.5 font-medium text-[var(--nc-fg-secondary)] transition-colors hover:text-[var(--nc-fg)] disabled:opacity-50"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>{isEn ? "Re-trace" : "Ulangi Trace"}</span>
                </button>
              </div>
              <Link
                href={`/trace?problem=${problem.id}`}
                className="inline-flex shrink-0 items-center gap-1 font-semibold text-[var(--nc-brand-hover)] hover:underline"
              >
                <span>{isEn ? "Full Screen" : "Buka Layar Penuh"}</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="min-h-0 flex-1 overflow-hidden">
              <TraceView
                trace={traceData}
                declared={traceDeclared}
                code={traceCode ?? code}
                isRunning={isRunning}
                onJumpTo={handleJumpTo}
              />
            </div>
          </div>
        )}

        {/* TAB 4: Transpilasi Go */}
        {consoleTab === "go" && (
          <div className="h-full min-h-0 overflow-hidden bg-[var(--nc-bg-panel)]">
            <GoView code={inspectedCode} />
          </div>
        )}
        </div>
      </div>
    </div>
  );

  // --- Shared Sticky Action Footer (Desktop Right Bottom) ---
  const renderDesktopActionFooter = () => (
    <div className="mt-2 flex shrink-0 items-center justify-between gap-2 rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-panel)] px-3 py-2">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => setConsoleCollapsed((c) => !c)}
          className="nc-press inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] px-2.5 py-1.5 text-xs font-semibold text-[var(--nc-fg-secondary)] transition-colors hover:border-[var(--nc-border-strong)] hover:text-[var(--nc-fg)]"
        >
          {consoleCollapsed ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
          <span>{isEn ? "Console" : "Konsol"}</span>
        </button>

        <span className="hidden items-center gap-1.5 text-[11px] text-[var(--nc-fg-muted)] sm:inline-flex">
          <Database className="h-3.5 w-3.5 text-[var(--nc-emerald-bright)]" />
          <span>
            {isSavingDraft
              ? isEn
                ? "Saving draft..."
                : "Menyimpan draf..."
              : isEn
                ? "Auto-saved in localStorage"
                : "Tersimpan otomatis di localStorage"}
          </span>
        </span>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={isRunning}
          onClick={() => {
            void handleRunSingle();
          }}
          className="nc-press inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] px-3.5 text-xs font-semibold text-[var(--nc-fg)] transition-colors hover:border-[var(--nc-border-strong)] hover:bg-[var(--nc-bg-raised)] disabled:opacity-50"
        >
          {isRunning ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Play className="h-3.5 w-3.5 fill-current" />
          )}
          <span>{isEn ? "Run" : "Jalankan"}</span>
        </button>

        <button
          type="button"
          disabled={isRunning}
          onClick={() => {
            void handleSubmit();
          }}
          className="nc-press inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-[var(--nc-emerald)] px-4 text-xs font-bold text-[#041718] transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {isRunning ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Send className="h-3.5 w-3.5" />
          )}
          <span>Submit</span>
        </button>
      </div>
    </div>
  );

  return (
    <AppShell
      activeNav="problem"
      fullHeight
      hideNavbarLinks
      topSlot={topSlot}
      ctaSlot={<span className="hidden" aria-hidden="true" />}
    >
      {/* ================================================================= */}
      {/* DESKTOP RESIZABLE SPLIT WORKSPACE (lg+)                           */}
      {/* ================================================================= */}
      <div
        ref={workspaceRef}
        className={`hidden min-h-0 flex-1 overflow-hidden p-2.5 lg:flex ${
          draggingAxis ? "select-none" : ""
        }`}
      >
        {/* Left Pane: Problem Description / Editorial & Go / Submissions */}
        <div
          style={{ width: `${leftWidthPct}%` }}
          className="flex min-h-0 min-w-0 shrink-0 flex-col"
        >
          {renderLeftPane()}
        </div>

        {/* Horizontal Resize Divider */}
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label={isEn ? "Resize problem and editor panes" : "Ubah lebar panel soal dan editor"}
          tabIndex={0}
          onPointerDown={() => setDraggingAxis("horizontal")}
          onDoubleClick={() => setLeftWidthPct(44)}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") {
              e.preventDefault();
              setLeftWidthPct((w) => Math.max(26, w - 2));
            } else if (e.key === "ArrowRight") {
              e.preventDefault();
              setLeftWidthPct((w) => Math.min(68, w + 2));
            } else if (e.key === "Home" || e.key === "End") {
              e.preventDefault();
              setLeftWidthPct(44);
            }
          }}
          title={isEn ? "Drag to resize (double-click to reset)" : "Seret untuk ubah ukuran (klik ganda untuk reset)"}
          className="group flex w-2.5 shrink-0 cursor-col-resize items-center justify-center focus:outline-none"
        >
          <span
            className={`h-10 w-1 rounded-full transition-colors ${
              draggingAxis === "horizontal"
                ? "bg-[var(--nc-brand)]"
                : "bg-[var(--nc-border)] group-hover:bg-[var(--nc-brand)] group-focus-visible:bg-[var(--nc-brand)]"
            }`}
          />
        </div>

        {/* Right Pane: Editor (Top) + Console (Bottom) + Sticky Action Footer */}
        <div
          ref={rightPaneRef}
          className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden"
        >
          <div
            style={
              consoleCollapsed
                ? undefined
                : { height: `${editorHeightPct}%` }
            }
            className={`flex min-h-0 flex-col ${
              consoleCollapsed ? "flex-1" : "shrink-0"
            }`}
          >
            {renderEditorPane(false)}
          </div>

          {!consoleCollapsed && (
            <>
              {/* Vertical Resize Divider */}
              <div
                role="separator"
                aria-orientation="horizontal"
                aria-label={isEn ? "Resize editor and console panes" : "Ubah tinggi panel editor dan konsol"}
                tabIndex={0}
                onPointerDown={() => setDraggingAxis("vertical")}
                onDoubleClick={() => setEditorHeightPct(58)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setEditorHeightPct((h) => Math.max(26, h - 3));
                  } else if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setEditorHeightPct((h) => Math.min(78, h + 3));
                  } else if (e.key === "Home" || e.key === "End") {
                    e.preventDefault();
                    setEditorHeightPct(58);
                  }
                }}
                title={isEn ? "Drag to resize (double-click to reset)" : "Seret untuk ubah ukuran (klik ganda untuk reset)"}
                className="group flex h-2.5 shrink-0 cursor-row-resize items-center justify-center focus:outline-none"
              >
                <span
                  className={`h-1 w-10 rounded-full transition-colors ${
                    draggingAxis === "vertical"
                      ? "bg-[var(--nc-brand)]"
                      : "bg-[var(--nc-border)] group-hover:bg-[var(--nc-brand)] group-focus-visible:bg-[var(--nc-brand)]"
                  }`}
                />
              </div>

              <div className="min-h-0 flex-1 overflow-hidden">
                {renderConsolePane()}
              </div>
            </>
          )}

          {renderDesktopActionFooter()}
        </div>
      </div>

      {/* ================================================================= */}
      {/* MOBILE 3-TAB WORKSPACE (< lg, matching nc-m05 & nc-m06)           */}
      {/* ================================================================= */}
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden lg:hidden">
        {/* Top Segmented 3-Tab Switcher */}
        <div className="shrink-0 border-b border-[var(--nc-border-subtle)] bg-[var(--nc-bg-elevated-0)] px-3 py-2">
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => setMobileTab("question")}
              className={`flex h-9 cursor-pointer items-center justify-center rounded-lg border text-xs font-semibold transition-colors ${
                mobileTab === "question"
                  ? "border-[var(--nc-brand)] bg-[var(--nc-brand)] text-white"
                  : "border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] text-[var(--nc-fg-secondary)]"
              }`}
            >
              {isEn ? "Problem" : "Soal"}
            </button>
            <button
              type="button"
              onClick={() => setMobileTab("code")}
              className={`flex h-9 cursor-pointer items-center justify-center rounded-lg border text-xs font-semibold transition-colors ${
                mobileTab === "code"
                  ? "border-[var(--nc-brand)] bg-[var(--nc-brand)] text-white"
                  : "border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] text-[var(--nc-fg-secondary)]"
              }`}
            >
              {isEn ? "Code" : "Kode"}
            </button>
            <button
              type="button"
              onClick={() => setMobileTab("console")}
              className={`flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                mobileTab === "console"
                  ? "border-[var(--nc-brand)] bg-[var(--nc-brand)] text-white"
                  : "border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] text-[var(--nc-fg-secondary)]"
              }`}
            >
              {consoleBadge && (
                <span
                  className={`h-2 w-2 rounded-full ${
                    consoleBadge.passed
                      ? "bg-[var(--nc-emerald)]"
                      : "bg-[var(--nc-hard)]"
                  }`}
                />
              )}
              <span>
                {isEn ? "Console" : "Konsol"}
                {consoleBadge ? ` (${consoleBadge.label})` : ""}
              </span>
            </button>
          </div>
        </div>

        {/* Active Mobile Tab Body */}
        <div className="min-h-0 flex-1 overflow-hidden p-2.5">
          {mobileTab === "question" && renderLeftPane()}
          {mobileTab === "code" && renderEditorPane(true)}
          {mobileTab === "console" && renderConsolePane()}
        </div>

        {/* Mobile Sticky Bottom CTA Bar */}
        <div className="shrink-0 border-t border-[var(--nc-border-subtle)] bg-[var(--nc-bg-elevated-0)] px-3 py-2">
          {mobileTab === "question" ? (
            <button
              type="button"
              onClick={() => setMobileTab("code")}
              className="nc-press flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[var(--nc-brand)] text-sm font-semibold text-white transition-colors hover:bg-[var(--nc-brand-hover)]"
            >
              <span>{isEn ? "Open Code Tab" : "Buka Tab Kode"}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={isRunning}
                onClick={async () => {
                  await handleRunSingle();
                  setMobileTab("console");
                }}
                className="nc-press flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] text-sm font-semibold text-[var(--nc-fg)] transition-colors hover:border-[var(--nc-border-strong)] disabled:opacity-50"
              >
                {isRunning ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Play className="h-4 w-4 fill-current" />
                )}
                <span>{isEn ? "Run" : "Jalankan"}</span>
              </button>
              <button
                type="button"
                disabled={isRunning}
                onClick={async () => {
                  await handleSubmit();
                  setMobileTab("console");
                }}
                className="nc-press flex h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[var(--nc-emerald)] text-sm font-bold text-[#041718] transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {isRunning ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                <span>Submit</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
