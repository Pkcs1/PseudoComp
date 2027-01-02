// Tokenizer and recursive-descent parser for STACK (Maxima-like) answers.
// Input is only ever read as data: nothing here evaluates it as JavaScript.

export const MAX_INPUT_LENGTH = 500;
export const MAX_NESTING_DEPTH = 60;

export type MathBinaryOperator = "+" | "-" | "*" | "/" | "^";
export type MathConstantName = "pi" | "e" | "inf";
export type MathDisplayName = "int" | "diff" | "lim" | "eq" | "prime" | "apply";

export type MathAst =
  | { type: "num"; value: number; raw: string; decimal: boolean }
  | { type: "const"; name: MathConstantName }
  | { type: "var"; name: string }
  | { type: "neg"; arg: MathAst }
  | { type: "bin"; op: MathBinaryOperator; left: MathAst; right: MathAst }
  | { type: "call"; name: string; args: MathAst[] }
  /** Notation for prompts only. Never produced by `parseMath`. */
  | { type: "display"; name: MathDisplayName; args: MathAst[] };

export type MathSyntaxErrorCode =
  | "empty"
  | "too-long"
  | "too-deep"
  | "latex"
  | "wrong-brackets"
  | "absolute-bars"
  | "unicode-symbol"
  | "unexpected-character"
  | "invalid-number"
  | "scientific-notation"
  | "decimal-comma"
  | "unexpected-comma"
  | "missing-multiplication"
  | "unclosed-bracket"
  | "extra-bracket"
  | "empty-brackets"
  | "function-without-brackets"
  | "function-power"
  | "unknown-function"
  | "unknown-name"
  | "argument-count"
  | "invalid-argument"
  | "negative-exponent"
  | "trailing-operator"
  | "unexpected-operator";

export interface MathSyntaxError {
  code: MathSyntaxErrorCode;
  /** Zero-based offset into the original input. */
  position: number;
  length: number;
  messageId: string;
  messageEn: string;
}

export type MathParseResult = { ok: true; ast: MathAst } | { ok: false; error: MathSyntaxError };

/** Supported answer functions, with the argument counts each one accepts. */
export const MATH_FUNCTIONS: ReadonlyMap<string, readonly number[]> = new Map([
  ["sqrt", [1]],
  ["root", [2]],
  ["abs", [1]],
  ["exp", [1]],
  ["ln", [1]],
  ["log", [1]],
  ["lg", [1, 2]],
  ["sin", [1]],
  ["cos", [1]],
  ["tan", [1]],
  ["sec", [1]],
  ["csc", [1]],
  ["cot", [1]],
  ["asin", [1]],
  ["acos", [1]],
  ["atan", [1]],
]);

const DISPLAY_FUNCTIONS: ReadonlyMap<string, readonly number[]> = new Map([
  ["int", [2, 4]],
  ["diff", [2]],
  ["lim", [3]],
  ["eq", [2]],
  ["prime", [2]],
]);

/** Letters read as a function name, as in f(x), in display syntax only. */
const DISPLAY_APPLY = /^[fghFGH]$/;

/** What to type instead of a common name that STACK syntax does not have. */
const NAME_SUGGESTIONS: ReadonlyMap<string, string> = new Map([
  ["tg", "tan(x)"],
  ["ctg", "cot(x)"],
  ["cotan", "cot(x)"],
  ["cosec", "csc(x)"],
  ["arcsin", "asin(x)"],
  ["arccos", "acos(x)"],
  ["arctan", "atan(x)"],
  ["arctg", "atan(x)"],
  ["cbrt", "root(x,3)"],
  ["log10", "lg(x)"],
  ["log2", "lg(x,2)"],
  ["akar", "sqrt(x)"],
]);

const UNICODE_SYMBOLS: ReadonlyMap<string, string> = new Map([
  ["×", "*"],
  ["·", "*"],
  ["⋅", "*"],
  ["∙", "*"],
  ["•", "*"],
  ["∗", "*"],
  ["÷", "/"],
  ["∕", "/"],
  ["⁄", "/"],
  ["π", "pi"],
  ["√", "sqrt(x)"],
  ["∛", "root(x,3)"],
  ["−", "-"],
  ["–", "-"],
  ["—", "-"],
  ["⁰", "^0"],
  ["¹", "^1"],
  ["²", "^2"],
  ["³", "^3"],
  ["⁴", "^4"],
  ["⁵", "^5"],
  ["⁶", "^6"],
  ["⁷", "^7"],
  ["⁸", "^8"],
  ["⁹", "^9"],
  ["⁻", "^(-1)"],
  ["ⁿ", "^n"],
  ["½", "1/2"],
  ["¼", "1/4"],
  ["¾", "3/4"],
  ["（", "("],
  ["）", ")"],
]);

interface Token {
  type: "num" | "name" | "op" | "(" | ")" | "," | "end" | "error";
  text: string;
  position: number;
  /** Present on "error" tokens: reported only once the parser gets there. */
  error?: MathSyntaxError;
}

class SyntaxFailure extends Error {
  constructor(readonly detail: MathSyntaxError) {
    super(detail.messageEn);
  }
}

function makeError(
  code: MathSyntaxErrorCode,
  position: number,
  length: number,
  messageId: string,
  messageEn: string,
): MathSyntaxError {
  return { code, position, length, messageId, messageEn };
}

function characterError(input: string, position: number): MathSyntaxError {
  const char = String.fromCodePoint(input.codePointAt(position) ?? 0);
  const replacement = UNICODE_SYMBOLS.get(char);
  if (replacement) {
    return makeError(
      "unicode-symbol",
      position,
      char.length,
      `Simbol ${char} tidak dikenali. Ketik ${replacement} dengan keyboard biasa.`,
      `The symbol ${char} is not recognised. Type ${replacement} with ordinary keys.`,
    );
  }
  const latexBrace = "{}".includes(char) && (input.includes("\\") || /[\^_]\s*\{/.test(input));
  if (char === "\\" || char === "$" || latexBrace) {
    const command = /^\\[A-Za-z]+/.exec(input.slice(position));
    return makeError(
      "latex",
      position,
      command ? command[0].length : 1,
      "Ini penulisan LaTeX. Gunakan sintaks STACK, misalnya (a+b)/(c+d), sqrt(x), atau x^(1/2).",
      "This is LaTeX. Use STACK syntax, for example (a+b)/(c+d), sqrt(x) or x^(1/2).",
    );
  }
  if ("[]{}".includes(char)) {
    return makeError(
      "wrong-brackets",
      position,
      1,
      `Jangan gunakan ${char} untuk mengelompokkan. Pakai kurung biasa ( ).`,
      `Do not group with ${char}. Use round brackets ( ).`,
    );
  }
  if (char === "|") {
    return makeError(
      "absolute-bars",
      position,
      1,
      "Nilai mutlak ditulis abs(x), bukan |x|.",
      "Write an absolute value as abs(x), not |x|.",
    );
  }
  if (char === "=") {
    return makeError(
      "unexpected-character",
      position,
      1,
      "Tulis ekspresinya saja, tanpa tanda =.",
      "Type only the expression, without an = sign.",
    );
  }
  if (char === "_") {
    return makeError(
      "unexpected-character",
      position,
      1,
      "Tanda _ tidak dipakai. Logaritma x basis a ditulis lg(x,a).",
      "The _ sign is not used. Write the base a logarithm of x as lg(x,a).",
    );
  }
  return makeError(
    "unexpected-character",
    position,
    char.length,
    `Karakter ${char} tidak dikenali.`,
    `The character ${char} is not recognised.`,
  );
}

/** Split input into tokens, stopping at the first character that cannot be read. */
function tokenize(input: string): Token[] {
  const tokens: Token[] = [];
  let position = 0;
  while (position < input.length) {
    const rest = input.slice(position);
    // Zero-width characters often come along with pasted text.
    const space = /^[\s\u200B\u2060]+/.exec(rest);
    if (space) {
      position += space[0].length;
      continue;
    }

    const number = /^(?:\d|\.\d)[\d.]*/.exec(rest);
    if (number) {
      const text = number[0];
      if (!/^(?:\d+|\d*\.\d+)$/.test(text) || !Number.isFinite(Number(text))) {
        const error = makeError(
          "invalid-number",
          position,
          text.length,
          `Angka ${text.slice(0, 20)} tidak valid. Contoh yang benar: 2 atau 2.5.`,
          `The number ${text.slice(0, 20)} is not valid. Write it like 2 or 2.5.`,
        );
        tokens.push({ type: "error", text, position, error });
        return tokens;
      }
      tokens.push({ type: "num", text, position });
      position += text.length;
      continue;
    }

    const name = /^[A-Za-z][A-Za-z0-9]*/.exec(rest);
    if (name) {
      tokens.push({ type: "name", text: name[0], position });
      position += name[0].length;
      continue;
    }

    const char = rest[0];
    if ("+-*/^".includes(char)) {
      tokens.push({ type: "op", text: char, position });
    } else if (char === "(" || char === ")" || char === ",") {
      tokens.push({ type: char, text: char, position });
    } else {
      const error = characterError(input, position);
      tokens.push({ type: "error", text: char, position, error });
      return tokens;
    }
    position += 1;
  }
  tokens.push({ type: "end", text: "", position: input.length });
  return tokens;
}

class Parser {
  private index = 0;
  private depth = 0;

  constructor(
    private readonly tokens: Token[],
    private readonly displayMode: boolean,
  ) {}

  parse(): MathAst {
    if (this.peek().type === "end") {
      this.fail("empty", 0, 0, "Jawaban masih kosong.", "The answer is empty.");
    }
    const ast = this.parseSum();
    const next = this.peek();
    if (next.type === ")") {
      this.failAt(
        next,
        "extra-bracket",
        "Ada kurung tutup ) tanpa kurung buka.",
        "There is a closing bracket ) with no opening bracket.",
      );
    }
    if (next.type === ",") this.failComma(next);
    return ast;
  }

  private fail(
    code: MathSyntaxErrorCode,
    position: number,
    length: number,
    messageId: string,
    messageEn: string,
  ): never {
    throw new SyntaxFailure(makeError(code, position, length, messageId, messageEn));
  }

  private failAt(token: Token, code: MathSyntaxErrorCode, messageId: string, messageEn: string): never {
    this.fail(code, token.position, token.text.length, messageId, messageEn);
  }

  private peek(): Token {
    const token = this.tokens[this.index];
    if (token.error) throw new SyntaxFailure(token.error);
    return token;
  }

  private next(): Token {
    const token = this.peek();
    if (token.type !== "end") this.index += 1;
    return token;
  }

  private isOperator(...operators: string[]): boolean {
    const token = this.peek();
    return token.type === "op" && operators.includes(token.text);
  }

  private nested<T>(parse: () => T): T {
    this.depth += 1;
    if (this.depth > MAX_NESTING_DEPTH) {
      this.failAt(
        this.tokens[this.index],
        "too-deep",
        "Ekspresi terlalu bertingkat. Sederhanakan kurungnya.",
        "The expression is nested too deeply. Use fewer brackets.",
      );
    }
    const result = parse();
    this.depth -= 1;
    return result;
  }

  private parseSum(): MathAst {
    let left = this.parseProduct();
    while (this.isOperator("+", "-")) {
      const op = this.next().text as MathBinaryOperator;
      left = { type: "bin", op, left, right: this.parseProduct() };
    }
    return left;
  }

  private parseProduct(): MathAst {
    let left = this.parseUnary();
    for (;;) {
      this.checkMissingMultiplication();
      if (!this.isOperator("*", "/")) return left;
      const op = this.next().text as MathBinaryOperator;
      left = { type: "bin", op, left, right: this.parseUnary() };
    }
  }

  private parseUnary(): MathAst {
    return this.nested(() => {
      if (this.isOperator("-")) {
        this.next();
        return { type: "neg", arg: this.parseUnary() };
      }
      if (this.isOperator("+")) {
        this.next();
        return this.parseUnary();
      }
      return this.parsePower();
    });
  }

  private parsePower(): MathAst {
    const base = this.parsePrimary();
    if (!this.isOperator("^")) return base;
    this.next();
    const sign = this.peek();
    if (this.isOperator("-", "+")) {
      const operand = this.tokens[this.index + 1];
      const shown =
        operand?.type === "num" || operand?.type === "name" ? `${sign.text}${operand.text}` : "-2";
      this.fail(
        "negative-exponent",
        sign.position,
        1,
        `Pangkat bertanda harus diberi kurung, misalnya x^(${shown}).`,
        `Put brackets round a signed exponent, for example x^(${shown}).`,
      );
    }
    return { type: "bin", op: "^", left: base, right: this.nested(() => this.parsePower()) };
  }

  private parsePrimary(): MathAst {
    const token = this.peek();
    if (token.type === "num") {
      this.next();
      return {
        type: "num",
        value: Number(token.text),
        raw: token.text,
        decimal: token.text.includes("."),
      };
    }
    if (token.type === "name") return this.parseName();
    if (token.type === "(") {
      this.next();
      if (this.peek().type === ")") {
        this.fail(
          "empty-brackets",
          token.position,
          this.peek().position - token.position + 1,
          "Kurungnya kosong. Isi dengan ekspresi.",
          "The brackets are empty. Put an expression inside.",
        );
      }
      const inner = this.parseSum();
      if (this.peek().type === ",") this.failComma(this.peek());
      this.closeBracket(token);
      return inner;
    }
    return this.failMissingOperand(token);
  }

  private failMissingOperand(token: Token): never {
    const previous = this.tokens[this.index - 1];
    if (previous?.type === "op" && token.type !== "op") {
      this.failAt(
        previous,
        "trailing-operator",
        `Belum ada apa pun setelah tanda ${previous.text}.`,
        `Nothing follows the ${previous.text} sign.`,
      );
    }
    if (previous?.text === "*" && token.text === "*") {
      this.fail(
        "unexpected-operator",
        previous.position,
        token.position - previous.position + 1,
        "Pangkat ditulis dengan ^, bukan **.",
        "Write powers with ^, not **.",
      );
    }
    if (token.type === "op") {
      this.failAt(
        token,
        "unexpected-operator",
        `Tanda ${token.text} muncul di tempat yang seharusnya berisi angka, variabel, atau fungsi.`,
        `The ${token.text} sign is where a number, variable or function should be.`,
      );
    }
    if (token.type === ",") this.failComma(token);
    if (token.type === ")") {
      if (previous?.type === ",") this.failComma(previous);
      this.failAt(
        token,
        "extra-bracket",
        "Ada kurung tutup ) tanpa kurung buka.",
        "There is a closing bracket ) with no opening bracket.",
      );
    }
    // End of input straight after "(" or ",".
    for (let i = this.index - 1, closed = 0; i >= 0; i -= 1) {
      if (this.tokens[i].type === ")") closed += 1;
      if (this.tokens[i].type === "(" && closed-- === 0) this.failUnclosed(this.tokens[i]);
    }
    return this.fail("empty", 0, 0, "Jawaban masih kosong.", "The answer is empty.");
  }

  private failUnclosed(open: Token): never {
    this.failAt(
      open,
      "unclosed-bracket",
      "Kurung buka ini belum ditutup. Tambahkan ).",
      "This opening bracket is never closed. Add a ).",
    );
  }

  private closeBracket(open: Token): void {
    if (this.peek().type !== ")") this.failUnclosed(open);
    this.next();
  }

  private failComma(comma: Token): never {
    const index = this.tokens.indexOf(comma);
    const before = this.tokens[index - 1];
    const after = this.tokens[index + 1];
    if (
      before?.type === "num" &&
      after?.type === "num" &&
      before.position + before.text.length === comma.position &&
      after.position === comma.position + 1
    ) {
      this.fail(
        "decimal-comma",
        comma.position,
        1,
        `Gunakan titik untuk desimal: ${before.text}.${after.text}, bukan ${before.text},${after.text}.`,
        `Use a decimal point: ${before.text}.${after.text}, not ${before.text},${after.text}.`,
      );
    }
    return this.failAt(
      comma,
      "unexpected-comma",
      "Koma hanya dipakai untuk memisahkan argumen fungsi, misalnya root(x,3).",
      "A comma only separates function arguments, for example root(x,3).",
    );
  }

  private checkMissingMultiplication(): void {
    const token = this.peek();
    if (token.type !== "num" && token.type !== "name" && token.type !== "(") return;
    const previous = this.tokens[this.index - 1];
    if (
      previous.type === "num" &&
      /^[eE]\d+$/.test(token.text) &&
      previous.position + previous.text.length === token.position
    ) {
      const suggestion = `${previous.text}*10^${token.text.slice(1)}`;
      this.failAt(
        token,
        "scientific-notation",
        `Tulis perpangkatan sepuluh dengan lengkap: ${suggestion}.`,
        `Write the power of ten in full: ${suggestion}.`,
      );
    }
    const left = previous.type === ")" ? "(...)" : previous.text;
    const right =
      token.type === "(" ? "(...)" : this.isFunction(token.text) ? `${token.text}(...)` : token.text;
    this.failAt(
      token,
      "missing-multiplication",
      `Tanda kali * belum ditulis: ${left}*${right}.`,
      `A multiplication sign * is missing: ${left}*${right}.`,
    );
  }

  private isFunction(name: string): boolean {
    return MATH_FUNCTIONS.has(name) || (this.displayMode && DISPLAY_FUNCTIONS.has(name));
  }

  private parseName(): MathAst {
    const token = this.next();
    const name = token.text;
    if (this.isFunction(name)) return this.parseCall(token);
    if (name === "pi" || name === "e") return { type: "const", name };
    if (this.displayMode && name === "inf") return { type: "const", name };
    if (name.length === 1) {
      if (this.displayMode && DISPLAY_APPLY.test(name) && this.peek().type === "(") {
        const args = this.parseArguments(this.next(), token);
        return { type: "display", name: "apply", args: [{ type: "var", name }, ...args] };
      }
      return { type: "var", name };
    }
    return this.failUnknownName(token);
  }

  private failUnknownName(token: Token): never {
    const name = token.text;
    const lower = name.toLowerCase();
    const following = this.tokens[this.index];

    if (lower === "frac") {
      this.failAt(
        token,
        "latex",
        "Ini penulisan LaTeX. Pecahan ditulis (a+b)/(c+d).",
        "This is LaTeX. Write a fraction as (a+b)/(c+d).",
      );
    }
    if (following.type === "(" || NAME_SUGGESTIONS.has(lower) || MATH_FUNCTIONS.has(lower)) {
      const inner = [...MATH_FUNCTIONS.keys()].find(
        (fn) => name.length === fn.length + 1 && name.endsWith(fn),
      );
      const suggestion =
        NAME_SUGGESTIONS.get(lower) ??
        (MATH_FUNCTIONS.has(lower) ? `${lower}(...)` : undefined) ??
        (inner ? `${name[0]}*${inner}(...)` : undefined);
      if (DISPLAY_FUNCTIONS.has(name)) {
        this.failAt(
          token,
          "unknown-function",
          `${name}(...) tidak bisa dipakai di jawaban. Tulis hasil akhirnya.`,
          `${name}(...) cannot be used in an answer. Type the final result.`,
        );
      }
      this.failAt(
        token,
        "unknown-function",
        `Fungsi ${name} tidak dikenal.${suggestion ? ` Maksudnya ${suggestion}?` : ""}`,
        `The function ${name} is unknown.${suggestion ? ` Did you mean ${suggestion}?` : ""}`,
      );
    }

    // sinx, ln2x: a function glued to its argument.
    const glued = [...MATH_FUNCTIONS.keys()].find(
      (fn) => name.startsWith(fn) && /^\d*(?:[A-Za-z]|pi)?$/.test(name.slice(fn.length)),
    );
    if (glued) {
      const argument = name.slice(glued.length).replace(/^(\d+)(?=[A-Za-z])/, "$1*");
      this.failAt(
        token,
        "function-without-brackets",
        `Argumen fungsi harus diberi kurung: ${glued}(${argument}).`,
        `Put the function argument in brackets: ${glued}(${argument}).`,
      );
    }

    if (lower === "pi") {
      this.failAt(
        token,
        "unknown-name",
        "Konstanta pi ditulis dengan huruf kecil: pi.",
        "Write the constant pi in lower case: pi.",
      );
    }
    const power = /^([A-Za-z])(\d+)$/.exec(name);
    const suggestion = power
      ? { id: `${power[1]}*${power[2]} atau ${power[1]}^${power[2]}`, en: `${power[1]}*${power[2]} or ${power[1]}^${power[2]}` }
      : name.length <= 4 && /^[A-Za-z]+$/.test(name)
        ? { id: [...name].join("*"), en: [...name].join("*") }
        : undefined;
    return this.failAt(
      token,
      "unknown-name",
      `Nama ${name} tidak dikenal. Variabel terdiri dari satu huruf.${suggestion ? ` Maksudnya ${suggestion.id}?` : ""}`,
      `The name ${name} is unknown. Variables are single letters.${suggestion ? ` Did you mean ${suggestion.en}?` : ""}`,
    );
  }

  private parseCall(token: Token): MathAst {
    const name = token.text;
    const open = this.peek();
    if (this.isOperator("^")) {
      const exponent = this.tokens.slice(this.index + 1, this.index + 4);
      const inverse = /^\(?-1(?!\d)/.test(exponent.map((item) => item.text).join(""));
      const arc = `a${name}`;
      if (inverse && MATH_FUNCTIONS.has(arc)) {
        this.fail(
          "function-power",
          token.position,
          open.position - token.position + 1,
          `Invers ${name} ditulis ${arc}(x).`,
          `Write the inverse of ${name} as ${arc}(x).`,
        );
      }
      this.fail(
        "function-power",
        token.position,
        open.position - token.position + 1,
        `Pangkat ditulis setelah kurung fungsi: ${name}(x)^2, bukan ${name}^2(x).`,
        `The power goes after the function brackets: ${name}(x)^2, not ${name}^2(x).`,
      );
    }
    if (open.type !== "(") {
      const argument = open.type === "num" || open.type === "name" ? open.text : "x";
      this.failAt(
        token,
        "function-without-brackets",
        `Argumen fungsi harus diberi kurung: ${name}(${argument}).`,
        `Put the function argument in brackets: ${name}(${argument}).`,
      );
    }
    this.next();
    const args = this.parseArguments(open, token);

    const display = !MATH_FUNCTIONS.has(name);
    const counts = (display ? DISPLAY_FUNCTIONS : MATH_FUNCTIONS).get(name) ?? [];
    if (!counts.includes(args.length)) {
      const comma = this.tokens
        .slice(this.tokens.indexOf(open), this.index)
        .find((item) => item.type === ",");
      // sqrt(2,5) is almost certainly the number 2.5.
      if (comma && counts[counts.length - 1] === 1 && args.every((arg) => arg.type === "num")) {
        this.failComma(comma);
      }
      this.failAt(
        token,
        "argument-count",
        `Fungsi ${name} membutuhkan ${counts.join(" atau ")} argumen, bukan ${args.length}.`,
        `The function ${name} takes ${counts.join(" or ")} argument(s), not ${args.length}.`,
      );
    }
    if (!display) return { type: "call", name, args };
    if (name !== "eq" && args[1].type !== "var") {
      this.failAt(
        token,
        "invalid-argument",
        `Argumen kedua ${name} harus berupa variabel.`,
        `The second argument of ${name} must be a variable.`,
      );
    }
    return { type: "display", name: name as MathDisplayName, args };
  }

  private parseArguments(open: Token, owner: Token): MathAst[] {
    if (this.peek().type === ")") {
      this.fail(
        "empty-brackets",
        open.position,
        this.peek().position - open.position + 1,
        `Kurung ${owner.text} masih kosong. Isi argumennya, misalnya ${owner.text}(x).`,
        `The brackets of ${owner.text} are empty. Add an argument, for example ${owner.text}(x).`,
      );
    }
    const args = [this.parseSum()];
    while (this.peek().type === ",") {
      this.next();
      args.push(this.parseSum());
    }
    this.closeBracket(open);
    return args;
  }
}

function parseWith(input: string, displayMode: boolean): MathParseResult {
  if (input.length > MAX_INPUT_LENGTH) {
    return {
      ok: false,
      error: makeError(
        "too-long",
        MAX_INPUT_LENGTH,
        input.length - MAX_INPUT_LENGTH,
        `Jawaban terlalu panjang. Maksimal ${MAX_INPUT_LENGTH} karakter.`,
        `The answer is too long. The limit is ${MAX_INPUT_LENGTH} characters.`,
      ),
    };
  }
  try {
    return { ok: true, ast: new Parser(tokenize(input), displayMode).parse() };
  } catch (error) {
    if (error instanceof SyntaxFailure) return { ok: false, error: error.detail };
    throw error;
  }
}

/** Parse a student answer written in STACK syntax. */
export function parseMath(input: string): MathParseResult {
  return parseWith(input, false);
}

/**
 * Parse a prompt formula. Adds int(f,x), int(f,x,a,b), diff(f,x), lim(f,x,a), eq(a,b),
 * prime(F,x), the constant inf, and function application such as f(x) for f g h F G H.
 */
export function parseDisplayMath(input: string): MathParseResult {
  return parseWith(input, true);
}

/** Direct children of a node, in source order. */
export function childrenOf(ast: MathAst): readonly MathAst[] {
  switch (ast.type) {
    case "neg":
      return [ast.arg];
    case "bin":
      return [ast.left, ast.right];
    case "call":
    case "display":
      return ast.args;
    default:
      return [];
  }
}

/** Distinct variable names used in an expression, sorted. */
export function listVariables(ast: MathAst): string[] {
  const names = new Set<string>();
  const visit = (node: MathAst): void => {
    if (node.type === "var") names.add(node.name);
    childrenOf(node).forEach(visit);
  };
  visit(ast);
  return [...names].sort();
}
