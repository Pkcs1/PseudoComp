export type MathExerciseKind = "type" | "fix" | "solve";

export type MathDifficulty = "easy" | "medium" | "hard";

export interface LocalizedText {
  id: string;
  en: string;
}

export interface MathExercise {
  /** Stable id such as "ms-basics-01". */
  id: string;
  setId: string;
  kind: MathExerciseKind;
  difficulty: MathDifficulty;
  prompt: LocalizedText;
  /** Formula to show, in display syntax (see `parseDisplayMath`). */
  display?: string;
  /** Broken source to repair. Required when `kind` is "fix". */
  broken?: string;
  /** Model answer in STACK syntax. */
  answer: string;
  /** Reject decimal literals. */
  exact?: boolean;
  /** The answer needs an integration constant, + C. */
  constant?: boolean;
  /** Function names the answer must use when its value alone is not enough. */
  requires?: string[];
  hints: LocalizedText[];
  explanation: LocalizedText;
}

export interface MathSet {
  id: string;
  order: number;
  title: LocalizedText;
  description: LocalizedText;
  syntax: string[];
  timedMinutes?: number;
  exercises: MathExercise[];
}
