import type { MathSet } from "./types";
import { antiderivativesSet } from "./sets/antiderivatives";
import { basicsSet } from "./sets/basics";
import { constantsLogsSet } from "./sets/constants-logs";
import { definiteExactSet } from "./sets/definite-exact";
import { examMixSet } from "./sets/exam-mix";
import { fractionsPowersSet } from "./sets/fractions-powers";
import { rootsAbsSet } from "./sets/roots-abs";
import { trigonometrySet } from "./sets/trigonometry";

export const MATH_SETS: MathSet[] = [
  basicsSet,
  fractionsPowersSet,
  rootsAbsSet,
  constantsLogsSet,
  trigonometrySet,
  antiderivativesSet,
  definiteExactSet,
  examMixSet,
];
