"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  CheckCircle2,
  Code2,
  FileCode2,
  GitFork,
  Globe,
  Moon,
  Search,
  Settings,
  Shuffle,
  SlidersHorizontal,
  Sun,
  Table2,
  Terminal,
} from "lucide-react";
import {
  DAG_NODES,
  getLocalizedCourseTracks,
  getLocalizedProblems,
  getLocalizedSandboxExamples,
  type DagNodeId,
  type Difficulty,
  type ProblemItem,
  type SandboxExampleItem,
} from "@/lib/curriculum";
import { toggleLocale, useLocale, useT } from "@/lib/locale";
import { useProgress } from "@/lib/progress-store";
import { setThemePreference, useIsDark } from "@/lib/theme";
import {
  useAnimatedPresence,
  type AnimatedPresenceStage,
} from "@/lib/use-animated-presence";

export interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onOpenSettings?: () => void;
}

type PaletteCategory = "dag" | "problems" | "courses" | "examples" | "actions";

interface PaletteItem {
  id: string;
  category: PaletteCategory;
  title: string;
  subtitle: string;
  searchText: string;
  badgeText?: string;
  difficulty?: Difficulty;
  solved?: boolean;
  shortcut?: string;
  onSelect: () => void;
}

function fuzzyScore(query: string, target: string): number {
  const q = query.trim().toLowerCase();
  if (!q) return 1;
  const t = target.toLowerCase();

  if (t === q) return 120;
  if (t.startsWith(q)) return 100;

  const exactIdx = t.indexOf(q);
  if (exactIdx !== -1) {
    return 85 - Math.min(exactIdx, 30) * 0.5;
  }

  // Multi-token AND match (e.g. "if mudah" or "for loop")
  const tokens = q.split(/\s+/).filter(Boolean);
  if (tokens.length > 1) {
    let allMatched = true;
    let tokenScore = 0;
    for (const tok of tokens) {
      const idx = t.indexOf(tok);
      if (idx === -1) {
        allMatched = false;
        break;
      }
      tokenScore += idx === 0 ? 25 : 15;
    }
    if (allMatched) return 60 + Math.min(tokenScore, 30);
  }

  // Subsequence fuzzy match
  let qi = 0;
  let consecutive = 0;
  let score = 0;
  for (let ti = 0; ti < t.length && qi < q.length; ti++) {
    if (t[ti] === q[qi]) {
      qi++;
      consecutive++;
      score += 2 + consecutive * 1.5;
    } else {
      consecutive = 0;
    }
  }
  if (qi < q.length) return 0;
  return Math.max(5, Math.min(55, score));
}

function pickRandomProblemId(
  problems: ProblemItem[],
  solvedSet: Set<string>
): string | null {
  const unsolved = problems.filter((p) => !solvedSet.has(p.id));
  const pool = unsolved.length > 0 ? unsolved : problems;
  if (pool.length === 0) return null;
  const idx = Math.floor(Math.random() * pool.length);
  return pool[idx]?.id ?? null;
}

function DifficultyBadge({
  difficulty,
  label,
}: {
  difficulty: Difficulty;
  label: string;
}) {
  const styles =
    difficulty === "easy"
      ? "bg-[var(--nc-easy-bg)] text-[var(--nc-easy)]"
      : difficulty === "medium"
        ? "bg-[var(--nc-medium-bg)] text-[var(--nc-medium)]"
        : "bg-[var(--nc-hard-bg)] text-[var(--nc-hard)]";

  return (
    <span
      className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-semibold ${styles}`}
    >
      {label}
    </span>
  );
}

function CommandPaletteInner({
  stage,
  onClose,
  onOpenSettings,
}: {
  stage: AnimatedPresenceStage;
  onClose: () => void;
  onOpenSettings?: () => void;
}) {
  const router = useRouter();
  const locale = useLocale();
  const t = useT();
  const isDark = useIsDark();
  const progress = useProgress();

  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const solvedSet = useMemo(() => new Set(progress.solvedIds), [progress.solvedIds]);
  const completedLessonsSet = useMemo(
    () => new Set(progress.completedLessons),
    [progress.completedLessons]
  );

  const localizedProblems = useMemo(() => getLocalizedProblems(locale), [locale]);
  const localizedTracks = useMemo(() => getLocalizedCourseTracks(locale), [locale]);
  const localizedExamples = useMemo(
    () => getLocalizedSandboxExamples(locale),
    [locale]
  );

  const problemsByDagNode = useMemo(() => {
    const map = new Map<DagNodeId, ProblemItem[]>();
    for (const problem of localizedProblems) {
      const list = map.get(problem.dagNodeId);
      if (list) {
        list.push(problem);
      } else {
        map.set(problem.dagNodeId, [problem]);
      }
    }
    return map;
  }, [localizedProblems]);

  useEffect(() => {
    if (stage === "enter") {
      inputRef.current?.focus();
    }
  }, [stage]);

  const grouped = useMemo(() => {
    const navigate = (href: string) => {
      onClose();
      router.push(href);
    };

    const localizeExampleTag = (tag: SandboxExampleItem["tag"]): string => {
      if (tag === "Dasar") return t.sandbox.tags.basics;
      if (tag === "If") return t.sandbox.tags.ifBranch;
      if (tag === "Loop") return t.sandbox.tags.loop;
      if (tag === "Struct") return t.sandbox.tags.struct;
      return t.sandbox.tags.kamus;
    };

    // 1. 11 DAG Roadmap Topics
    const dagItems: PaletteItem[] = DAG_NODES.map((node, index) => {
      const nodeProblems = problemsByDagNode.get(node.id) ?? [];
      const solvedInNode = nodeProblems.filter((p) => solvedSet.has(p.id)).length;
      const title = locale === "en" ? node.titleEn : node.titleId;
      const weeks = locale === "en" ? node.weeksEn : node.weeks;
      return {
        id: `dag:${node.id}`,
        category: "dag",
        title,
        subtitle:
          locale === "en"
            ? `DAG Node #${index + 1} · ${solvedInNode}/${nodeProblems.length} ${t.common.solved} · ${weeks}`
            : `Node DAG #${index + 1} · ${solvedInNode}/${nodeProblems.length} ${t.common.solved} · ${weeks}`,
        searchText: `${node.id} ${node.titleId} ${node.titleEn} ${node.shortId} ${node.shortEn} ${node.weeks} ${node.weeksEn} dag roadmap peta`,
        badgeText: locale === "en" ? "DAG Map" : "Peta DAG",
        solved: nodeProblems.length > 0 && solvedInNode === nodeProblems.length,
        onSelect: () => navigate(`/roadmap?node=${node.id}`),
      };
    });

    // 2. 143 Practice Problems
    const problemItems: PaletteItem[] = localizedProblems.map((problem) => {
      const isSolved = solvedSet.has(problem.id);
      const statusText = isSolved ? ` · ${t.common.solved}` : "";
      return {
        id: `problem:${problem.id}`,
        category: "problems",
        title: `${problem.id} — ${problem.title}`,
        subtitle: `${problem.weekLabel} · ${problem.code}${statusText}`,
        searchText: `${problem.id} ${problem.title} ${problem.code} ${problem.weekLabel} ${problem.difficulty} ${problem.dagNodeId} ${problem.source}`,
        difficulty: problem.difficulty,
        solved: isSolved,
        onSelect: () => navigate(`/problems/${problem.id}`),
      };
    });

    // 3. Course Lessons (16 lessons across 4 tracks)
    const courseItems: PaletteItem[] = localizedTracks.flatMap((track) =>
      track.lessons.map((lesson) => {
        const lessonKey = `${track.slug}/${lesson.slug}`;
        const done = completedLessonsSet.has(lessonKey);
        return {
          id: `course:${lessonKey}`,
          category: "courses" as const,
          title: `${lesson.code} · ${lesson.title}`,
          subtitle: `${track.title} · ${lesson.weekLabel}`,
          searchText: `${lesson.code} ${lesson.title} ${lesson.chapterTitle} ${track.title} ${lesson.weekLabel} ${lesson.specBadge} kursus course`,
          badgeText: done ? t.courses.completedBadge : lesson.specBadge,
          solved: done,
          onSelect: () => navigate(`/courses/${track.slug}/${lesson.slug}`),
        };
      })
    );

    // 4. 36 Sandbox Examples
    const exampleItems: PaletteItem[] = localizedExamples.map((ex) => {
      const localizedTag = localizeExampleTag(ex.tag);
      return {
        id: `example:${ex.id}`,
        category: "examples",
        title: ex.filename,
        subtitle: `${ex.title} · ${ex.category} · ${ex.weekBadge}`,
        searchText: `${ex.filename} ${ex.title} ${ex.category} ${ex.tag} ${localizedTag} ${ex.description} pseudo fixture`,
        badgeText: localizedTag,
        onSelect: () =>
          navigate(`/sandbox?example=${encodeURIComponent(ex.filename)}`),
      };
    });

    // 5. Quick Actions
    const actionItems: PaletteItem[] = [
      {
        id: "action:sandbox",
        category: "actions",
        title:
          locale === "en"
            ? "Open Sandbox IDE & Live Go Transpiler"
            : "Buka Sandbox IDE & Live Go Transpiler",
        subtitle:
          locale === "en"
            ? "Write, compile, and inspect package main Go output"
            : "Tulis, kompilasi, dan lihat hasil package main Go",
        searchText: "sandbox ide editor compile go transpiler run",
        shortcut: "Ctrl E",
        onSelect: () => navigate("/sandbox"),
      },
      {
        id: "action:trace",
        category: "actions",
        title:
          locale === "en"
            ? "Open Trace Table Debugger"
            : "Buka Tabel Trace Debugger",
        subtitle:
          locale === "en"
            ? "Inspect line-by-line Kamus variable transitions"
            : "Inspeksi baris-per-baris nilai variabel Kamus",
        searchText: "trace table debugger step variabel kamus",
        shortcut: "Ctrl T",
        onSelect: () => navigate("/trace"),
      },
      {
        id: "action:random-problem",
        category: "actions",
        title: t.commandPalette.actions.randomProblem,
        subtitle:
          locale === "en"
            ? "Jump straight into an unsolved Alpro 1 problem"
            : "Langsung kerjakan soal Alpro 1 yang belum selesai",
        searchText: "random acak soal latihan practice",
        onSelect: () => {
          const id = pickRandomProblemId(localizedProblems, solvedSet);
          if (id) navigate(`/problems/${id}`);
        },
      },
      {
        id: "action:toggle-theme",
        category: "actions",
        title: t.commandPalette.actions.toggleTheme,
        subtitle: isDark
          ? locale === "en"
            ? "Switch to Light Mode (WCAG AA+)"
            : "Beralih ke Mode Terang (WCAG AA+)"
          : locale === "en"
            ? "Switch to Dark Mode (NeetCode default)"
            : "Beralih ke Mode Gelap (standar NeetCode)",
        searchText: "theme tema dark light gelap terang mode",
        onSelect: () => {
          setThemePreference(isDark ? "light" : "dark");
          onClose();
        },
      },
      {
        id: "action:toggle-locale",
        category: "actions",
        title: t.commandPalette.actions.toggleLocale,
        subtitle:
          locale === "id"
            ? "Ubah antarmuka & kurikulum ke English (EN)"
            : "Switch UI & curriculum to Bahasa Indonesia (ID)",
        searchText: "language bahasa locale indonesia english id en",
        onSelect: () => {
          toggleLocale();
          onClose();
        },
      },
      {
        id: "action:settings",
        category: "actions",
        title: t.commandPalette.actions.openSettings,
        subtitle: t.settings.subtitle,
        searchText: "settings pengaturan editor font tab sound export reset",
        onSelect: () => {
          onClose();
          onOpenSettings?.();
        },
      },
    ];

    const trimmed = query.trim();
    if (!trimmed) {
      return [
        {
          category: "dag" as const,
          label:
            locale === "en" ? "ROADMAP TOPICS (DAG)" : "TOPIK PETA BELAJAR (DAG)",
          items: dagItems.slice(0, 3),
        },
        {
          category: "problems" as const,
          label:
            locale === "en"
              ? `PRACTICE PROBLEMS (${localizedProblems.length})`
              : `SOAL LATIHAN (${localizedProblems.length})`,
          items: problemItems.slice(0, 4),
        },
        {
          category: "examples" as const,
          label:
            locale === "en"
              ? `SANDBOX FIXTURES (${localizedExamples.length} .pseudo)`
              : `FIXTURE SANDBOX (${localizedExamples.length} .pseudo)`,
          items: exampleItems.slice(0, 3),
        },
        {
          category: "courses" as const,
          label:
            locale === "en" ? "COURSE LESSONS" : "MATERI KURSUS",
          items: courseItems.slice(0, 2),
        },
        {
          category: "actions" as const,
          label:
            locale === "en"
              ? "QUICK ACTIONS & WORKSPACE"
              : "AKSI CEPAT & WORKSPACE",
          items: actionItems,
        },
      ];
    }

    const filterAndSort = (items: PaletteItem[], limit: number) =>
      items
        .map((item) => ({
          item,
          score: Math.max(
            fuzzyScore(trimmed, item.title) * 1.2,
            fuzzyScore(trimmed, item.searchText)
          ),
        }))
        .filter((entry) => entry.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, limit)
        .map((entry) => entry.item);

    const sections: Array<{
      category: PaletteCategory;
      label: string;
      items: PaletteItem[];
    }> = [
      {
        category: "dag",
        label:
          locale === "en" ? "ROADMAP TOPICS (DAG)" : "TOPIK PETA BELAJAR (DAG)",
        items: filterAndSort(dagItems, 5),
      },
      {
        category: "problems",
        label: t.commandPalette.groups.problems.toUpperCase(),
        items: filterAndSort(problemItems, 12),
      },
      {
        category: "courses",
        label: t.commandPalette.groups.courses.toUpperCase(),
        items: filterAndSort(courseItems, 6),
      },
      {
        category: "examples",
        label: t.commandPalette.groups.examples.toUpperCase(),
        items: filterAndSort(exampleItems, 6),
      },
      {
        category: "actions",
        label: t.commandPalette.groups.actions.toUpperCase(),
        items: filterAndSort(actionItems, 6),
      },
    ];

    return sections.filter((section) => section.items.length > 0);
  }, [
    completedLessonsSet,
    isDark,
    locale,
    localizedExamples,
    localizedProblems,
    localizedTracks,
    onClose,
    onOpenSettings,
    problemsByDagNode,
    query,
    router,
    solvedSet,
    t,
  ]);

  const flatItems = useMemo(
    () => grouped.flatMap((section) => section.items),
    [grouped]
  );

  const activeIndex =
    flatItems.length === 0 ? 0 : Math.min(selectedIndex, flatItems.length - 1);

  const scrollItemIntoView = (index: number) => {
    const container = listRef.current;
    if (!container) return;
    const el = container.querySelector<HTMLElement>(`[data-palette-idx="${index}"]`);
    el?.scrollIntoView({ block: "nearest" });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (flatItems.length === 0) return;
      const next = (activeIndex + 1) % flatItems.length;
      setSelectedIndex(next);
      scrollItemIntoView(next);
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (flatItems.length === 0) return;
      const prev = (activeIndex - 1 + flatItems.length) % flatItems.length;
      setSelectedIndex(prev);
      scrollItemIntoView(prev);
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      const chosen = flatItems[activeIndex];
      if (chosen) {
        chosen.onSelect();
      }
    }
  };

  const renderIcon = (item: PaletteItem) => {
    if (item.category === "dag") {
      return <GitFork className="h-4 w-4 text-[var(--nc-brand)] dark:text-[#5eead4]" />;
    }
    if (item.category === "problems") {
      return item.solved ? (
        <CheckCircle2 className="h-4 w-4 text-[var(--nc-emerald)]" />
      ) : (
        <Code2 className="h-4 w-4 text-[var(--nc-fg-muted)]" />
      );
    }
    if (item.category === "courses") {
      return <BookOpen className="h-4 w-4 text-[var(--nc-brand)] dark:text-[#5eead4]" />;
    }
    if (item.category === "examples") {
      return <FileCode2 className="h-4 w-4 text-[var(--nc-emerald)]" />;
    }
    if (item.id === "action:sandbox") {
      return <Terminal className="h-4 w-4 text-[var(--nc-brand)] dark:text-[#5eead4]" />;
    }
    if (item.id === "action:trace") {
      return <Table2 className="h-4 w-4 text-[var(--nc-brand)] dark:text-[#5eead4]" />;
    }
    if (item.id === "action:random-problem") {
      return <Shuffle className="h-4 w-4 text-[var(--nc-emerald)]" />;
    }
    if (item.id === "action:toggle-theme") {
      return isDark ? (
        <Sun className="h-4 w-4 text-[var(--nc-medium)]" />
      ) : (
        <Moon className="h-4 w-4 text-[var(--nc-brand)]" />
      );
    }
    if (item.id === "action:toggle-locale") {
      return <Globe className="h-4 w-4 text-[var(--nc-brand)] dark:text-[#5eead4]" />;
    }
    if (item.id === "action:settings") {
      return <SlidersHorizontal className="h-4 w-4 text-[var(--nc-fg-muted)]" />;
    }
    return <Settings className="h-4 w-4 text-[var(--nc-fg-muted)]" />;
  };

  const difficultyLabel = (d: Difficulty) =>
    d === "easy" ? t.common.easy : d === "medium" ? t.common.medium : t.common.hard;

  let runningIdx = 0;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-start justify-center bg-black/60 backdrop-blur-[2px] px-3 pt-[8vh] sm:px-4 sm:pt-[10vh] ${
        stage === "enter"
          ? "nc-backdrop-enter"
          : "nc-backdrop-exit pointer-events-none"
      }`}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onKeyDown={handleKeyDown}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.commandPalette.placeholder}
        className={`w-full max-w-2xl overflow-hidden rounded-2xl border border-[var(--nc-border)] bg-[var(--nc-bg-panel)] shadow-2xl ${
          stage === "enter" ? "nc-modal-enter" : "nc-modal-exit"
        }`}
      >
        {/* Search Input Header */}
        <div className="flex items-center gap-3 border-b border-[var(--nc-border-subtle)] px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-[var(--nc-brand)] dark:text-[#5eead4]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder={
              locale === "en"
                ? "Jump to DAG topic, problem (NUM-01), .pseudo fixture, or Sandbox IDE..."
                : "Lompat ke topik DAG, soal (NUM-01), file .pseudo, atau Sandbox IDE..."
            }
            className="w-full bg-transparent text-sm text-[var(--nc-fg)] placeholder:text-[var(--nc-fg-muted)] focus:outline-none"
          />
          <div className="flex shrink-0 items-center gap-1.5">
            <kbd className="hidden sm:inline-flex items-center rounded-md border border-[var(--nc-brand)]/40 bg-[var(--nc-brand-tint)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--nc-brand)] dark:border-[#36ADA3]/40 dark:text-[#5eead4]">
              Ctrl K
            </kbd>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.common.close}
              className="nc-press cursor-pointer rounded-md border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--nc-fg-muted)] transition-colors hover:border-[var(--nc-border-strong)] hover:text-[var(--nc-fg)]"
            >
              ESC
            </button>
          </div>
        </div>

        {/* Results List */}
        <div
          ref={listRef}
          className="max-h-[60vh] overflow-y-auto px-2.5 py-2.5 space-y-3"
        >
          {flatItems.length === 0 ? (
            <div className="px-4 py-10 text-center">
              <p className="text-sm font-medium text-[var(--nc-fg)]">
                {t.commandPalette.empty}
              </p>
              <p className="mt-1 text-xs text-[var(--nc-fg-muted)]">
                {locale === "en"
                  ? "Try searching by problem ID (IF-01, FOR-05), topic name, or .pseudo filename."
                  : "Coba cari dengan kode soal (IF-01, FOR-05), nama topik, atau nama file .pseudo."}
              </p>
            </div>
          ) : (
            grouped.map((section) => (
              <div key={section.category}>
                <div className="px-2.5 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--nc-fg-muted)]">
                  {section.label}
                </div>
                <div className="space-y-1">
                  {section.items.map((item) => {
                    const idx = runningIdx++;
                    const isActive = idx === activeIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        data-palette-idx={idx}
                        onMouseEnter={() => setSelectedIndex(idx)}
                        onClick={item.onSelect}
                        className={`nc-press flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors focus:outline-none ${
                          isActive
                            ? "border-[var(--nc-brand)] bg-[var(--nc-brand-tint)]"
                            : "border-transparent hover:bg-[var(--nc-bg-interactive)]"
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)]">
                            {renderIcon(item)}
                          </span>
                          <div className="min-w-0">
                            <p
                              className={`truncate text-sm font-semibold text-[var(--nc-fg)] ${
                                item.category === "examples" ? "font-mono text-[13px]" : ""
                              }`}
                            >
                              {item.title}
                            </p>
                            <p className="truncate text-xs text-[var(--nc-fg-muted)]">
                              {item.subtitle}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                          {item.difficulty ? (
                            <DifficultyBadge
                              difficulty={item.difficulty}
                              label={difficultyLabel(item.difficulty)}
                            />
                          ) : null}
                          {item.badgeText && !item.difficulty ? (
                            <span className="rounded-md border border-[var(--nc-border)] bg-[var(--nc-bg-card)] px-2 py-0.5 text-[11px] font-medium text-[var(--nc-fg-secondary)]">
                              {item.badgeText}
                            </span>
                          ) : null}
                          {item.shortcut ? (
                            <kbd className="rounded-md border border-[var(--nc-border)] bg-[var(--nc-bg-card)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--nc-fg-secondary)]">
                              {item.shortcut}
                            </kbd>
                          ) : null}
                          {isActive ? (
                            <span className="rounded-md bg-[var(--nc-brand)] px-2 py-0.5 text-[11px] font-semibold text-white dark:bg-[var(--nc-emerald)] dark:text-[#041718]">
                              Enter
                            </span>
                          ) : null}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--nc-border-subtle)] bg-[var(--nc-bg-elevated-0)] px-4 py-2.5 text-xs text-[var(--nc-fg-muted)]">
          <div className="flex items-center gap-3">
            <span>
              ↑↓: {t.commandPalette.footer.navigate}
            </span>
            <span>·</span>
            <span>
              Enter: {t.commandPalette.footer.select}
            </span>
            <span>·</span>
            <span>
              Esc: {t.commandPalette.footer.close}
            </span>
          </div>
          <span className="font-mono text-[11px] font-medium text-[var(--nc-fg-secondary)]">
            {locale === "en"
              ? `${localizedProblems.length} Problems · ${localizedExamples.length} Fixtures Indexed Locally`
              : `${localizedProblems.length} Soal · ${localizedExamples.length} Fixture Terindeks Lokal`}
          </span>
        </div>
      </div>
    </div>
  );
}

export function CommandPalette({
  open,
  onClose,
  onOpenSettings,
}: CommandPaletteProps) {
  const { mounted, stage } = useAnimatedPresence(open, 175);
  if (!mounted) return null;
  return (
    <CommandPaletteInner
      stage={stage}
      onClose={onClose}
      onOpenSettings={onOpenSettings}
    />
  );
}
