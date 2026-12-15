"use client";

import React from "react";
import {
  FlaskConical,
  Plus,
  Play,
  Trash2,
  Loader2,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Circle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { TestCase, TestResult, TestStatus } from "@/lib/test-runner";
import { useLocale } from "@/lib/locale";

interface TestCasesPanelProps {
  cases: TestCase[];
  results: Record<string, TestResult | undefined>;
  /** ids of cases currently running */
  running: Set<string>;
  onChangeCase: (id: string, patch: Partial<Pick<TestCase, "input" | "expected">>) => void;
  onAddCase: () => void;
  onRemoveCase: (id: string) => void;
  onRunCase: (id: string) => void;
  onRunAll: () => void;
  onJumpToLine: (line: number) => void;
}

const STATUS_META: Record<
  TestStatus,
  { labelId: string; labelEn: string; icon: React.ElementType; chip: string; cell: string }
> = {
  pass: {
    labelId: "Lulus",
    labelEn: "Passed",
    icon: CheckCircle2,
    chip: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
    cell: "text-emerald-800 dark:text-emerald-200",
  },
  fail: {
    labelId: "Salah",
    labelEn: "Failed",
    icon: XCircle,
    chip: "bg-rose-500/15 text-rose-700 dark:text-rose-300",
    cell: "text-rose-700 dark:text-rose-300",
  },
  error: {
    labelId: "Error",
    labelEn: "Error",
    icon: AlertTriangle,
    chip: "bg-rose-500/15 text-rose-700 dark:text-rose-300",
    cell: "text-rose-700 dark:text-rose-300",
  },
  timeout: {
    labelId: "Timeout",
    labelEn: "Timeout",
    icon: Clock,
    chip: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
    cell: "text-amber-700 dark:text-amber-300",
  },
  done: {
    labelId: "Selesai",
    labelEn: "Done",
    icon: Circle,
    chip: "bg-slate-500/15 text-slate-700 dark:bg-[var(--nc-bg-interactive)] dark:text-[var(--nc-fg-secondary)]",
    cell: "text-[#0f172a] dark:text-[var(--nc-fg)]",
  },
};

const CELL_TEXTAREA =
  "block w-full min-h-[3.25rem] resize-y rounded-md border border-[#e5e5df] bg-[#fbfbfa] px-2 py-1.5 font-mono text-xs leading-5 text-[#0f172a] outline-none placeholder:text-[#94a3b8] focus:border-[#a5b4fc] focus:bg-white dark:border-[var(--nc-border-subtle)] dark:bg-[var(--nc-bg-elevated-0)]/70 dark:text-[var(--nc-fg)] dark:placeholder:text-[var(--nc-fg-muted)]/60 dark:focus:border-[var(--nc-emerald)] dark:focus:bg-[var(--nc-bg-card)]";

/** Column layout shared by the header row and each case row (from `sm` up). */
const ROW_GRID = "sm:grid sm:grid-cols-[2.25rem_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_92px]";

/** Small caption shown above each field when rows are stacked (phones). */
const FIELD_LABEL =
  "sm:hidden block mb-1 text-[10px] uppercase tracking-wider font-semibold text-[#64748b] dark:text-[var(--nc-fg-muted)]";

function rowsFor(text: string): number {
  return Math.min(8, Math.max(2, text.split("\n").length));
}

export function TestCasesPanel({
  cases,
  results,
  running,
  onChangeCase,
  onAddCase,
  onRemoveCase,
  onRunCase,
  onRunAll,
  onJumpToLine,
}: TestCasesPanelProps) {
  const isEn = useLocale() === "en";
  const finished = cases.map((c) => results[c.id]).filter(Boolean) as TestResult[];
  const compared = finished.filter((r) => r.status !== "done");
  const passed = compared.filter((r) => r.status === "pass").length;
  const isAnyRunning = running.size > 0;

  return (
    <div className="flex flex-col h-full min-h-0 rounded-xl border border-[#e4e4df] bg-[#ffffff] shadow-sm dark:border-[var(--nc-border-subtle)] dark:bg-[var(--nc-bg-panel)] overflow-hidden font-mono transition-colors">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-[#e5e5df] bg-[#fbfbfa] dark:border-[var(--nc-border-subtle)] dark:bg-[var(--nc-bg-card)] select-none">
        <div className="flex items-center gap-2 min-w-0">
          <FlaskConical className="w-3.5 h-3.5 text-[#5b45ff] dark:text-[var(--nc-emerald-bright)] shrink-0" />
          <span className="font-bold text-xs text-[#0f172a] dark:text-[var(--nc-fg)] tracking-wider whitespace-nowrap">
            {isEn ? "TEST CASES" : "TEST CASE"}
          </span>
          <span className="hidden sm:inline text-[#cbd5e1] dark:text-[var(--nc-fg-muted)]/60 text-xs">•</span>
          <span className="hidden sm:inline text-[11px] text-[#64748b] dark:text-[var(--nc-fg-muted)] truncate">
            {isEn
              ? `${cases.length} ${cases.length === 1 ? "case" : "cases"}`
              : `${cases.length} kasus`}
          </span>
          {compared.length > 0 && !isAnyRunning && (
            <span
              className={cn(
                "text-[10px] font-semibold px-1.5 py-0.5 rounded whitespace-nowrap",
                passed === compared.length
                  ? "bg-emerald-500/15 text-emerald-700 dark:bg-[var(--nc-emerald-tint)] dark:text-[var(--nc-emerald-bright)]"
                  : "bg-rose-500/15 text-rose-700 dark:text-rose-300"
              )}
            >
              {isEn ? `${passed}/${compared.length} passed` : `${passed}/${compared.length} lulus`}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onAddCase}
            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] rounded-lg border border-[#e2e2dc] bg-[#f1f1ee] hover:bg-[#e4e4df] text-[#475569] hover:text-[#0f172a] dark:border-[var(--nc-border)] dark:bg-[var(--nc-bg-interactive)] dark:text-[var(--nc-fg-secondary)] dark:hover:bg-[var(--nc-bg-raised)] dark:hover:border-[var(--nc-border-strong)] dark:hover:text-[var(--nc-fg)] transition-colors cursor-pointer"
          >
            <Plus className="w-3 h-3" />
            <span>{isEn ? "Case" : "Kasus"}</span>
          </button>
          <button
            type="button"
            onClick={onRunAll}
            disabled={isAnyRunning || cases.length === 0}
            title={
              isEn
                ? "Run all test cases (Ctrl + Shift + Enter)"
                : "Jalankan semua test case (Ctrl + Shift + Enter)"
            }
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-[#16a34a] hover:bg-[#15803d] text-white disabled:opacity-60 disabled:cursor-not-allowed dark:bg-[var(--nc-emerald)] dark:hover:bg-[#3dc2b7] dark:text-[#041718] transition-colors cursor-pointer"
          >
            {isAnyRunning ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <Play className="w-3 h-3 fill-current" />
            )}
            <span>
              <span className="hidden sm:inline">{isEn ? "Run " : "Jalankan "}</span>
              {isEn ? "Tests" : "Tes"}
            </span>
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 min-h-0 overflow-auto">
        {cases.length === 0 ? (
          <div className="p-4 text-xs text-[#64748b] dark:text-[var(--nc-fg-muted)]">
            {isEn ? (
              <>
                No test cases yet. Click <strong>+ Case</strong> to add one.
              </>
            ) : (
              <>
                Belum ada test case. Klik <strong>+ Kasus</strong> untuk menambahkan.
              </>
            )}
          </div>
        ) : (
          <div role="table" className="text-xs">
            <div
              role="row"
              className={cn(
                "hidden sticky top-0 z-10 bg-[#f8f8f6] dark:bg-[var(--nc-bg-card)] text-[10px] uppercase tracking-wider text-[#64748b] dark:text-[var(--nc-fg-muted)] border-b border-[#e5e5df] dark:border-[var(--nc-border-subtle)]",
                ROW_GRID
              )}
            >
              <div role="columnheader" className="py-1.5 text-center font-semibold">#</div>
              <div role="columnheader" className="py-1.5 px-2 font-semibold">Input</div>
              <div role="columnheader" className="py-1.5 px-2 font-semibold">
                {isEn ? "Expected Output" : "Output Diharapkan"}
              </div>
              <div role="columnheader" className="py-1.5 px-2 font-semibold">
                {isEn ? "Program Output" : "Output Program"}
              </div>
              <div role="columnheader" className="py-1.5 px-2 font-semibold">Status</div>
            </div>
            <div role="rowgroup">
              {cases.map((tc, idx) => {
                const result = results[tc.id];
                const isRunning = running.has(tc.id);
                const meta = result ? STATUS_META[result.status] : null;
                const StatusIcon = meta?.icon;
                return (
                  <div
                    role="row"
                    key={tc.id}
                    className={cn(
                      "relative px-2 pt-2 pb-3 sm:p-0 space-y-2 sm:space-y-0 border-b border-[#efefea] dark:border-[var(--nc-border-subtle)]",
                      result?.status === "pass" && "bg-emerald-500/[0.04] dark:bg-[#36ADA3]/[0.08]",
                      (result?.status === "fail" || result?.status === "error") && "bg-rose-500/[0.04] dark:bg-rose-500/[0.08]",
                      ROW_GRID
                    )}
                  >
                    <div role="cell" className="sm:py-2 sm:text-center text-[11px] font-semibold text-[#94a3b8] dark:text-[var(--nc-fg-muted)]">
                      <span className="sm:hidden">{isEn ? "Case " : "Kasus "}</span>
                      {idx + 1}
                    </div>
                    <div role="cell" className="sm:py-2 sm:px-1.5">
                      <span className={FIELD_LABEL}>Input</span>
                      <textarea
                        value={tc.input}
                        rows={rowsFor(tc.input)}
                        spellCheck={false}
                        placeholder={isEn ? "e.g.:\n5 3" : "contoh:\n5 3"}
                        onChange={(e) => onChangeCase(tc.id, { input: e.target.value })}
                        className={CELL_TEXTAREA}
                      />
                    </div>
                    <div role="cell" className="sm:py-2 sm:px-1.5">
                      <span className={FIELD_LABEL}>
                        {isEn ? "Expected Output" : "Output Diharapkan"}
                      </span>
                      <textarea
                        value={tc.expected}
                        rows={rowsFor(tc.expected)}
                        spellCheck={false}
                        placeholder={
                          isEn
                            ? "leave empty to only run"
                            : "kosongkan untuk hanya menjalankan"
                        }
                        onChange={(e) => onChangeCase(tc.id, { expected: e.target.value })}
                        className={CELL_TEXTAREA}
                      />
                    </div>
                    <div role="cell" className="sm:py-2 sm:px-1.5">
                      <span className={FIELD_LABEL}>
                        {isEn ? "Program Output" : "Output Program"}
                      </span>
                      <div
                        className={cn(
                          "min-h-[3.25rem] max-h-40 overflow-auto rounded-md border border-dashed border-[#e5e5df] px-2 py-1.5 leading-5 whitespace-pre-wrap break-words dark:border-[var(--nc-border-subtle)]",
                          meta?.cell ?? "text-[#94a3b8] dark:text-[var(--nc-fg-muted)]/70"
                        )}
                      >
                        {isRunning ? (
                          <span className="inline-flex items-center gap-1.5 text-[#64748b] dark:text-[var(--nc-fg-muted)]">
                            <Loader2 className="w-3 h-3 animate-spin" />{" "}
                            {isEn ? "running…" : "berjalan…"}
                          </span>
                        ) : result ? (
                          <>
                            {result.output}
                            {result.error && (
                              <button
                                type="button"
                                onClick={() => result.errorLine && onJumpToLine(result.errorLine)}
                                className="block text-left mt-0.5 underline decoration-dotted underline-offset-2 cursor-pointer"
                                title={
                                  isEn
                                    ? "Click to jump to error line"
                                    : "Klik untuk menuju baris error"
                                }
                              >
                                {result.errorLine
                                  ? isEn
                                    ? `Line ${result.errorLine}: `
                                    : `Baris ${result.errorLine}: `
                                  : ""}
                                {result.error}
                              </button>
                            )}
                            {!result.output && !result.error && (
                              <span className="italic opacity-70">
                                {isEn ? "(no output)" : "(tidak ada output)"}
                              </span>
                            )}
                          </>
                        ) : (
                          <span className="italic">
                            {isEn ? "not run yet" : "belum dijalankan"}
                          </span>
                        )}
                      </div>
                    </div>
                    {/* Status + actions: top-right corner on phones, own column from sm */}
                    <div role="cell" className="absolute top-1.5 right-2 sm:static sm:py-2 sm:px-1.5">
                      <div className="flex flex-row-reverse sm:flex-col items-center sm:items-start gap-1.5">
                        {meta && StatusIcon && !isRunning ? (
                          <span
                            className={cn(
                              "inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold",
                              meta.chip
                            )}
                          >
                            <StatusIcon className="w-3 h-3" strokeWidth={2.5} />
                            {isEn ? meta.labelEn : meta.labelId}
                          </span>
                        ) : (
                          <span className="text-[10px] text-[#94a3b8] dark:text-[var(--nc-fg-muted)]/60">—</span>
                        )}
                        {result && !isRunning && (
                          <span className="text-[10px] text-[#94a3b8] dark:text-[var(--nc-fg-muted)]">
                            {result.durationMs}ms
                          </span>
                        )}
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onRunCase(tc.id)}
                            disabled={isAnyRunning}
                            title={isEn ? "Run this test case" : "Jalankan kasus ini"}
                            aria-label={isEn ? "Run this test case" : "Jalankan kasus ini"}
                            className="p-1 rounded-md text-[#16a34a] hover:bg-emerald-500/15 disabled:opacity-40 disabled:cursor-not-allowed dark:text-[var(--nc-emerald-bright)] dark:hover:bg-[var(--nc-emerald)] dark:hover:text-[#041718] transition-colors cursor-pointer"
                          >
                            <Play className="w-3 h-3 fill-current" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemoveCase(tc.id)}
                            disabled={isAnyRunning}
                            title={isEn ? "Delete this test case" : "Hapus kasus ini"}
                            aria-label={isEn ? "Delete this test case" : "Hapus kasus ini"}
                            className="p-1 rounded-md text-[#94a3b8] hover:text-rose-600 hover:bg-rose-500/15 disabled:opacity-40 disabled:cursor-not-allowed dark:text-[var(--nc-fg-muted)] dark:hover:text-rose-300 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
