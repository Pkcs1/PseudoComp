import { MATH_FUNCTIONS } from "./parser";
import type { MathSyntaxError } from "./parser";

/**
 * True when the error only says that the answer is not finished yet, as in
 * "2*", "(x + 1" or "sqr". The live preview stays quiet about these.
 */
export function isUnfinished(input: string, error: MathSyntaxError): boolean {
  if (error.code === "empty" || error.code === "unclosed-bracket") return true;

  const text = input.trimEnd();
  if (error.position + error.length < text.length) return false;
  switch (error.code) {
    case "trailing-operator":
    case "negative-exponent":
    case "invalid-number":
      return true;
    case "function-without-brackets":
    case "unknown-name": {
      const name = text.slice(error.position);
      return [...MATH_FUNCTIONS.keys()].some((fn) => fn.startsWith(name));
    }
    default:
      return false;
  }
}
