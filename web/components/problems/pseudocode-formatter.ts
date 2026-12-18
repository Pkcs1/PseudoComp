const INDENT_UNIT = "    ";

/**
 * Strip strings and PseudoComp comments (`// ...`, `{ ... }`) so indentation
 * heuristics never get confused by keywords inside comments or string literals.
 */
function stripStringsAndComments(line: string): string {
  let out = "";
  let i = 0;
  const len = line.length;

  while (i < len) {
    const ch = line[i];

    // Single-line comment //
    if (ch === "/" && line[i + 1] === "/") {
      break;
    }

    // Brace comment { ... }
    if (ch === "{") {
      i += 1;
      while (i < len && line[i] !== "}") {
        i += 1;
      }
      if (i < len && line[i] === "}") {
        i += 1;
      }
      out += " ";
      continue;
    }

    // String or char literal
    if (ch === '"' || ch === "'") {
      const quote = ch;
      i += 1;
      while (i < len && line[i] !== quote) {
        if (line[i] === "\\" && i + 1 < len) {
          i += 2;
        } else {
          i += 1;
        }
      }
      if (i < len && line[i] === quote) {
        i += 1;
      }
      out += " ";
      continue;
    }

    out += ch;
    i += 1;
  }

  return out.trim().replace(/\s+/g, " ").toLowerCase();
}

/**
 * Format PseudoComp pseudocode with consistent 4-space indentation:
 * - `program`, `kamus`, `algoritma`, `endprogram` at indent 0
 * - Declarations inside `kamus` and statements inside `algoritma` at indent 1
 * - Nested blocks (`if ... then` / `else if` / `else` / `endif`,
 *   `for ... do` / `endfor`, `while ... do` / `endwhile`,
 *   `repeat` / `until`, `type ... <` / `>`, `record` / `endrecord`) cleanly indented.
 */
export function formatPseudocode(source: string): string {
  if (!source.trim()) {
    return "";
  }

  const rawLines = source.replace(/\r\n?/g, "\n").split("\n");
  const formatted: string[] = [];

  let sectionIndent = 0;
  let blockDepth = 0;
  let inKamus = false;
  let consecutiveBlanks = 0;

  for (const rawLine of rawLines) {
    const trimmed = rawLine.trim();

    if (trimmed === "") {
      if (formatted.length > 0 && consecutiveBlanks === 0) {
        formatted.push("");
        consecutiveBlanks = 1;
      }
      continue;
    }

    consecutiveBlanks = 0;
    const code = stripStringsAndComments(trimmed);

    // Pure comment line keeps the current indentation level.
    if (code === "") {
      const level = sectionIndent + blockDepth;
      formatted.push(`${INDENT_UNIT.repeat(level)}${trimmed}`);
      continue;
    }

    // Top-level structural headers always sit at indent 0.
    if (/^program\b/.test(code)) {
      sectionIndent = 0;
      blockDepth = 0;
      inKamus = false;
      formatted.push(trimmed);
      continue;
    }

    if (/^kamus\b/.test(code)) {
      sectionIndent = 0;
      blockDepth = 0;
      inKamus = true;
      formatted.push(trimmed);
      sectionIndent = 1;
      continue;
    }

    if (/^algoritma\b/.test(code)) {
      sectionIndent = 0;
      blockDepth = 0;
      inKamus = false;
      formatted.push(trimmed);
      sectionIndent = 1;
      continue;
    }

    if (/^endprogram\b/.test(code)) {
      sectionIndent = 0;
      blockDepth = 0;
      inKamus = false;
      formatted.push(trimmed);
      continue;
    }

    // Determine pre-line dedent.
    const isElseIf = /^else\s+if\b/.test(code);
    const isElse = !isElseIf && /^else\b/.test(code);
    const isEndIf = /^endif\b/.test(code);
    const isEndFor = /^endfor\b/.test(code);
    const isEndWhile = /^endwhile\b/.test(code);
    const isUntil = /^until\b/.test(code);
    const isEndRecord = /^endrecord\b/.test(code);
    const isStructClose = inKamus && /^>/.test(code);

    if (
      isElseIf ||
      isElse ||
      isEndIf ||
      isEndFor ||
      isEndWhile ||
      isUntil ||
      isEndRecord ||
      isStructClose
    ) {
      blockDepth = Math.max(0, blockDepth - 1);
    }

    const level = sectionIndent + blockDepth;
    formatted.push(`${INDENT_UNIT.repeat(level)}${trimmed}`);

    // Determine post-line indent (avoiding double-counting single-line blocks).
    const opensIf =
      (/^if\b/.test(code) || isElseIf) &&
      /\bthen$/.test(code) &&
      !/\bendif\b/.test(code);
    const opensContinuationThen =
      !/^if\b/.test(code) &&
      !isElseIf &&
      /\bthen$/.test(code) &&
      !/\bendif\b/.test(code);
    const opensElse = isElse && !/\bendif\b/.test(code);
    const opensFor = /^for\b/.test(code) && /\bdo$/.test(code) && !/\bendfor\b/.test(code);
    const opensWhile = /^while\b/.test(code) && /\bdo$/.test(code) && !/\bendwhile\b/.test(code);
    const opensRepeat = /^repeat\b/.test(code) && !/\buntil\b/.test(code);
    const opensRecord = /\brecord$/.test(code) && !/\bendrecord\b/.test(code);
    const opensStruct =
      inKamus &&
      /^type\b/.test(code) &&
      /<$/.test(code) &&
      !code.includes(">");

    if (
      opensIf ||
      opensContinuationThen ||
      opensElse ||
      opensFor ||
      opensWhile ||
      opensRepeat ||
      opensRecord ||
      opensStruct
    ) {
      blockDepth += 1;
    }
  }

  // Drop trailing blank lines, then append a single trailing newline.
  while (formatted.length > 0 && formatted[formatted.length - 1] === "") {
    formatted.pop();
  }

  return formatted.length > 0 ? `${formatted.join("\n")}\n` : "";
}
