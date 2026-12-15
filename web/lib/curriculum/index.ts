export type {
  ConceptQuizQuestion,
  CourseLesson,
  CourseTrack,
  DagEdge,
  DagNodeId,
  DagNodeSpec,
  Difficulty,
  FlashQuizQuestion,
  ProblemHint,
  ProblemItem,
  ProblemTestCase,
  ProblemTrackId,
  SandboxExampleItem,
  TopicCode,
  TopicGroupSpec,
  TrackDef,
  VisualComparisonCard,
  WeekGroup,
} from "./types";

import { COURSE_TRACKS, FLASH_QUIZ_QUESTIONS } from "./courses-data";
import { COURSE_TRACKS_EN, FLASH_QUIZ_QUESTIONS_EN } from "./courses-data-en";
import { DAG_EDGES, DAG_NODES, WEEK_GROUPS } from "./dag-roadmap";
import { SANDBOX_EXAMPLES } from "./generated-examples";
import { SANDBOX_EXAMPLES_EN } from "./generated-examples-en";
import { PROBLEMS } from "./generated-problems";
import { PROBLEMS_EN } from "./generated-problems-en";
import type {
  CourseLesson,
  CourseTrack,
  DagNodeId,
  FlashQuizQuestion,
  ProblemItem,
  ProblemTrackId,
  SandboxExampleItem,
  TopicGroupSpec,
  TrackDef,
} from "./types";

export {
  COURSE_TRACKS,
  COURSE_TRACKS_EN,
  DAG_EDGES,
  DAG_NODES,
  FLASH_QUIZ_QUESTIONS,
  FLASH_QUIZ_QUESTIONS_EN,
  PROBLEMS,
  PROBLEMS_EN,
  SANDBOX_EXAMPLES,
  SANDBOX_EXAMPLES_EN,
  WEEK_GROUPS,
};

export const TOPIC_GROUPS: TopicGroupSpec[] = [
  {
    code: "ALG",
    titleId: "Dasar Algoritma",
    titleEn: "Algorithm Fundamentals",
    weeks: "Minggu 1",
    weeksEn: "Week 1",
    descriptionId: "Berpikir algoritmik, struktur program-kamus-algoritma, dan rata-rata koper (ALG-05).",
    descriptionEn: "Algorithmic thinking, program-kamus-algoritma skeleton, and introductory loops (ALG-05).",
  },
  {
    code: "NUM",
    titleId: "Numerik, Character & I/O",
    titleEn: "Numeric, Character & I/O",
    weeks: "Minggu 2–4 & 7",
    weeksEn: "Weeks 2–4 & 7",
    descriptionId: "Tipe integer/real/char, konstanta, div/mod, ekstraksi digit, operator bit, dan input/output.",
    descriptionEn: "Integer/real/char types, constants, div/mod, digit extraction, bitwise ops, and I/O.",
  },
  {
    code: "BOOL",
    titleId: "Boolean & String",
    titleEn: "Boolean & Strings",
    weeks: "Minggu 3",
    weeksEn: "Week 3",
    descriptionId: "Ekspresi relasional, presedensi 9 tingkat, logika and/or/not, konkatenasi string, dan len().",
    descriptionEn: "Relational expressions, 9-level precedence, boolean logic, string concat, and len().",
  },
  {
    code: "REC",
    titleId: "Tipe Bentukan (Struct) & Alias",
    titleEn: "Record / Struct & Type Alias",
    weeks: "Minggu 4",
    weeksEn: "Week 4",
    descriptionId: "Deklarasi type alias, tipe bentukan struct < ... >, akses field titik, dan konstanta.",
    descriptionEn: "Type aliases, record/struct < ... > declarations, dot field access, and constants.",
  },
  {
    code: "FOR",
    titleId: "Perulangan Iterasi (For-Loop)",
    titleEn: "Iteration Loops (For-Loop)",
    weeks: "Minggu 5–7",
    weeksEn: "Weeks 5–7",
    descriptionId: "Perulangan terhitung for to/downto/step, akumulator, faktorial, dan deret.",
    descriptionEn: "Counted for to/downto/step loops, accumulators, factorials, and mathematical series.",
  },
  {
    code: "IF",
    titleId: "Percabangan (If / Else If)",
    titleEn: "Conditionals (If / Else If)",
    weeks: "Minggu 9–11 & 15",
    weeksEn: "Weeks 9–11 & 15",
    descriptionId: "Percabangan if-then, if-else, rantai else if, validasi rentang, dan analisis kasus.",
    descriptionEn: "If-then, if-else, chained else-if, range validation, and multi-rule case analysis.",
  },
  {
    code: "LOOP",
    titleId: "Perulangan Kondisi (While & Repeat)",
    titleEn: "Conditional Loops (While & Repeat)",
    weeks: "Minggu 11–13",
    weeksEn: "Weeks 11–13",
    descriptionId: "Perulangan while-do (0..N), repeat-until (1..N), digit loop, dan iterasi konvergensi.",
    descriptionEn: "While-do (0..N), repeat-until (1..N), digit loops, and iterative convergence.",
  },
  {
    code: "COMP",
    titleId: "Komposisi Struktur Kontrol",
    titleEn: "Control Structure Composition",
    weeks: "Minggu 13–15",
    weeksEn: "Weeks 13–15",
    descriptionId: "If di dalam loop, pencarian faktor/prima, konversi biner, dan pola loop bersarang.",
    descriptionEn: "Conditionals inside loops, factors/primes, binary conversion, and nested-loop patterns.",
  },
  {
    code: "SEQ",
    titleId: "Pemrosesan Sekuensial (Marker)",
    titleEn: "Sequential Processing (Markers)",
    weeks: "Modul 15–16",
    weeksEn: "Modules 15–16",
    descriptionId: "Skema pembacaan data dengan marker/sentinel, kasus kosong, pencarian maksimum, dan pencarian string.",
    descriptionEn: "Sentinel/marker stream processing, empty-input guards, max tracking, and linear search.",
  },
];

export const TRACK_DEFS: TrackDef[] = [
  {
    id: "inti-15",
    titleId: "Inti 15",
    titleEn: "Core 15",
    subtitleId: "15 soal fondasi wajib lintas semua topik DAG",
    subtitleEn: "15 foundational problems spanning every DAG topic",
    badge: "Core Skills",
    badgeEn: "Core Skills",
  },
  {
    id: "essential-50",
    titleId: "Essential 50",
    titleEn: "Essential 50",
    subtitleId: "50 soal kurasi gaya Blind 75 mencakup seluruh 9 topik",
    subtitleEn: "50 Blind-75-style curated problems across all 9 topics",
    badge: "Blind Style",
    badgeEn: "Blind Style",
  },
  {
    id: "alpro-143",
    titleId: "Alpro 143",
    titleEn: "Alpro 143",
    subtitleId: "Bank soal lengkap CAK1BAB3 (143 soal · 395+ kasus uji)",
    subtitleEn: "Full CAK1BAB3 problem bank (143 problems · 395+ test cases)",
    badge: "Lengkap",
    badgeEn: "Complete",
  },
  {
    id: "uts-uas",
    titleId: "Persiapan UTS & UAS",
    titleEn: "UTS & UAS Exam Prep",
    subtitleId: "30 soal pilihan Asesmen Praktikum & Ujian Tulis (W7, W8, W15, W16)",
    subtitleEn: "30 curated lab assessment & written exam problems (W7, W8, W15, W16)",
    badge: "Paket Ujian",
    badgeEn: "Exam Prep",
  },
];

export const PROBLEMS_BY_ID: Record<string, ProblemItem> = Object.fromEntries(
  PROBLEMS.map((problem) => [problem.id, problem])
);

const PROBLEMS_BY_LOWER_ID: Record<string, ProblemItem> = Object.fromEntries(
  PROBLEMS.map((problem) => [problem.id.toLowerCase(), problem])
);

const PROBLEMS_EN_BY_ID: Record<string, ProblemItem> = Object.fromEntries(
  PROBLEMS_EN.map((problem) => [problem.id, problem])
);

const PROBLEMS_EN_BY_LOWER_ID: Record<string, ProblemItem> = Object.fromEntries(
  PROBLEMS_EN.map((problem) => [problem.id.toLowerCase(), problem])
);

export function getProblemById(id: string): ProblemItem | undefined {
  return PROBLEMS_BY_ID[id] ?? PROBLEMS_BY_LOWER_ID[id.trim().toLowerCase()];
}

export function getLocalizedProblems(locale: "id" | "en"): ProblemItem[] {
  return locale === "en" ? PROBLEMS_EN : PROBLEMS;
}

export function getLocalizedProblemById(
  id: string,
  locale: "id" | "en"
): ProblemItem | undefined {
  if (locale === "en") {
    return PROBLEMS_EN_BY_ID[id] ?? PROBLEMS_EN_BY_LOWER_ID[id.trim().toLowerCase()];
  }
  return getProblemById(id);
}

export function localizeProblem(
  problem: ProblemItem,
  locale: "id" | "en"
): ProblemItem {
  if (locale === "en") {
    return PROBLEMS_EN_BY_ID[problem.id] ?? problem;
  }
  return PROBLEMS_BY_ID[problem.id] ?? problem;
}

export function getLocalizedSandboxExamples(
  locale: "id" | "en"
): SandboxExampleItem[] {
  return locale === "en" ? SANDBOX_EXAMPLES_EN : SANDBOX_EXAMPLES;
}

export function getLocalizedCourseTracks(locale: "id" | "en"): CourseTrack[] {
  return locale === "en" ? COURSE_TRACKS_EN : COURSE_TRACKS;
}

export function getLocalizedFlashQuiz(
  locale: "id" | "en"
): FlashQuizQuestion[] {
  return locale === "en" ? FLASH_QUIZ_QUESTIONS_EN : FLASH_QUIZ_QUESTIONS;
}

export function getProblemsForTrack(trackId: ProblemTrackId): ProblemItem[] {
  if (trackId === "alpro-143") {
    return PROBLEMS;
  }
  return PROBLEMS.filter((problem) => problem.tracks.includes(trackId));
}

export function getAdjacentProblems(
  id: string,
  trackId: ProblemTrackId = "alpro-143"
): { prev: ProblemItem | null; next: ProblemItem | null } {
  const pool = getProblemsForTrack(trackId);
  const normalized = id.trim().toLowerCase();
  const idx = pool.findIndex((p) => p.id.toLowerCase() === normalized);
  if (idx === -1) {
    return { prev: null, next: null };
  }
  return {
    prev: idx > 0 ? pool[idx - 1] : null,
    next: idx < pool.length - 1 ? pool[idx + 1] : null,
  };
}

export function getProblemsForDagNode(nodeId: DagNodeId): ProblemItem[] {
  return PROBLEMS.filter((problem) => problem.dagNodeId === nodeId);
}

export function getCourseLesson(
  trackSlug: string,
  lessonSlug: string
): {
  track: CourseTrack;
  lesson: CourseLesson;
  lessonIndex: number;
  prevLesson: CourseLesson | null;
  nextLesson: CourseLesson | null;
} | null {
  return getLocalizedCourseLesson(trackSlug, lessonSlug, "id");
}

export function getLocalizedCourseLesson(
  trackSlug: string,
  lessonSlug: string,
  locale: "id" | "en"
): {
  track: CourseTrack;
  lesson: CourseLesson;
  lessonIndex: number;
  prevLesson: CourseLesson | null;
  nextLesson: CourseLesson | null;
} | null {
  const tracks = getLocalizedCourseTracks(locale);
  const track = tracks.find((t) => t.slug === trackSlug);
  if (!track) {
    return null;
  }
  const lessonIndex = track.lessons.findIndex((l) => l.slug === lessonSlug);
  if (lessonIndex === -1) {
    return null;
  }
  return {
    track,
    lesson: track.lessons[lessonIndex],
    lessonIndex,
    prevLesson: lessonIndex > 0 ? track.lessons[lessonIndex - 1] : null,
    nextLesson:
      lessonIndex < track.lessons.length - 1 ? track.lessons[lessonIndex + 1] : null,
  };
}
