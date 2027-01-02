import { childrenOf, listVariables, parseMath } from "./parser";
import type { MathAst, MathSyntaxError } from "./parser";
import type { MathExercise } from "./types";

export type MathCheckStatus = "correct" | "incorrect" | "syntax-error" | "wrong-form";

export type MathCheckCode =
  | "correct"
  | "syntax-error"
  | "not-equal"
  | "decimal-not-exact"
  | "required-function"
  | "unexpected-variable"
  | "missing-constant"
  | "lowercase-constant"
  | "constant-coefficient"
  | "invalid-model";

export interface MathCheckResult {
  status: MathCheckStatus;
  /** Finer reason than `status`, for tests and analytics. */
  code: MathCheckCode;
  messageId: string;
  messageEn: string;
  error?: MathSyntaxError;
}

// --- Numeric evaluation over the reals, carrying a rounding-error bound ---

/** A value plus a bound on its absolute rounding error. */
interface Approx {
  value: number;
  error: number;
}

/**
 * "undefined": outside the real domain. "unknown": floating point cannot tell
 * (overflow, underflow, or a value too close to a domain edge), so skip the point.
 */
type Evaluated = Approx | "undefined" | "unknown";
type Environment = ReadonlyMap<string, number>;

const EPSILON = 4 * Number.EPSILON;
const RELATIVE_TOLERANCE = 1e-9;
/** Largest rounding error, relative to the value, at which a point still proves something. */
const MAX_ROUNDING = 1e-7;
const MAX_EXACT_ROUNDING = 1e-11;
const MAX_RATIONAL_PART = 1e9;

function approx(value: number, inheritedError: number): Evaluated {
  if (Number.isNaN(value)) return "undefined";
  const error = inheritedError + EPSILON * Math.abs(value);
  if (!Number.isFinite(value) || !Number.isFinite(error)) return "unknown";
  return { value, error };
}

/** Whole-number arithmetic has no rounding error while the numbers stay small enough. */
function wholeOr(a: Approx, b: Approx, value: number, inheritedError: number): Evaluated {
  const whole = [a.value, b.value, value].every(Number.isSafeInteger);
  return whole && a.error === 0 && b.error === 0
    ? { value, error: 0 }
    : approx(value, inheritedError);
}

/** True when rounding could move the value across zero. */
function nearZero({ value, error }: Approx): boolean {
  return error > 0 && Math.abs(value) <= error;
}

function gcd(a: number, b: number): number {
  return b === 0 ? Math.abs(a) : gcd(b, a % b);
}

/** Exact value of an exponent such as 1/3, as a reduced fraction. */
function toRational(ast: MathAst, env: Environment): [number, number] | null {
  const reduce = (top: number, bottom: number): [number, number] | null => {
    if (bottom === 0 || Math.abs(top) > MAX_RATIONAL_PART || Math.abs(bottom) > MAX_RATIONAL_PART) {
      return null;
    }
    const divisor = gcd(top, bottom) * Math.sign(bottom);
    return [top / divisor, bottom / divisor];
  };
  if (ast.type === "num") {
    const places = ast.raw.split(".")[1]?.length ?? 0;
    return reduce(Math.round(ast.value * 10 ** places), 10 ** places);
  }
  if (ast.type === "var") {
    const value = env.get(ast.name);
    return value !== undefined && Number.isInteger(value) ? reduce(value, 1) : null;
  }
  if (ast.type === "neg") {
    const arg = toRational(ast.arg, env);
    return arg && reduce(-arg[0], arg[1]);
  }
  if (ast.type !== "bin" || ast.op === "^") return null;
  const left = toRational(ast.left, env);
  const right = left && toRational(ast.right, env);
  if (!left || !right) return null;
  switch (ast.op) {
    case "+":
      return reduce(left[0] * right[1] + right[0] * left[1], left[1] * right[1]);
    case "-":
      return reduce(left[0] * right[1] - right[0] * left[1], left[1] * right[1]);
    case "*":
      return reduce(left[0] * right[0], left[1] * right[1]);
    case "/":
      return reduce(left[0] * right[1], left[1] * right[0]);
  }
}

function divide(a: Approx, b: Approx): Evaluated {
  if (nearZero(b)) return "unknown";
  if (b.value === 0) return "undefined";
  const value = a.value / b.value;
  const error = (a.error + Math.abs(value) * b.error) / (Math.abs(b.value) - b.error);
  return wholeOr(a, b, value, error);
}

/** base^exponent. `rational` is the exact exponent, used to take odd roots of negatives. */
function power(base: Approx, exponent: Approx, rational: [number, number] | null): Evaluated {
  if (nearZero(base) && !(rational && rational[1] === 1 && rational[0] >= 0)) return "unknown";
  if (base.value === 0) {
    if (exponent.value > 0) return { value: 0, error: base.error };
    return "undefined";
  }
  let value: number;
  if (base.value > 0 || Number.isInteger(exponent.value)) {
    value = base.value ** exponent.value;
  } else if (rational && rational[1] % 2 !== 0) {
    const size = Math.abs(base.value) ** exponent.value;
    value = rational[0] % 2 === 0 ? size : -size;
  } else {
    return "undefined";
  }
  if (value === 0) return "unknown";
  const logBase = Math.abs(Math.log(Math.abs(base.value)));
  const relative =
    Math.abs(exponent.value / base.value) * base.error +
    logBase * (exponent.error + EPSILON * Math.abs(exponent.value));
  return wholeOr(base, exponent, value, Math.abs(value) * relative);
}

function logarithm(arg: Approx): Evaluated {
  if (nearZero(arg)) return "unknown";
  if (arg.value <= 0) return "undefined";
  return approx(Math.log(arg.value), arg.error / arg.value);
}

function callFunction(name: string, args: Approx[], ast: MathAst[], env: Environment): Evaluated {
  const [x] = args;
  const sin = (): Evaluated => approx(Math.sin(x.value), x.error);
  const cos = (): Evaluated => approx(Math.cos(x.value), x.error);
  const quotient = (top: Evaluated, bottom: Evaluated): Evaluated => {
    if (typeof top === "string") return top;
    return typeof bottom === "string" ? bottom : divide(top, bottom);
  };
  const one: Approx = { value: 1, error: 0 };

  switch (name) {
    case "sqrt":
      if (nearZero(x)) return "unknown";
      return approx(Math.sqrt(x.value), x.value > 0 ? x.error / Math.sqrt(x.value) : 0);
    case "root": {
      const degree = args[1];
      const inverse = divide(one, degree);
      if (typeof inverse === "string") return inverse;
      const rational = toRational(ast[1], env);
      return power(x, inverse, rational && rational[0] !== 0 ? [rational[1], rational[0]] : null);
    }
    case "abs":
      return approx(Math.abs(x.value), x.error);
    case "exp": {
      const value = Math.exp(x.value);
      return value === 0 ? "unknown" : approx(value, value * x.error);
    }
    case "ln":
    case "log":
      return logarithm(x);
    case "lg":
      return quotient(logarithm(x), logarithm(args[1] ?? { value: 10, error: 0 }));
    case "sin":
      return sin();
    case "cos":
      return cos();
    case "tan":
      return quotient(sin(), cos());
    case "sec":
      return quotient(one, cos());
    case "csc":
      return quotient(one, sin());
    case "cot":
      return quotient(cos(), sin());
    case "asin":
    case "acos": {
      const room = 1 - Math.abs(x.value);
      if (x.error > 0 && Math.abs(room) <= x.error) return "unknown";
      const value = name === "asin" ? Math.asin(x.value) : Math.acos(x.value);
      return approx(value, x.error === 0 ? 0 : x.error / Math.sqrt(Math.abs(room)));
    }
    case "atan":
      return approx(Math.atan(x.value), x.error);
    default:
      return "undefined";
  }
}

function evaluate(ast: MathAst, env: Environment): Evaluated {
  if (ast.type === "num") {
    return Number.isSafeInteger(ast.value) ? { value: ast.value, error: 0 } : approx(ast.value, 0);
  }
  if (ast.type === "const") {
    if (ast.name === "inf") return "undefined";
    return approx(ast.name === "pi" ? Math.PI : Math.E, 0);
  }
  if (ast.type === "var") return { value: env.get(ast.name) ?? NaN, error: 0 };
  if (ast.type === "display") return "undefined";

  const args: Approx[] = [];
  let unknown = false;
  for (const child of childrenOf(ast)) {
    const result = evaluate(child, env);
    if (result === "undefined") return result;
    if (result === "unknown") unknown = true;
    else args.push(result);
  }
  if (unknown) return "unknown";

  if (ast.type === "neg") return { value: -args[0].value, error: args[0].error };
  if (ast.type === "call") return callFunction(ast.name, args, ast.args, env);

  const [a, b] = args;
  switch (ast.op) {
    case "+":
      return wholeOr(a, b, a.value + b.value, a.error + b.error);
    case "-":
      return wholeOr(a, b, a.value - b.value, a.error + b.error);
    case "*":
      return wholeOr(
        a,
        b,
        a.value * b.value,
        Math.abs(a.value) * b.error + Math.abs(b.value) * a.error + a.error * b.error,
      );
    case "/":
      return divide(a, b);
    case "^":
      return power(a, b, toRational(ast.right, env));
  }
}

// --- Deterministic test points ---

const SMALL_AND_LARGE = [
  0.0137, 0.123, 0.271, 0.437, 0.618, 0.839, 0.957, 1.173, 1.619, 2.347, 3.271, 4.789, 7.313, 11.57,
  19.83, 41.37, 137.9, 1013.7,
];
const INTEGERS = [1, 2, 3, 4, 5, 6, 7, 8];
const FIXED_VALUES = [...SMALL_AND_LARGE, ...INTEGERS].flatMap((value) => [value, -value]);
const RANDOM_RANGES = [1, 4, 12, 200];
const RANDOM_POINTS = 320;
const MIN_VALID_POINTS = 8;

/** Small linear congruential generator: the same points on every run. */
function createRandom(): () => number {
  let seed = 20231;
  return () => {
    seed = (seed * 48271) % 2147483647;
    return seed / 2147483647;
  };
}

function createPoints(variables: string[]): Environment[] {
  if (variables.length === 0) return [new Map()];
  const random = createRandom();
  const points: Environment[] = [];
  if (variables.length === 1) {
    for (const value of FIXED_VALUES) points.push(new Map([[variables[0], value]]));
  }
  for (let i = 0; i < RANDOM_POINTS; i += 1) {
    const range = RANDOM_RANGES[i % RANDOM_RANGES.length];
    // With several variables, every fifth point mixes in the fixed values.
    const fixed = variables.length > 1 && i % 5 === 0;
    points.push(
      new Map(
        variables.map((name) => [
          name,
          fixed
            ? FIXED_VALUES[Math.floor(random() * FIXED_VALUES.length)]
            : (random() * 2 - 1) * range,
        ]),
      ),
    );
  }
  return points;
}

/**
 * The model is defined at `point` but the answer is not. A single hole, such as
 * (x^2-1)/(x-1) at x = 1, is harmless; a missing stretch of the domain is not.
 * Points where the model itself is isolated, such as x^x at x = -2, do not count.
 */
function isIsolatedHole(model: MathAst, answer: MathAst, point: Environment): boolean {
  for (const direction of [1, -1]) {
    const neighbour = new Map(
      [...point].map(([name, value], index) => [
        name,
        value + direction * 1e-4 * (1 + index * 0.37) * Math.max(1, Math.abs(value)),
      ]),
    );
    if (typeof evaluate(model, neighbour) === "string") continue;
    if (evaluate(answer, neighbour) === "undefined") return false;
  }
  return true;
}

interface CompareOptions {
  /** Allow one fixed number between the two, as between antiderivatives of a function. */
  upToConstant?: boolean;
  /** Reject an answer that is also defined on a stretch where the model is not. */
  sameDomain?: boolean;
  /** Allow rounding errors only, so a close fraction does not pass for an exact value. */
  exact?: boolean;
}

/** Compare two expressions numerically. */
function areEquivalent(
  model: MathAst,
  answer: MathAst,
  { upToConstant = false, sameDomain = false, exact = false }: CompareOptions = {},
): boolean {
  const variables = [...new Set([...listVariables(model), ...listVariables(answer)])].sort();
  const points = createPoints(variables);
  const tolerance = exact ? 0 : RELATIVE_TOLERANCE;
  const maxRounding = exact ? MAX_EXACT_ROUNDING : MAX_ROUNDING;
  const differences: Approx[] = [];
  let masked = 0;

  for (const point of points) {
    const expected = evaluate(model, point);
    if (expected === "unknown") continue;
    const actual = evaluate(answer, point);
    if (expected === "undefined") {
      if (!sameDomain || typeof actual === "string") continue;
      if (isIsolatedHole(answer, model, point)) continue;
      return false;
    }
    if (actual === "unknown") continue;
    if (actual === "undefined") {
      if (isIsolatedHole(model, answer, point)) continue;
      return false;
    }
    // A large added constant must not widen the tolerance, so leave it out of the size.
    const size = upToConstant
      ? Math.abs(expected.value)
      : Math.max(Math.abs(expected.value), Math.abs(actual.value));
    const rounding = expected.error + actual.error;
    const difference = {
      value: actual.value - expected.value,
      error: tolerance * size + 4 * rounding,
    };
    if (!upToConstant && Math.abs(difference.value) > difference.error) return false;
    // Too much cancellation, or a huge constant: agreement here proves nothing.
    if (rounding > maxRounding * (upToConstant ? Math.max(1, size) : size) && rounding > 1e-12) {
      masked += 1;
      continue;
    }
    differences.push(difference);
  }

  if (differences.length < Math.min(MIN_VALID_POINTS, points.length)) return false;
  // The points left over may all lie where one large term hides the others.
  if (masked > differences.length) return false;
  if (!upToConstant) return true;
  const reference = differences.reduce((best, item) => (item.error < best.error ? item : best));
  return differences.every(
    (item) => Math.abs(item.value - reference.value) <= item.error + reference.error,
  );
}

// --- Checking an answer ---

const CONSTANT = "C";

function some(ast: MathAst, test: (node: MathAst) => boolean): boolean {
  return test(ast) || childrenOf(ast).some((child) => some(child, test));
}

function withoutConstant(ast: MathAst): MathAst {
  switch (ast.type) {
    case "var":
      return ast.name === CONSTANT ? { type: "num", value: 0, raw: "0", decimal: false } : ast;
    case "neg":
      return { ...ast, arg: withoutConstant(ast.arg) };
    case "bin":
      return { ...ast, left: withoutConstant(ast.left), right: withoutConstant(ast.right) };
    case "call":
    case "display":
      return { ...ast, args: ast.args.map(withoutConstant) };
    default:
      return ast;
  }
}

function hasPlainConstant(ast: MathAst): boolean {
  const plain: MathAst = {
    type: "bin",
    op: "+",
    left: withoutConstant(ast),
    right: { type: "var", name: CONSTANT },
  };
  return areEquivalent(plain, ast);
}

function result(
  status: MathCheckStatus,
  code: MathCheckCode,
  messageId: string,
  messageEn: string,
): MathCheckResult {
  return { status, code, messageId, messageEn };
}

const notEqual = (): MathCheckResult =>
  result(
    "incorrect",
    "not-equal",
    "Sintaksnya sudah benar, tetapi nilainya belum sama dengan jawaban.",
    "The syntax is fine, but the value does not match the answer.",
  );

function compareOptions(exercise: MathExercise): CompareOptions {
  return { sameDomain: exercise.kind !== "solve", exact: exercise.exact };
}

function checkConstant(exercise: MathExercise, model: MathAst, answer: MathAst): MathCheckResult | null {
  const variables = listVariables(answer);
  // Two correct antiderivatives may differ by a number. Copied formulas may not.
  const options = { ...compareOptions(exercise), upToConstant: exercise.kind !== "type" };
  const baseMatches = (): boolean =>
    areEquivalent(withoutConstant(model), withoutConstant(answer), options);

  if (!variables.includes(CONSTANT)) {
    if (variables.includes("c") && !listVariables(model).includes("c")) {
      return result(
        "incorrect",
        "lowercase-constant",
        "Konstanta integrasi harus huruf besar C. Huruf kecil c dianggap variabel lain.",
        "The integration constant must be a capital C. Lower-case c is a different variable.",
      );
    }
    if (!baseMatches()) return null;
    return result(
      "incorrect",
      "missing-constant",
      "Hampir benar. Tambahkan konstanta integrasi: + C.",
      "Almost there. Add the integration constant: + C.",
    );
  }
  if (!baseMatches()) return null;
  if (!hasPlainConstant(answer)) {
    return result(
      "incorrect",
      "constant-coefficient",
      "Konstanta integrasi cukup ditulis + C, tanpa pengali atau tanda minus.",
      "Write the integration constant as just + C, with no multiplier or minus sign.",
    );
  }
  return result("correct", "correct", "Benar!", "Correct!");
}

/** Check a student's answer against the exercise's model answer. */
export function checkMathAnswer(exercise: MathExercise, input: string): MathCheckResult {
  const parsed = parseMath(input);
  if (!parsed.ok) {
    return {
      ...result("syntax-error", "syntax-error", parsed.error.messageId, parsed.error.messageEn),
      error: parsed.error,
    };
  }
  const parsedModel = parseMath(exercise.answer);
  if (!parsedModel.ok) {
    return result(
      "incorrect",
      "invalid-model",
      "Soal ini bermasalah sehingga jawaban tidak bisa diperiksa.",
      "This exercise is faulty, so the answer cannot be checked.",
    );
  }
  const answer = parsed.ast;
  const model = parsedModel.ast;

  if (exercise.exact && some(answer, (node) => node.type === "num" && node.decimal)) {
    return result(
      "wrong-form",
      "decimal-not-exact",
      "Gunakan bentuk eksak, misalnya 1/3 atau sqrt(2), bukan desimal.",
      "Use an exact form such as 1/3 or sqrt(2), not a decimal.",
    );
  }

  const allowed = new Set(listVariables(model));
  if (exercise.constant) allowed.add(CONSTANT).add(CONSTANT.toLowerCase());
  const unexpected = listVariables(answer).find((name) => !allowed.has(name));
  if (unexpected) {
    const otherCase = [...allowed].find(
      (name) => name.toLowerCase() === unexpected.toLowerCase(),
    );
    return result(
      "incorrect",
      "unexpected-variable",
      otherCase
        ? `Huruf besar dan kecil dibedakan: gunakan ${otherCase}, bukan ${unexpected}.`
        : `Variabel ${unexpected} tidak ada di soal ini.`,
      otherCase
        ? `Variables are case sensitive: use ${otherCase}, not ${unexpected}.`
        : `The variable ${unexpected} does not belong in this answer.`,
    );
  }

  const verdict = exercise.constant
    ? (checkConstant(exercise, model, answer) ?? notEqual())
    : areEquivalent(model, answer, compareOptions(exercise))
      ? result("correct", "correct", "Benar!", "Correct!")
      : notEqual();
  if (verdict.status !== "correct") return verdict;

  const missing = exercise.requires?.find(
    (name) => !some(answer, (node) => node.type === "call" && node.name === name),
  );
  if (missing) {
    return result(
      "wrong-form",
      "required-function",
      `Nilainya benar, tetapi jawaban harus memakai fungsi ${missing}(...).`,
      `The value is right, but the answer must use the function ${missing}(...).`,
    );
  }
  return verdict;
}
