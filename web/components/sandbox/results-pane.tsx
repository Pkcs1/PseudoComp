"use client";

import React, { useRef, useEffect, useState } from "react";
import {
  Terminal as TerminalIcon,
  TableProperties,
  Footprints,
  Trash2,
  AlertCircle,
  CheckCircle2,
  Loader2,
  CornerDownLeft,
  CircleX,
  TriangleAlert,
  ListChecks,
  FileCode2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { InspectResult } from "@/lib/engine";
import { VariableSnapshot, Diagnostic, ExecutionTrace } from "@/lib/engine";
import { useLocale } from "@/lib/locale";
import { GoView } from "./go-view";
import { TraceView } from "./trace-view";

type ResultsTab = "problems" | "console" | "kamus" | "trace" | "go";

export interface TerminalEntry {
  id: string;
  type: "command" | "stdout" | "input-echo" | "error" | "system" | "exit";
  text?: string;
  error?: {
    category: string;
    message: string;
    line: number;
    col: number;
    formatted: string;
  };
  durationMs?: number;
  code?: number;
}

interface ResultsPaneProps {
  entries: TerminalEntry[];
  isRunning: boolean;
  isWaitingInput: boolean;
  onSendInput: (val: string) => void;
  onClear: () => void;
  inspectData: InspectResult | null;
  variableSnapshot?: VariableSnapshot | null;
  /** Step-by-step execution trace of the last run ("Trace" tab). */
  trace?: ExecutionTrace | null;
  lastExecutionMs?: number | null;
  onKeyDownSound?: (key: string) => void;
  onKeyUpSound?: (key: string) => void;
  /** Errors & warnings from the compiler, listed in the "Masalah" tab. */
  diagnostics: Diagnostic[];
  /** Move the editor caret to a problem's position. */
  onJumpTo: (line: number, col: number) => void;
  /** Current pseudocode source, converted for the "Go" tab. */
  code: string;
}

const TAB_CLASS = (active: boolean) =>
  cn(
    "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap shrink-0 transition-all cursor-pointer",
    active
      ? "bg-[#ffffff] text-[#0f172a] shadow-xs dark:bg-[var(--nc-bg-interactive)] dark:text-[var(--nc-fg)]"
      : "text-[#64748b] hover:text-[#0f172a] dark:text-[var(--nc-fg-muted)] dark:hover:text-[var(--nc-fg)]"
  );

function codeHasLoop(code: string, inspectData: InspectResult | null): boolean {
  if (inspectData?.tokens?.length) {
    return inspectData.tokens.some(
      (t) => t.type === "FOR" || t.type === "WHILE" || t.type === "REPEAT"
    );
  }
  const stripped = code
    .replace(/\/\/.*$/gm, "")
    .replace(/\{[^}]*\}/g, "")
    .replace(/"(?:[^"\\]|\\.)*"|'[^']*'/g, "");
  return /\b(?:for|while|repeat)\b/.test(stripped);
}

export function ResultsPane({
  entries,
  isRunning,
  isWaitingInput,
  onSendInput,
  onClear,
  inspectData,
  variableSnapshot,
  trace,
  lastExecutionMs,
  onKeyDownSound,
  onKeyUpSound,
  diagnostics,
  onJumpTo,
  code,
}: ResultsPaneProps) {
  const isEn = useLocale() === "en";
  const [activeTab, setActiveTab] = useState<ResultsTab>("console");
  const hasLoop = codeHasLoop(code, inspectData);
  const currentTab: ResultsTab =
    activeTab === "trace" && !hasLoop ? "console" : activeTab;

  const errorCount = diagnostics.filter((d) => d.severity === "error").length;
  const warningCount = diagnostics.length - errorCount;
  const [inlineInput, setInlineInput] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  // Auto-focus input when waiting for input
  useEffect(() => {
    if (isWaitingInput && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isWaitingInput]);

  // Auto-scroll terminal on new entries
  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  }, [entries, isWaitingInput]);

  const handleInlineSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!isWaitingInput) return;
    const val = inlineInput;
    setInlineInput("");
    onSendInput(val);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.repeat) return;
    onKeyDownSound?.(e.key);
    if (e.key === "Enter") {
      e.preventDefault();
      handleInlineSubmit();
    }
  };

  // Merge declared variables with runtime values
  const declaredVariables = inspectData?.kamus?.variables || {};
  const variableEntries = Object.entries(declaredVariables);
  const totalVars = variableEntries.length;
  const traceSteps = trace?.steps.length ?? 0;

  // Find max numeric value for sparkline bar scaling
  let maxNumericValue = 1;
  if (variableSnapshot) {
    for (const item of Object.values(variableSnapshot)) {
      if (item.numericValue !== undefined && !Number.isNaN(item.numericValue)) {
        maxNumericValue = Math.max(maxNumericValue, Math.abs(item.numericValue));
      }
    }
  }

  return (
    <div className="flex flex-col h-full min-h-0 rounded-xl border border-[#e4e4df] bg-[#ffffff] shadow-sm dark:border-[var(--nc-border-subtle)] dark:bg-[var(--nc-bg-panel)] dark:shadow-xl overflow-hidden font-mono transition-colors">
      {/* Pane Header (Option 2 RESULTS bar) */}
      <div className="flex items-center justify-between gap-2 px-3 sm:px-4 py-2 sm:py-2.5 border-b border-[#e5e5df] bg-[#fbfbfa] dark:border-[var(--nc-border-subtle)] dark:bg-[var(--nc-bg-card)] select-none">
        <div className="flex items-center gap-3 min-w-0">
          {/* Section Title (counts hidden on narrow screens to leave room for the tabs) */}
          <div className="hidden sm:flex items-center gap-2 whitespace-nowrap">
            <span className="font-bold text-xs text-[#0f172a] dark:text-[var(--nc-fg)] tracking-wider">
              {isEn ? "RESULTS" : "HASIL"}
            </span>
            <span className="text-[#cbd5e1] dark:text-[var(--nc-fg-muted)]/60 text-xs">•</span>
            <span className="text-[11px] text-[#64748b] dark:text-[var(--nc-fg-muted)]">
              {currentTab === "console"
                ? isEn
                  ? `${entries.length} ${entries.length === 1 ? "log line" : "log lines"}`
                  : `${entries.length} baris log`
                : currentTab === "problems"
                ? isEn
                  ? `${diagnostics.length} ${diagnostics.length === 1 ? "problem" : "problems"}`
                  : `${diagnostics.length} masalah`
                : currentTab === "go"
                ? isEn
                  ? "convert to Go"
                  : "konversi ke Go"
                : currentTab === "trace"
                ? isEn
                  ? `${traceSteps} ${traceSteps === 1 ? "step" : "steps"}`
                  : `${traceSteps} langkah`
                : isEn
                ? `${totalVars} ${totalVars === 1 ? "variable" : "variables"}`
                : `${totalVars} variabel`}
            </span>
            {lastExecutionMs !== null && lastExecutionMs !== undefined && (
              <>
                <span className="text-[#cbd5e1] dark:text-[var(--nc-fg-muted)]/60 text-xs">•</span>
                <span className="text-[10px] text-[#4f46e5] bg-[#ede9fe] border border-[#ddd6fe] dark:text-[var(--nc-emerald-bright)] dark:bg-[var(--nc-emerald-tint)] dark:border-[var(--nc-emerald)]/35 px-1.5 py-0.5 rounded font-semibold">
                  {lastExecutionMs}ms
                </span>
              </>
            )}
          </div>

          {/* Tab Selector */}
          <div className="flex items-center min-w-0 overflow-x-auto p-0.5 rounded-lg bg-[#f1f1ee] border border-[#e2e2dc] dark:bg-[var(--nc-bg-elevated-0)] dark:border-[var(--nc-border-subtle)] text-xs sm:ml-2">
            <button
              type="button"
              onClick={() => setActiveTab("problems")}
              className={TAB_CLASS(currentTab === "problems")}
            >
              <ListChecks className="w-3 h-3 text-[#64748b] dark:text-[var(--nc-fg-muted)]" />
              <span>{isEn ? "Problems" : "Masalah"}</span>
              {errorCount > 0 && (
                <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-rose-600 dark:text-rose-400">
                  <CircleX className="w-2.5 h-2.5" strokeWidth={2.5} />
                  {errorCount}
                </span>
              )}
              {warningCount > 0 && (
                <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-amber-600 dark:text-amber-400">
                  <TriangleAlert className="w-2.5 h-2.5" strokeWidth={2.5} />
                  {warningCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("console")}
              className={TAB_CLASS(currentTab === "console")}
            >
              <TerminalIcon className="w-3 h-3 text-[#16a34a] dark:text-[var(--nc-emerald-bright)]" />
              <span>Terminal</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("kamus")}
              className={TAB_CLASS(currentTab === "kamus")}
            >
              <TableProperties className="w-3 h-3 text-[#5b45ff] dark:text-purple-300" />
              <span title={isEn ? "Kamus Table" : "Tabel Kamus"}>Kamus</span>
            </button>

            {hasLoop && (
              <button
                type="button"
                onClick={() => setActiveTab("trace")}
                title={
                  isEn
                    ? "Step-by-step & per-iteration loop execution trace"
                    : "Trace eksekusi baris demi baris & per putaran loop"
                }
                className={TAB_CLASS(currentTab === "trace")}
              >
                <Footprints className="w-3 h-3 text-[#d97706] dark:text-amber-300" />
                <span>Trace</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setActiveTab("go")}
              title={isEn ? "View this program in Go" : "Lihat program ini dalam bahasa Go"}
              className={TAB_CLASS(currentTab === "go")}
            >
              <FileCode2 className="w-3 h-3 text-[#0891b2] dark:text-cyan-300" />
              <span>Go</span>
            </button>
          </div>
        </div>

        {/* Right side status badge & clear button */}
        <div className="flex items-center gap-2 shrink-0">
          {isRunning && (
            <div className="nc-tab-panel-enter inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/35 font-medium">
              <Loader2 className="w-2.5 h-2.5 animate-spin text-amber-600 dark:text-amber-300" />
              <span className="whitespace-nowrap">
                {isWaitingInput ? (
                  <>
                    <span className="hidden sm:inline">
                      {isEn ? "Waiting for " : "Menunggu "}
                    </span>
                    Input
                  </>
                ) : isEn ? (
                  "Running"
                ) : (
                  "Berjalan"
                )}
              </span>
            </div>
          )}

          {currentTab === "console" && (
            <button
              type="button"
              onClick={onClear}
              title={isEn ? "Clear console log" : "Bersihkan log konsol"}
              aria-label={isEn ? "Clear console log" : "Bersihkan log konsol"}
              className="p-1 rounded-md text-[#64748b] hover:text-[#0f172a] hover:bg-[#edeef0] dark:text-[var(--nc-fg-muted)] dark:hover:bg-[var(--nc-bg-raised)] dark:hover:text-[var(--nc-fg)] transition-colors cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Pane Content */}
      <div className="relative flex-1 min-h-0 overflow-hidden text-xs bg-[#ffffff] dark:bg-transparent">
        {/* VIEW 0: PROBLEMS (VS Code style) — click a row to jump to it */}
        {currentTab === "problems" && (
          <div className="nc-tab-panel-enter h-full min-h-0 overflow-y-auto py-1.5">
            {diagnostics.length === 0 ? (
              <div className="px-4 py-3 text-[#64748b] dark:text-[var(--nc-fg-muted)] text-xs">
                {isEn ? "No problems detected." : "Tidak ada masalah yang terdeteksi."}
              </div>
            ) : (
              <ul className="list-none px-2 space-y-1">
                {diagnostics.map((d, idx) => {
                  const isError = d.severity === "error";
                  return (
                    <li key={`${d.line}:${d.col}:${idx}`}>
                      <button
                        type="button"
                        onClick={() => onJumpTo(d.line, d.col)}
                        title={
                          isEn
                            ? "Click to jump to this line in the editor"
                            : "Klik untuk menuju baris ini di editor"
                        }
                        className={cn(
                          "w-full text-left px-2.5 py-1.5 rounded-md flex items-start gap-2 transition-colors cursor-pointer",
                          isError
                            ? "bg-rose-500/15 hover:bg-rose-500/25"
                            : "bg-amber-500/15 hover:bg-amber-500/25"
                        )}
                      >
                        {isError ? (
                          <CircleX className="w-3.5 h-3.5 mt-0.5 shrink-0 text-rose-600 dark:text-rose-400" strokeWidth={2.5} />
                        ) : (
                          <TriangleAlert className="w-3.5 h-3.5 mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" strokeWidth={2.5} />
                        )}
                        <span className="flex-1 min-w-0 leading-5 text-[#0f172a] dark:text-[var(--nc-fg)]">
                          {d.message}
                          <span className="ml-2 text-[11px] text-[#94a3b8] dark:text-[var(--nc-fg-muted)]">
                            {d.category}
                          </span>
                        </span>
                        <span className="shrink-0 leading-5 text-[11px] text-[#94a3b8] dark:text-[var(--nc-fg-muted)] tabular-nums">
                          {isEn ? `[Line ${d.line}, Col ${d.col}]` : `[Baris ${d.line}, Kol ${d.col}]`}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}

        {/* VIEW 1: TERMINAL CONSOLE */}
        {currentTab === "console" && (
          <div
            ref={scrollContainerRef}
            onClick={() => {
              if (isWaitingInput && inputRef.current) {
                inputRef.current.focus();
              }
            }}
            className="h-full min-h-0 overflow-y-auto p-4 space-y-2 select-text cursor-text"
          >
            {entries.length === 0 && !isRunning && (
              <div className="text-[#64748b] dark:text-[var(--nc-fg-muted)] text-xs py-4 flex items-center gap-2">
                <span className="text-[#16a34a] dark:text-[var(--nc-emerald-bright)] font-bold">$</span>
                <span>
                  {isEn
                    ? 'Click "Run" or press Ctrl+Enter to execute the program.'
                    : 'Klik "Jalankan" atau tekan Ctrl+Enter untuk mengeksekusi program.'}
                </span>
              </div>
            )}

            {entries.map((entry) => {
              if (entry.type === "command") {
                return (
                  <div key={entry.id} className="flex items-center gap-2 text-[#0f172a] dark:text-[var(--nc-fg-secondary)] py-0.5">
                    <span className="text-[#16a34a] dark:text-[var(--nc-emerald-bright)] font-bold select-none">$</span>
                    <span className="text-[#4f46e5] dark:text-[var(--nc-emerald-bright)] font-medium">{entry.text}</span>
                  </div>
                );
              }

              if (entry.type === "stdout") {
                return (
                  <div
                    key={entry.id}
                    className="text-[#0f172a] dark:text-[var(--nc-fg)] whitespace-pre-wrap leading-relaxed selection:bg-[#ede9fe] dark:selection:bg-[var(--nc-bg-raised)]"
                  >
                    {entry.text}
                  </div>
                );
              }

              if (entry.type === "input-echo") {
                return (
                  <div key={entry.id} className="flex items-center gap-2 text-[#4f46e5] dark:text-cyan-300 font-semibold py-0.5">
                    <span className="text-[#5b45ff] dark:text-cyan-400 select-none">&gt;</span>
                    <span>{entry.text}</span>
                  </div>
                );
              }

              if (entry.type === "system") {
                return (
                  <div key={entry.id} className="text-[#64748b] dark:text-[var(--nc-fg-muted)] italic py-0.5 text-[11px]">
                    {entry.text}
                  </div>
                );
              }

              if (entry.type === "error" && entry.error) {
                return (
                  <div
                    key={entry.id}
                    className="nc-slide-down my-2 p-3 rounded-xl border border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-500/40 dark:bg-rose-950/35 dark:text-rose-200 space-y-1.5"
                  >
                    <div className="flex items-center gap-2 text-rose-700 dark:text-rose-300 font-semibold text-xs">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>[{entry.error.category.toUpperCase()}]</span>
                      <span className="text-[11px] text-rose-600 dark:text-rose-300/80">
                        {isEn
                          ? `Line ${entry.error.line}, Column ${entry.error.col}`
                          : `Baris ${entry.error.line}, Kolom ${entry.error.col}`}
                      </span>
                    </div>
                    <div className="text-xs text-rose-950 dark:text-rose-100 whitespace-pre-wrap">
                      {entry.error.message}
                    </div>
                    {entry.error.formatted && (
                      <pre className="p-2 rounded-lg bg-[#ffffff] border border-rose-200 dark:bg-[var(--nc-bg-elevated-0)]/80 dark:border-rose-500/25 font-mono text-[11px] text-rose-800 dark:text-rose-200 overflow-x-auto whitespace-pre">
                        {entry.error.formatted}
                      </pre>
                    )}
                  </div>
                );
              }

              if (entry.type === "exit") {
                return (
                  <div
                    key={entry.id}
                    className="nc-slide-down pt-1.5 text-[11px] text-[#16a34a] dark:text-[var(--nc-fg-muted)] flex items-center gap-1.5 font-medium"
                  >
                    <CheckCircle2 className="nc-icon-in w-3.5 h-3.5 text-[#16a34a] dark:text-[var(--nc-emerald-bright)]" />
                    <span>
                      {isEn
                        ? `[Program finished${entry.durationMs !== undefined ? ` in ${entry.durationMs}ms` : ""}]`
                        : `[Program selesai${entry.durationMs !== undefined ? ` dalam ${entry.durationMs}ms` : ""}]`}
                    </span>
                  </div>
                );
              }

              return null;
            })}

            {/* In-Console Input Prompt */}
            {isWaitingInput && (
              <form
                onSubmit={handleInlineSubmit}
                className="flex items-center gap-2 pt-1 pb-1 text-[#4f46e5] dark:text-[var(--nc-emerald-bright)]"
              >
                <span className="font-bold text-sm text-[#5b45ff] dark:text-[var(--nc-emerald-bright)] select-none">&gt;</span>
                <div className="relative flex-1 flex items-center">
                  <input
                    ref={inputRef}
                    type="text"
                    value={inlineInput}
                    onChange={(e) => setInlineInput(e.target.value)}
                    onKeyDown={handleInputKeyDown}
                    onKeyUp={(e) => onKeyUpSound?.(e.key)}
                    placeholder={isEn ? "Enter value..." : "Masukkan nilai..."}
                    aria-label={isEn ? "Program input" : "Masukan program"}
                    className="w-full bg-transparent border-none outline-none font-mono text-xs text-[#0f172a] dark:text-[var(--nc-fg)] placeholder:text-[#94a3b8] dark:placeholder:text-[var(--nc-fg-muted)]/60 focus:ring-0"
                  />
                  <span className="inline-block font-mono font-bold text-[#5b45ff] dark:text-[var(--nc-emerald-bright)] text-sm animate-pulse ml-0.5 select-none">
                    _
                  </span>
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-[#5b45ff] text-white hover:bg-[#4f46e5] dark:bg-[var(--nc-emerald)] dark:hover:bg-[#3dc2b7] dark:text-[#041718] font-semibold text-[10px] cursor-pointer"
                >
                  <span>{isEn ? "Send" : "Kirim"}</span>
                  <CornerDownLeft className="w-3 h-3" />
                </button>
              </form>
            )}

            {!isRunning && !isWaitingInput && entries.length > 0 && (
              <div className="flex items-center gap-1.5 text-[#64748b] dark:text-[var(--nc-fg-muted)] pt-1 font-mono text-xs select-none">
                <span className="text-[#16a34a] dark:text-[var(--nc-emerald-bright)] font-bold">&gt;</span>
                <span className="inline-block font-mono font-bold text-[#16a34a] dark:text-[var(--nc-emerald-bright)] text-sm animate-pulse">_</span>
              </div>
            )}
          </div>
        )}

        {/* VIEW 3: Go conversion */}
        {currentTab === "go" && <GoView code={code} />}

        {/* VIEW 2: KAMUS & SIMBOL (Structured Table with Sparkbars like Image 2 RESULTS) */}
        {currentTab === "kamus" && (
          <div className="nc-tab-panel-enter h-full min-h-0 overflow-y-auto p-3 flex flex-col justify-between">
            {totalVars === 0 ? (
              <div className="text-[#64748b] dark:text-[var(--nc-fg-muted)] text-center py-8">
                {isEn
                  ? "No variables declared in the Kamus section."
                  : "Tidak ada variabel yang dideklarasikan pada bagian Kamus."}
              </div>
            ) : (
              <div className="border border-[#e4e4df] rounded-xl overflow-hidden bg-[#ffffff] dark:border-[var(--nc-border-subtle)] dark:bg-[var(--nc-bg-card)]">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-[#f4f4f0] text-[#475569] border-b border-[#e4e4df] text-[11px] font-semibold dark:bg-[var(--nc-bg-elevated-0)] dark:text-[var(--nc-fg-muted)] dark:border-[var(--nc-border-subtle)]">
                    <tr>
                      <th className="py-2 px-3">{isEn ? "Variable" : "Variabel"}</th>
                      <th className="py-2 px-3">{isEn ? "Type" : "Tipe"}</th>
                      <th className="py-2 px-3">{isEn ? "Runtime Value" : "Nilai Runtime"}</th>
                      <th className="py-2 px-3">
                        {isEn ? "Visualization / Value" : "Visualisasi / Nilai"}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f1f1ee] dark:divide-[var(--nc-border-subtle)] font-mono text-xs">
                    {variableEntries.map(([name, type], idx) => {
                      const snapshotItem = variableSnapshot?.[name];
                      const rawVal = snapshotItem?.value;
                      const valStr =
                        rawVal ?? (isEn ? "(not run yet)" : "(belum dieksekusi)");
                      const numVal = snapshotItem?.numericValue;

                      // Highlight active row like row 2026-06 in reference image
                      const isHighlight = idx === 0 && rawVal !== undefined;

                      // Calculate sparkbar percentage if numeric
                      const barPercent =
                        numVal !== undefined && !Number.isNaN(numVal) && maxNumericValue > 0
                          ? Math.min(100, Math.max(8, Math.round((Math.abs(numVal) / maxNumericValue) * 100)))
                          : 0;

                      return (
                        <tr
                          key={name}
                          className={cn(
                            "transition-colors",
                            isHighlight
                              ? "bg-[#ede9fe]/50 text-[#4f46e5] font-semibold dark:bg-[var(--nc-emerald-tint)]/60"
                              : "hover:bg-[#fbfbfa] dark:hover:bg-[var(--nc-bg-interactive)]/45"
                          )}
                        >
                          {/* Variable Name */}
                          <td className="py-2 px-3 text-[#0f172a] dark:text-[#7dd3fc] font-medium">{name}</td>

                          {/* Data Type */}
                          <td className="py-2 px-3">
                            <span className="px-1.5 py-0.5 rounded text-[10px] bg-[#ede9fe] text-[#4f46e5] border border-[#ddd6fe] dark:bg-[var(--nc-bg-interactive)] dark:border-[var(--nc-border)] dark:text-[var(--nc-emerald-bright)]">
                              {type}
                            </span>
                          </td>

                          {/* Runtime Value */}
                          <td className="py-2 px-3 text-[#0f172a] dark:text-[var(--nc-fg)]">
                            {valStr === "true" ? (
                              <span className="text-[#16a34a] dark:text-[var(--nc-emerald-bright)] font-semibold">true</span>
                            ) : valStr === "false" ? (
                              <span className="text-rose-600 dark:text-rose-300 font-semibold">false</span>
                            ) : rawVal === "(belum diisi)" ? (
                              <span className="text-[#94a3b8] dark:text-[var(--nc-fg-muted)] italic text-[11px]">
                                {isEn ? "(uninitialized)" : "(belum diisi)"}
                              </span>
                            ) : (
                              <span>{valStr}</span>
                            )}
                          </td>

                          {/* Visual sparkbar (like Image 2 RESULTS sparklines) */}
                          <td className="py-2 px-3">
                            {numVal !== undefined && !Number.isNaN(numVal) ? (
                              <div className="flex items-center gap-2">
                                <div className="h-2.5 rounded-sm bg-[#e2e8f0] dark:bg-[var(--nc-bg-elevated-0)] overflow-hidden w-24 flex items-center">
                                  <div
                                    className={cn(
                                      "h-full rounded-sm transition-all duration-300",
                                      isHighlight
                                        ? "bg-[#5b45ff] dark:bg-[var(--nc-emerald)]"
                                        : "bg-[#94a3b8] dark:bg-[#5eead4]/75"
                                    )}
                                    style={{ width: `${barPercent}%` }}
                                  />
                                </div>
                                <span className="text-[10px] text-[#64748b] dark:text-[var(--nc-fg-muted)]">{numVal}</span>
                              </div>
                            ) : valStr === "true" || valStr === "false" ? (
                              <span
                                className={cn(
                                  "inline-block w-2.5 h-2.5 rounded-full",
                                  valStr === "true" ? "bg-[#16a34a] dark:bg-[var(--nc-emerald)]" : "bg-rose-500"
                                )}
                              />
                            ) : (
                              <span className="text-[#94a3b8] dark:text-[var(--nc-fg-muted)] text-[10px]">-</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* Summary Footer Row (like Image 2: avg Jan-May 32.1% ... Δ +10.3 pts) */}
            <div className="mt-3 pt-2.5 border-t border-[#e5e5df] dark:border-[var(--nc-border-subtle)] text-[11px] text-[#64748b] dark:text-[var(--nc-fg-muted)] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <span>
                  {isEn ? "Kamus Total:" : "Total Kamus:"}{" "}
                  <strong className="text-[#0f172a] dark:text-[var(--nc-fg)]">
                    {isEn
                      ? `${totalVars} ${totalVars === 1 ? "variable" : "variables"}`
                      : `${totalVars} variabel`}
                  </strong>
                </span>
                <span className="text-[#cbd5e1] dark:text-[var(--nc-fg-muted)]/60">•</span>
                <span>
                  {isEn ? "Constants:" : "Konstanta:"}{" "}
                  <strong className="text-[#0f172a] dark:text-[var(--nc-fg)]">
                    {inspectData?.kamus?.constants?.length || 0}
                  </strong>
                </span>
              </div>
              <div className="text-[#16a34a] dark:text-[var(--nc-emerald-bright)] font-semibold flex items-center gap-1">
                <span>{isEn ? "✓ Symbols verified" : "✓ Simbol terverifikasi"}</span>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 4: TRACE (shown only when the program contains a loop) */}
        {currentTab === "trace" && (
          <TraceView
            trace={trace ?? null}
            declared={inspectData?.kamus?.variables ?? {}}
            code={code}
            isRunning={isRunning}
            onJumpTo={onJumpTo}
          />
        )}
      </div>
    </div>
  );
}
