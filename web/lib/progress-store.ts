"use client";

import { useSyncExternalStore } from "react";
import type { JudgeVerdictType } from "@/lib/judge";

export interface SubmissionRecord {
  id: string;
  timestamp: number;
  verdict: JudgeVerdictType;
  passedCases: number;
  totalCases: number;
  durationMs: number;
  code: string;
}

export interface QuizAnswerRecord {
  selected: number;
  correct: boolean;
}

export interface FlashQuizScoreRecord {
  score: number;
  total: number;
  completedAt: number;
}

export interface UserProgressState {
  version: 2;
  solvedIds: string[];
  starredIds: string[];
  drafts: Record<string, string>;
  submissions: Record<string, SubmissionRecord[]>;
  completedLessons: string[];
  quizAnswers: Record<string, QuizAnswerRecord>;
  flashQuizScore?: FlashQuizScoreRecord;
  activeDays: string[];
  /** Math Syntax track. Kept apart from problem ids; missing in older saves. */
  mathSolvedIds: string[];
  mathStarredIds: string[];
  mathDrafts: Record<string, string>;
}

export type SubmissionRecordInput = Omit<SubmissionRecord, "id" | "timestamp"> & {
  id?: string;
  timestamp?: number;
};

export type ImportProgressResult =
  | { ok: true; state: UserProgressState }
  | { ok: false; error: string };

const STORAGE_KEY = "pseudo-v2-progress";
const MAX_SUBMISSIONS_PER_PROBLEM = 10;
const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;

const VALID_VERDICTS = new Set<JudgeVerdictType>([
  "ACCEPTED",
  "WRONG_ANSWER",
  "COMPILE_ERROR",
  "RUNTIME_ERROR",
  "TIME_LIMIT_EXCEEDED",
]);

export const EMPTY_PROGRESS: UserProgressState = Object.freeze({
  version: 2,
  solvedIds: [],
  starredIds: [],
  drafts: {},
  submissions: {},
  completedLessons: [],
  quizAnswers: {},
  activeDays: [],
  mathSolvedIds: [],
  mathStarredIds: [],
  mathDrafts: {},
});

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function uniqueStrings(input: unknown): string[] {
  if (!Array.isArray(input)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of input) {
    if (typeof item === "string" && item.length > 0 && !seen.has(item)) {
      seen.add(item);
      out.push(item);
    }
  }
  return out;
}

function normalizeActiveDays(input: unknown): string[] {
  return uniqueStrings(input)
    .filter((day) => DATE_KEY_RE.test(day))
    .sort();
}

function normalizeSubmissionRecord(raw: unknown): SubmissionRecord | null {
  if (!isRecord(raw)) return null;
  if (typeof raw.id !== "string" || !raw.id) return null;
  if (typeof raw.timestamp !== "number" || !Number.isFinite(raw.timestamp)) return null;
  if (typeof raw.verdict !== "string" || !VALID_VERDICTS.has(raw.verdict as JudgeVerdictType)) {
    return null;
  }
  if (typeof raw.passedCases !== "number" || !Number.isFinite(raw.passedCases)) return null;
  if (typeof raw.totalCases !== "number" || !Number.isFinite(raw.totalCases)) return null;
  if (typeof raw.durationMs !== "number" || !Number.isFinite(raw.durationMs)) return null;
  if (typeof raw.code !== "string") return null;

  return {
    id: raw.id,
    timestamp: Math.max(0, Math.round(raw.timestamp)),
    verdict: raw.verdict as JudgeVerdictType,
    passedCases: Math.max(0, Math.trunc(raw.passedCases)),
    totalCases: Math.max(0, Math.trunc(raw.totalCases)),
    durationMs: Math.max(0, Math.round(raw.durationMs)),
    code: raw.code,
  };
}

function normalizeDrafts(input: unknown): Record<string, string> {
  const drafts: Record<string, string> = {};
  if (isRecord(input)) {
    for (const [id, text] of Object.entries(input)) {
      if (id && typeof text === "string") {
        drafts[id] = text;
      }
    }
  }
  return drafts;
}

function normalizeProgress(raw: unknown): UserProgressState {
  if (!isRecord(raw)) return EMPTY_PROGRESS;

  const submissions: Record<string, SubmissionRecord[]> = {};
  if (isRecord(raw.submissions)) {
    for (const [problemId, list] of Object.entries(raw.submissions)) {
      if (!problemId || !Array.isArray(list)) continue;
      const valid = list
        .map(normalizeSubmissionRecord)
        .filter((item): item is SubmissionRecord => item !== null)
        .slice(0, MAX_SUBMISSIONS_PER_PROBLEM);
      if (valid.length > 0) {
        submissions[problemId] = valid;
      }
    }
  }

  const quizAnswers: Record<string, QuizAnswerRecord> = {};
  if (isRecord(raw.quizAnswers)) {
    for (const [quizId, entry] of Object.entries(raw.quizAnswers)) {
      if (
        quizId &&
        isRecord(entry) &&
        typeof entry.selected === "number" &&
        Number.isFinite(entry.selected) &&
        typeof entry.correct === "boolean"
      ) {
        quizAnswers[quizId] = {
          selected: Math.trunc(entry.selected),
          correct: entry.correct,
        };
      }
    }
  }

  let flashQuizScore: FlashQuizScoreRecord | undefined;
  if (
    isRecord(raw.flashQuizScore) &&
    typeof raw.flashQuizScore.score === "number" &&
    Number.isFinite(raw.flashQuizScore.score) &&
    typeof raw.flashQuizScore.total === "number" &&
    Number.isFinite(raw.flashQuizScore.total) &&
    typeof raw.flashQuizScore.completedAt === "number" &&
    Number.isFinite(raw.flashQuizScore.completedAt)
  ) {
    flashQuizScore = {
      score: Math.max(0, Math.trunc(raw.flashQuizScore.score)),
      total: Math.max(0, Math.trunc(raw.flashQuizScore.total)),
      completedAt: Math.max(0, Math.round(raw.flashQuizScore.completedAt)),
    };
  }

  return {
    version: 2,
    solvedIds: uniqueStrings(raw.solvedIds),
    starredIds: uniqueStrings(raw.starredIds),
    drafts: normalizeDrafts(raw.drafts),
    submissions,
    completedLessons: uniqueStrings(raw.completedLessons),
    quizAnswers,
    ...(flashQuizScore ? { flashQuizScore } : {}),
    activeDays: normalizeActiveDays(raw.activeDays),
    mathSolvedIds: uniqueStrings(raw.mathSolvedIds),
    mathStarredIds: uniqueStrings(raw.mathStarredIds),
    mathDrafts: normalizeDrafts(raw.mathDrafts),
  };
}

function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function shiftLocalDate(base: Date, deltaDays: number): Date {
  return new Date(base.getFullYear(), base.getMonth(), base.getDate() + deltaDays);
}

function withActiveDay(days: string[], date?: Date): string[] {
  const key = formatLocalDate(date ?? new Date());
  if (days.includes(key)) return days;
  return [...days, key].sort();
}

function createSubmissionId(timestamp: number): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `sub-${timestamp}-${Math.random().toString(36).slice(2, 8)}`;
}

// --- Referentially-stable external store (React 19 useSyncExternalStore safe) ---

let cachedRaw: string | null | undefined = undefined;
let cachedState: UserProgressState = EMPTY_PROGRESS;
let storageUnavailable = false;
const listeners = new Set<() => void>();

function getSnapshot(): UserProgressState {
  if (typeof window === "undefined") return EMPTY_PROGRESS;
  if (storageUnavailable) return cachedState;

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) {
      return cachedState;
    }
    cachedRaw = raw;
    if (!raw) {
      cachedState = EMPTY_PROGRESS;
      return cachedState;
    }
    cachedState = normalizeProgress(JSON.parse(raw));
    return cachedState;
  } catch {
    return cachedState;
  }
}

const getServerSnapshot = (): UserProgressState => EMPTY_PROGRESS;

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (typeof window === "undefined") {
    return () => {
      listeners.delete(listener);
    };
  }

  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY || e.key === null) {
      storageUnavailable = false;
      cachedRaw = undefined;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function notify(): void {
  listeners.forEach((listener) => listener());
}

function commit(next: UserProgressState): UserProgressState {
  const normalized = normalizeProgress(next);
  const serialized = JSON.stringify(normalized);
  cachedState = normalized;
  try {
    localStorage.setItem(STORAGE_KEY, serialized);
    cachedRaw = serialized;
    storageUnavailable = false;
  } catch {
    storageUnavailable = true;
  }
  notify();
  return normalized;
}

function updateProgress(updater: (prev: UserProgressState) => UserProgressState): UserProgressState {
  return commit(updater(getSnapshot()));
}

/** Subscribe to locally persisted learner progress. */
export function useProgress(): UserProgressState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/**
 * Record a judge submission for a problem (kept to the 10 most recent per problem).
 * Automatically marks the problem solved when verdict is ACCEPTED and logs today as active.
 */
export function recordSubmission(problemId: string, record: SubmissionRecordInput): void {
  if (!problemId) return;
  const timestamp =
    typeof record.timestamp === "number" && Number.isFinite(record.timestamp)
      ? Math.max(0, Math.round(record.timestamp))
      : Date.now();
  const entry: SubmissionRecord = {
    id: record.id || createSubmissionId(timestamp),
    timestamp,
    verdict: record.verdict,
    passedCases: Math.max(0, Math.trunc(record.passedCases)),
    totalCases: Math.max(0, Math.trunc(record.totalCases)),
    durationMs: Math.max(0, Math.round(record.durationMs)),
    code: record.code,
  };

  updateProgress((prev) => {
    const existing = prev.submissions[problemId] ?? [];
    const nextList = [entry, ...existing].slice(0, MAX_SUBMISSIONS_PER_PROBLEM);
    const shouldMarkSolved = entry.verdict === "ACCEPTED" && !prev.solvedIds.includes(problemId);

    return {
      ...prev,
      solvedIds: shouldMarkSolved ? [...prev.solvedIds, problemId] : prev.solvedIds,
      submissions: {
        ...prev.submissions,
        [problemId]: nextList,
      },
      activeDays: withActiveDay(prev.activeDays, new Date(timestamp)),
    };
  });
}

/** Manually toggle whether a problem is marked solved. */
export function toggleSolvedManual(problemId: string): void {
  if (!problemId) return;
  updateProgress((prev) => {
    const isSolved = prev.solvedIds.includes(problemId);
    return {
      ...prev,
      solvedIds: isSolved
        ? prev.solvedIds.filter((id) => id !== problemId)
        : [...prev.solvedIds, problemId],
      activeDays: isSolved ? prev.activeDays : withActiveDay(prev.activeDays),
    };
  });
}

/** Toggle star/bookmark state for a problem. */
export function toggleStarred(problemId: string): void {
  if (!problemId) return;
  updateProgress((prev) => {
    const isStarred = prev.starredIds.includes(problemId);
    return {
      ...prev,
      starredIds: isStarred
        ? prev.starredIds.filter((id) => id !== problemId)
        : [...prev.starredIds, problemId],
    };
  });
}

/** Persist a problem code draft locally. */
export function saveDraft(problemId: string, code: string): void {
  if (!problemId) return;
  updateProgress((prev) => {
    if (prev.drafts[problemId] === code) return prev;
    return {
      ...prev,
      drafts: {
        ...prev.drafts,
        [problemId]: code,
      },
    };
  });
}

/** Remove the saved draft for a problem. */
export function clearDraft(problemId: string): void {
  if (!problemId) return;
  updateProgress((prev) => {
    if (!(problemId in prev.drafts)) return prev;
    const nextDrafts = { ...prev.drafts };
    delete nextDrafts[problemId];
    return {
      ...prev,
      drafts: nextDrafts,
    };
  });
}

/** Mark a Math Syntax exercise solved and record today's study activity. */
export function markMathSolved(exerciseId: string): void {
  if (!exerciseId) return;
  updateProgress((prev) => ({
    ...prev,
    mathSolvedIds: prev.mathSolvedIds.includes(exerciseId)
      ? prev.mathSolvedIds
      : [...prev.mathSolvedIds, exerciseId],
    activeDays: withActiveDay(prev.activeDays),
  }));
}

/** Toggle star/bookmark state for a Math Syntax exercise. */
export function toggleMathStarred(exerciseId: string): void {
  if (!exerciseId) return;
  updateProgress((prev) => ({
    ...prev,
    mathStarredIds: prev.mathStarredIds.includes(exerciseId)
      ? prev.mathStarredIds.filter((id) => id !== exerciseId)
      : [...prev.mathStarredIds, exerciseId],
  }));
}

/** Persist a Math Syntax answer draft locally. */
export function saveMathDraft(exerciseId: string, answer: string): void {
  if (!exerciseId) return;
  updateProgress((prev) => {
    if (prev.mathDrafts[exerciseId] === answer) return prev;
    return {
      ...prev,
      mathDrafts: {
        ...prev.mathDrafts,
        [exerciseId]: answer,
      },
    };
  });
}

/** Mark a course lesson complete and record today's study activity. */
export function markLessonComplete(lessonKey: string): void {
  if (!lessonKey) return;
  updateProgress((prev) => ({
    ...prev,
    completedLessons: prev.completedLessons.includes(lessonKey)
      ? prev.completedLessons
      : [...prev.completedLessons, lessonKey],
    activeDays: withActiveDay(prev.activeDays),
  }));
}

/** Save the learner's selected answer for a concept quiz question. */
export function saveQuizAnswer(quizId: string, selected: number, correct: boolean): void {
  if (!quizId) return;
  updateProgress((prev) => ({
    ...prev,
    quizAnswers: {
      ...prev.quizAnswers,
      [quizId]: {
        selected: Math.trunc(selected),
        correct,
      },
    },
    activeDays: withActiveDay(prev.activeDays),
  }));
}

/** Record the latest score for the Docs Flash Quiz. */
export function saveFlashQuizScore(score: number, total: number): void {
  updateProgress((prev) => ({
    ...prev,
    flashQuizScore: {
      score: Math.max(0, Math.trunc(score)),
      total: Math.max(0, Math.trunc(total)),
      completedAt: Date.now(),
    },
    activeDays: withActiveDay(prev.activeDays),
  }));
}

/** Count consecutive active days ending today or yesterday in local calendar time. */
export function getStreakDays(state: UserProgressState, now?: Date): number {
  if (!state.activeDays.length) return 0;
  const referenceDate = now ?? new Date();
  const activeSet = new Set(state.activeDays);

  let offset = 0;
  if (activeSet.has(formatLocalDate(referenceDate))) {
    offset = 0;
  } else if (activeSet.has(formatLocalDate(shiftLocalDate(referenceDate, -1)))) {
    offset = -1;
  } else {
    return 0;
  }

  let streak = 0;
  while (activeSet.has(formatLocalDate(shiftLocalDate(referenceDate, offset)))) {
    streak += 1;
    offset -= 1;
  }
  return streak;
}

/** Return approximate UTF-8 byte size currently used by progress storage. */
export function getProgressStorageBytes(): number {
  if (typeof window === "undefined") return 0;
  try {
    const raw = storageUnavailable
      ? JSON.stringify(cachedState)
      : localStorage.getItem(STORAGE_KEY);
    if (!raw) return 0;
    return new TextEncoder().encode(raw).length;
  } catch {
    return 0;
  }
}

/** Export the current progress snapshot as formatted JSON. */
export function exportProgressJson(): string {
  return JSON.stringify(getSnapshot(), null, 2);
}

/** Validate and import a previously exported progress JSON string. */
export function importProgressJson(raw: string): ImportProgressResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, error: "File bukan JSON yang valid." };
  }

  if (!isRecord(parsed)) {
    return { ok: false, error: "Format progres tidak valid: root JSON harus berupa objek." };
  }

  if (parsed.version !== 2) {
    return { ok: false, error: "Versi skema progres tidak didukung (dibutuhkan version: 2)." };
  }

  const arrayFields = [
    "solvedIds",
    "starredIds",
    "completedLessons",
    "activeDays",
    "mathSolvedIds",
    "mathStarredIds",
  ] as const;
  for (const field of arrayFields) {
    if (parsed[field] !== undefined && !Array.isArray(parsed[field])) {
      return { ok: false, error: `Field "${field}" harus berupa array.` };
    }
  }

  const objectFields = ["drafts", "submissions", "quizAnswers", "mathDrafts"] as const;
  for (const field of objectFields) {
    if (parsed[field] !== undefined && !isRecord(parsed[field])) {
      return { ok: false, error: `Field "${field}" harus berupa objek.` };
    }
  }

  const state = commit(normalizeProgress(parsed));
  return { ok: true, state };
}

/** Clear all locally stored progress and reset to an empty state. */
export function resetProgress(): void {
  cachedState = EMPTY_PROGRESS;
  try {
    localStorage.removeItem(STORAGE_KEY);
    cachedRaw = null;
    storageUnavailable = false;
  } catch {
    storageUnavailable = true;
  }
  notify();
}
