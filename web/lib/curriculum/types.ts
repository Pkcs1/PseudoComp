export type Difficulty = "easy" | "medium" | "hard";

export type ProblemTrackId = "inti-15" | "essential-50" | "semua-143" | "latihan-ujian";

export type TopicCode =
  | "ALG"
  | "NUM"
  | "BOOL"
  | "REC"
  | "FOR"
  | "IF"
  | "LOOP"
  | "COMP"
  | "SEQ";

export type DagNodeId =
  | "program-kamus"
  | "tipe-konstanta"
  | "aritmetika-div-mod"
  | "io-format"
  | "relasional-boolean"
  | "percabangan-if"
  | "nested-if-validasi"
  | "for-loop"
  | "while-sentinel"
  | "repeat-until"
  | "alias-struct";

export interface ProblemTestCase {
  id: string;
  label: string;
  input: string;
  expected: string;
  tolerance?: number;
  explanation?: string;
}

export interface ProblemHint {
  tier: 1 | 2 | 3;
  title: string;
  badge: string;
  content: string;
}

export interface ProblemItem {
  id: string;
  code: TopicCode;
  number: number;
  title: string;
  difficulty: Difficulty;
  source: string;
  weekLabel: string;
  dagNodeId: DagNodeId;
  tracks: ProblemTrackId[];
  descriptionMd: string;
  inputSpec: string;
  outputSpec: string;
  constraints: string[];
  testCases: ProblemTestCase[];
  starterCode: string;
  solutionCode: string;
  editorialNotes?: string;
  hints: ProblemHint[];
  complexity: { time: string; space: string };
}

export interface DagNodeSpec {
  id: DagNodeId;
  tier: 1 | 2 | 3 | 4 | 5 | 6;
  titleId: string;
  titleEn: string;
  shortId: string;
  shortEn: string;
  weeks: string;
  weeksEn: string;
  prereqIds: DagNodeId[];
  x: number;
  y: number;
  mobileX: number;
  mobileY: number;
  syntaxSnippet: string;
  courseHref: string;
}

export interface DagEdge {
  from: DagNodeId;
  to: DagNodeId;
}

export interface WeekGroup {
  weekNumber: number;
  weekLabel: string;
  weekLabelEn: string;
  titleId: string;
  titleEn: string;
  topicCodes: TopicCode[];
  dagNodeIds: DagNodeId[];
  isExam?: boolean;
}

export interface TopicGroupSpec {
  code: TopicCode;
  titleId: string;
  titleEn: string;
  weeks: string;
  weeksEn: string;
  descriptionId: string;
  descriptionEn: string;
}

export interface TrackDef {
  id: ProblemTrackId;
  titleId: string;
  titleEn: string;
  subtitleId: string;
  subtitleEn: string;
  badge: string;
  badgeEn: string;
}

export interface VisualComparisonCard {
  badge: string;
  warningBadge?: string;
  tone: "emerald" | "amber" | "sky";
  expression: string;
  result: string;
  caption: string;
}

export interface ConceptQuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface CourseLesson {
  slug: string;
  chapterTitle: string;
  code: string;
  title: string;
  durationMin: number;
  weekLabel: string;
  specBadge: string;
  summary: string;
  sections: Array<{ heading: string; bodyMd: string }>;
  visualCards?: VisualComparisonCard[];
  exampleFile: string;
  exampleCode: string;
  exampleInput?: string;
  exampleOutput: string;
  goNote: string;
  kamusNote: string;
  quiz: ConceptQuizQuestion;
}

export interface CourseTrack {
  slug: string;
  title: string;
  level: "Pemula" | "Menengah" | "Lanjutan";
  accent: "emerald" | "cobalt" | "amber" | "cyan";
  weeksLabel: string;
  hoursLabel: string;
  description: string;
  lessons: CourseLesson[];
}

export interface FlashQuizQuestion {
  id: string;
  category: string;
  prompt: string;
  codeSnippet?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface SandboxExampleItem {
  id: string;
  filename: string;
  title: string;
  category: string;
  tag: "Dasar" | "If" | "Loop" | "Struct" | "Kamus";
  weekBadge: string;
  code: string;
  defaultInput?: string;
  expectedOutput?: string;
  description: string;
}
