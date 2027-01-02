import { parseDisplayMath, parseMath } from "./parser";
import type { MathAst } from "./parser";

/** A MathML element, kept as plain data so React can build it without raw HTML. */
export interface MathNode {
  tag: string;
  attributes?: Readonly<Record<string, string>>;
  children: readonly (MathNode | string)[];
}

const INVISIBLE_TIMES = "\u2062";
const APPLY_FUNCTION = "\u2061";

const SUM = 1;
const PRODUCT = 2;
const POWER = 3;
const ATOM = 4;

const element = (tag: string, ...children: (MathNode | string)[]): MathNode => ({ tag, children });
const row = (...children: MathNode[]): MathNode => element("mrow", ...children);
const operator = (text: string): MathNode => element("mo", text);
const identifier = (text: string): MathNode => element("mi", text);
const upright = (text: string): MathNode => ({
  tag: "mi",
  attributes: { mathvariant: "normal" },
  children: [text],
});
const bracketed = (node: MathNode): MathNode => row(operator("("), node, operator(")"));

const FUNCTION_LABELS: ReadonlyMap<string, string> = new Map([
  ["asin", "arcsin"],
  ["acos", "arccos"],
  ["atan", "arctan"],
]);

const TRIGONOMETRIC = new Set(["sin", "cos", "tan", "sec", "csc", "cot"]);

function isTrigPower(ast: MathAst): boolean {
  return (
    ast.type === "bin" &&
    ast.op === "^" &&
    ast.left.type === "call" &&
    TRIGONOMETRIC.has(ast.left.name) &&
    ast.right.type === "num"
  );
}

/** How tightly the rendered form holds together, not the typed form. */
function precedence(ast: MathAst): number {
  switch (ast.type) {
    case "neg":
      return PRODUCT;
    case "bin":
      if (ast.op === "+" || ast.op === "-") return SUM;
      if (ast.op === "*") return PRODUCT;
      return ast.op === "/" ? ATOM : POWER;
    case "display":
      if (ast.name === "eq") return 0;
      return ast.name === "prime" || ast.name === "apply" ? ATOM : PRODUCT;
    default:
      return ATOM;
  }
}

function startsWithMinus(ast: MathAst): boolean {
  if (ast.type === "neg") return true;
  return ast.type === "bin" && "+-*".includes(ast.op) && startsWithMinus(ast.left);
}

/** Wrap in brackets when the surroundings bind tighter than the expression. */
function wrapped(ast: MathAst, minimum: number): MathNode {
  return precedence(ast) < minimum ? bracketed(render(ast)) : render(ast);
}

/** As `wrapped`, for a place straight after an operator, where a minus needs brackets. */
function wrappedAfterOperator(ast: MathAst, minimum: number): MathNode {
  return precedence(ast) < minimum || startsWithMinus(ast) ? bracketed(render(ast)) : render(ast);
}

/** Left factor: a big operator there would swallow whatever follows it. */
function leftFactor(ast: MathAst): MathNode {
  return endsWithBigOperator(ast) ? bracketed(render(ast)) : wrapped(ast, PRODUCT);
}

function endsWithBigOperator(ast: MathAst): boolean {
  if (ast.type === "neg") return endsWithBigOperator(ast.arg);
  if (ast.type === "bin") return ast.op === "*" && endsWithBigOperator(ast.right);
  return ast.type === "display" && ["int", "diff", "lim"].includes(ast.name);
}

/** True when the rendered factor begins with a digit or fraction, so 2*3 must not read as 23. */
function needsDot(ast: MathAst): boolean {
  if (ast.type === "num") return true;
  if (ast.type !== "bin") return false;
  if (ast.op === "/") return true;
  return (ast.op === "*" || ast.op === "^") && needsDot(ast.left);
}

function renderPower(base: MathAst, exponent: MathAst, ast: MathAst): MathNode {
  if (isTrigPower(ast) && base.type === "call") {
    return row(
      element("msup", identifier(base.name), render(exponent)),
      operator(APPLY_FUNCTION),
      bracketed(render(base.args[0])),
    );
  }
  const plain =
    ["num", "const", "var"].includes(base.type) ||
    (base.type === "call" && ["abs", "sqrt", "root"].includes(base.name));
  return element("msup", plain ? render(base) : bracketed(render(base)), render(exponent));
}

function renderCall(name: string, args: MathAst[]): MathNode {
  const [first, second] = args;
  if (name === "sqrt") return element("msqrt", render(first));
  if (name === "root") return element("mroot", render(first), render(second));
  if (name === "abs") {
    const bar = (form: string): MathNode => ({
      tag: "mo",
      attributes: { form, fence: "true", stretchy: "true" },
      children: ["|"],
    });
    return row(bar("prefix"), render(first), bar("postfix"));
  }
  const label =
    name === "lg"
      ? element("msub", identifier("log"), second ? render(second) : element("mn", "10"))
      : identifier(FUNCTION_LABELS.get(name) ?? name);
  return row(label, operator(APPLY_FUNCTION), bracketed(render(first)));
}

function renderDisplay(ast: Extract<MathAst, { type: "display" }>): MathNode {
  const [first, second, third, fourth] = ast.args;
  switch (ast.name) {
    case "eq":
      return row(wrapped(first, SUM), operator("="), wrapped(second, SUM));
    case "int": {
      const sign = operator("∫");
      return row(
        third && fourth ? element("msubsup", sign, render(third), render(fourth)) : sign,
        wrappedAfterOperator(first, PRODUCT),
        { tag: "mspace", attributes: { width: "0.17em" }, children: [] },
        upright("d"),
        render(second),
      );
    }
    case "diff":
      return row(
        element("mfrac", upright("d"), row(upright("d"), render(second))),
        wrappedAfterOperator(first, PRODUCT),
      );
    case "lim":
      return row(
        element("munder", operator("lim"), row(render(second), operator("→"), render(third))),
        wrappedAfterOperator(first, PRODUCT),
      );
    case "prime": {
      let inner = first;
      let marks = "′";
      while (inner.type === "display" && inner.name === "prime") {
        inner = inner.args[0];
        marks += "′";
      }
      if (inner.type === "var") {
        return row(
          element("msup", render(inner), operator(marks)),
          operator(APPLY_FUNCTION),
          bracketed(render(second)),
        );
      }
      return element("msup", bracketed(render(inner)), operator(marks));
    }
    case "apply":
      return row(
        render(first),
        operator(APPLY_FUNCTION),
        operator("("),
        ...ast.args
          .slice(1)
          .flatMap((arg, index) => (index ? [operator(","), render(arg)] : [render(arg)])),
        operator(")"),
      );
  }
}

function render(ast: MathAst): MathNode {
  switch (ast.type) {
    case "num":
      return element("mn", ast.raw);
    case "const":
      if (ast.name === "e") return upright("e");
      return ast.name === "pi" ? identifier("π") : element("mn", "∞");
    case "var":
      return identifier(ast.name);
    case "neg":
      return row(operator("−"), wrappedAfterOperator(ast.arg, PRODUCT));
    case "call":
      return renderCall(ast.name, ast.args);
    case "display":
      return renderDisplay(ast);
    case "bin":
      break;
  }
  const { op, left, right } = ast;
  switch (op) {
    case "+":
      return row(wrapped(left, SUM), operator("+"), wrappedAfterOperator(right, SUM));
    case "-":
      return row(wrapped(left, SUM), operator("−"), wrappedAfterOperator(right, PRODUCT));
    case "*":
      return row(
        leftFactor(left),
        operator(needsDot(right) ? "·" : INVISIBLE_TIMES),
        wrappedAfterOperator(right, PRODUCT),
      );
    case "/":
      return element("mfrac", render(left), render(right));
    case "^":
      return renderPower(left, right, ast);
  }
}

/** Convert a parsed expression to the children of a MathML `<math>` element. */
export function toMathNode(ast: MathAst): MathNode {
  return render(ast);
}

/** Parse and convert in one step. Returns null when the source has a syntax error. */
export function sourceToMathNode(source: string, display = false): MathNode | null {
  const parsed = display ? parseDisplayMath(source) : parseMath(source);
  return parsed.ok ? render(parsed.ast) : null;
}

type SpokenLocale = "id" | "en";

const SPOKEN_OPERATORS: Readonly<Record<string, Record<SpokenLocale, string>>> = {
  "+": { id: "tambah", en: "plus" },
  "−": { id: "minus", en: "minus" },
  "·": { id: "kali", en: "times" },
  [INVISIBLE_TIMES]: { id: "kali", en: "times" },
  [APPLY_FUNCTION]: { id: "", en: "" },
  "(": { id: "buka kurung", en: "open bracket" },
  ")": { id: "tutup kurung", en: "close bracket" },
  "=": { id: "sama dengan", en: "equals" },
  "→": { id: "menuju", en: "approaches" },
  "∫": { id: "integral", en: "integral" },
  "∞": { id: "tak hingga", en: "infinity" },
  lim: { id: "limit", en: "limit" },
  ",": { id: "koma", en: "comma" },
};

/**
 * Spoken form of a formula, for screen readers. It never contains the typed
 * source, which would give away the answer to a "type this formula" exercise.
 */
export function describeMath(node: MathNode, locale: SpokenLocale = "id"): string {
  const speak = (item: MathNode | string | undefined): string => {
    if (item === undefined) return "";
    if (typeof item === "string") {
      if (/^′+$/.test(item)) return Array(item.length).fill(locale === "id" ? "aksen" : "prime").join(" ");
      if (/^[A-Z]$/.test(item)) return `${locale === "id" ? "kapital" : "capital"} ${item}`;
      return SPOKEN_OPERATORS[item]?.[locale] ?? item;
    }
    const [a, b, c] = item.children;
    const phrase = (id: string, en: string): string => (locale === "id" ? id : en);
    switch (item.tag) {
      case "mfrac":
        return phrase(
          `pecahan ${speak(a)} per ${speak(b)} akhir pecahan`,
          `fraction ${speak(a)} over ${speak(b)} end fraction`,
        );
      case "msqrt":
        return phrase(`akar dari ${speak(a)} akhir akar`, `square root of ${speak(a)} end root`);
      case "mroot":
        return phrase(
          `akar pangkat ${speak(b)} dari ${speak(a)} akhir akar`,
          `root of degree ${speak(b)} of ${speak(a)} end root`,
        );
      case "msup":
        if (/^(?:aksen|prime)/.test(speak(b))) return `${speak(a)} ${speak(b)}`;
        return phrase(
          `${speak(a)} pangkat ${speak(b)} akhir pangkat`,
          `${speak(a)} to the power ${speak(b)} end power`,
        );
      case "msub":
        return phrase(`${speak(a)} basis ${speak(b)}`, `${speak(a)} base ${speak(b)}`);
      case "msubsup":
        return phrase(
          `${speak(a)} dari ${speak(b)} sampai ${speak(c)} dari`,
          `${speak(a)} from ${speak(b)} to ${speak(c)} of`,
        );
      case "munder":
        return phrase(`${speak(a)} untuk ${speak(b)} dari`, `${speak(a)} as ${speak(b)} of`);
      case "mrow":
        if (item.children.length === 3 && typeof a === "object" && a.children[0] === "|") {
          return phrase(
            `nilai mutlak ${speak(b)} akhir nilai mutlak`,
            `absolute value of ${speak(b)} end absolute value`,
          );
        }
    }
    return item.children.map(speak).filter(Boolean).join(" ");
  };
  return speak(node);
}
