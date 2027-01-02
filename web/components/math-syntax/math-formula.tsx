import { createElement } from "react";
import type { ReactElement, ReactNode } from "react";
import type { Locale } from "@/lib/i18n-dict";
import { describeMath, sourceToMathNode, toMathNode } from "@/lib/math-syntax";
import type { MathAst, MathNode } from "@/lib/math-syntax";

interface SharedProps {
  /** Centre the formula on its own line with full-size fractions. */
  block?: boolean;
  /** Language of the spoken description. */
  locale?: Locale;
  /** Replaces the generated spoken description. */
  label?: string;
  className?: string;
}

export interface MathFormulaProps extends SharedProps {
  source: string;
  /** Read `source` as prompt syntax, which adds int, diff, lim, eq and prime. */
  display?: boolean;
}

export interface MathAstFormulaProps extends SharedProps {
  ast: MathAst;
}

function toElement(node: MathNode | string): ReactNode {
  if (typeof node === "string") return node;
  return createElement(node.tag, node.attributes, ...node.children.map(toElement));
}

function renderMath(node: MathNode, { block, locale, label, className }: SharedProps): ReactElement {
  return createElement(
    "math",
    {
      xmlns: "http://www.w3.org/1998/Math/MathML",
      display: block ? "block" : "inline",
      role: "math",
      "aria-label": label ?? describeMath(node, locale),
      className,
    },
    toElement(node),
  );
}

/** Render a formula from source. Source with a syntax error is shown as plain code. */
export function MathFormula({ source, display = false, ...shared }: MathFormulaProps) {
  const node = sourceToMathNode(source, display);
  if (!node) return <code className={shared.className}>{source}</code>;
  return renderMath(node, shared);
}

/** Render an expression that is already parsed, for example a live answer preview. */
export function MathAstFormula({ ast, ...shared }: MathAstFormulaProps) {
  return renderMath(toMathNode(ast), shared);
}
