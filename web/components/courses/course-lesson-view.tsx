"use client";

import { Fragment, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Code2,
  Compass,
  Copy,
  FileCode2,
  Lightbulb,
  Play,
  Terminal,
  XCircle,
} from "lucide-react";
import { AppShell } from "@/components/shell/app-shell";
import {
  getCourseLesson,
  getLocalizedCourseLesson,
  type CourseLesson,
  type VisualComparisonCard,
} from "@/lib/curriculum";
import { useLocale, useT } from "@/lib/locale";
import {
  markLessonComplete,
  saveQuizAnswer,
  useProgress,
} from "@/lib/progress-store";
import { TOKEN_STYLE, tokenizeLine } from "@/lib/syntax-highlighter";

export interface CourseLessonViewProps {
  trackSlug: string;
  lessonSlug: string;
}

const SANDBOX_HANDOFF_KEY = "pseudo-sandbox-handoff";
const OPTION_LETTERS = ["A", "B", "C", "D"] as const;

/** Render lightweight inline markdown (`code`, **bold**, *italic*) safely without dangerouslySetInnerHTML. */
function renderInlineMarkdown(text: string): React.ReactNode[] {
  const pattern = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    const key = `${match.index}-${token.length}`;
    if (token.startsWith("`") && token.endsWith("`")) {
      parts.push(
        <code
          key={key}
          className="rounded border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-panel)] px-1.5 py-0.5 font-mono text-[0.88em] text-[var(--nc-fg)]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith("**") && token.endsWith("**")) {
      parts.push(
        <strong key={key} className="font-semibold text-[var(--nc-fg)]">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("*") && token.endsWith("*")) {
      parts.push(
        <em key={key} className="italic text-[var(--nc-fg-secondary)]">
          {token.slice(1, -1)}
        </em>
      );
    }
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
}

function MarkdownBody({ bodyMd }: { bodyMd: string }) {
  const lines = bodyMd.split("\n");
  const blocks: Array<
    | { kind: "paragraph"; text: string }
    | { kind: "list"; items: string[] }
  > = [];

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;
    if (trimmed.startsWith("- ")) {
      const itemText = trimmed.slice(2).trim();
      const prev = blocks[blocks.length - 1];
      if (prev && prev.kind === "list") {
        prev.items.push(itemText);
      } else {
        blocks.push({ kind: "list", items: [itemText] });
      }
    } else {
      blocks.push({ kind: "paragraph", text: trimmed });
    }
  }

  return (
    <div className="space-y-2.5 text-[13px] leading-relaxed text-[var(--nc-fg-secondary)] sm:text-sm">
      {blocks.map((block, idx) => {
        if (block.kind === "list") {
          return (
            <ul
              key={idx}
              className="space-y-1.5 pl-4 text-[var(--nc-fg-secondary)]"
            >
              {block.items.map((item, itemIdx) => (
                <li
                  key={itemIdx}
                  className="list-disc marker:text-[var(--nc-brand)]"
                >
                  {renderInlineMarkdown(item)}
                </li>
              ))}
            </ul>
          );
        }
        return <p key={idx}>{renderInlineMarkdown(block.text)}</p>;
      })}
    </div>
  );
}

function toneCardStyles(tone: VisualComparisonCard["tone"]) {
  switch (tone) {
    case "emerald":
      return {
        badge:
          "border-[var(--nc-easy)]/30 bg-[var(--nc-easy-bg)] text-[var(--nc-easy)]",
        result: "text-[var(--nc-emerald-bright)]",
        border: "border-[var(--nc-border-subtle)]",
      };
    case "amber":
      return {
        badge:
          "border-[var(--nc-medium)]/30 bg-[var(--nc-medium-bg)] text-[var(--nc-medium)]",
        result: "text-[var(--nc-medium)]",
        border: "border-[var(--nc-medium)]/25",
      };
    case "sky":
      return {
        badge:
          "border-sky-500/30 bg-sky-500/12 text-sky-600 dark:text-sky-400",
        result: "text-sky-600 dark:text-sky-400",
        border: "border-sky-500/20",
      };
  }
}

interface ChapterGroup {
  title: string;
  lessons: CourseLesson[];
}

export function CourseLessonView({
  trackSlug,
  lessonSlug,
}: CourseLessonViewProps) {
  const router = useRouter();
  const locale = useLocale();
  const t = useT();
  const progress = useProgress();

  const resolved = useMemo(
    () =>
      getLocalizedCourseLesson(trackSlug, lessonSlug, locale) ??
      getCourseLesson(trackSlug, lessonSlug),
    [trackSlug, lessonSlug, locale]
  );

  const [collapsedChapters, setCollapsedChapters] = useState<Set<string>>(
    () => new Set<string>()
  );
  const [mobileSyllabusOpen, setMobileSyllabusOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [quizAnimKey, setQuizAnimKey] = useState(0);

  const completedSet = useMemo(
    () => new Set<string>(progress.completedLessons),
    [progress.completedLessons]
  );

  if (!resolved) {
    return (
      <AppShell activeNav="courses">
        <div className="mx-auto max-w-xl px-4 py-16 text-center">
          <p className="text-sm text-[var(--nc-fg-muted)]">
            {locale === "en"
              ? "Lesson not found."
              : "Materi tidak ditemukan."}
          </p>
          <Link
            href="/courses"
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[var(--nc-brand)] px-4 py-2 text-xs font-semibold text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>
              {locale === "en" ? "Back to Courses" : "Kembali ke Katalog"}
            </span>
          </Link>
        </div>
      </AppShell>
    );
  }

  const { track, lesson, lessonIndex, prevLesson, nextLesson } = resolved;
  const lessonKey = `${track.slug}/${lesson.slug}`;
  const isLessonDone = completedSet.has(lessonKey);

  const chapters: ChapterGroup[] = [];
  for (const item of track.lessons) {
    const existing = chapters.find((c) => c.title === item.chapterTitle);
    if (existing) {
      existing.lessons.push(item);
    } else {
      chapters.push({ title: item.chapterTitle, lessons: [item] });
    }
  }

  const completedInTrack = track.lessons.filter((l) =>
    completedSet.has(`${track.slug}/${l.slug}`)
  ).length;
  const trackPct =
    track.lessons.length > 0
      ? Math.round((completedInTrack / track.lessons.length) * 100)
      : 0;

  const quizRecord = progress.quizAnswers[lesson.quiz.id];
  const quizAnswered = quizRecord !== undefined;
  const quizCorrect = quizRecord?.correct === true;

  const codeLines = lesson.exampleCode.trimEnd().split("\n");

  const toggleChapter = (title: string) => {
    setCollapsedChapters((prev) => {
      const next = new Set(prev);
      if (next.has(title)) next.delete(title);
      else next.add(title);
      return next;
    });
  };

  const handleOpenInSandbox = () => {
    try {
      sessionStorage.setItem(
        SANDBOX_HANDOFF_KEY,
        JSON.stringify({
          code: lesson.exampleCode,
          filename: lesson.exampleFile,
          input: lesson.exampleInput ?? "",
        })
      );
    } catch {
      // Ignore storage failures in restricted browsing contexts
    }
    const encoded = encodeURIComponent(lesson.exampleCode);
    const targetUrl =
      encoded.length <= 1800 ? `/sandbox?code=${encoded}` : "/sandbox";
    router.push(targetUrl);
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(lesson.exampleCode);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handleSelectQuizOption = (optionIndex: number) => {
    const isCorrect = optionIndex === lesson.quiz.correctIndex;
    saveQuizAnswer(lesson.quiz.id, optionIndex, isCorrect);
    setQuizAnimKey((prev) => prev + 1);
  };

  const handleCompleteAndContinue = () => {
    markLessonComplete(lessonKey);
    if (nextLesson) {
      router.push(`/courses/${track.slug}/${nextLesson.slug}`);
    } else {
      router.push("/courses");
    }
  };

  return (
    <AppShell
      activeNav="courses"
      ctaSlot={
        <Link
          href="/sandbox"
          className="inline-flex h-8 items-center rounded-lg bg-[var(--nc-brand)] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[var(--nc-brand-hover)]"
        >
          {t.nav.openSandbox}
        </Link>
      }
    >
      <div className="flex min-h-[calc(100dvh-3.5rem)] w-full flex-col lg:flex-row">
        {/* Desktop Collapsible Chapter/Lesson Sidebar (lg+) */}
        <aside
          aria-label={t.courses.lesson.syllabus}
          className="hidden w-[284px] shrink-0 flex-col justify-between border-r border-[var(--nc-border-subtle)] bg-[var(--nc-bg-elevated-0)] lg:sticky lg:top-14 lg:flex lg:h-[calc(100dvh-3.5rem)]"
        >
          <div className="flex min-h-0 flex-1 flex-col">
            {/* Sidebar Header */}
            <div className="border-b border-[var(--nc-border-subtle)] p-4">
              <Link
                href="/courses"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--nc-brand)] transition-colors hover:underline dark:text-[#5eead4]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>
                  {locale === "en" ? "Course Catalog" : "Katalog Kursus"}
                </span>
              </Link>

              <h2 className="mt-2.5 text-sm font-bold leading-snug text-[var(--nc-fg)]">
                {track.title}
              </h2>

              <div className="mt-3 flex items-center justify-between text-[11px] font-semibold tabular-nums">
                <span className="font-mono text-[var(--nc-emerald-bright)]">
                  {completedInTrack} / {track.lessons.length}{" "}
                  {t.courses.completedBadge}
                </span>
                <span className="font-mono text-[var(--nc-fg-muted)]">
                  {trackPct}%
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--nc-bg-raised)]">
                <div
                  className="h-full rounded-full bg-[var(--nc-emerald)] transition-all duration-500"
                  data-nc-bar style={{ width: `${trackPct}%` }}
                />
              </div>
            </div>

            {/* Chapter Accordions */}
            <div className="flex-1 space-y-2 overflow-y-auto p-3">
              {chapters.map((chapter) => {
                const isCollapsed = collapsedChapters.has(chapter.title);
                const isOpen = !isCollapsed;
                const chapterDone = chapter.lessons.filter((l) =>
                  completedSet.has(`${track.slug}/${l.slug}`)
                ).length;
                const chapterComplete =
                  chapterDone === chapter.lessons.length &&
                  chapter.lessons.length > 0;

                return (
                  <div
                    key={chapter.title}
                    className="overflow-hidden rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)]/70"
                  >
                    <button
                      type="button"
                      onClick={() => toggleChapter(chapter.title)}
                      aria-expanded={isOpen}
                      className="flex w-full cursor-pointer items-center justify-between gap-2 px-3 py-2.5 text-left transition-colors hover:bg-[var(--nc-bg-interactive)]/60"
                    >
                      <span className="flex min-w-0 items-center gap-1.5">
                        <ChevronRight
                          className={`h-3.5 w-3.5 shrink-0 text-[var(--nc-fg-muted)] transition-transform duration-200 ${
                            isOpen ? "rotate-90" : ""
                          }`}
                        />
                        <span className="truncate text-xs font-bold text-[var(--nc-fg)]">
                          {chapter.title}
                        </span>
                      </span>
                      <span
                        className={`shrink-0 font-mono text-[11px] font-semibold tabular-nums ${
                          chapterComplete
                            ? "text-[var(--nc-emerald-bright)]"
                            : "text-[var(--nc-fg-muted)]"
                        }`}
                      >
                        {chapterDone}/{chapter.lessons.length}
                      </span>
                    </button>

                    <div
                      className="nc-accordion-grid"
                      data-open={isOpen}
                      aria-hidden={!isOpen}
                    >
                      <div className="nc-accordion-inner">
                        <div className="space-y-1 border-t border-[var(--nc-border-subtle)] p-1.5">
                          {chapter.lessons.map((item) => {
                            const itemKey = `${track.slug}/${item.slug}`;
                            const isCurrent = item.slug === lesson.slug;
                            const isDone = completedSet.has(itemKey);

                            return (
                              <Link
                                key={item.slug}
                                href={`/courses/${track.slug}/${item.slug}`}
                                aria-current={isCurrent ? "page" : undefined}
                                className={`flex items-start gap-2.5 rounded-lg border px-2.5 py-2 transition-colors ${
                                  isCurrent
                                    ? "border-[var(--nc-brand)] bg-[var(--nc-brand-tint)]/75 text-[var(--nc-fg)]"
                                    : "border-transparent text-[var(--nc-fg-secondary)] hover:bg-[var(--nc-bg-interactive)] hover:text-[var(--nc-fg)]"
                                }`}
                              >
                                <span className="mt-0.5 shrink-0">
                                  {isCurrent ? (
                                    <Play className="h-3.5 w-3.5 fill-current text-[var(--nc-brand)] dark:text-[#5eead4]" />
                                  ) : isDone ? (
                                    <CheckCircle2 className="h-3.5 w-3.5 text-[var(--nc-emerald-bright)]" />
                                  ) : (
                                    <Circle className="h-3.5 w-3.5 text-[var(--nc-fg-muted)]" />
                                  )}
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="block text-xs font-semibold leading-snug">
                                    {item.code} {item.title}
                                  </span>
                                  <span className="mt-0.5 flex items-center gap-1.5 font-mono text-[10px] text-[var(--nc-fg-muted)]">
                                    <span>
                                      {item.durationMin}{" "}
                                      {locale === "en" ? "min" : "mnt"}
                                    </span>
                                    {isCurrent ? (
                                      <span className="text-[var(--nc-brand)] dark:text-[#5eead4]">
                                        · {locale === "en" ? "Active" : "Aktif"}{" "}
                                        · {locale === "en" ? "Quiz" : "Kuis"}
                                      </span>
                                    ) : isDone ? (
                                      <span className="text-[var(--nc-emerald-bright)]">
                                        · {t.courses.completedBadge}
                                      </span>
                                    ) : null}
                                  </span>
                                </span>
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Sidebar Footer */}
          <div className="flex items-center justify-between border-t border-[var(--nc-border-subtle)] px-4 py-2.5 font-mono text-[11px] text-[var(--nc-fg-muted)]">
            <span>
              CAK1BAB3 · {lesson.weekLabel}
            </span>
            <span className="inline-flex items-center gap-1.5 text-[var(--nc-emerald-bright)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--nc-emerald)]" />
              <span>{locale === "en" ? "Local" : "Lokal"}</span>
            </span>
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Mobile Chapter/Lesson Dropdown (< lg) */}
          <div className="border-b border-[var(--nc-border-subtle)] bg-[var(--nc-bg-panel)] px-4 py-3 lg:hidden">
            <div className="flex items-center justify-between gap-2">
              <Link
                href="/courses"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--nc-brand)] dark:text-[#5eead4]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>
                  {locale === "en" ? "Courses" : "Katalog Kursus"}
                </span>
              </Link>
              <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--nc-brand)]/35 bg-[var(--nc-brand-tint)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--nc-brand)] dark:text-[#5eead4]">
                <BookOpen className="h-3 w-3" />
                <span>
                  {completedInTrack}/{track.lessons.length}
                </span>
              </span>
            </div>

            <button
              type="button"
              onClick={() => setMobileSyllabusOpen((prev) => !prev)}
              aria-expanded={mobileSyllabusOpen}
              className="mt-2.5 flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-[var(--nc-border)] bg-[var(--nc-bg-card)] px-3.5 py-2.5 text-left"
            >
              <span className="flex min-w-0 items-center gap-2">
                <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--nc-brand)]" />
                <span className="truncate text-xs font-semibold text-[var(--nc-fg)]">
                  {locale === "en" ? "Ch." : "Bab"} {lesson.code} ·{" "}
                  {lesson.title}
                </span>
              </span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-[var(--nc-fg-muted)] transition-transform ${
                  mobileSyllabusOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            <div
              className="nc-accordion-grid"
              data-open={mobileSyllabusOpen}
              aria-hidden={!mobileSyllabusOpen}
            >
              <div className="nc-accordion-inner">
                <div className="mt-2 space-y-2 rounded-xl border border-[var(--nc-border)] bg-[var(--nc-bg-card)] p-2.5 shadow-lg">
                  {chapters.map((chapter) => (
                    <div key={chapter.title}>
                      <p className="px-2 py-1 text-[10px] font-bold tracking-wider uppercase text-[var(--nc-fg-muted)]">
                        {chapter.title}
                      </p>
                      <div className="space-y-1">
                        {chapter.lessons.map((item) => {
                          const isCurrent = item.slug === lesson.slug;
                          const isDone = completedSet.has(
                            `${track.slug}/${item.slug}`
                          );
                          return (
                            <Link
                              key={item.slug}
                              href={`/courses/${track.slug}/${item.slug}`}
                              onClick={() => setMobileSyllabusOpen(false)}
                              className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs ${
                                isCurrent
                                  ? "bg-[var(--nc-brand-tint)] font-semibold text-[var(--nc-fg)]"
                                  : "text-[var(--nc-fg-secondary)] hover:bg-[var(--nc-bg-interactive)]"
                              }`}
                            >
                              <span className="flex min-w-0 items-center gap-2">
                                {isDone ? (
                                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--nc-emerald-bright)]" />
                                ) : (
                                  <Circle className="h-3.5 w-3.5 shrink-0 text-[var(--nc-fg-muted)]" />
                                )}
                                <span className="truncate">
                                  {item.code} {item.title}
                                </span>
                              </span>
                              <span className="shrink-0 font-mono text-[10px] text-[var(--nc-fg-muted)]">
                                {item.durationMin}{" "}
                                {locale === "en" ? "min" : "mnt"}
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Lesson Content Area */}
          <div className="flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
            <div
              key={lesson.slug}
              className="nc-page-enter mx-auto max-w-5xl space-y-5"
            >
              {/* Top Header Bar */}
              <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md border border-[var(--nc-brand)]/35 bg-[var(--nc-brand-tint)] px-2.5 py-0.5 font-mono text-[11px] font-bold tracking-wider uppercase text-[var(--nc-brand)] dark:text-[#5eead4]">
                      {locale === "en" ? "CH." : "BAB"} {lesson.code} ·{" "}
                      {lesson.weekLabel}
                    </span>
                    <span className="rounded-md border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-sky-600 dark:text-sky-400">
                      {lesson.specBadge}
                    </span>
                    {isLessonDone ? (
                      <span className="inline-flex items-center gap-1 rounded-md border border-[var(--nc-emerald)]/30 bg-[var(--nc-emerald-tint)] px-2 py-0.5 text-[11px] font-semibold text-[var(--nc-emerald-bright)]">
                        <CheckCircle2 className="h-3 w-3" />
                        <span>{t.courses.lesson.markedComplete}</span>
                      </span>
                    ) : null}
                  </div>

                  <h1 className="mt-2.5 text-xl font-extrabold tracking-tight text-[var(--nc-fg)] sm:text-2xl">
                    {lesson.title}
                  </h1>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--nc-fg-muted)] sm:text-sm">
                    {lesson.summary}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleOpenInSandbox}
                  className="nc-press inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[var(--nc-brand)] px-4 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[var(--nc-brand-hover)]"
                >
                  <Terminal className="h-4 w-4" />
                  <span>{t.courses.lesson.openInSandbox}</span>
                </button>
              </header>

              {/* Visual Concept Comparison Card (when present) */}
              {lesson.visualCards && lesson.visualCards.length > 0 ? (
                <section className="rounded-2xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Compass className="h-4 w-4 text-sky-500 dark:text-sky-400" />
                      <h2 className="font-mono text-[11px] font-bold tracking-[0.08em] uppercase text-sky-600 dark:text-sky-400">
                        {locale === "en"
                          ? "VISUAL CONCEPT DIAGRAM · KEY COMPARISON"
                          : "DIAGRAM KONSEP VISUAL · PERBANDINGAN UTAMA"}
                      </h2>
                    </div>
                    <span className="text-[11px] text-[var(--nc-fg-muted)]">
                      {lesson.specBadge}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                    {lesson.visualCards.map((card, idx) => {
                      const tone = toneCardStyles(card.tone);
                      return (
                        <div
                          key={idx}
                          className={`nc-card-lift flex flex-col justify-between rounded-xl border bg-[var(--nc-bg-panel)] p-3.5 ${tone.border}`}
                        >
                          <div>
                            <div className="flex flex-wrap items-center justify-between gap-1.5">
                              <span
                                className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold ${tone.badge}`}
                              >
                                {card.badge}
                              </span>
                              {card.warningBadge ? (
                                <span className="rounded-md border border-[var(--nc-medium)]/30 bg-[var(--nc-medium-bg)] px-2 py-0.5 text-[10px] font-bold text-[var(--nc-medium)]">
                                  {card.warningBadge}
                                </span>
                              ) : null}
                            </div>

                            <div className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-elevated-0)] px-3 py-2.5 font-mono text-xs sm:text-[13px]">
                              <span className="font-semibold text-[var(--nc-fg)]">
                                {card.expression}
                              </span>
                              <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--nc-fg-muted)]" />
                              <span className={`font-bold ${tone.result}`}>
                                {card.result}
                              </span>
                            </div>
                          </div>

                          <p className="mt-2.5 text-[11px] leading-relaxed text-[var(--nc-fg-muted)]">
                            {card.caption}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </section>
              ) : null}

              {/* Readable Theory Sections */}
              {lesson.sections.length > 0 ? (
                <section className="grid grid-cols-1 gap-4">
                  {lesson.sections.map((section, idx) => (
                    <article
                      key={idx}
                      className="rounded-2xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] p-4 sm:p-5"
                    >
                      <h2 className="mb-2.5 text-sm font-bold text-[var(--nc-fg)] sm:text-[15px]">
                        {section.heading}
                      </h2>
                      <MarkdownBody bodyMd={section.bodyMd} />
                    </article>
                  ))}
                </section>
              ) : null}

              {/* 2-Column Interactive Grid: Runnable Example + Concept Quiz */}
              <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
                {/* Left Column: Syntax-Highlighted .pseudo Card + Kamus & Go Notes */}
                <div className="flex flex-col gap-4 xl:col-span-6">
                  <div className="overflow-hidden rounded-2xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)]">
                    {/* Code Card Header */}
                    <div className="flex items-center justify-between gap-2 border-b border-[var(--nc-border-subtle)] bg-[var(--nc-bg-panel)] px-4 py-2.5">
                      <div className="flex min-w-0 items-center gap-2">
                        <FileCode2 className="h-4 w-4 shrink-0 text-[var(--nc-brand)] dark:text-[#5eead4]" />
                        <span className="truncate font-mono text-xs font-semibold text-[var(--nc-fg)]">
                          {lesson.exampleFile}
                        </span>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <span className="hidden rounded border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] px-2 py-0.5 text-[10px] font-medium text-[var(--nc-fg-muted)] sm:inline-block">
                          {locale === "en" ? "Lesson Example" : "Contoh Materi"}
                        </span>
                        <button
                          type="button"
                          onClick={handleCopyCode}
                          aria-label={t.common.copy}
                          className="nc-press inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] px-2 text-[11px] font-medium text-[var(--nc-fg-secondary)] transition-colors hover:text-[var(--nc-fg)]"
                        >
                          {copiedCode ? (
                            <Check className="h-3 w-3 text-[var(--nc-emerald-bright)]" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                          <span>
                            {copiedCode ? t.common.copied : t.common.copy}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={handleOpenInSandbox}
                          className="nc-press inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border border-[var(--nc-emerald)]/35 bg-[var(--nc-emerald-tint)] px-2 text-[11px] font-semibold text-[var(--nc-emerald-bright)] transition-opacity hover:opacity-90"
                        >
                          <Play className="h-3 w-3" />
                          <span>{locale === "en" ? "Try" : "Coba"}</span>
                        </button>
                      </div>
                    </div>

                    {/* Syntax-Highlighted Pseudocode Lines */}
                    <div className="overflow-x-auto bg-[var(--nc-bg-elevated-0)] px-3 py-3.5 font-mono text-xs leading-6">
                      {codeLines.map((line, lineIdx) => {
                        const tokens = tokenizeLine(line);
                        return (
                          <div key={lineIdx} className="flex">
                            <span className="w-8 shrink-0 select-none pr-3 text-right text-[11px] text-[var(--nc-fg-muted)]/60 tabular-nums">
                              {String(lineIdx + 1).padStart(2, "0")}
                            </span>
                            <span className="whitespace-pre">
                              {tokens.length === 0 ? (
                                " "
                              ) : (
                                tokens.map((tok, tokIdx) => (
                                  <span
                                    key={tokIdx}
                                    style={TOKEN_STYLE[tok.type]}
                                  >
                                    {tok.text}
                                  </span>
                                ))
                              )}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Optional Input Preview */}
                    {lesson.exampleInput ? (
                      <div className="flex flex-wrap items-center gap-2 border-t border-[var(--nc-border-subtle)] bg-[var(--nc-bg-panel)]/70 px-4 py-2 font-mono text-[11px]">
                        <span className="font-bold uppercase text-[var(--nc-fg-muted)]">
                          INPUT:
                        </span>
                        <span className="rounded bg-[var(--nc-bg-interactive)] px-2 py-0.5 text-[var(--nc-fg)]">
                          {lesson.exampleInput.replace(/\n/g, " · ")}
                        </span>
                      </div>
                    ) : null}

                    {/* Output + Go Parity Footer Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--nc-border-subtle)] bg-[var(--nc-bg-panel)] px-4 py-2.5 font-mono text-[11px]">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="font-bold uppercase text-[var(--nc-fg-muted)]">
                          OUTPUT:
                        </span>
                        <span className="truncate font-semibold text-[var(--nc-emerald-bright)]">
                          {lesson.exampleOutput.replace(/\n/g, " | ")}
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400">
                        <Code2 className="h-3.5 w-3.5 shrink-0" />
                        <span>
                          {locale === "en"
                            ? "Go 1:1 Parity"
                            : "Paritas Go 1:1"}
                        </span>
                      </span>
                    </div>
                  </div>

                  {/* Amber CATATAN RINGKAS KAMUS Callout */}
                  <div className="rounded-xl border border-[var(--nc-medium)]/30 bg-[var(--nc-medium-bg)]/45 p-4">
                    <div className="flex items-center gap-2">
                      <Lightbulb className="h-4 w-4 shrink-0 text-[var(--nc-medium)]" />
                      <h3 className="font-mono text-[11px] font-bold tracking-wider uppercase text-[var(--nc-medium)]">
                        {locale === "en"
                          ? "KAMUS QUICK NOTE"
                          : "CATATAN RINGKAS KAMUS"}
                      </h3>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[var(--nc-fg-secondary)]">
                      {renderInlineMarkdown(lesson.kamusNote)}
                    </p>
                  </div>

                  {/* Go Parity Callout */}
                  <div className="rounded-xl border border-sky-500/25 bg-sky-500/8 p-4">
                    <div className="flex items-center gap-2">
                      <Code2 className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
                      <h3 className="font-mono text-[11px] font-bold tracking-wider uppercase text-sky-600 dark:text-sky-400">
                        {t.courses.lesson.goNoteTitle}
                      </h3>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[var(--nc-fg-secondary)]">
                      {renderInlineMarkdown(lesson.goNote)}
                    </p>
                  </div>
                </div>

                {/* Right Column: Interactive Uji Pemahaman Konsep Quiz */}
                <div className="xl:col-span-6">
                  <div className="flex h-full flex-col justify-between rounded-2xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] p-4 sm:p-5">
                    <div>
                      {/* Quiz Header */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded-md border border-[var(--nc-brand)]/35 bg-[var(--nc-brand-tint)] px-2.5 py-0.5 font-mono text-[11px] font-bold tracking-wider uppercase text-[var(--nc-brand)] dark:text-[#5eead4]">
                          {locale === "en"
                            ? "CONCEPT CHECK QUIZ #1"
                            : "UJI PEMAHAMAN KONSEP #1"}
                        </span>

                        {quizAnswered ? (
                          quizCorrect ? (
                            <span className="inline-flex items-center gap-1 rounded-md border border-[var(--nc-emerald)]/35 bg-[var(--nc-emerald-tint)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--nc-emerald-bright)]">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>
                                {locale === "en"
                                  ? "Correct · Completed"
                                  : "Jawaban Benar · Tuntas"}
                              </span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-md border border-[var(--nc-hard)]/35 bg-[var(--nc-hard-bg)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--nc-hard)]">
                              <XCircle className="h-3.5 w-3.5" />
                              <span>
                                {locale === "en"
                                  ? "Not Quite · Try Again"
                                  : "Belum Tepat · Coba Lagi"}
                              </span>
                            </span>
                          )
                        ) : (
                          <span className="text-[11px] text-[var(--nc-fg-muted)]">
                            {locale === "en"
                              ? "Select 1 option"
                              : "Pilih 1 jawaban"}
                          </span>
                        )}
                      </div>

                      {/* Quiz Prompt */}
                      <h3 className="mt-4 text-sm font-bold leading-snug text-[var(--nc-fg)] sm:text-[15px]">
                        {renderInlineMarkdown(lesson.quiz.prompt)}
                      </h3>

                      {/* 4 Multiple-Choice Options */}
                      <div className="mt-4 space-y-2.5">
                        {lesson.quiz.options.map((optionText, idx) => {
                          const letter =
                            OPTION_LETTERS[idx] ?? String(idx + 1);
                          const isSelected = quizRecord?.selected === idx;
                          const isSelectedCorrect =
                            isSelected && quizRecord?.correct === true;
                          const isSelectedWrong =
                            isSelected && quizRecord?.correct === false;

                          let containerStyle =
                            "border-[var(--nc-border)] bg-[var(--nc-bg-panel)] text-[var(--nc-fg-secondary)] hover:border-[var(--nc-border-strong)] hover:text-[var(--nc-fg)]";
                          let badgeStyle =
                            "border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] text-[var(--nc-fg-secondary)]";

                          if (isSelectedCorrect) {
                            containerStyle =
                              "border-[var(--nc-emerald)] bg-[var(--nc-emerald-tint)]/75 text-[var(--nc-fg)] ring-1 ring-[var(--nc-emerald)]/40";
                            badgeStyle =
                              "border-[var(--nc-emerald)] bg-[var(--nc-emerald)] text-[#041718]";
                          } else if (isSelectedWrong) {
                            containerStyle =
                              "border-[var(--nc-hard)] bg-[var(--nc-hard-bg)]/80 text-[var(--nc-fg)] ring-1 ring-[var(--nc-hard)]/35";
                            badgeStyle =
                              "border-[var(--nc-hard)] bg-[var(--nc-hard)] text-white";
                          }

                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => handleSelectQuizOption(idx)}
                              aria-pressed={isSelected}
                              className={`nc-press flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-left transition-colors ${containerStyle}`}
                            >
                              <span className="flex min-w-0 items-center gap-3">
                                <span
                                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border font-mono text-xs font-bold ${badgeStyle}`}
                                >
                                  {letter}
                                </span>
                                <span className="text-xs font-medium leading-snug sm:text-[13px]">
                                  {renderInlineMarkdown(optionText)}
                                </span>
                              </span>

                              {isSelectedCorrect ? (
                                <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--nc-emerald-bright)]" />
                              ) : isSelectedWrong ? (
                                <XCircle className="h-4 w-4 shrink-0 text-[var(--nc-hard)]" />
                              ) : null}
                            </button>
                          );
                        })}
                      </div>

                      {/* Instant Explanation Feedback Card */}
                      {quizAnswered ? (
                        <div
                          key={`${lesson.quiz.id}-${quizRecord.selected}-${quizAnimKey}`}
                          role="status"
                          className={`mt-4 rounded-xl border p-4 ${
                            quizCorrect
                              ? "nc-verdict-accepted border-[var(--nc-emerald)]/35 bg-[var(--nc-emerald-tint)]/65"
                              : "nc-verdict-shake border-[var(--nc-hard)]/35 bg-[var(--nc-hard-bg)]/70"
                          }`}
                        >
                          <div
                            className={`flex items-center gap-2 text-xs font-bold ${
                              quizCorrect
                                ? "text-[var(--nc-emerald-bright)]"
                                : "text-[var(--nc-hard)]"
                            }`}
                          >
                            {quizCorrect ? (
                              <Fragment>
                                <CheckCircle2 className="h-4 w-4 shrink-0" />
                                <span>{t.courses.lesson.correctFeedback}</span>
                              </Fragment>
                            ) : (
                              <Fragment>
                                <XCircle className="h-4 w-4 shrink-0" />
                                <span>{t.courses.lesson.wrongFeedback}</span>
                              </Fragment>
                            )}
                          </div>
                          <p className="mt-2 text-xs leading-relaxed text-[var(--nc-fg-secondary)]">
                            {renderInlineMarkdown(lesson.quiz.explanation)}
                          </p>
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </div>

          {/* Sticky Bottom Lesson Navigation Bar */}
          <footer className="sticky bottom-14 z-20 border-t border-[var(--nc-border-subtle)] bg-[var(--nc-bg-elevated-0)]/95 px-4 py-3 backdrop-blur-md sm:px-6 lg:bottom-0 lg:px-8">
            <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">
              {prevLesson ? (
                <Link
                  href={`/courses/${track.slug}/${prevLesson.slug}`}
                  className="nc-press inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-card)] px-3.5 text-xs font-semibold text-[var(--nc-fg-secondary)] transition-colors hover:border-[var(--nc-border-strong)] hover:text-[var(--nc-fg)]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">
                    {locale === "en"
                      ? "Previous Lesson"
                      : "Materi Sebelumnya"}
                  </span>
                  <span className="sm:hidden">{t.common.previous}</span>
                </Link>
              ) : (
                <Link
                  href="/courses"
                  className="nc-press inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-card)] px-3.5 text-xs font-semibold text-[var(--nc-fg-secondary)] transition-colors hover:border-[var(--nc-border-strong)] hover:text-[var(--nc-fg)]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">
                    {locale === "en" ? "Course Catalog" : "Katalog Kursus"}
                  </span>
                  <span className="sm:hidden">{t.common.back}</span>
                </Link>
              )}

              <p className="hidden text-center font-mono text-xs text-[var(--nc-fg-muted)] md:block">
                {locale === "en" ? "Ch." : "Bab"} {lesson.code} (
                {lessonIndex + 1}/{track.lessons.length}) ·{" "}
                {quizCorrect
                  ? locale === "en"
                    ? "Concept Quiz 1/1 Done"
                    : "Kuis Konsep 1/1 Selesai"
                  : locale === "en"
                    ? "1 Concept Quiz"
                    : "Kuis Konsep"}
              </p>

              <button
                type="button"
                onClick={handleCompleteAndContinue}
                className={`nc-press group inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg px-4 text-xs font-semibold transition-colors ${
                  isLessonDone
                    ? "bg-[var(--nc-emerald)] text-[#041718] hover:opacity-90"
                    : "bg-[var(--nc-brand)] text-white hover:bg-[var(--nc-brand-hover)]"
                }`}
              >
                <Check className="h-3.5 w-3.5" />
                <span>
                  {nextLesson
                    ? locale === "en"
                      ? "Mark Complete & Next"
                      : "Tandai Selesai & Lanjut"
                    : locale === "en"
                      ? "Complete Track"
                      : "Selesai & Ke Katalog"}
                </span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
            </div>
          </footer>
        </div>
      </div>
    </AppShell>
  );
}
