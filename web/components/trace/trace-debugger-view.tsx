"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Code2,
  Database,
  Download,
  FileCode2,
  Gauge,
  Layers,
  Loader2,
  Pause,
  Play,
  RefreshCw,
  ShieldCheck,
  Table2,
  Zap,
} from "lucide-react";
import { AppShell } from "@/components/shell";
import {
  SANDBOX_EXAMPLES,
  getLocalizedProblemById,
  getLocalizedProblems,
  getLocalizedSandboxExamples,
} from "@/lib/curriculum";
import { downloadTextFile, extractProgramName } from "@/lib/download";
import { runSingleCaseWithTrace } from "@/lib/judge";
import { useLocale, useT } from "@/lib/locale";
import { TOKEN_STYLE, tokenizeLine } from "@/lib/syntax-highlighter";
import { cn } from "@/lib/utils";
import type { ExecutionTrace, InspectResult, TraceKind, TraceStep } from "@/lib/engine";

const TRACE_HANDOFF_KEY = "pseudo-trace-handoff";

const DEFAULT_EXAMPLE =
  SANDBOX_EXAMPLES.find((ex) => ex.id === "faktor") ?? SANDBOX_EXAMPLES[0];

const DEFAULT_STDIN = DEFAULT_EXAMPLE.id === "faktor" ? "4" : (DEFAULT_EXAMPLE.defaultInput ?? "");

type TraceFilter = "all" | "mutations" | "output";
type PlaybackSpeed = 0.5 | 1 | 2;
type MobileTab = "table" | "kamus" | "code";

const SPEED_INTERVAL_MS: Record<PlaybackSpeed, number> = {
  0.5: 1500,
  1: 850,
  2: 400,
};

interface TraceSourceState {
  key: string;
  label: string;
  code: string;
  stdin: string;
}

interface TraceRunData {
  runKey: string;
  trace: ExecutionTrace | null;
  kamus: InspectResult["kamus"];
  error?: string;
  errorLine?: number;
  durationMs: number;
  actualOutput: string;
}

interface TraceHandoffPayload {
  code?: string;
  title?: string;
  input?: string;
}

const RESERVED_WORDS = new Set([
  "div",
  "mod",
  "and",
  "or",
  "not",
  "true",
  "false",
  "len",
  "if",
  "then",
  "else",
  "while",
  "do",
  "until",
  "for",
  "to",
  "downto",
  "step",
]);

function stripComment(line: string): string {
  return line.replace(/\/\/.*$/, "").replace(/\{[^}]*\}/g, "").trim();
}

function substituteVars(expr: string, state: Record<string, string | null>): string {
  return expr.replace(
    /"(?:[^"\\]|\\.)*"|'[^']*'|\b[A-Za-z_]\w*(?:\.[A-Za-z_]\w*)*/g,
    (match) => {
      if (match.startsWith('"') || match.startsWith("'")) return match;
      if (RESERVED_WORDS.has(match.toLowerCase())) return match;
      if (match in state) return state[match] ?? "?";
      return match;
    }
  );
}

function parseAssignLine(line: string): { target: string; expr: string } | null {
  const m = stripComment(line).match(/^([A-Za-z_][\w.]*)\s*(?:<-|=)\s*(.+)$/);
  return m ? { target: m[1], expr: m[2] } : null;
}

function parseConditionLine(line: string): string | null {
  const clean = stripComment(line);
  const m =
    clean.match(/^(?:else\s+)?if\s+(.+?)\s+then\b/i) ??
    clean.match(/^while\s+(.+?)\s+do\b/i) ??
    clean.match(/^until\s+(.+)$/i);
  return m ? m[1] : null;
}

function numericDelta(before: string | null | undefined, after: string | null | undefined): string | null {
  if (before === null || before === undefined || after === null || after === undefined) {
    return null;
  }
  const b = Number(before);
  const a = Number(after);
  if (!Number.isFinite(b) || !Number.isFinite(a)) return null;
  const diff = a - b;
  if (diff === 0) return null;
  const fmt = Number.isInteger(diff) ? String(diff) : diff.toFixed(2).replace(/\.?0+$/, "");
  return diff > 0 ? `+${fmt}` : fmt;
}

function localizeTraceNote(note: string | undefined, isEn: boolean): string | undefined {
  if (!note || !isEn) return note;

  if (note === "Kondisi BENAR, jadi isi blok ini dijalankan.") {
    return "Condition is TRUE, so this block runs.";
  }
  if (note === "Kondisi SALAH, jadi isi blok ini dilewati.") {
    return "Condition is FALSE, so this block is skipped.";
  }
  if (note === "Semua kondisi di atas SALAH, jadi isi blok else dijalankan.") {
    return "All conditions above are FALSE, so the else block runs.";
  }
  if (note === "Kondisi masih BENAR, jadi isi loop dijalankan.") {
    return "Condition is still TRUE, so the loop body runs.";
  }
  if (note === "Kondisi sudah SALAH dari awal, jadi isi loop tidak dijalankan sama sekali.") {
    return "Condition is already FALSE at the start, so the loop body does not run at all.";
  }
  if (note === "Isi repeat langsung dijalankan (repeat selalu jalan minimal sekali).") {
    return "The repeat body runs immediately (always executes at least once).";
  }
  if (note === "Isi repeat dijalankan lagi.") {
    return "The repeat body runs again.";
  }
  if (note === "Kondisi until masih SALAH, jadi loop diulang lagi.") {
    return "The until condition is still FALSE, so the loop repeats.";
  }
  if (/^perulangan selesai$/i.test(note)) {
    return "Loop finished.";
  }
  if (/^masuk cabang if$/i.test(note)) {
    return "Entered if branch.";
  }
  if (/^masuk cabang else$/i.test(note)) {
    return "Entered else branch.";
  }

  let m = note.match(/^(.+?) = (.+?)\. Karena (.+?) ([≤≥]) (.+?), isi loop dijalankan\.$/);
  if (m) {
    return `${m[1]} = ${m[2]}. Since ${m[3]} ${m[4]} ${m[5]}, the loop body runs.`;
  }

  m = note.match(/^(.+?) ([><]) (.+?), jadi isi loop tidak dijalankan sama sekali\.$/);
  if (m) {
    return `${m[1]} ${m[2]} ${m[3]}, so the loop body does not run at all.`;
  }

  m = note.match(
    /^Nilai (.+?) berikutnya adalah (.+?), dan (.+?) ([><]) (.+?), jadi loop berhenti setelah (\d+) putaran\.$/
  );
  if (m) {
    const count = Number(m[6]);
    return `Next ${m[1]} is ${m[2]}, and ${m[3]} ${m[4]} ${m[5]}, so the loop stops after ${count} ${count === 1 ? "iteration" : "iterations"}.`;
  }

  m = note.match(/^Kondisi sekarang SALAH, jadi loop berhenti setelah (\d+) putaran\.$/);
  if (m) {
    const count = Number(m[1]);
    return `Condition is now FALSE, so the loop stops after ${count} ${count === 1 ? "iteration" : "iterations"}.`;
  }

  m = note.match(/^Kondisi until sudah BENAR, jadi loop berhenti setelah (\d+) putaran\.$/);
  if (m) {
    const count = Number(m[1]);
    return `The until condition is now TRUE, so the loop stops after ${count} ${count === 1 ? "iteration" : "iterations"}.`;
  }

  return note;
}

function parseForEndBound(
  headerLine: string,
  state: Record<string, string | null>
): string | null {
  const m = headerLine.match(/\b(?:to|downto)\s+(.+?)(?:\s+step\b|\s+do\b|$)/i);
  if (!m) return null;
  const rawExpr = m[1].trim();
  if (!rawExpr) return null;
  if (rawExpr in state && state[rawExpr] !== null) {
    return `${rawExpr} (${state[rawExpr]})`;
  }
  return substituteVars(rawExpr, state);
}

function formatStepEvaluation(
  step: TraceStep,
  prevState: Record<string, string | null>,
  sourceLine: string,
  isEn: boolean
): string {
  const localizedNote = localizeTraceNote(step.note, isEn);
  if (step.kind === "input") {
    if (step.changes.length === 0) return stripComment(sourceLine) || "input(...)";
    return step.changes.map((c) => `input(${c.name}) <- ${c.after ?? ""}`).join(", ");
  }
  if (step.kind === "assign") {
    const parsed = parseAssignLine(sourceLine);
    const target = parsed?.target ?? step.changes[0]?.name;
    const after = target ? step.state[target] : undefined;
    if (parsed) {
      const sub = substituteVars(parsed.expr, prevState);
      if (sub !== parsed.expr && sub !== after) {
        return `${parsed.target} <- ${sub} = ${after ?? "?"}`;
      }
      return `${parsed.target} <- ${after ?? parsed.expr}`;
    }
    return localizedNote ?? "assign";
  }
  if (step.kind === "output") {
    return `${stripComment(sourceLine) || "output(...)"} -> ${step.output ?? ""}`;
  }
  if (step.kind === "if" || step.kind === "loop-check") {
    const cond = parseConditionLine(sourceLine);
    const res = step.condition !== undefined ? (step.condition ? "true" : "false") : "";
    if (cond) {
      const sub = substituteVars(cond, prevState);
      return sub !== cond ? `${cond} (${sub} : ${res})` : `${cond} (${res})`;
    }
    return localizedNote ?? (res ? `${isEn ? "condition" : "kondisi"} : ${res}` : "if");
  }
  if (step.kind === "loop") {
    const frame = step.loops[step.loops.length - 1];
    const iterWord = isEn ? "iteration" : "iterasi";
    if (frame?.kind === "for") {
      const counterVar = frame.label.replace(/^for\s+/i, "").trim();
      const val = counterVar ? step.state[counterVar] : undefined;
      return val !== undefined && val !== null
        ? `${counterVar} <- ${val} (${iterWord} #${frame.iteration})`
        : `${frame.label} (${iterWord} #${frame.iteration})`;
    }
    if (localizedNote) return localizedNote;
    return frame ? `${frame.label} · ${iterWord} #${frame.iteration}` : "loop";
  }
  if (step.kind === "loop-end") {
    return localizedNote ?? (isEn ? "Loop finished" : "Kalang selesai");
  }
  return localizedNote ?? (stripComment(sourceLine) || step.kind);
}

function formatInlineCallout(
  step: TraceStep,
  prevState: Record<string, string | null>,
  sourceLine: string,
  isEn: boolean
): string {
  if (step.changes.length > 0) {
    const ch = step.changes[0];
    const fromStr = ch.before === null ? "∅" : ch.before;
    const toStr = ch.after === null ? "∅" : ch.after;
    return `${ch.name}: ${fromStr} -> ${toStr}`;
  }
  if (step.kind === "output") {
    return `stdout: ${step.output ?? ""}`;
  }
  if (step.condition !== undefined) {
    const cond = parseConditionLine(sourceLine);
    const sub = cond ? substituteVars(cond, prevState) : "";
    return sub ? `${sub} : ${step.condition}` : String(step.condition);
  }
  const localizedNote = localizeTraceNote(step.note, isEn);
  return localizedNote ? localizedNote.slice(0, 34) : `#${step.index + 1}`;
}

function highlightPseudocode(line: string): React.ReactNode {
  if (!line) return " ";
  return tokenizeLine(line).map((tok, idx) => {
    const st = TOKEN_STYLE[tok.type];
    return (
      <span
        key={idx}
        style={{
          color: st.color,
          fontWeight: st.fontWeight,
          fontStyle: st.fontStyle,
        }}
      >
        {tok.text}
      </span>
    );
  });
}

function kindBadgeInfo(step: TraceStep): { label: string; className: string } {
  const kind: TraceKind = step.kind;
  switch (kind) {
    case "input":
      return {
        label: "input",
        className:
          "border-sky-500/35 bg-sky-500/15 text-sky-700 dark:text-sky-300",
      };
    case "assign":
      return {
        label: "assign",
        className:
          "border-[var(--nc-emerald)]/40 bg-[var(--nc-emerald-tint)] text-[var(--nc-emerald-bright)]",
      };
    case "output":
      return {
        label: "output",
        className:
          "border-[var(--nc-medium)]/40 bg-[var(--nc-medium-bg)] text-[var(--nc-medium)]",
      };
    case "loop": {
      const top = step.loops[step.loops.length - 1];
      const lbl =
        top?.kind === "for"
          ? top.iteration === 1
            ? "for-init"
            : "for-step"
          : top?.kind === "while"
            ? "while"
            : "repeat";
      return {
        label: lbl,
        className:
          "border-[var(--nc-brand)]/40 bg-[var(--nc-brand-tint)] text-[var(--nc-brand)] dark:text-sky-300",
      };
    }
    case "loop-check":
      return {
        label: "until",
        className:
          "border-purple-500/40 bg-purple-500/15 text-purple-700 dark:text-purple-300",
      };
    case "loop-end":
      return {
        label: "loop-end",
        className:
          "border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] text-[var(--nc-fg-muted)]",
      };
    case "if":
    case "else":
      return {
        label: kind,
        className:
          "border-fuchsia-500/40 bg-fuchsia-500/15 text-fuchsia-700 dark:text-fuchsia-300",
      };
  }
}

function csvCell(value: string): string {
  if (/[",\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function resolveTypeForColumn(
  colName: string,
  kamus: InspectResult["kamus"]
): string {
  if (kamus.variables[colName]) return kamus.variables[colName];
  if (colName.includes(".")) {
    const parts = colName.split(".");
    let curType: string | undefined = kamus.variables[parts[0]];
    for (let i = 1; i < parts.length && curType; i++) {
      const resolved: string = kamus.aliases[curType] ?? curType;
      const structDef: Record<string, string> | undefined = kamus.structs[resolved];
      curType = structDef ? structDef[parts[i]] : undefined;
    }
    if (curType) return curType;
  }
  return "var";
}

function resolveSourceFromParams(
  params: URLSearchParams,
  locale: "id" | "en"
): TraceSourceState | null {
  const exampleParam = params.get("example");
  if (exampleParam) {
    const normalized = exampleParam.replace(/\.pseudo$/i, "").toLowerCase();
    const found = getLocalizedSandboxExamples(locale).find(
      (ex) =>
        ex.id.toLowerCase() === normalized ||
        ex.filename.toLowerCase() === exampleParam.toLowerCase()
    );
    if (found) {
      return {
        key: `example:${found.id}`,
        label: found.filename,
        code: found.code,
        stdin: found.defaultInput ?? (found.id === "faktor" ? "4" : ""),
      };
    }
  }

  const problemParam = params.get("problem");
  if (problemParam) {
    const prob = getLocalizedProblemById(problemParam, locale);
    if (prob) {
      return {
        key: `problem:${prob.id}`,
        label: `${prob.id} — ${prob.title}`,
        code: prob.solutionCode,
        stdin: prob.testCases[0]?.input ?? "",
      };
    }
  }
  return null;
}

export function TraceDebuggerView() {
  const searchParams = useSearchParams();
  const locale = useLocale();
  const isEn = locale === "en";
  const t = useT();
  const localeRef = useRef(locale);
  useEffect(() => {
    localeRef.current = locale;
  }, [locale]);

  const localizedExamples = useMemo(() => getLocalizedSandboxExamples(locale), [locale]);
  const localizedProblems = useMemo(() => getLocalizedProblems(locale), [locale]);

  const [source, setSource] = useState<TraceSourceState>({
    key: `example:${DEFAULT_EXAMPLE.id}`,
    label: DEFAULT_EXAMPLE.filename,
    code: DEFAULT_EXAMPLE.code,
    stdin: DEFAULT_STDIN,
  });
  const [stdinDraft, setStdinDraft] = useState<string>(DEFAULT_STDIN);
  const [runCounter, setRunCounter] = useState<number>(0);

  const [runData, setRunData] = useState<TraceRunData | null>(null);
  const [selectedRaw, setSelectedRaw] = useState<number>(0);
  const [playing, setPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<PlaybackSpeed>(1);
  const [filter, setFilter] = useState<TraceFilter>("all");
  const [mobileTab, setMobileTab] = useState<MobileTab>("table");
  const [customSource, setCustomSource] = useState<TraceSourceState | null>(null);

  const activeRowRef = useRef<HTMLTableRowElement | null>(null);
  const activeCodeLineRef = useRef<HTMLDivElement | null>(null);

  // Hydrate incoming query param (?example / ?problem) or sessionStorage handoff via queueMicrotask
  const queryKey = searchParams.toString();
  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      const fromUrl = resolveSourceFromParams(new URLSearchParams(queryKey), localeRef.current);
      if (fromUrl) {
        setSource(fromUrl);
        setStdinDraft(fromUrl.stdin);
        setSelectedRaw(0);
        setPlaying(false);
        return;
      }

      try {
        const raw = sessionStorage.getItem(TRACE_HANDOFF_KEY);
        if (raw) {
          sessionStorage.removeItem(TRACE_HANDOFF_KEY);
          let handoffCode = "";
          let handoffTitle = "sandbox.pseudo";
          let handoffInput = "";
          try {
            const parsed = JSON.parse(raw) as TraceHandoffPayload;
            handoffCode = typeof parsed.code === "string" ? parsed.code : "";
            handoffTitle = parsed.title?.trim() || "sandbox.pseudo";
            handoffInput = typeof parsed.input === "string" ? parsed.input : "";
          } catch {
            handoffCode = raw;
          }
          if (handoffCode.trim()) {
            const nextCustom: TraceSourceState = {
              key: "custom:handoff",
              label: handoffTitle,
              code: handoffCode,
              stdin: handoffInput,
            };
            setCustomSource(nextCustom);
            setSource(nextCustom);
            setStdinDraft(handoffInput);
            setSelectedRaw(0);
            setPlaying(false);
          }
        }
      } catch {
        // ignore storage errors
      }
    });
    return () => {
      cancelled = true;
    };
  }, [queryKey]);

  const currentRunKey = `${source.key}|${source.stdin}|${runCounter}`;
  const isExecuting = runData?.runKey !== currentRunKey;

  // Execute program asynchronously and record full ExecutionTrace
  useEffect(() => {
    let cancelled = false;
    runSingleCaseWithTrace(source.code, {
      id: "trace-debug",
      label: source.label,
      input: source.stdin,
      expected: "",
    }).then((res) => {
      if (cancelled) return;
      setRunData({
        runKey: currentRunKey,
        trace: res.trace,
        kamus: res.kamus,
        error: res.caseResult.error,
        errorLine: res.caseResult.errorLine,
        durationMs: res.caseResult.durationMs,
        actualOutput: res.caseResult.actualOutput,
      });
      setSelectedRaw(0);
      setPlaying(false);
    });
    return () => {
      cancelled = true;
    };
  }, [source.code, source.label, source.stdin, currentRunKey]);

  const steps = useMemo(() => runData?.trace?.steps ?? [], [runData]);
  const kamus = useMemo<InspectResult["kamus"]>(
    () =>
      runData?.kamus ?? {
        aliases: {},
        structs: {},
        constants: [],
        variables: {},
      },
    [runData]
  );

  const selectedIndex = Math.min(selectedRaw, Math.max(steps.length - 1, 0));
  const currentStep: TraceStep | null = steps[selectedIndex] ?? null;
  const sourceLines = useMemo(() => source.code.replace(/\r\n?/g, "\n").split("\n"), [source.code]);

  // Dynamic variable columns ordered by kamus declaration + any flattened struct fields observed in trace
  const columns = useMemo(() => {
    const cols: string[] = [];
    const seen = new Set<string>();
    for (const s of steps) {
      for (const key of Object.keys(s.state)) {
        if (!seen.has(key)) {
          seen.add(key);
          cols.push(key);
        }
      }
    }
    for (const varName of Object.keys(kamus.variables)) {
      const varType = kamus.variables[varName];
      const resolved = kamus.aliases[varType] ?? varType;
      const structDef = kamus.structs[resolved];
      if (structDef) {
        for (const field of Object.keys(structDef)) {
          const fq = `${varName}.${field}`;
          if (!seen.has(fq)) {
            seen.add(fq);
            cols.push(fq);
          }
        }
      } else if (!seen.has(varName)) {
        seen.add(varName);
        cols.push(varName);
      }
    }
    return cols;
  }, [steps, kamus]);

  // Counts for filter pills
  const mutationCount = useMemo(
    () => steps.filter((s) => s.changes.length > 0).length,
    [steps]
  );
  const outputCount = useMemo(
    () => steps.filter((s) => s.kind === "output").length,
    [steps]
  );

  const visibleSteps = useMemo(() => {
    if (filter === "mutations") return steps.filter((s) => s.changes.length > 0);
    if (filter === "output") return steps.filter((s) => s.kind === "output");
    return steps;
  }, [steps, filter]);

  // Max iteration observed per loopId (for smooth progress bars)
  const maxIterByLoopId = useMemo(() => {
    const map = new Map<number, number>();
    for (const s of steps) {
      for (const frame of s.loops) {
        const prev = map.get(frame.id) ?? 0;
        if (frame.iteration > prev) map.set(frame.id, frame.iteration);
      }
    }
    return map;
  }, [steps]);

  // Auto-playback interval
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      setSelectedRaw((cur) => {
        const nextIdx = visibleSteps.findIndex((s) => s.index > cur);
        if (nextIdx === -1) {
          setPlaying(false);
          return cur;
        }
        return visibleSteps[nextIdx].index;
      });
    }, SPEED_INTERVAL_MS[speed]);
    return () => clearInterval(timer);
  }, [playing, speed, visibleSteps]);

  // Auto-scroll active trace row & active source line into view
  useEffect(() => {
    activeRowRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    activeCodeLineRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [selectedIndex]);

  const jumpStep = useCallback(
    (dir: "first" | "prev" | "next" | "last") => {
      if (visibleSteps.length === 0) return;
      setPlaying(false);
      if (dir === "first") {
        setSelectedRaw(visibleSteps[0].index);
        return;
      }
      if (dir === "last") {
        setSelectedRaw(visibleSteps[visibleSteps.length - 1].index);
        return;
      }
      if (dir === "next") {
        const nextStep = visibleSteps.find((s) => s.index > selectedIndex);
        if (nextStep) setSelectedRaw(nextStep.index);
        return;
      }
      const prevStep = [...visibleSteps].reverse().find((s) => s.index < selectedIndex);
      if (prevStep) setSelectedRaw(prevStep.index);
    },
    [visibleSteps, selectedIndex]
  );

  const togglePlay = useCallback(() => {
    if (visibleSteps.length === 0) return;
    setPlaying((wasPlaying) => {
      if (!wasPlaying && selectedIndex >= visibleSteps[visibleSteps.length - 1].index) {
        setSelectedRaw(visibleSteps[0].index);
      }
      return !wasPlaying;
    });
  }, [visibleSteps, selectedIndex]);

  const cycleSpeed = useCallback(() => {
    setSpeed((prev) => (prev === 0.5 ? 1 : prev === 1 ? 2 : 0.5));
  }, []);

  // Keyboard playback controls (when not focused in an input/select)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        jumpStep("next");
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        jumpStep("prev");
      } else if (e.key === "Home") {
        e.preventDefault();
        jumpStep("first");
      } else if (e.key === "End") {
        e.preventDefault();
        jumpStep("last");
      } else if (e.key === " ") {
        e.preventDefault();
        togglePlay();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [jumpStep, togglePlay]);

  const handleSelectSource = (value: string) => {
    if (value === "custom:handoff" && customSource) {
      setSource(customSource);
      setStdinDraft(customSource.stdin);
      return;
    }
    if (value.startsWith("example:")) {
      const id = value.slice("example:".length);
      const ex = localizedExamples.find((item) => item.id === id);
      if (ex) {
        const nextStdin = ex.defaultInput ?? (ex.id === "faktor" ? "4" : "");
        setSource({
          key: `example:${ex.id}`,
          label: ex.filename,
          code: ex.code,
          stdin: nextStdin,
        });
        setStdinDraft(nextStdin);
      }
      return;
    }
    if (value.startsWith("problem:")) {
      const id = value.slice("problem:".length);
      const prob = getLocalizedProblemById(id, locale);
      if (prob) {
        const nextStdin = prob.testCases[0]?.input ?? "";
        setSource({
          key: `problem:${prob.id}`,
          label: `${prob.id} — ${prob.title}`,
          code: prob.solutionCode,
          stdin: nextStdin,
        });
        setStdinDraft(nextStdin);
      }
    }
  };

  const handleRerun = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSource((prev) => ({ ...prev, stdin: stdinDraft }));
    setRunCounter((c) => c + 1);
  };

  const handleExportCsv = useCallback(() => {
    const header = [
      locale === "en" ? "Step" : "Langkah",
      locale === "en" ? "Line" : "Baris",
      locale === "en" ? "Kind" : "Jenis",
      locale === "en" ? "Evaluation" : "Evaluasi",
      ...columns,
      "Output",
    ];
    const rows = steps.map((step, idx) => {
      const prev = idx > 0 ? steps[idx - 1].state : {};
      const srcLine = sourceLines[step.line - 1] ?? "";
      const evalText = formatStepEvaluation(step, prev, srcLine, isEn);
      const kindLbl = kindBadgeInfo(step).label;
      return [
        String(step.index + 1),
        String(step.line),
        kindLbl,
        evalText,
        ...columns.map((c) => {
          const val = step.state[c];
          return val === null || val === undefined ? "UNINITIALIZED" : val;
        }),
        step.output ?? "",
      ]
        .map(csvCell)
        .join(",");
    });
    const csv = [header.map(csvCell).join(","), ...rows].join("\n");
    const progName = (extractProgramName(source.code) ?? "trace").toLowerCase();
    downloadTextFile(csv, `trace-${progName}.csv`);
  }, [steps, columns, sourceLines, source.code, locale, isEn]);

  const activeLoops = useMemo(() => currentStep?.loops ?? [], [currentStep]);
  const innermostLoop = activeLoops[activeLoops.length - 1] ?? null;
  const changedNow = useMemo(
    () => new Map((currentStep?.changes ?? []).map((c) => [c.name, c])),
    [currentStep]
  );

  // Track which variables are currently UNINITIALIZED in the active snapshot
  const uninitializedCount = useMemo(() => {
    if (!currentStep) return columns.length;
    return columns.filter((col) => {
      const v = currentStep.state[col];
      return v === null || v === undefined;
    }).length;
  }, [columns, currentStep]);

  const activeStepPrevState = useMemo(
    () => (currentStep && currentStep.index > 0 ? steps[currentStep.index - 1]?.state ?? {} : {}),
    [currentStep, steps]
  );

  // Determine first step index where each variable was initialized (for Kamus slot subtitle)
  const firstWriteStepByVar = useMemo(() => {
    const map = new Map<string, { stepNum: number; line: number; kind: TraceKind }>();
    for (const s of steps) {
      for (const ch of s.changes) {
        if (!map.has(ch.name) && ch.after !== null) {
          map.set(ch.name, { stepNum: s.index + 1, line: s.line, kind: s.kind });
        }
      }
    }
    return map;
  }, [steps]);

  // Loop counter variable names currently active
  const activeLoopCounterVars = useMemo(() => {
    const set = new Set<string>();
    for (const f of activeLoops) {
      if (f.kind === "for") {
        const v = f.label.replace(/^for\s+/i, "").trim();
        if (v) set.add(v);
      }
    }
    return set;
  }, [activeLoops]);

  const exportCsvCta = (
    <button
      type="button"
      onClick={handleExportCsv}
      disabled={steps.length === 0}
      className="nc-press inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-[var(--nc-brand)] px-3 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[var(--nc-brand-hover)] disabled:cursor-not-allowed disabled:opacity-50"
    >
      <Download className="h-3.5 w-3.5" />
      <span>{t.trace.actions.exportCsv}</span>
    </button>
  );

  const codePointerCard = (
    <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] shadow-xs">
      <div className="flex items-center justify-between gap-2 border-b border-[var(--nc-border-subtle)] bg-[var(--nc-bg-panel)] px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <Code2 className="h-4 w-4 text-[var(--nc-brand)] dark:text-[#5eead4]" />
          <h2 className="text-xs font-bold text-[var(--nc-fg)]">
            {locale === "en" ? "Source Code & Execution Pointer" : "Kode Sumber & Pointer Eksekusi"}
          </h2>
        </div>
        {currentStep ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--nc-emerald)]/40 bg-[var(--nc-emerald-tint)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--nc-emerald-bright)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--nc-emerald)]" />
            <span>
              {t.trace.badges.line} {String(currentStep.line).padStart(2, "0")}{" "}
              {locale === "en" ? "Active" : "Aktif"}
            </span>
          </span>
        ) : null}
      </div>

      <div className="min-h-0 flex-1 overflow-auto py-2 font-mono text-[12.5px] leading-6">
        {sourceLines.map((lineText, idx) => {
          const lineNum = idx + 1;
          const isCurrent = currentStep?.line === lineNum;
          const isLoopHeader =
            !isCurrent && innermostLoop !== null && innermostLoop.line === lineNum;
          const callout =
            isCurrent && currentStep
              ? formatInlineCallout(currentStep, activeStepPrevState, lineText, isEn)
              : null;

          return (
            <div
              key={lineNum}
              ref={isCurrent ? activeCodeLineRef : undefined}
              className={cn(
                "flex items-center justify-between gap-3 px-3 py-0.5 transition-colors",
                isCurrent
                  ? "nc-step-current border-l-2 border-[var(--nc-emerald)] bg-[var(--nc-emerald-tint)]"
                  : isLoopHeader
                    ? "border-l-2 border-[var(--nc-brand)]/60 bg-[var(--nc-brand-tint)]/40"
                    : "border-l-2 border-transparent hover:bg-[var(--nc-bg-interactive)]/40"
              )}
            >
              <div className="flex min-w-0 items-baseline gap-3">
                <span
                  className={cn(
                    "w-6 shrink-0 select-none text-right text-[11px] tabular-nums",
                    isCurrent
                      ? "font-bold text-[var(--nc-emerald-bright)]"
                      : "text-[var(--nc-fg-muted)]/70"
                  )}
                >
                  {String(lineNum).padStart(2, "0")}
                </span>
                <code className="whitespace-pre">{highlightPseudocode(lineText)}</code>
              </div>

              {callout ? (
                <span
                  key={selectedIndex}
                  className="nc-tab-panel-enter shrink-0 rounded-md border border-[var(--nc-emerald)]/40 bg-[var(--nc-bg-elevated-0)]/90 px-2 py-0.5 text-[10px] font-semibold text-[var(--nc-emerald-bright)]"
                >
                  {callout}
                </span>
              ) : isLoopHeader && innermostLoop ? (
                <span className="shrink-0 rounded-md border border-[var(--nc-brand)]/40 bg-[var(--nc-brand-tint)] px-2 py-0.5 text-[10px] font-semibold text-[var(--nc-brand)] dark:text-sky-300">
                  {innermostLoop.label} · #{innermostLoop.iteration}
                </span>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );

  const loopFrameCard = (
    <section className="shrink-0 overflow-hidden rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] shadow-xs">
      <div className="flex items-center justify-between gap-2 border-b border-[var(--nc-border-subtle)] bg-[var(--nc-bg-panel)] px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-[var(--nc-brand)] dark:text-[#5eead4]" />
          <h2 className="text-xs font-bold text-[var(--nc-fg)]">
            TraceLoopFrame · {locale === "en" ? "Active Loop" : "Kalang Aktif"}
          </h2>
        </div>
        {innermostLoop ? (
          <span className="rounded-md border border-[var(--nc-brand)]/40 bg-[var(--nc-brand-tint)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--nc-brand)] dark:text-[#5eead4]">
            {t.trace.badges.loopIter} #{innermostLoop.iteration}
            {maxIterByLoopId.get(innermostLoop.id)
              ? ` / ${maxIterByLoopId.get(innermostLoop.id)}`
              : ""}
          </span>
        ) : (
          <span className="rounded-md border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--nc-fg-muted)]">
            0 {locale === "en" ? "active" : "aktif"}
          </span>
        )}
      </div>

      <div className="space-y-2.5 p-3.5">
        {activeLoops.length === 0 ? (
          <p className="rounded-lg border border-dashed border-[var(--nc-border)] bg-[var(--nc-bg-interactive)]/40 px-3 py-4 text-center text-xs text-[var(--nc-fg-muted)]">
            {locale === "en"
              ? "No active loop on this step."
              : "Tidak ada kalang aktif pada langkah ini."}
          </p>
        ) : (
          activeLoops.map((frame, idx) => {
            const totalIters = Math.max(1, maxIterByLoopId.get(frame.id) ?? frame.iteration);
            const pct = Math.min(100, Math.round((frame.iteration / totalIters) * 100));
            const headerLine = stripComment(sourceLines[frame.line - 1] ?? frame.label);
            const counterVar =
              frame.kind === "for" ? frame.label.replace(/^for\s+/i, "").trim() : null;
            const counterVal =
              counterVar && currentStep ? currentStep.state[counterVar] : undefined;
            const endBound =
              frame.kind === "for" && currentStep
                ? parseForEndBound(headerLine, currentStep.state)
                : null;

            return (
              <div
                key={`${frame.id}-${idx}`}
                className="space-y-2 rounded-xl border border-[var(--nc-brand)]/35 bg-[var(--nc-bg-panel)] p-3"
              >
                <div className="flex items-center justify-between gap-2 font-mono text-xs">
                  <code className="truncate font-semibold text-[var(--nc-fg)]">{headerLine}</code>
                  <span className="shrink-0 text-[11px] font-semibold text-[var(--nc-emerald-bright)]">
                    {t.trace.badges.line} {String(frame.line).padStart(2, "0")}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 font-mono">
                  <div className="rounded-lg border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] px-2.5 py-1.5">
                    <div className="text-[10px] text-[var(--nc-fg-muted)]">
                      {counterVar
                        ? isEn
                          ? `Counter ${counterVar}`
                          : `Pencacah ${counterVar}`
                        : isEn
                          ? "Loop Kind"
                          : "Jenis Kalang"}
                    </div>
                    <div className="mt-0.5 text-sm font-bold text-sky-600 dark:text-sky-300">
                      {counterVar ? (counterVal ?? "-") : frame.kind}
                    </div>
                  </div>
                  <div className="rounded-lg border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] px-2.5 py-1.5">
                    <div className="text-[10px] text-[var(--nc-fg-muted)]">
                      {endBound
                        ? isEn
                          ? "End Bound"
                          : "Batas Akhir"
                        : t.trace.badges.loopIter}
                    </div>
                    <div className="mt-0.5 truncate text-sm font-bold text-[var(--nc-fg)]">
                      {endBound ?? `#${frame.iteration} / ${totalIters}`}
                    </div>
                  </div>
                  <div className="rounded-lg border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] px-2.5 py-1.5">
                    <div className="text-[10px] text-[var(--nc-fg-muted)]">
                      {endBound
                        ? t.trace.badges.loopIter
                        : isEn
                          ? "Depth"
                          : "Kedalaman"}
                    </div>
                    <div className="mt-0.5 text-sm font-bold text-[var(--nc-emerald-bright)]">
                      {endBound ? `#${frame.iteration} / ${totalIters}` : `L${idx + 1} · ${pct}%`}
                    </div>
                  </div>
                </div>

                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--nc-bg-interactive)]">
                  <div
                    className="h-full rounded-full bg-[var(--nc-emerald)] transition-[width] duration-300 ease-out"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );

  const traceTableCard = (
    <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--nc-border-subtle)] bg-[var(--nc-bg-panel)] px-3.5 py-2">
        <div className="flex items-center gap-2">
          <Table2 className="h-4 w-4 text-[var(--nc-brand)] dark:text-[#5eead4]" />
          <h2 className="text-xs font-bold text-[var(--nc-fg)]">{t.trace.title}</h2>
          {runData && !runData.error ? (
            <span className="hidden rounded-md bg-[var(--nc-bg-interactive)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--nc-fg-muted)] sm:inline">
              {runData.durationMs}ms
            </span>
          ) : null}
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1">
          {(
            [
              {
                id: "all",
                label: `${t.common.all} (${steps.length})`,
              },
              {
                id: "mutations",
                label: `${locale === "en" ? "Mutations Only" : "Mutasi Saja"} (${mutationCount})`,
              },
              {
                id: "output",
                label: `Output (${outputCount})`,
              },
            ] as Array<{ id: TraceFilter; label: string }>
          ).map((pill) => (
            <button
              key={pill.id}
              type="button"
              onClick={() => setFilter(pill.id)}
              className={cn(
                "nc-press cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors",
                filter === pill.id
                  ? "bg-[var(--nc-brand)] text-white"
                  : "border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] text-[var(--nc-fg-muted)] hover:text-[var(--nc-fg)]"
              )}
            >
              {pill.label}
            </button>
          ))}
        </div>
      </div>

      {runData?.error ? (
        <div className="m-3 rounded-xl border border-[var(--nc-hard)]/40 bg-[var(--nc-hard-bg)] p-3 font-mono text-xs text-[var(--nc-hard)]">
          <div className="flex items-center gap-2 font-bold">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>
              {runData.errorLine ? `${isEn ? "Line" : "Baris"} ${runData.errorLine}: ` : ""}
              {runData.error}
            </span>
          </div>
          <p className="mt-1 text-[11px] opacity-85">
            {locale === "en"
              ? "Adjust stdin above and click Re-run if the program expects additional input."
              : "Periksa input stdin di atas lalu klik Jalankan Ulang bila program memerlukan masukan tambahan."}
          </p>
        </div>
      ) : null}

      <div className="min-h-0 flex-1 overflow-auto">
        {visibleSteps.length === 0 ? (
          <div className="flex h-full min-h-[160px] flex-col items-center justify-center p-6 text-center text-xs text-[var(--nc-fg-muted)]">
            <p className="font-semibold text-[var(--nc-fg)]">{t.trace.emptyTitle}</p>
            <p className="mt-1 max-w-sm">{t.trace.emptyDesc}</p>
          </div>
        ) : (
          <table className="w-full border-collapse text-left font-mono text-[12px]">
            <thead className="sticky top-0 z-10 border-b border-[var(--nc-border-subtle)] bg-[var(--nc-bg-panel)] text-[11px] text-[var(--nc-fg-muted)]">
              <tr>
                <th className="whitespace-nowrap px-3 py-2 font-semibold">
                  {locale === "en" ? "Step" : "Langkah"}
                </th>
                <th className="whitespace-nowrap px-2.5 py-2 font-semibold">
                  {t.trace.columns.line}
                </th>
                <th className="whitespace-nowrap px-2.5 py-2 font-semibold">
                  {locale === "en" ? "Kind" : "Jenis"}
                </th>
                <th className="whitespace-nowrap px-3 py-2 font-semibold">
                  {locale === "en" ? "Evaluation / Operation" : "Evaluasi / Operasi"}
                </th>
                {columns.map((col) => (
                  <th key={col} className="whitespace-nowrap px-2.5 py-2 text-center font-semibold">
                    {col}
                  </th>
                ))}
                <th className="whitespace-nowrap px-3 py-2 text-right font-semibold">
                  {t.trace.columns.output}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--nc-border-subtle)]/70">
              {visibleSteps.map((step) => {
                const isSelected = step.index === selectedIndex;
                const prev = step.index > 0 ? steps[step.index - 1]?.state ?? {} : {};
                const srcLine = sourceLines[step.line - 1] ?? "";
                const evalText = formatStepEvaluation(step, prev, srcLine, isEn);
                const badge = kindBadgeInfo(step);
                const stepChanged = new Map(step.changes.map((c) => [c.name, c]));

                return (
                  <tr
                    key={step.index}
                    ref={isSelected ? activeRowRef : undefined}
                    onClick={() => {
                      setPlaying(false);
                      setSelectedRaw(step.index);
                    }}
                    className={cn(
                      "cursor-pointer transition-colors",
                      isSelected
                        ? "nc-step-current bg-[var(--nc-emerald-tint)] text-[var(--nc-fg)]"
                        : "text-[var(--nc-fg-secondary)] hover:bg-[var(--nc-bg-interactive)]/60"
                    )}
                  >
                    <td
                      className={cn(
                        "whitespace-nowrap px-3 py-2 font-bold tabular-nums",
                        isSelected ? "text-[var(--nc-emerald-bright)]" : "text-[var(--nc-fg)]"
                      )}
                    >
                      #{step.index + 1}
                    </td>
                    <td className="whitespace-nowrap px-2.5 py-2 tabular-nums text-[var(--nc-fg-muted)]">
                      {String(step.line).padStart(2, "0")}
                    </td>
                    <td className="whitespace-nowrap px-2.5 py-2">
                      <span
                        className={cn(
                          "inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-semibold",
                          badge.className
                        )}
                      >
                        {badge.label}
                      </span>
                    </td>
                    <td
                      className={cn(
                        "max-w-[260px] truncate px-3 py-2",
                        isSelected ? "font-semibold text-[var(--nc-fg)]" : ""
                      )}
                      title={evalText}
                    >
                      {evalText}
                    </td>
                    {columns.map((col) => {
                      const val = step.state[col];
                      const ch = stepChanged.get(col);
                      const delta = ch ? numericDelta(ch.before, ch.after) : null;
                      return (
                        <td key={col} className="whitespace-nowrap px-2.5 py-2 text-center tabular-nums">
                          {ch ? (
                            <span
                              key={`${step.index}-${col}-${isSelected ? selectedIndex : "row"}`}
                              className={cn(
                                "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold",
                                isSelected
                                  ? "nc-trace-mutate-flash bg-[var(--nc-emerald)] text-[#041718]"
                                  : "border border-[var(--nc-emerald)]/40 bg-[var(--nc-emerald-tint)] text-[var(--nc-emerald-bright)]"
                              )}
                            >
                              <span>{val ?? "-"}</span>
                              {delta ? <span className="text-[10px] opacity-90">{delta}</span> : null}
                            </span>
                          ) : val !== null && val !== undefined ? (
                            <span className="text-[var(--nc-fg-secondary)]">{val}</span>
                          ) : (
                            <span className="text-[var(--nc-fg-muted)]/50">-</span>
                          )}
                        </td>
                      );
                    })}
                    <td className="whitespace-nowrap px-3 py-2 text-right font-bold text-[var(--nc-medium)]">
                      {step.output !== undefined ? step.output : (
                        <span className="font-normal text-[var(--nc-fg-muted)]/40">-</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );

  const kamusSnapshotCard = (
    <section className="shrink-0 overflow-hidden rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--nc-border-subtle)] bg-[var(--nc-bg-panel)] px-3.5 py-2.5">
        <div className="flex items-center gap-2">
          <Database className="h-4 w-4 text-sky-500 dark:text-[#5eead4]" />
          <h2 className="text-xs font-bold text-[var(--nc-fg)]">
            {locale === "en"
              ? `Kamus Memory Slot Snapshot (Step #${currentStep ? currentStep.index + 1 : 0})`
              : `Snapshot Slot Memori Kamus (Langkah #${currentStep ? currentStep.index + 1 : 0})`}
          </h2>
        </div>

        {uninitializedCount > 0 ? (
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--nc-medium)]/40 bg-[var(--nc-medium-bg)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--nc-medium)]">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
            <span>
              {uninitializedCount}{" "}
              {isEn
                ? uninitializedCount === 1
                  ? "UNINITIALIZED Slot"
                  : "UNINITIALIZED Slots"
                : "Slot UNINITIALIZED"}
            </span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--nc-emerald)]/35 bg-[var(--nc-emerald-tint)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--nc-emerald-bright)]">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            <span>{locale === "en" ? "All Initialized" : "Semua Terinisialisasi"}</span>
          </span>
        )}
      </div>

      <div className="max-h-[260px] overflow-y-auto p-3.5">
        {columns.length === 0 ? (
          <p className="text-center text-xs text-[var(--nc-fg-muted)]">
            {locale === "en"
              ? "No variables declared in Kamus."
              : "Tidak ada variabel yang dideklarasikan di Kamus."}
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {columns.map((col) => {
              const varType = resolveTypeForColumn(col, kamus);
              const val = currentStep ? currentStep.state[col] : null;
              const ch = changedNow.get(col);
              const isUninitialized = val === null || val === undefined;
              const isLoopCounter = activeLoopCounterVars.has(col);
              const firstWrite = firstWriteStepByVar.get(col);

              return (
                <div
                  key={`${col}-${ch ? selectedIndex : "steady"}`}
                  className={cn(
                    "rounded-xl border p-3 transition-colors",
                    ch
                      ? "nc-trace-mutate-flash border-[var(--nc-emerald)]/55 bg-[var(--nc-emerald-tint)]"
                      : isUninitialized
                        ? "border-[var(--nc-medium)]/50 bg-[var(--nc-medium-bg)]"
                        : "border-[var(--nc-border-subtle)] bg-[var(--nc-bg-panel)]"
                  )}
                >
                  <div className="flex items-center justify-between gap-2 font-mono text-xs">
                    <span className="truncate">
                      <strong className="text-[var(--nc-fg)]">{col}</strong>
                      <span className="text-[var(--nc-fg-muted)]"> : </span>
                      <span className="text-teal-600 dark:text-teal-300">{varType}</span>
                    </span>

                    {ch ? (
                      <span className="shrink-0 rounded-md border border-[var(--nc-emerald)]/45 bg-[var(--nc-bg-elevated-0)]/80 px-2 py-0.5 text-[10px] font-bold text-[var(--nc-emerald-bright)]">
                        {locale === "en" ? "MUTATED" : "DIMUTASI"}: {ch.before ?? "∅"} -&gt;{" "}
                        {ch.after ?? "∅"}
                      </span>
                    ) : isUninitialized ? (
                      <span className="shrink-0 rounded-md border border-[var(--nc-medium)]/45 bg-[var(--nc-bg-elevated-0)]/70 px-2 py-0.5 text-[10px] font-bold text-[var(--nc-medium)]">
                        {locale === "en" ? "Uninitialized" : "Belum Diisi"}
                      </span>
                    ) : isLoopCounter ? (
                      <span className="shrink-0 rounded-md border border-[var(--nc-brand)]/40 bg-[var(--nc-brand-tint)] px-2 py-0.5 text-[10px] font-semibold text-[var(--nc-brand)] dark:text-sky-300">
                        {locale === "en" ? "Loop Counter" : "Pencacah Kalang"}
                      </span>
                    ) : (
                      <span className="shrink-0 rounded-md border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] px-2 py-0.5 text-[10px] font-medium text-[var(--nc-fg-muted)]">
                        {firstWrite?.kind === "input"
                          ? locale === "en"
                            ? "Set · Stdin"
                            : "Terisi · Stdin"
                          : locale === "en"
                            ? "Set"
                            : "Terisi"}
                      </span>
                    )}
                  </div>

                  <div className="mt-2 font-mono text-base font-bold">
                    {isUninitialized ? (
                      <span className="text-[var(--nc-medium)]">UNINITIALIZED</span>
                    ) : (
                      <span
                        className={cn(
                          ch
                            ? "text-[var(--nc-emerald-bright)]"
                            : isLoopCounter
                              ? "text-sky-600 dark:text-sky-300"
                              : "text-[var(--nc-fg)]"
                        )}
                      >
                        {val}
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-[11px] text-[var(--nc-fg-muted)]">
                    {ch && currentStep
                      ? `${t.trace.badges.line} ${String(currentStep.line).padStart(2, "0")}: ${stripComment(
                          sourceLines[currentStep.line - 1] ?? ""
                        )}`
                      : isUninitialized
                        ? locale === "en"
                          ? "Active sentinel: reading before assignment triggers RuntimeError."
                          : "Sentinel aktif: baca sebelum assignment memicu error."
                        : firstWrite
                          ? locale === "en"
                            ? `Initialized at Step #${firstWrite.stepNum} (Line ${String(firstWrite.line).padStart(2, "0")})`
                            : `Diisi pada Langkah #${firstWrite.stepNum} (Baris ${String(firstWrite.line).padStart(2, "0")})`
                          : ""}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );

  return (
    <AppShell activeNav="trace" fullHeight ctaSlot={exportCsvCta}>
      <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-hidden bg-[var(--nc-bg-canvas)] p-2.5 sm:p-3">
        {/* Top Playback Control Bar (matches nc-07-trace-debugger.png) */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-panel)] px-3 py-2">
          {/* Left: Program Selector + Stdin Input */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex items-center">
              <FileCode2 className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[var(--nc-brand)] dark:text-[#5eead4]" />
              <select
                aria-label={locale === "en" ? "Select program to trace" : "Pilih program untuk trace"}
                value={source.key}
                onChange={(e) => handleSelectSource(e.target.value)}
                className="h-8 max-w-[230px] cursor-pointer rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-card)] pl-8 pr-6 font-mono text-xs font-semibold text-[var(--nc-fg)] outline-none focus:border-[var(--nc-brand)]"
              >
                {customSource ? (
                  <optgroup label={locale === "en" ? "From Sandbox" : "Dari Sandbox"}>
                    <option value={customSource.key}>{customSource.label}</option>
                  </optgroup>
                ) : null}
                <optgroup
                  label={
                    isEn
                      ? `Sandbox Examples (${localizedExamples.length})`
                      : `Contoh Sandbox (${localizedExamples.length})`
                  }
                >
                  {localizedExamples.map((ex) => (
                    <option key={ex.id} value={`example:${ex.id}`}>
                      {ex.filename} · {ex.title} ({ex.weekBadge})
                    </option>
                  ))}
                </optgroup>
                <optgroup
                  label={
                    isEn
                      ? `Practice Problems (${localizedProblems.length})`
                      : `Soal Latihan (${localizedProblems.length})`
                  }
                >
                  {localizedProblems.map((p) => (
                    <option key={p.id} value={`problem:${p.id}`}>
                      {p.id} · {p.title}
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>

            <form onSubmit={handleRerun} className="flex items-center gap-1.5">
              <label className="flex h-8 items-center gap-1.5 rounded-lg border border-sky-500/35 bg-sky-500/10 px-2.5 font-mono text-xs text-sky-700 dark:text-sky-300">
                <span className="font-semibold">stdin:</span>
                <input
                  type="text"
                  value={stdinDraft}
                  onChange={(e) => setStdinDraft(e.target.value)}
                  placeholder="4"
                  className="w-24 bg-transparent font-mono text-xs font-semibold text-[var(--nc-fg)] outline-none placeholder:text-[var(--nc-fg-muted)] sm:w-28"
                />
              </label>
              <button
                type="submit"
                className="nc-press inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] px-2.5 text-xs font-semibold text-[var(--nc-fg)] transition-colors hover:border-[var(--nc-brand)]"
              >
                {isExecuting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--nc-brand)] dark:text-[#5eead4]" />
                ) : (
                  <RefreshCw className="h-3.5 w-3.5 text-[var(--nc-brand)] dark:text-[#5eead4]" />
                )}
                <span className="hidden sm:inline">
                  {locale === "en" ? "Re-run" : "Jalankan Ulang"}
                </span>
              </button>
            </form>
          </div>

          {/* Center: Transport Buttons + Step Counter Pill */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => jumpStep("first")}
              disabled={steps.length === 0}
              title={t.trace.controls.firstStep}
              className="nc-press inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] px-2 text-xs font-medium text-[var(--nc-fg-secondary)] transition-colors hover:border-[var(--nc-border-strong)] hover:text-[var(--nc-fg)] disabled:opacity-40"
            >
              <ChevronsLeft className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">{locale === "en" ? "First" : "Awal"}</span>
            </button>
            <button
              type="button"
              onClick={() => jumpStep("prev")}
              disabled={steps.length === 0}
              title={t.trace.controls.prevStep}
              className="nc-press inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] px-2 text-xs font-medium text-[var(--nc-fg-secondary)] transition-colors hover:border-[var(--nc-border-strong)] hover:text-[var(--nc-fg)] disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">{locale === "en" ? "Prev" : "Mundur"}</span>
            </button>
            <button
              type="button"
              onClick={togglePlay}
              disabled={steps.length === 0}
              className="nc-press inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-[var(--nc-brand)] px-3 text-xs font-semibold text-white transition-colors hover:bg-[var(--nc-brand-hover)] disabled:opacity-40"
            >
              {playing ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  <span>{t.trace.controls.pause}</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  <span>{locale === "en" ? "Play" : "Main"}</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => jumpStep("next")}
              disabled={steps.length === 0}
              title={t.trace.controls.nextStep}
              className="nc-press inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] px-2 text-xs font-medium text-[var(--nc-fg-secondary)] transition-colors hover:border-[var(--nc-border-strong)] hover:text-[var(--nc-fg)] disabled:opacity-40"
            >
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">{locale === "en" ? "Next" : "Maju"}</span>
            </button>
            <button
              type="button"
              onClick={() => jumpStep("last")}
              disabled={steps.length === 0}
              title={t.trace.controls.lastStep}
              className="nc-press inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] px-2 text-xs font-medium text-[var(--nc-fg-secondary)] transition-colors hover:border-[var(--nc-border-strong)] hover:text-[var(--nc-fg)] disabled:opacity-40"
            >
              <ChevronsRight className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">{locale === "en" ? "Last" : "Akhir"}</span>
            </button>

            <span className="inline-flex h-8 items-center rounded-lg border border-[var(--nc-brand)]/40 bg-[var(--nc-brand-tint)] px-2.5 font-mono text-xs font-semibold tabular-nums text-[var(--nc-brand)] dark:text-[#5eead4]">
              {t.trace.badges.step} {steps.length > 0 ? selectedIndex + 1 : 0} / {steps.length}
              {innermostLoop ? (
                <span className="hidden sm:inline">
                  {" "}
                  · {t.trace.badges.loopIter} #{innermostLoop.iteration}
                </span>
              ) : null}
            </span>
          </div>

          {/* Right: Speed Toggle + Max Steps Badge */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={cycleSpeed}
              title={t.trace.controls.speed}
              className="nc-press inline-flex h-8 cursor-pointer items-center gap-1 rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] px-2.5 font-mono text-xs font-bold text-[var(--nc-fg)] transition-colors hover:border-[var(--nc-brand)]"
            >
              <Gauge className="h-3.5 w-3.5 text-[var(--nc-fg-muted)]" />
              <span>{speed.toFixed(1)}x</span>
            </button>

            <span
              title={runData?.trace?.truncated ? t.trace.badges.truncated : undefined}
              className={cn(
                "hidden h-8 items-center gap-1.5 rounded-lg border px-2.5 font-mono text-[11px] font-semibold md:inline-flex",
                runData?.trace?.truncated
                  ? "border-[var(--nc-medium)]/45 bg-[var(--nc-medium-bg)] text-[var(--nc-medium)]"
                  : "border-[var(--nc-border)] bg-[var(--nc-bg-card)] text-[var(--nc-fg-muted)]"
              )}
            >
              <ShieldCheck className="h-3.5 w-3.5 text-[var(--nc-emerald)]" />
              <span>
                {locale === "en" ? "Max 3,000 steps" : "Maks 3.000 langkah"}
              </span>
            </span>
          </div>
        </div>

        {/* Mobile Segmented Switcher + Active Mutation Banner (matches nc-m07-trace-cheatsheet-mobile.png) */}
        <div className="space-y-2 lg:hidden">
          <div className="grid grid-cols-3 gap-1 rounded-xl border border-[var(--nc-border)] bg-[var(--nc-bg-panel)] p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setMobileTab("table")}
              className={cn(
                "cursor-pointer rounded-lg py-1.5 transition-colors",
                mobileTab === "table"
                  ? "bg-[var(--nc-brand)] text-white"
                  : "text-[var(--nc-fg-muted)]"
              )}
            >
              {locale === "en" ? "Trace Table" : "Tabel Trace"}
            </button>
            <button
              type="button"
              onClick={() => setMobileTab("kamus")}
              className={cn(
                "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-lg py-1.5 transition-colors",
                mobileTab === "kamus"
                  ? "bg-[var(--nc-brand)] text-white"
                  : "text-[var(--nc-fg-muted)]"
              )}
            >
              {uninitializedCount > 0 ? (
                <span className="h-2 w-2 rounded-full bg-[var(--nc-medium)]" />
              ) : null}
              <span>Kamus</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileTab("code")}
              className={cn(
                "cursor-pointer rounded-lg py-1.5 transition-colors",
                mobileTab === "code"
                  ? "bg-[var(--nc-brand)] text-white"
                  : "text-[var(--nc-fg-muted)]"
              )}
            >
              {locale === "en" ? "Source" : "Kode"}
            </button>
          </div>

          {currentStep ? (
            <div className="rounded-xl border border-[var(--nc-brand)]/40 bg-[var(--nc-brand-tint)]/70 px-3 py-2 font-mono text-xs">
              <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-[var(--nc-brand)] dark:text-sky-300">
                <span className="inline-flex items-center gap-1">
                  <Zap className="h-3.5 w-3.5" />
                  <span>{locale === "en" ? "Active Step" : "Mutasi Aktif"}</span>
                </span>
                {innermostLoop ? (
                  <span className="truncate">{innermostLoop.label}</span>
                ) : null}
              </div>
              <div className="mt-1 truncate font-semibold text-[var(--nc-emerald-bright)]">
                {t.trace.badges.line} {String(currentStep.line).padStart(2, "0")}:{" "}
                {formatStepEvaluation(
                  currentStep,
                  activeStepPrevState,
                  sourceLines[currentStep.line - 1] ?? "",
                  isEn
                )}
              </div>
            </div>
          ) : null}
        </div>

        {/* Desktop 2-Column Debugger Workspace (lg+) */}
        <div className="hidden min-h-0 flex-1 gap-3 overflow-hidden lg:flex">
          {/* Left Column: Source Code Pointer + TraceLoopFrame */}
          <div className="flex min-h-0 w-[40%] shrink-0 flex-col gap-3 xl:w-[38%]">
            {codePointerCard}
            {loopFrameCard}
          </div>

          {/* Right Column: Trace Table + Kamus Memory Snapshot */}
          <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-3">
            {traceTableCard}
            {kamusSnapshotCard}
          </div>
        </div>

        {/* Mobile Stacked Content (< lg) */}
        <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto lg:hidden">
          {mobileTab === "table" ? (
            <>
              <div className="flex min-h-[260px] flex-1 flex-col">{traceTableCard}</div>
              {kamusSnapshotCard}
            </>
          ) : mobileTab === "kamus" ? (
            <>
              {kamusSnapshotCard}
              {loopFrameCard}
            </>
          ) : (
            <>
              <div className="flex min-h-[260px] flex-1 flex-col">{codePointerCard}</div>
              {loopFrameCard}
            </>
          )}

          {/* Mobile Cheatsheet Reminder Card (matches nc-m07-trace-cheatsheet-mobile.png) */}
          <Link
            href="/docs"
            className="flex items-start justify-between gap-3 rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] p-3 transition-colors hover:border-[var(--nc-brand)]"
          >
            <div>
              <div className="text-xs font-bold text-[var(--nc-medium)]">
                {locale === "en"
                  ? "Cheatsheet · Kamus Initialization Rule"
                  : "Cheatsheet · Aturan Inisialisasi Kamus"}
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-[var(--nc-fg-muted)]">
                {locale === "en"
                  ? "Variables marked UNINITIALIZED must be assigned via <- or input() before reading to avoid RuntimeError."
                  : "Variabel Kamus bertanda UNINITIALIZED wajib diisi via <- atau input() sebelum dibaca agar bebas RuntimeError."}
              </p>
            </div>
            <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-[var(--nc-brand)] dark:text-[#5eead4]" />
          </Link>
        </div>
      </div>
    </AppShell>
  );
}
