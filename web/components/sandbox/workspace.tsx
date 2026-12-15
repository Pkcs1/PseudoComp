"use client";

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleX,
  Code2,
  Download,
  FileCode2,
  FlaskConical,
  FolderOpen,
  Play,
  Plus,
  Search,
  Settings,
  Sparkles,
  Square,
  Table2,
  Terminal as TerminalIcon,
} from "lucide-react";
import { AppShell } from "@/components/shell";
import { PseudocodeEditor, JumpRequest } from "./pseudocode-editor";
import { ResultsPane, TerminalEntry } from "./results-pane";
import { TestCasesPanel } from "./test-cases-panel";
import { EditorTabs, EditorTab, tabLabel } from "./editor-tabs";
import { GoView } from "./go-view";
import { SettingsModal } from "./settings-modal";
import { SoundVolumeControl } from "./sound-volume-control";
import {
  SANDBOX_EXAMPLES,
  getLocalizedProblemById,
  getLocalizedSandboxExamples,
} from "@/lib/curriculum";
import type { SandboxExampleItem } from "@/lib/curriculum";
import { downloadTextFile, extractProgramName } from "@/lib/download";
import { useLocale, useT } from "@/lib/locale";
import { useSoundVolume, setSoundVolume } from "@/lib/sound-volume";
import { runTestCase, TestCase, TestResult } from "@/lib/test-runner";
import { useAudioSprite } from "@/lib/use-audio";
import { cn } from "@/lib/utils";
import {
  inspectSource,
  executePseudocode,
  transpileToGo,
  type InspectResult,
  type ExecutionHandle,
  type VariableSnapshot,
  type ExecutionTrace,
  type Diagnostic,
} from "@/lib/engine";

/** Delay before re-checking the code after a keystroke (like Error Lens' delay). */
const INSPECT_DEBOUNCE_MS = 250;

let testCaseSeq = 0;
const newTestCase = (input = "", expected = ""): TestCase => ({
  id: `case-${++testCaseSeq}`,
  input,
  expected,
});

const TABS_STORAGE_KEY = "pseudo-editor-tabs";
const SANDBOX_HANDOFF_KEY = "pseudo-sandbox-handoff";
const TRACE_HANDOFF_KEY = "pseudo-trace-handoff";

const newTabId = () => `tab-${crypto.randomUUID()}`;

/** Lowest unused "Untitled-N" name, like VS Code. */
function nextUntitledName(tabs: EditorTab[]): string {
  const used = new Set(tabs.map((t) => t.untitledName));
  let n = 1;
  while (used.has(`Untitled-${n}`)) n++;
  return `Untitled-${n}`;
}

const DEFAULT_SAMPLE = SANDBOX_EXAMPLES.find((e) => e.id === "tabung_properti") ?? SANDBOX_EXAMPLES[0];

const FIRST_TAB: EditorTab = {
  id: "tab-initial",
  untitledName: DEFAULT_SAMPLE ? DEFAULT_SAMPLE.filename : "Untitled-1",
  code: DEFAULT_SAMPLE ? DEFAULT_SAMPLE.code : "",
};
/** Tabs before anything is restored or edited; never written to storage. */
const INITIAL_TABS: EditorTab[] = [FIRST_TAB];

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

type MobilePane = "examples" | "code" | "results" | "tests";
type ExampleFilterTag = "ALL" | SandboxExampleItem["tag"];

interface SandboxHandoffPayload {
  code?: string;
  title?: string;
  input?: string;
  expected?: string;
  tab?: string;
}

/**
 * Clean 4-space formatter for Alpro 1 pseudocode.
 * Respects program/kamus/algoritma/endprogram, struct `< ... >`, and control blocks.
 */
function formatPseudocode(source: string): string {
  const lines = source.replace(/\r\n?/g, "\n").split("\n");
  const out: string[] = [];
  let section: "top" | "kamus" | "algoritma" = "top";
  let inStruct = false;
  let blockDepth = 0;

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      out.push("");
      continue;
    }

    const noComment = trimmed
      .replace(/\/\/.*$/, "")
      .replace(/\{[^}]*\}/g, "")
      .trim();
    const lower = noComment.toLowerCase();

    if (/^program\b/.test(lower)) {
      section = "top";
      inStruct = false;
      blockDepth = 0;
      out.push(trimmed);
      continue;
    }
    if (lower === "kamus") {
      section = "kamus";
      inStruct = false;
      blockDepth = 0;
      out.push("kamus");
      continue;
    }
    if (lower === "algoritma") {
      section = "algoritma";
      inStruct = false;
      blockDepth = 0;
      out.push("algoritma");
      continue;
    }
    if (lower === "endprogram") {
      section = "top";
      inStruct = false;
      blockDepth = 0;
      out.push("endprogram");
      continue;
    }

    if (section === "kamus") {
      if (inStruct && lower.startsWith(">")) {
        inStruct = false;
        out.push(`    ${trimmed}`);
        continue;
      }
      const level = inStruct ? 2 : 1;
      out.push(`${"    ".repeat(level)}${trimmed}`);
      if (/^type\b/.test(lower) && lower.endsWith("<") && !lower.includes(">")) {
        inStruct = true;
      }
      continue;
    }

    if (section === "algoritma") {
      const isCloser =
        /^endif\b/.test(lower) ||
        /^endfor\b/.test(lower) ||
        /^endwhile\b/.test(lower) ||
        /^until\b/.test(lower);
      const isElseBranch = /^else\b/.test(lower);

      if (isCloser || isElseBranch) {
        blockDepth = Math.max(0, blockDepth - 1);
      }

      out.push(`${"    ".repeat(1 + blockDepth)}${trimmed}`);

      const isOpener =
        (/^if\b/.test(lower) && /\bthen$/.test(lower)) ||
        (/^else\s+if\b/.test(lower) && /\bthen$/.test(lower)) ||
        lower === "else" ||
        (/^for\b/.test(lower) && /\bdo$/.test(lower)) ||
        (/^while\b/.test(lower) && /\bdo$/.test(lower)) ||
        lower === "repeat";

      if (isOpener) {
        blockDepth += 1;
      }
      continue;
    }

    out.push(trimmed);
  }

  return out.join("\n").replace(/\n{3,}/g, "\n\n");
}

function readDraftFromProgress(problemId: string): string | null {
  try {
    const raw = localStorage.getItem("pseudo-v2-progress");
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { drafts?: Record<string, unknown> };
    const draft = parsed?.drafts?.[problemId];
    return typeof draft === "string" && draft.trim() ? draft : null;
  } catch {
    return null;
  }
}

/** Drag handle between two panes (LeetCode style). Double-click resets the split. */
function ResizeHandle({
  axis,
  containerRef,
  onResize,
  onReset,
  title,
  className,
}: {
  axis: "x" | "y";
  containerRef: React.RefObject<HTMLDivElement | null>;
  onResize: (pct: number) => void;
  onReset: () => void;
  title: string;
  className?: string;
}) {
  const [dragging, setDragging] = useState(false);

  const onPointerDown = (e: React.PointerEvent) => {
    const container = containerRef.current;
    if (!container) return;
    e.preventDefault();
    const rect = container.getBoundingClientRect();
    setDragging(true);
    const move = (ev: PointerEvent) => {
      const pct =
        axis === "x"
          ? ((ev.clientX - rect.left) / rect.width) * 100
          : ((ev.clientY - rect.top) / rect.height) * 100;
      onResize(clamp(pct, 22, 78));
    };
    const up = () => {
      setDragging(false);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
    document.body.style.cursor = axis === "x" ? "col-resize" : "row-resize";
    document.body.style.userSelect = "none";
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  return (
    <div
      role="separator"
      aria-orientation={axis === "x" ? "vertical" : "horizontal"}
      title={title}
      onPointerDown={onPointerDown}
      onDoubleClick={onReset}
      className={cn(
        "group shrink-0 items-center justify-center touch-none",
        axis === "x" ? "w-2 cursor-col-resize" : "h-2 cursor-row-resize",
        className
      )}
    >
      <div
        className={cn(
          "rounded-full transition-colors",
          axis === "x" ? "h-10 w-[3px]" : "h-[3px] w-10",
          dragging
            ? "bg-[var(--nc-brand)]"
            : "bg-[var(--nc-border)] group-hover:bg-[var(--nc-brand)]"
        )}
      />
    </div>
  );
}

export function Workspace() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const locale = useLocale();
  const isEn = locale === "en";
  const t = useT();
  const localeRef = useRef(locale);
  useEffect(() => {
    localeRef.current = locale;
  }, [locale]);

  const sandboxExamples = useMemo(() => getLocalizedSandboxExamples(locale), [locale]);
  const resizeHandleTitle = isEn
    ? "Drag to resize (double-click to reset)"
    : "Geser untuk mengubah ukuran (klik dua kali untuk reset)";

  // Editor tabs: each tab holds its own program; `code` is the active tab's text.
  const [tabs, setTabs] = useState<EditorTab[]>(INITIAL_TABS);
  const [activeTabId, setActiveTabId] = useState<string>(FIRST_TAB.id);
  const activeTab = tabs.find((tab) => tab.id === activeTabId) ?? tabs[0];
  const code = activeTab.code;
  const setCode = useCallback(
    (value: string) => {
      setTabs((prev) => prev.map((tab) => (tab.id === activeTabId ? { ...tab, code: value } : tab)));
    },
    [activeTabId]
  );

  // Explorer sidebar state
  const [explorerOpen, setExplorerOpen] = useState(true);
  const [exampleQuery, setExampleQuery] = useState("");
  const [exampleTag, setExampleTag] = useState<ExampleFilterTag>("ALL");

  // Right pane mode: live Go split view (matches nc-06-sandbox-go-ide.png) vs standard Test Cases bottom
  const [showGoTopPane, setShowGoTopPane] = useState(false);

  // Runtime state
  const [entries, setEntries] = useState<TerminalEntry[]>([]);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [isWaitingInput, setIsWaitingInput] = useState<boolean>(false);
  const [inspectData, setInspectData] = useState<InspectResult | null>(() =>
    FIRST_TAB.code.trim() ? inspectSource(FIRST_TAB.code) : null
  );
  const [variableSnapshot, setVariableSnapshot] = useState<VariableSnapshot | null>(null);
  const [trace, setTrace] = useState<ExecutionTrace | null>(null);
  const [lastExecutionMs, setLastExecutionMs] = useState<number | null>(null);
  const [runtimeError, setRuntimeError] = useState<{ diag: Diagnostic; code: string } | null>(null);
  const [jumpTo, setJumpTo] = useState<JumpRequest | null>(null);
  const [mobilePane, setMobilePane] = useState<MobilePane>("code");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [formatFlash, setFormatFlash] = useState(false);
  const [goExportNotice, setGoExportNotice] = useState<string | null>(null);
  const closeSettings = useCallback(() => setSettingsOpen(false), []);

  // Test cases
  const [testCases, setTestCases] = useState<TestCase[]>(() => [
    newTestCase(DEFAULT_SAMPLE?.defaultInput ?? "", DEFAULT_SAMPLE?.expectedOutput ?? ""),
  ]);
  const [testResults, setTestResults] = useState<Record<string, TestResult | undefined>>({});
  const [runningTests, setRunningTests] = useState<Set<string>>(() => new Set());

  // Split sizes (percent) & window mode
  const DEFAULT_LEFT = 54;
  const DEFAULT_TOP = 54;
  const [leftPct, setLeftPct] = useState(DEFAULT_LEFT);
  const [topPct, setTopPct] = useState(DEFAULT_TOP);
  const [editorMode, setEditorMode] = useState<"normal" | "minimized" | "maximized">("normal");
  const mainRef = useRef<HTMLDivElement | null>(null);
  const rightRef = useRef<HTMLDivElement | null>(null);
  const soundVolume = useSoundVolume();

  const runnerHandleRef = useRef<ExecutionHandle | null>(null);
  const { down: soundDown, up: soundUp, playClickPreview } = useAudioSprite(
    soundVolume > 0,
    soundVolume
  );

  // Filtered 36 examples
  const filteredExamples = useMemo(() => {
    const q = exampleQuery.trim().toLowerCase();
    return sandboxExamples.filter((ex) => {
      if (exampleTag !== "ALL" && ex.tag !== exampleTag) return false;
      if (!q) return true;
      return (
        ex.filename.toLowerCase().includes(q) ||
        ex.title.toLowerCase().includes(q) ||
        ex.category.toLowerCase().includes(q) ||
        ex.weekBadge.toLowerCase().includes(q) ||
        ex.description.toLowerCase().includes(q)
      );
    });
  }, [sandboxExamples, exampleQuery, exampleTag]);

  // Ctrl/Cmd + , opens editor settings modal
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === ",") {
        e.preventDefault();
        setSettingsOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Restore saved tabs + apply URL query (?example, ?problem, ?code, ?tab=go) or sessionStorage handoff.
  // Scheduled via queueMicrotask so it runs post-hydration without synchronous setState in useEffect.
  const queryKey = searchParams.toString();
  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;

      // 1. Load saved localStorage tabs
      let baseTabs: EditorTab[] = INITIAL_TABS;
      let baseActiveId: string = FIRST_TAB.id;
      try {
        const saved = JSON.parse(localStorage.getItem(TABS_STORAGE_KEY) ?? "null") as {
          tabs?: unknown[];
          activeId?: string;
        } | null;
        if (saved && Array.isArray(saved.tabs) && saved.tabs.length > 0) {
          const restored: EditorTab[] = saved.tabs
            .filter((item): item is EditorTab => {
              const obj = item as Partial<EditorTab> | null;
              return (
                Boolean(obj) &&
                typeof obj?.id === "string" &&
                typeof obj?.code === "string" &&
                typeof obj?.untitledName === "string"
              );
            })
            .map((item) => ({
              id: item.id,
              untitledName: item.untitledName,
              code: item.code,
            }));
          if (restored.length > 0) {
            baseTabs = restored;
            baseActiveId = restored.some((item) => item.id === saved.activeId)
              ? (saved.activeId as string)
              : restored[0].id;
          }
        }
      } catch {
        // ignore corrupt storage
      }

      // 2. Check incoming handoff (URL query params or sessionStorage)
      const params = new URLSearchParams(queryKey);
      const exampleParam = params.get("example");
      const problemParam = params.get("problem");
      const codeParam = params.get("code");
      const tabParam = params.get("tab");

      let handoffCode: string | null = null;
      let handoffName: string | null = null;
      let handoffCases: TestCase[] | null = null;
      let focusGo = tabParam === "go";

      if (exampleParam) {
        const normalized = exampleParam.replace(/\.pseudo$/i, "").toLowerCase();
        const found = getLocalizedSandboxExamples(localeRef.current).find(
          (ex) =>
            ex.id.toLowerCase() === normalized ||
            ex.filename.toLowerCase() === exampleParam.toLowerCase()
        );
        if (found) {
          handoffCode = found.code;
          handoffName = found.filename;
          if (found.defaultInput !== undefined || found.expectedOutput !== undefined) {
            handoffCases = [newTestCase(found.defaultInput ?? "", found.expectedOutput ?? "")];
          }
        }
      } else if (problemParam) {
        const prob = getLocalizedProblemById(problemParam, localeRef.current);
        if (prob) {
          handoffCode = readDraftFromProgress(prob.id) ?? prob.starterCode;
          handoffName = `${prob.id}.pseudo`;
          if (prob.testCases.length > 0) {
            handoffCases = prob.testCases
              .slice(0, 5)
              .map((tc) => newTestCase(tc.input, tc.expected));
          }
        }
      } else if (codeParam) {
        handoffCode = codeParam;
        handoffName = "snippet.pseudo";
      } else {
        try {
          const rawHandoff = sessionStorage.getItem(SANDBOX_HANDOFF_KEY);
          if (rawHandoff) {
            sessionStorage.removeItem(SANDBOX_HANDOFF_KEY);
            try {
              const parsed = JSON.parse(rawHandoff) as SandboxHandoffPayload;
              if (typeof parsed.code === "string" && parsed.code.trim()) {
                handoffCode = parsed.code;
                handoffName = parsed.title?.trim() || "handoff.pseudo";
                if (parsed.input !== undefined || parsed.expected !== undefined) {
                  handoffCases = [newTestCase(parsed.input ?? "", parsed.expected ?? "")];
                }
                if (parsed.tab === "go") focusGo = true;
              }
            } catch {
              if (rawHandoff.trim()) {
                handoffCode = rawHandoff;
                handoffName = "handoff.pseudo";
              }
            }
          }
        } catch {
          // ignore storage access issues
        }
      }

      let nextTabs = baseTabs;
      let nextActiveId = baseActiveId;

      if (handoffCode !== null) {
        const existing = baseTabs.find((item) => item.code.trim() === handoffCode.trim());
        if (existing) {
          nextActiveId = existing.id;
        } else {
          const freshTab: EditorTab = {
            id: newTabId(),
            untitledName: handoffName ?? nextUntitledName(baseTabs),
            code: handoffCode,
          };
          const replaceSingleEmpty = baseTabs.length === 1 && !baseTabs[0].code.trim();
          nextTabs = replaceSingleEmpty ? [freshTab] : [...baseTabs, freshTab];
          nextActiveId = freshTab.id;
        }
      }

      if (nextTabs !== INITIAL_TABS || nextActiveId !== FIRST_TAB.id) {
        setTabs(nextTabs);
        setActiveTabId(nextActiveId);
        const activeCode = nextTabs.find((item) => item.id === nextActiveId)?.code ?? "";
        try {
          setInspectData(activeCode.trim() ? inspectSource(activeCode) : null);
        } catch {
          setInspectData(null);
        }
      }
      if (handoffCases && handoffCases.length > 0) {
        setTestCases(handoffCases);
        setTestResults({});
      }
      if (focusGo) {
        setShowGoTopPane(true);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [queryKey]);

  // Persist tabs so work survives reload
  useEffect(() => {
    if (tabs === INITIAL_TABS) return;
    try {
      localStorage.setItem(TABS_STORAGE_KEY, JSON.stringify({ tabs, activeId: activeTabId }));
    } catch {
      // storage full / unavailable
    }
  }, [tabs, activeTabId]);

  const selectTab = useCallback(
    (id: string) => {
      if (id === activeTabId) return;
      const target = tabs.find((tab) => tab.id === id);
      if (!target) return;
      soundDown("Enter");
      setActiveTabId(id);
      try {
        setInspectData(target.code.trim() ? inspectSource(target.code) : null);
      } catch {
        setInspectData(null);
      }
      setJumpTo({ line: 1, col: 1, nonce: Date.now() });
      setMobilePane("code");
      setEditorMode((m) => (m === "minimized" ? "normal" : m));
    },
    [activeTabId, tabs, soundDown]
  );

  const newTab = useCallback(() => {
    soundDown("Enter");
    const tab: EditorTab = { id: newTabId(), untitledName: nextUntitledName(tabs), code: "" };
    setTabs((prev) => [...prev, tab]);
    setActiveTabId(tab.id);
    setInspectData(null);
    setJumpTo({ line: 1, col: 1, nonce: Date.now() });
    setMobilePane("code");
    setEditorMode((m) => (m === "minimized" ? "normal" : m));
  }, [tabs, soundDown]);

  const openExample = useCallback(
    (example: SandboxExampleItem) => {
      soundDown("Enter");
      const existing = tabs.find(
        (tab) =>
          tab.code.trim() === example.code.trim() ||
          tabLabel(tab).toLowerCase() === example.filename.toLowerCase()
      );
      if (existing) {
        setActiveTabId(existing.id);
        try {
          setInspectData(existing.code.trim() ? inspectSource(existing.code) : null);
        } catch {
          setInspectData(null);
        }
      } else {
        const fresh: EditorTab = {
          id: newTabId(),
          untitledName: example.filename,
          code: example.code,
        };
        setTabs((prev) => {
          if (prev.length === 1 && !prev[0].code.trim()) {
            return [fresh];
          }
          return [...prev, fresh];
        });
        setActiveTabId(fresh.id);
        try {
          setInspectData(inspectSource(example.code));
        } catch {
          setInspectData(null);
        }
      }

      if (example.defaultInput !== undefined || example.expectedOutput !== undefined) {
        setTestCases([newTestCase(example.defaultInput ?? "", example.expectedOutput ?? "")]);
        setTestResults({});
      }
      setRuntimeError(null);
      setJumpTo({ line: 1, col: 1, nonce: Date.now() });
      setMobilePane("code");
      setEditorMode((m) => (m === "minimized" ? "normal" : m));
    },
    [tabs, soundDown]
  );

  const closeTab = useCallback(
    (id: string) => {
      const idx = tabs.findIndex((tab) => tab.id === id);
      if (idx < 0) return;
      const tab = tabs[idx];
      if (
        tab.code.trim() &&
        !window.confirm(
          locale === "en"
            ? `Close "${tabLabel(tab)}"? Unsaved changes in this tab will be lost.`
            : `Tutup "${tabLabel(tab)}"? Kode di tab ini akan hilang.`
        )
      ) {
        return;
      }
      soundDown("Backspace");
      const remaining = tabs.filter((item) => item.id !== id);
      if (remaining.length === 0) {
        const fresh: EditorTab = { id: newTabId(), untitledName: "Untitled-1", code: "" };
        setTabs([fresh]);
        setActiveTabId(fresh.id);
        setInspectData(null);
        return;
      }
      setTabs(remaining);
      if (id === activeTabId) {
        const next = remaining[Math.min(idx, remaining.length - 1)];
        setActiveTabId(next.id);
        try {
          setInspectData(next.code.trim() ? inspectSource(next.code) : null);
        } catch {
          setInspectData(null);
        }
      }
    },
    [tabs, activeTabId, soundDown, locale]
  );

  // Alt+N: new tab, Alt+W: close tab, Alt+Arrow: switch tab
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const step = (dir: number) => {
        const idx = tabs.findIndex((tab) => tab.id === activeTabId);
        selectTab(tabs[(idx + dir + tabs.length) % tabs.length].id);
      };
      if (e.altKey && !e.ctrlKey && !e.metaKey && e.key.toLowerCase() === "n") {
        e.preventDefault();
        newTab();
      } else if (e.altKey && !e.ctrlKey && !e.metaKey && e.key.toLowerCase() === "w") {
        e.preventDefault();
        closeTab(activeTabId);
      } else if (e.altKey && !e.ctrlKey && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
        e.preventDefault();
        step(e.key === "ArrowRight" ? 1 : -1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [tabs, activeTabId, selectTab, newTab, closeTab]);

  // Live debounced inspection
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        setInspectData(code.trim() ? inspectSource(code) : null);
      } catch {
        // ignore
      }
    }, INSPECT_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [code]);

  const diagnostics = useMemo<Diagnostic[]>(() => {
    if (!code.trim()) return [];
    const list = inspectData?.diagnostics ?? [];
    const rt = runtimeError?.code === code ? runtimeError.diag : null;
    if (rt && !list.some((d) => d.line === rt.line && d.message === rt.message)) {
      return [...list, rt].sort((a, b) => a.line - b.line || a.col - b.col);
    }
    return list;
  }, [code, inspectData, runtimeError]);

  const errorCount = useMemo(
    () => diagnostics.filter((d) => d.severity === "error").length,
    [diagnostics]
  );
  const warningCount = diagnostics.length - errorCount;

  const kamusStats = useMemo(() => {
    const k = inspectData?.kamus;
    if (!k) return { consts: 0, structs: 0, vars: 0, structNames: [] as string[] };
    const structNames = Object.keys(k.structs);
    return {
      consts: k.constants.length,
      structs: structNames.length,
      vars: Object.keys(k.variables).length,
      structNames,
    };
  }, [inspectData]);

  const handleJumpToDiagnostic = useCallback((line: number, col: number) => {
    setJumpTo({ line, col, nonce: Date.now() });
    setMobilePane("code");
    setEditorMode((m) => (m === "minimized" ? "normal" : m));
  }, []);

  const toggleEditorMinimize = useCallback(() => {
    soundDown("Enter");
    setEditorMode((m) => (m === "minimized" ? "normal" : "minimized"));
  }, [soundDown]);

  const toggleEditorMaximize = useCallback(() => {
    soundDown("Enter");
    setEditorMode((m) => (m === "maximized" ? "normal" : "maximized"));
  }, [soundDown]);

  const handleFormatCode = useCallback(() => {
    if (!code.trim()) return;
    soundDown("Enter");
    const formatted = formatPseudocode(code);
    setCode(formatted);
    setFormatFlash(true);
    setTimeout(() => setFormatFlash(false), 1200);
  }, [code, setCode, soundDown]);

  const handleDownloadPseudo = useCallback(() => {
    if (!code.trim()) return;
    soundDown("Enter");
    const name = extractProgramName(code) ?? tabLabel(activeTab).replace(/\.pseudo$/i, "");
    downloadTextFile(code, `${name || "program"}.pseudo`);
  }, [code, activeTab, soundDown]);

  const handleExportGo = useCallback(() => {
    if (!code.trim()) {
      setGoExportNotice(isEn ? "Editor is empty" : "Editor kosong");
      setTimeout(() => setGoExportNotice(null), 2000);
      return;
    }
    const res = transpileToGo(code);
    if (!res.ok) {
      setShowGoTopPane(true);
      setGoExportNotice(isEn ? "Fix errors first" : "Perbaiki galat dulu");
      setTimeout(() => setGoExportNotice(null), 2400);
      return;
    }
    const progName = (extractProgramName(code) ?? "main").toLowerCase();
    downloadTextFile(res.code, `${progName}.go`);
    setGoExportNotice(isEn ? "Exported .go" : "Diekspor .go");
    setTimeout(() => setGoExportNotice(null), 1600);
  }, [code, isEn]);

  const handleOpenTrace = useCallback(() => {
    soundDown("Enter");
    try {
      sessionStorage.setItem(
        TRACE_HANDOFF_KEY,
        JSON.stringify({
          code,
          title: tabLabel(activeTab),
          input: testCases[0]?.input ?? "",
        })
      );
    } catch {
      // ignore storage errors
    }
    router.push("/trace");
  }, [code, activeTab, testCases, router, soundDown]);

  const runTests = async (ids: string[]) => {
    if (runningTests.size > 0 || ids.length === 0) return;
    soundDown("Enter");
    setMobilePane("tests");
    const source = code;
    const byId = new Map(testCases.map((tc) => [tc.id, tc]));
    setTestResults((prev) => {
      const next = { ...prev };
      for (const id of ids) delete next[id];
      return next;
    });
    setRunningTests(new Set(ids));
    for (const id of ids) {
      const tc = byId.get(id);
      if (!tc) continue;
      const result = await runTestCase(source, tc);
      setTestResults((prev) => ({ ...prev, [id]: result }));
      setRunningTests((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  const runAllTests = () => runTests(testCases.map((tc) => tc.id));

  const updateTestCase = (id: string, patch: Partial<Pick<TestCase, "input" | "expected">>) => {
    setTestCases((prev) => prev.map((tc) => (tc.id === id ? { ...tc, ...patch } : tc)));
    setTestResults((prev) => ({ ...prev, [id]: undefined }));
  };

  const addTestCase = () => setTestCases((prev) => [...prev, newTestCase()]);

  const removeTestCase = (id: string) => {
    setTestCases((prev) => prev.filter((tc) => tc.id !== id));
    setTestResults((prev) => ({ ...prev, [id]: undefined }));
  };

  const stopExecution = useCallback(() => {
    if (runnerHandleRef.current) {
      runnerHandleRef.current.stop();
      runnerHandleRef.current = null;
    }

    setIsRunning(false);
    setIsWaitingInput(false);
    setEntries((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        type: "system",
        text: isEn
          ? "[Program execution stopped by user]"
          : "[Eksekusi program dihentikan pengguna]",
      },
    ]);
  }, [isEn]);

  const runCode = () => {
    if (isRunning) {
      stopExecution();
      return;
    }

    soundDown("Enter");
    setMobilePane("results");
    setRuntimeError(null);
    setIsRunning(true);
    setIsWaitingInput(false);
    setTrace(null);

    setEntries((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        type: "command",
        text: `pseudo run ${tabLabel(activeTab).replace(/\.pseudo$/, "")}.pseudo`,
      },
    ]);

    setInspectData(inspectSource(code));

    try {
      const handle = executePseudocode(code, {
        onStdout: (text) => {
          setEntries((prev) => [
            ...prev,
            {
              id: crypto.randomUUID(),
              type: "stdout",
              text,
            },
          ]);
        },
        onNeedInput: () => {
          setIsWaitingInput(true);
        },
        onVariablesSnapshot: (snap) => {
          setVariableSnapshot(snap);
        },
        onTrace: (tr) => {
          setTrace(tr);
        },
        onError: (err, durationMs) => {
          setIsWaitingInput(false);
          setIsRunning(false);
          setLastExecutionMs(durationMs);
          if (err.line) {
            setRuntimeError({
              code,
              diag: {
                severity: "error",
                category: err.category,
                message: err.message,
                line: err.line,
                col: err.col,
                length: 0,
              },
            });
          }
          setEntries((prev) => [
            ...prev,
            {
              id: crypto.randomUUID(),
              type: "error",
              error: err,
              durationMs,
            },
          ]);
        },
        onExit: (codeNum, durationMs, snap) => {
          setIsWaitingInput(false);
          setIsRunning(false);
          setLastExecutionMs(durationMs);
          if (snap) {
            setVariableSnapshot(snap);
          }
          setEntries((prev) => [
            ...prev,
            {
              id: crypto.randomUUID(),
              type: "exit",
              code: codeNum,
              durationMs,
            },
          ]);
        },
      });

      runnerHandleRef.current = handle;
    } catch (err: unknown) {
      setIsRunning(false);
      setIsWaitingInput(false);
      const msg = err instanceof Error ? err.message : String(err);
      setEntries((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          type: "error",
          error: {
            category: isEn ? "execution error" : "kesalahan eksekusi",
            message: msg,
            line: 1,
            col: 1,
            formatted: isEn
              ? `Failed to run program: ${msg}`
              : `Gagal menjalankan program: ${msg}`,
          },
        },
      ]);
    }
  };

  const handleSendInput = (val: string) => {
    soundDown("Enter");
    setIsWaitingInput(false);

    setEntries((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        type: "input-echo",
        text: val,
      },
    ]);

    if (runnerHandleRef.current) {
      runnerHandleRef.current.sendInput(val);
    }
  };

  const tagOptions: Array<{ id: ExampleFilterTag; label: string }> = [
    { id: "ALL", label: `${t.sandbox.tags.all} ${sandboxExamples.length}` },
    { id: "Dasar", label: t.sandbox.tags.basics },
    { id: "If", label: t.sandbox.tags.ifBranch },
    { id: "Loop", label: isEn ? "Loops" : "Kalang" },
    { id: "Struct", label: t.sandbox.tags.struct },
    { id: "Kamus", label: t.sandbox.tags.kamus },
  ];

  const activeExampleId = useMemo(() => {
    const trimmed = code.trim();
    if (!trimmed) return null;
    const match = sandboxExamples.find((ex) => ex.code.trim() === trimmed);
    return match?.id ?? null;
  }, [code, sandboxExamples]);

  const exportGoCta = (
    <button
      type="button"
      onClick={handleExportGo}
      title={t.sandbox.go.downloadGo}
      className="nc-press inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-[var(--nc-brand)] px-3 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[var(--nc-brand-hover)]"
    >
      <Download className="h-3.5 w-3.5" />
      <span>{goExportNotice ?? (locale === "en" ? "Export .go" : "Ekspor .go")}</span>
    </button>
  );

  const explorerBody = (
    <div className="flex h-full min-h-0 flex-col bg-[var(--nc-bg-panel)]">
      {/* Explorer Header */}
      <div className="flex items-center justify-between gap-2 border-b border-[var(--nc-border-subtle)] px-3 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <FolderOpen className="h-4 w-4 shrink-0 text-[var(--nc-brand)] dark:text-[#5eead4]" />
          <span className="truncate font-mono text-xs font-bold text-[var(--nc-fg)]">
            examples/ ({sandboxExamples.length})
          </span>
        </div>
        <button
          type="button"
          onClick={() => setExplorerOpen(false)}
          aria-label={isEn ? "Collapse examples explorer" : "Sembunyikan daftar contoh"}
          title={isEn ? "Collapse explorer" : "Sembunyikan penjelajah contoh"}
          className="hidden h-6 w-6 cursor-pointer items-center justify-center rounded-md border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] text-[var(--nc-fg-muted)] transition-colors hover:border-[var(--nc-border-strong)] hover:text-[var(--nc-fg)] lg:flex"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Search + Category Filter Pills */}
      <div className="space-y-2 border-b border-[var(--nc-border-subtle)] p-2.5">
        <label className="relative block">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--nc-fg-muted)]" />
          <input
            type="search"
            value={exampleQuery}
            onChange={(e) => setExampleQuery(e.target.value)}
            placeholder={
              isEn
                ? `Search ${sandboxExamples.length} .pseudo files...`
                : `Cari ${sandboxExamples.length} berkas .pseudo...`
            }
            className="w-full rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-card)] py-1.5 pl-8 pr-2.5 font-mono text-[11px] text-[var(--nc-fg)] outline-none placeholder:text-[var(--nc-fg-muted)] focus:border-[var(--nc-brand)]"
          />
        </label>

        <div className="flex flex-wrap gap-1">
          {tagOptions.map((opt) => {
            const active = exampleTag === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setExampleTag(opt.id)}
                className={cn(
                  "nc-press cursor-pointer rounded-full px-2 py-0.5 text-[10px] font-semibold transition-colors",
                  active
                    ? "bg-[var(--nc-brand)] text-white"
                    : "border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] text-[var(--nc-fg-muted)] hover:border-[var(--nc-border-strong)] hover:text-[var(--nc-fg)]"
                )}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Example File List */}
      <div className="min-h-0 flex-1 overflow-y-auto p-1.5">
        {filteredExamples.length === 0 ? (
          <p className="px-2.5 py-6 text-center text-xs text-[var(--nc-fg-muted)]">
            {locale === "en" ? "No matching examples." : "Tidak ada contoh yang cocok."}
          </p>
        ) : (
          <ul key={exampleTag} className="nc-tab-panel-enter space-y-0.5">
            {filteredExamples.map((ex) => {
              const isSelected = activeExampleId === ex.id;
              const hasIn = ex.defaultInput !== undefined && ex.defaultInput.length > 0;
              const hasOut = ex.expectedOutput !== undefined && ex.expectedOutput.length > 0;
              return (
                <li key={ex.id}>
                  <button
                    type="button"
                    onClick={() => openExample(ex)}
                    title={`${ex.title} — ${ex.description}`}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between gap-1.5 rounded-lg px-2.5 py-1.5 text-left font-mono text-[11px] transition-colors",
                      isSelected
                        ? "border border-[var(--nc-brand)]/50 bg-[var(--nc-brand-tint)] text-[var(--nc-fg)]"
                        : "border border-transparent text-[var(--nc-fg-secondary)] hover:bg-[var(--nc-bg-interactive)] hover:text-[var(--nc-fg)]"
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-1.5">
                      <FileCode2
                        className={cn(
                          "h-3.5 w-3.5 shrink-0",
                          isSelected
                            ? "text-[var(--nc-brand)] dark:text-[#5eead4]"
                            : "text-[var(--nc-fg-muted)]"
                        )}
                      />
                      <span className="truncate font-medium">{ex.filename}</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-1">
                      {hasIn ? (
                        <span className="rounded bg-[var(--nc-brand-tint)] px-1 py-0.5 text-[9px] font-bold text-[var(--nc-brand)] dark:text-[#5eead4]">
                          .in
                        </span>
                      ) : null}
                      {hasOut ? (
                        <span className="rounded bg-[var(--nc-emerald-tint)] px-1 py-0.5 text-[9px] font-bold text-[var(--nc-emerald-bright)]">
                          .out
                        </span>
                      ) : null}
                      <span className="text-[10px] font-semibold text-[var(--nc-fg-muted)]">
                        {ex.weekBadge}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Sidebar Footer */}
      <div className="flex items-center justify-between gap-2 border-t border-[var(--nc-border-subtle)] bg-[var(--nc-bg-elevated-0)] px-3 py-2 text-[11px] text-[var(--nc-fg-muted)]">
        <span className="truncate font-mono">
          localStorage · {tabs.length} {isEn ? (tabs.length === 1 ? "file" : "files") : "berkas"}
        </span>
        <button
          type="button"
          onClick={newTab}
          className="nc-press inline-flex cursor-pointer items-center gap-1 rounded-md border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] px-2 py-1 font-mono text-[11px] font-semibold text-[var(--nc-fg)] transition-colors hover:border-[var(--nc-border-strong)]"
        >
          <Plus className="h-3 w-3" />
          <span>{isEn ? "New" : "Baru"}</span>
        </button>
      </div>
    </div>
  );

  return (
    <AppShell activeNav="sandbox" fullHeight ctaSlot={exportGoCta}>
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-[var(--nc-bg-canvas)] p-2 select-text">
        {/* Mobile Pane Switcher (< lg) */}
        <nav
          aria-label={locale === "en" ? "Select panel" : "Pilih panel"}
          className="mb-2 grid grid-cols-4 gap-1 rounded-xl border border-[var(--nc-border)] bg-[var(--nc-bg-panel)] p-1 font-mono text-[11px] lg:hidden"
        >
          {(
            [
              {
                id: "examples",
                label: isEn ? "Examples" : "Contoh",
                icon: <FolderOpen className="h-3.5 w-3.5" />,
                badge: sandboxExamples.length,
              },
              { id: "code", label: locale === "en" ? "Code" : "Kode", icon: <Code2 className="h-3.5 w-3.5" /> },
              {
                id: "results",
                label: locale === "en" ? "Output" : "Hasil",
                icon: <TerminalIcon className="h-3.5 w-3.5" />,
                badge: diagnostics.length || (isRunning ? "•" : null),
              },
              { id: "tests", label: locale === "en" ? "Tests" : "Tes", icon: <FlaskConical className="h-3.5 w-3.5" /> },
            ] as Array<{
              id: MobilePane;
              label: string;
              icon: React.ReactNode;
              badge?: number | string | null;
            }>
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMobilePane(tab.id)}
              aria-pressed={mobilePane === tab.id}
              className={cn(
                "inline-flex cursor-pointer items-center justify-center gap-1 rounded-lg py-1.5 font-medium transition-all",
                mobilePane === tab.id
                  ? "bg-[var(--nc-brand)] text-white shadow-xs"
                  : "text-[var(--nc-fg-muted)] hover:text-[var(--nc-fg)]"
              )}
            >
              {tab.icon}
              <span>{tab.label}</span>
              {tab.badge ? (
                <span
                  className={cn(
                    "min-w-4 rounded-full px-1 text-[10px] font-semibold leading-4",
                    mobilePane === tab.id
                      ? "bg-white/20 text-white"
                      : "bg-[var(--nc-bg-interactive)] text-[var(--nc-fg-secondary)]"
                  )}
                >
                  {tab.badge}
                </span>
              ) : null}
            </button>
          ))}
        </nav>

        {/* Main 3-column NeetCode Sandbox Layout: [Explorer] | [Editor + Toolbar] | [Go / Results + TestCases] */}
        <div className="flex min-h-0 flex-1 gap-2 overflow-hidden">
          {/* Desktop Collapsible Left Explorer */}
          <aside
            aria-hidden={!explorerOpen}
            className={cn(
              "hidden shrink-0 flex-col overflow-hidden rounded-xl bg-[var(--nc-bg-panel)] transition-[width,opacity,margin] duration-200 ease-out lg:flex",
              explorerOpen
                ? "w-[252px] border border-[var(--nc-border-subtle)] opacity-100"
                : "pointer-events-none -mr-2 w-0 border-0 opacity-0"
            )}
          >
            <div className="flex h-full min-h-0 w-[252px] flex-col">{explorerBody}</div>
          </aside>

          {/* Mobile Explorer View */}
          {mobilePane === "examples" ? (
            <section className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-panel)] lg:hidden">
              {explorerBody}
            </section>
          ) : null}

          {/* Center + Right Resizable Split */}
          <div
            ref={mainRef}
            className={cn(
              "min-h-0 min-w-0 flex-1 flex-col",
              mobilePane === "examples" ? "hidden lg:flex" : "flex",
              editorMode === "minimized" ? "gap-2" : "lg:flex-row"
            )}
            style={{ "--left": `${leftPct}%`, "--top": `${topPct}%` } as React.CSSProperties}
          >
            {/* Center Column: Sandbox Action Bar + PseudocodeEditor + Status Footer */}
            <section
              className={cn(
                "relative z-10 flex min-h-0 flex-col gap-1.5 lg:min-w-0",
                editorMode === "minimized"
                  ? "shrink-0"
                  : editorMode === "maximized"
                    ? "flex-1"
                    : cn(
                        "flex-1 lg:w-[var(--left)] lg:flex-none",
                        mobilePane === "code" ? "flex" : "hidden lg:flex"
                      )
              )}
            >
              {/* Sandbox Action Strip (matches nc-06-sandbox-go-ide.png) */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-panel)] px-2.5 py-1.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  {!explorerOpen ? (
                    <button
                      type="button"
                      onClick={() => setExplorerOpen(true)}
                      title={locale === "en" ? "Show examples explorer" : "Tampilkan daftar contoh"}
                      className="nc-press hidden h-7 cursor-pointer items-center gap-1 rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] px-2 font-mono text-[11px] font-semibold text-[var(--nc-fg-secondary)] transition-colors hover:border-[var(--nc-border-strong)] hover:text-[var(--nc-fg)] lg:inline-flex"
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                      <span>examples/ ({SANDBOX_EXAMPLES.length})</span>
                    </button>
                  ) : null}

                  <button
                    type="button"
                    onClick={runCode}
                    className={cn(
                      "nc-press inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors",
                      isRunning
                        ? "bg-rose-600 text-white hover:bg-rose-500"
                        : "bg-[var(--nc-emerald)] text-[#041718] hover:opacity-90"
                    )}
                  >
                    {isRunning ? (
                      <>
                        <Square className="h-3 w-3 fill-current" />
                        <span>{t.sandbox.toolbar.stop}</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3 w-3 fill-current" />
                        <span>{t.sandbox.toolbar.run}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleOpenTrace}
                    title={
                      locale === "en"
                        ? "Inspect step-by-step execution in full Trace Debugger"
                        : "Buka eksekusi kode ini di Tabel Trace layar penuh"
                    }
                    className="nc-press inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] px-2.5 text-xs font-medium text-[var(--nc-fg-secondary)] transition-colors hover:border-[var(--nc-brand)] hover:text-[var(--nc-fg)]"
                  >
                    <Table2 className="h-3.5 w-3.5 text-sky-500 dark:text-[#5eead4]" />
                    <span>{t.sandbox.panels.trace}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleFormatCode}
                    title={
                      locale === "en"
                        ? "Auto-format indentation (4 spaces)"
                        : "Rapikan indentasi 4 spasi otomatis"
                    }
                    className="nc-press inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] px-2.5 text-xs font-medium text-[var(--nc-fg-secondary)] transition-colors hover:border-[var(--nc-border-strong)] hover:text-[var(--nc-fg)]"
                  >
                    {formatFlash ? (
                      <Check className="h-3.5 w-3.5 text-[var(--nc-emerald)]" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5 text-[var(--nc-brand)] dark:text-[#5eead4]" />
                    )}
                    <span>{formatFlash ? (locale === "en" ? "Formatted" : "Rapi") : "Format"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadPseudo}
                    title={locale === "en" ? "Download .pseudo file" : "Unduh berkas .pseudo"}
                    className="nc-press hidden h-7 cursor-pointer items-center gap-1 rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] px-2 font-mono text-[11px] font-medium text-[var(--nc-fg-secondary)] transition-colors hover:border-[var(--nc-border-strong)] hover:text-[var(--nc-fg)] sm:inline-flex"
                  >
                    <Download className="h-3 w-3" />
                    <span>.pseudo</span>
                  </button>
                </div>

                {/* Right status cluster */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowGoTopPane((prev) => !prev)}
                    title={
                      locale === "en"
                        ? "Toggle side-by-side Go Transpiler panel"
                        : "Tampilkan/sembunyikan panel Transpilasi Go berdampingan"
                    }
                    className={cn(
                      "nc-press hidden h-7 cursor-pointer items-center gap-1 rounded-lg border px-2 font-mono text-[11px] font-semibold transition-colors lg:inline-flex",
                      showGoTopPane
                        ? "border-cyan-500/50 bg-cyan-500/15 text-cyan-700 dark:text-cyan-300"
                        : "border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] text-[var(--nc-fg-muted)] hover:text-[var(--nc-fg)]"
                    )}
                  >
                    <FileCode2 className="h-3.5 w-3.5" />
                    <span>{isEn ? "Go Split" : "Panel Go"}</span>
                  </button>

                  {errorCount === 0 ? (
                    <span className="inline-flex h-7 items-center gap-1.5 rounded-lg border border-[var(--nc-emerald)]/35 bg-[var(--nc-emerald-tint)] px-2.5 font-mono text-[11px] font-semibold text-[var(--nc-emerald-bright)]">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        Kamus Valid · 0 {isEn ? "Errors" : "Galat"}
                      </span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        const firstErr = diagnostics.find((d) => d.severity === "error");
                        if (firstErr) handleJumpToDiagnostic(firstErr.line, firstErr.col);
                      }}
                      className="nc-press inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--nc-hard)]/40 bg-[var(--nc-hard-bg)] px-2.5 font-mono text-[11px] font-semibold text-[var(--nc-hard)]"
                    >
                      <CircleX className="h-3.5 w-3.5 shrink-0" />
                      <span>
                        {errorCount} {isEn ? (errorCount === 1 ? "Error" : "Errors") : "Galat"}
                      </span>
                    </button>
                  )}

                  <SoundVolumeControl
                    volume={soundVolume}
                    onVolumeChange={setSoundVolume}
                    onPreviewClick={(v) => playClickPreview(v)}
                  />

                  <button
                    type="button"
                    onClick={() => {
                      soundDown("Enter");
                      setSettingsOpen(true);
                    }}
                    title={locale === "en" ? "Editor settings (Ctrl+,)" : "Pengaturan editor (Ctrl+,)"}
                    aria-label={locale === "en" ? "Editor settings" : "Pengaturan editor"}
                    className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] text-[var(--nc-fg-muted)] transition-colors hover:border-[var(--nc-border-strong)] hover:text-[var(--nc-fg)]"
                  >
                    <Settings className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Editor Component */}
              <div className="min-h-0 flex-1">
                <PseudocodeEditor
                  key={activeTab.id}
                  fileName={tabLabel(activeTab)}
                  tabBar={
                    <EditorTabs
                      tabs={tabs}
                      activeId={activeTab.id}
                      onSelect={selectTab}
                      onClose={closeTab}
                      onNew={newTab}
                    />
                  }
                  code={code}
                  onChange={setCode}
                  onRun={runCode}
                  onRunTests={runAllTests}
                  isRunning={isRunning}
                  onStop={stopExecution}
                  diagnostics={diagnostics}
                  jumpTo={jumpTo}
                  onKeyDownSound={soundDown}
                  onKeyUpSound={soundUp}
                  lastExecutionMs={lastExecutionMs}
                  windowMode={editorMode}
                  onToggleMinimize={toggleEditorMinimize}
                  onToggleMaximize={toggleEditorMaximize}
                />
              </div>

              {/* Editor Status Bar Footer */}
              <div className="hidden items-center justify-between gap-2 rounded-lg border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-panel)] px-3 py-1 font-mono text-[11px] text-[var(--nc-fg-muted)] sm:flex">
                <div className="flex min-w-0 items-center gap-2.5 truncate">
                  <span
                    className={cn(
                      "rounded px-1.5 py-0.5 text-[10px] font-semibold",
                      errorCount === 0
                        ? "bg-[var(--nc-emerald-tint)] text-[var(--nc-emerald-bright)]"
                        : "bg-[var(--nc-hard-bg)] text-[var(--nc-hard)]"
                    )}
                  >
                    Error Lens: {errorCount}
                    {warningCount > 0 ? ` · ${warningCount} ${isEn ? "warn" : "peringatan"}` : ""}
                  </span>
                  <span className="truncate">
                    Kamus: {kamusStats.consts} const · {kamusStats.structs} struct
                    {kamusStats.structNames.length > 0
                      ? ` (${kamusStats.structNames.slice(0, 2).join(", ")})`
                      : ""}{" "}
                    · {kamusStats.vars} var
                  </span>
                </div>
                <span className="shrink-0 text-[10px]">UTF-8 · Alpro 1</span>
              </div>
            </section>

            {editorMode === "normal" && (
              <ResizeHandle
                axis="x"
                containerRef={mainRef}
                onResize={setLeftPct}
                onReset={() => setLeftPct(DEFAULT_LEFT)}
                title={resizeHandleTitle}
                className="hidden lg:flex"
              />
            )}

            {/* Right Column: Live Go Transpiler (when Go Split active) or ResultsPane (top) + TestCasesPanel / ResultsPane (bottom) */}
            <div
              ref={rightRef}
              className={cn(
                "min-h-0 flex-1 flex-col lg:min-w-0",
                editorMode === "maximized"
                  ? "hidden"
                  : editorMode === "minimized"
                    ? "flex"
                    : cn("lg:flex", mobilePane === "code" ? "hidden" : "flex")
              )}
            >
              {showGoTopPane ? (
                <>
                  {/* Dedicated Live Go Transpiler Top Card (matches nc-06-sandbox-go-ide.png) */}
                  <section
                    key="go-split-top"
                    className={cn(
                      "nc-tab-panel-enter min-h-0 flex-1 lg:h-[var(--top)] lg:flex-none",
                      mobilePane === "results" ? "flex flex-col" : "hidden lg:flex lg:flex-col"
                    )}
                  >
                    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] shadow-sm">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--nc-border-subtle)] bg-[var(--nc-bg-panel)] px-3 py-2">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-[var(--nc-fg)]">
                            {locale === "en" ? "Go Transpiler" : "Transpilasi Go"}
                          </span>
                          <span className="rounded-md border border-cyan-500/30 bg-cyan-500/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-cyan-700 dark:text-cyan-300">
                            package main
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-1 font-mono text-[10px]">
                          <span className="rounded-md border border-[var(--nc-emerald)]/30 bg-[var(--nc-emerald-tint)] px-1.5 py-0.5 text-[var(--nc-emerald-bright)]">
                            integer -&gt; int64
                          </span>
                          <span className="rounded-md border border-[var(--nc-emerald)]/30 bg-[var(--nc-emerald-tint)] px-1.5 py-0.5 text-[var(--nc-emerald-bright)]">
                            real -&gt; float64
                          </span>
                          <span className="hidden rounded-md border border-[var(--nc-brand)]/30 bg-[var(--nc-brand-tint)] px-1.5 py-0.5 text-[var(--nc-brand)] dark:text-[#5eead4] xl:inline">
                            type &lt;...&gt; -&gt; struct
                          </span>
                        </div>
                      </div>
                      <div className="min-h-0 flex-1 font-mono">
                        <GoView code={code} />
                      </div>
                    </div>
                  </section>

                  <ResizeHandle
                    axis="y"
                    containerRef={rightRef}
                    onResize={setTopPct}
                    onReset={() => setTopPct(DEFAULT_TOP)}
                    title={resizeHandleTitle}
                    className="hidden lg:flex"
                  />

                  {/* Bottom: Interactive Terminal & Kamus Live */}
                  <section
                    className={cn(
                      "min-h-0 flex-1 lg:block",
                      mobilePane === "tests" ? "block" : "hidden"
                    )}
                  >
                    <ResultsPane
                      entries={entries}
                      isRunning={isRunning}
                      isWaitingInput={isWaitingInput}
                      onSendInput={handleSendInput}
                      onClear={() => setEntries([])}
                      inspectData={inspectData}
                      variableSnapshot={variableSnapshot}
                      trace={trace}
                      lastExecutionMs={lastExecutionMs}
                      onKeyDownSound={soundDown}
                      onKeyUpSound={soundUp}
                      diagnostics={diagnostics}
                      onJumpTo={handleJumpToDiagnostic}
                      code={code}
                    />
                  </section>
                </>
              ) : (
                <>
                  <section
                    key="standard-results-top"
                    className={cn(
                      "nc-tab-panel-enter min-h-0 flex-1 lg:block lg:h-[var(--top)] lg:flex-none",
                      mobilePane === "results" ? "block" : "hidden"
                    )}
                  >
                    <ResultsPane
                      entries={entries}
                      isRunning={isRunning}
                      isWaitingInput={isWaitingInput}
                      onSendInput={handleSendInput}
                      onClear={() => setEntries([])}
                      inspectData={inspectData}
                      variableSnapshot={variableSnapshot}
                      trace={trace}
                      lastExecutionMs={lastExecutionMs}
                      onKeyDownSound={soundDown}
                      onKeyUpSound={soundUp}
                      diagnostics={diagnostics}
                      onJumpTo={handleJumpToDiagnostic}
                      code={code}
                    />
                  </section>

                  <ResizeHandle
                    axis="y"
                    containerRef={rightRef}
                    onResize={setTopPct}
                    onReset={() => setTopPct(DEFAULT_TOP)}
                    title={resizeHandleTitle}
                    className="hidden lg:flex"
                  />

                  <section
                    className={cn(
                      "min-h-0 flex-1 lg:block",
                      mobilePane === "tests" ? "block" : "hidden"
                    )}
                  >
                    <TestCasesPanel
                      cases={testCases}
                      results={testResults}
                      running={runningTests}
                      onChangeCase={updateTestCase}
                      onAddCase={addTestCase}
                      onRemoveCase={removeTestCase}
                      onRunCase={(id) => runTests([id])}
                      onRunAll={runAllTests}
                      onJumpToLine={(line) => handleJumpToDiagnostic(line, 1)}
                    />
                  </section>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <SettingsModal open={settingsOpen} onClose={closeSettings} onSound={() => soundDown("Enter")} />
    </AppShell>
  );
}
