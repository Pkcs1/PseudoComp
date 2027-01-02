import test, { beforeEach } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire, registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, "..", "..");
const webRoot = path.join(repoRoot, "web");

const require = createRequire(import.meta.url);
const webRequire = createRequire(path.join(webRoot, "package.json"));
const ts = require(path.join(webRoot, "node_modules", "typescript"));

// Same in-process TypeScript + `@/` alias loader as test_judge.mjs, plus `.tsx`.
registerHooks({
  resolve(specifier, context, nextResolve) {
    let target = specifier;
    if (target.startsWith("@/")) {
      target = path.join(webRoot, target.slice(2));
    } else if (
      (target.startsWith("./") || target.startsWith("../")) &&
      context.parentURL?.startsWith("file:")
    ) {
      target = path.resolve(path.dirname(fileURLToPath(context.parentURL)), target);
    } else {
      return nextResolve(specifier, context);
    }

    for (const candidate of [target, `${target}.ts`, `${target}.tsx`, path.join(target, "index.ts")]) {
      if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
        return { url: pathToFileURL(candidate).href, shortCircuit: true };
      }
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (url.startsWith("file:") && /\.tsx?$/.test(url)) {
      const filePath = fileURLToPath(url);
      const source = fs.readFileSync(filePath, "utf8");
      const { outputText } = ts.transpileModule(source, {
        fileName: filePath,
        compilerOptions: {
          module: ts.ModuleKind.ESNext,
          target: ts.ScriptTarget.ES2022,
          jsx: ts.JsxEmit.ReactJSX,
          esModuleInterop: true,
        },
      });
      return { format: "module", source: outputText, shortCircuit: true };
    }
    return nextLoad(url, context);
  },
});

const load = (...parts) => import(pathToFileURL(path.join(webRoot, ...parts)).href);
const math = await load("lib", "math-syntax", "index.ts");
const formula = await load("components", "math-syntax", "math-formula.tsx");
const { createElement } = webRequire("react");
const { renderToStaticMarkup } = webRequire("react-dom/server");

const { parseMath, parseDisplayMath, checkMathAnswer, listVariables, describeMath } = math;

function exercise(answer, overrides = {}) {
  return {
    id: "ms-test-01",
    setId: "test",
    kind: "solve",
    difficulty: "easy",
    prompt: { id: "", en: "" },
    answer,
    hints: [],
    explanation: { id: "", en: "" },
    ...overrides,
  };
}

const check = (answer, input, overrides) => checkMathAnswer(exercise(answer, overrides), input);

function assertCode(answer, input, code, overrides) {
  const outcome = check(answer, input, overrides);
  assert.equal(outcome.code, code, `${input} against ${answer}: got ${outcome.code}`);
  assert.ok(outcome.messageId && outcome.messageEn);
  return outcome;
}

/** Fully bracketed text, to make the tree shape visible. */
function shape(ast) {
  switch (ast.type) {
    case "num":
      return ast.raw;
    case "neg":
      return `(-${shape(ast.arg)})`;
    case "bin":
      return `(${shape(ast.left)}${ast.op}${shape(ast.right)})`;
    case "call":
    case "display":
      return `${ast.name}[${ast.args.map(shape).join(",")}]`;
    default:
      return ast.name;
  }
}

function parsedShape(source, parse = parseMath) {
  const parsed = parse(source);
  assert.ok(parsed.ok, `${source}: ${parsed.ok ? "" : parsed.error.messageEn}`);
  return shape(parsed.ast);
}

/** MathML without attributes or invisible operators. */
function markup(source, display = true) {
  return renderToStaticMarkup(createElement(formula.MathFormula, { source, display }))
    .replace(/^<math[^>]*>|<\/math>$/g, "")
    .replace(/<(\w+) [^>]*>/g, "<$1>")
    .replace(/<mo>[\u2061\u2062]<\/mo>/g, "");
}

const visibleText = (source) => markup(source).replace(/<[^>]*>/g, "");

test("parser applies STACK precedence and associativity", () => {
  for (const [source, expected] of [
    ["-x^2", "(-(x^2))"],
    ["2^3^2", "(2^(3^2))"],
    ["a-b-c", "((a-b)-c)"],
    ["a/b*c", "((a/b)*c)"],
    ["a+b*c", "(a+(b*c))"],
    ["x^(-2)", "(x^(-2))"],
    ["x^(3/2)", "(x^(3/2))"],
    ["x^1/2", "((x^1)/2)"],
    ["2*-3", "(2*(-3))"],
    ["+x", "x"],
    [".5 * x", "(.5*x)"],
    ["lg(x, 2) + lg(x)", "(lg[x,2]+lg[x])"],
    ["sin(x)^2*pi*e", "(((sin[x]^2)*pi)*e)"],
  ]) {
    assert.equal(parsedShape(source), expected, source);
  }
});

test("parser reports a specific error, with a usable position, for each mistake", () => {
  for (const [source, code, marked] of [
    ["", "empty", ""],
    ["   ", "empty", ""],
    ["2x", "missing-multiplication", "x"],
    ["x(x+1)", "missing-multiplication", "("],
    ["(a)(b)", "missing-multiplication", "("],
    ["2sin(x)", "missing-multiplication", "sin"],
    ["(x+1)2", "missing-multiplication", "2"],
    ["sin(x)cos(x)", "missing-multiplication", "cos"],
    ["x^2y", "missing-multiplication", "y"],
    ["2e5", "scientific-notation", "e5"],
    ["(x+1", "unclosed-bracket", "("],
    ["(", "unclosed-bracket", "("],
    ["lg(x,", "unclosed-bracket", "("],
    ["sin(x", "unclosed-bracket", "("],
    ["x+1)", "extra-bracket", ")"],
    [")", "extra-bracket", ")"],
    ["()", "empty-brackets", "()"],
    ["sin()", "empty-brackets", "()"],
    ["sin x", "function-without-brackets", "sin"],
    ["sin", "function-without-brackets", "sin"],
    ["sinx", "function-without-brackets", "sinx"],
    ["ln2x", "function-without-brackets", "ln2x"],
    ["sin^2(x)", "function-power", "sin^"],
    ["sin^(-1)(x)", "function-power", "sin^"],
    ["\\frac{1}{2}", "latex", "\\frac"],
    ["2\\pi", "latex", "\\pi"],
    ["x^{2}", "latex", "{"],
    ["frac(1,2)", "latex", "frac"],
    ["{x+1}*2", "wrong-brackets", "{"],
    ["[x+1]*2", "wrong-brackets", "["],
    ["|x|", "absolute-bars", "|"],
    ["foo(x)", "unknown-function", "foo"],
    ["arctan(x)", "unknown-function", "arctan"],
    ["Sin(x)", "unknown-function", "Sin"],
    ["xsin(x)", "unknown-function", "xsin"],
    ["xy", "unknown-name", "xy"],
    ["x2", "unknown-name", "x2"],
    ["PI", "unknown-name", "PI"],
    ["inf", "unknown-name", "inf"],
    ["x+", "trailing-operator", "+"],
    ["(x*)", "trailing-operator", "*"],
    ["x^", "trailing-operator", "^"],
    ["*x", "unexpected-operator", "*"],
    ["x**2", "unexpected-operator", "**"],
    ["x^-2", "negative-exponent", "-"],
    ["2×x", "unicode-symbol", "×"],
    ["6÷x", "unicode-symbol", "÷"],
    ["2*π", "unicode-symbol", "π"],
    ["√x", "unicode-symbol", "√"],
    ["x−1", "unicode-symbol", "−"],
    ["x²", "unicode-symbol", "²"],
    ["3,5", "decimal-comma", ","],
    ["(3,5)*x", "decimal-comma", ","],
    ["sqrt(2,5)", "decimal-comma", ","],
    ["x,y", "unexpected-comma", ","],
    ["sin(x,)", "unexpected-comma", ","],
    ["1.2.3", "invalid-number", "1.2.3"],
    ["5.", "invalid-number", "5."],
    ["root(x)", "argument-count", "root"],
    ["sin(x,y)", "argument-count", "sin"],
    ["y = x", "unexpected-character", "="],
    ["log_2(x)", "unexpected-character", "_"],
    ["x & y", "unexpected-character", "&"],
    ["x😀", "unexpected-character", "😀"],
  ]) {
    const parsed = parseMath(source);
    assert.equal(parsed.ok, false, `${source} should fail`);
    const { error } = parsed;
    assert.equal(error.code, code, `${source}: ${error.messageEn}`);
    assert.equal(source.slice(error.position, error.position + error.length), marked, source);
    assert.ok(error.messageId && error.messageEn && error.messageId !== error.messageEn);
  }
});

test("error messages suggest the corrected text", () => {
  const message = (source) => parseMath(source).error.messageEn;
  assert.match(message("2x"), /2\*x/);
  assert.match(message("x^-2"), /x\^\(-2\)/);
  assert.match(message("sin^2(x)"), /sin\(x\)\^2/);
  assert.match(message("sin^-1(x)"), /asin\(x\)/);
  assert.match(message("sin^(-1)(x)"), /asin\(x\)/);
  assert.match(message("sin^10(x)"), /sin\(x\)\^2/);
  assert.match(message("3,5"), /3\.5/);
  assert.match(message("sinx"), /sin\(x\)/);
  assert.match(message("xsin(x)"), /x\*sin/);
  assert.match(message("Sin(x)"), /sin\(/);
  assert.match(message("π"), /pi/);
});

test("hostile input returns an error quickly and never throws", () => {
  const started = performance.now();
  for (const [source, code] of [
    ["x".repeat(100_000), "too-long"],
    ["1+".repeat(50_000), "too-long"],
    ["(".repeat(500), "too-deep"],
    ["-".repeat(500), "too-deep"],
    [`${"(".repeat(249)}x${")".repeat(249)}`, "too-deep"],
    [`x${"^x".repeat(249)}`, "too-deep"],
    ["sin(".repeat(125), "too-deep"],
    ["9".repeat(500), "invalid-number"],
    ["constructor", "unknown-name"],
    ["constructor(x)", "unknown-function"],
    ["__proto__", "unexpected-character"],
    ["alert(1)", "unknown-function"],
    ["\u0000", "unexpected-character"],
    ["\ud800", "unexpected-character"],
  ]) {
    for (const parse of [parseMath, parseDisplayMath]) {
      const parsed = parse(source);
      assert.equal(parsed.ok, false);
      assert.equal(parsed.error.code, code, source.slice(0, 20));
    }
  }
  assert.equal(check("x", `x${"+x".repeat(249)}`).code, "not-equal");
  assert.equal(check("x", "9^9^9^9^x").status, "incorrect");
  assert.ok(performance.now() - started < 3000);
});

test("equivalent writing is accepted for every kind", () => {
  for (const [model, input] of [
    ["2*x", "x+x"],
    ["(x+1)^2", "x^2+2*x+1"],
    ["(x^2-1)/(x-1)", "x+1"],
    ["x+1", "(x^2-1)/(x-1)"],
    ["x^(-2)", "1/x^2"],
    ["sqrt(x)", "x^(1/2)"],
    ["sqrt(x)", "x^0.5"],
    ["root(x,3)", "x^(1/3)"],
    ["root(x,n)", "x^(1/n)"],
    ["x^(2/3)", "root(x,3)^2"],
    ["abs(x)", "sqrt(x^2)"],
    ["exp(2*x)", "e^(2*x)"],
    ["e^(-x^2)", "1/exp(x^2)"],
    ["ln(x)", "log(x)"],
    ["lg(x)", "ln(x)/ln(10)"],
    ["lg(x,2)", "ln(x)/ln(2)"],
    ["tan(x)", "sin(x)/cos(x)"],
    ["sec(x)*csc(x)*cot(x)", "1/sin(x)^2"],
    ["sin(x)^2+cos(x)^2", "1"],
    ["x-x", "0"],
    ["asin(x)+acos(x)", "asin(x)+acos(x)"],
    ["sqrt(1-x^2)", "cos(asin(x))"],
    ["atan(x)", "atan(x)"],
    ["(-1)^n", "(-1)^(n+2)"],
    ["(-1)^n*x^(2*n+1)", "x*x^(2*n)*(-1)^n"],
    ["x*y/(x+y)", "1/(1/x+1/y)"],
    ["pi/4", "atan(1)"],
    ["sqrt(x-50)", "(x-50)^(1/2)"],
    ["asin(x-7)", "asin(x-7)"],
    ["x^x", "e^(x*ln(x))"],
    ["1/(1+e^(-x))", "e^x/(1+e^x)"],
    ["sqrt(x+1)-sqrt(x)", "1/(sqrt(x+1)+sqrt(x))"],
  ]) {
    for (const kind of ["type", "fix", "solve"]) {
      assert.equal(assertCode(model, input, "correct", { kind }).status, "correct");
    }
  }
});

test("different values are rejected, including near misses and domain mistakes", () => {
  for (const [model, input] of [
    ["2*x", "3*x"],
    ["x^(1/2)", "x^1/2"],
    ["sin(x)^2", "sin(x^2)"],
    ["ln(abs(x))", "ln(x)"],
    ["abs(x)", "x"],
    ["x", "sqrt(x)^2"],
    ["ln(abs(x+5))", "ln(x+5)"],
    ["root(x,3)", "sqrt(x)"],
    ["root(x,3)", "e^(ln(x)/3)"],
    ["lg(x)", "ln(x)"],
    ["pi", "3.14"],
    ["pi", "3.1415927"],
    ["1/3", "0.3333"],
    ["sqrt(2)", "1.41421"],
    ["x^2+1", "x^2+1.000001"],
    ["5", "1/0"],
    ["x", "1/(x-x)"],
    ["x*y", "x"],
    ["sqrt(x-50)", "sqrt(x-51)"],
    ["(-1)^n", "e^(n*ln(-1))"],
  ]) {
    assert.equal(assertCode(model, input, "not-equal").status, "incorrect");
  }
});

test("ln(abs(x)) is checked for negative x and odd roots of negatives are real", () => {
  assertCode("ln(abs(x))", "ln(x^2)/2", "correct");
  assertCode("root(x,3)", "-root(-x,3)", "correct");
  assertCode("x^(5/3)", "x*root(x^2,3)", "correct");
  assertCode("x^(1/3)", "abs(x)^(1/3)", "not-equal");
  assertCode("root(x,4)", "sqrt(sqrt(x))", "correct");
});

test("integration constant mistakes get their own message", () => {
  const constant = { constant: true };
  assertCode("x^2+C", "C+x^2", "correct", constant);
  assertCode("x^2+C", "x^2", "missing-constant", constant);
  assertCode("x^2+C", "x^2+c", "lowercase-constant", constant);
  assertCode("x^2+C", "x^2+2*C", "constant-coefficient", constant);
  assertCode("x^2+C", "x^2-C", "constant-coefficient", constant);
  assertCode("x^2+C", "x^2*C", "not-equal", constant);
  assertCode("x^2+C", "x^3+C", "not-equal", constant);
  assertCode("x^2+C", "x^3", "not-equal", constant);
  assertCode("x^2+C", "x^2+K", "unexpected-variable", constant);
  assertCode("ln(abs(x))+C", "ln(abs(x))+C", "correct", constant);
  assertCode("ln(abs(x))+C", "ln(x)+C", "not-equal", constant);
});

test("antiderivatives may differ by a number when solving, not when copying", () => {
  const model = "sin(x)^2/2+C";
  const input = "-cos(2*x)/4+C";
  assertCode(model, input, "correct", { constant: true, kind: "solve" });
  assertCode(model, input, "not-equal", { constant: true, kind: "type" });
  assertCode("x^2+C", "x^2+0.001*x+C", "not-equal", { constant: true });
});

test("a huge added constant cannot hide a wrong antiderivative", () => {
  const constant = { constant: true };
  for (const [model, wrong] of [
    ["x^3-2*x^2+5*x+C", ["", "x^3-2*x^2+6*x+", "x^3-2*x^2+5.001*x+"]],
    ["e^(x^2)+C", ["", "e^(x^2)+x+", "e^(x^2)+0.001*x+"]],
    ["atan(2*x)/2+C", ["", "atan(x)/2+"]],
    ["e^(3*x)/3+ln(abs(x))+C", ["", "e^(3*x)/3+"]],
  ]) {
    for (let power = 0; power <= 40; power += 1) {
      for (const shape of wrong) assertCode(model, `${shape}10^${power}+C`, "not-equal", constant);
    }
    const right = model.slice(0, -2);
    for (const shift of ["7", "ln(2)/2", "1000", "10^5"]) {
      assertCode(model, `${right}+${shift}+C`, "correct", constant);
      assertCode(model, `${right}-${shift}+C`, "correct", constant);
    }
    assertCode(model, `${right}+10^20+C`, "not-equal", constant);
    assertCode(model, `${right}+10^20+2*C`, "not-equal", constant);
  }
  assertCode("e^(x^2)", "e^(x^2)+x+10^20-10^20", "not-equal");
});

test("a wider domain is allowed when solving, not when copying", () => {
  for (const [model, input] of [
    ["sqrt(x+4)", "sqrt(abs(x+4))"],
    ["ln(3*x+1)", "ln(abs(3*x+1))"],
    ["sqrt(x)*y", "sqrt(abs(x))*y"],
  ]) {
    assertCode(model, input, "correct", { kind: "solve" });
    for (const kind of ["type", "fix"]) assertCode(model, input, "not-equal", { kind });
  }
});

test("asin and acos work at the ends of their domain", () => {
  for (const exact of [false, true]) {
    for (const input of ["asin(1)/2", "acos(-1)/4", "-asin(-1)/2", "acos(0)/2+acos(1)", "asin(2-1)/2"]) {
      assertCode("pi/4", input, "correct", { exact });
    }
    assertCode("pi/4", "asin(2)/2", "not-equal", { exact });
  }
});

test("fix exercises with + C also accept answers that differ by a number", () => {
  const fix = { constant: true, kind: "fix" };
  assertCode("ln(abs(2*x-1))/2+C", "ln(abs(x-1/2))/2+C", "correct", fix);
  assertCode("ln(x^2+1)+C", "ln(2*x^2+2)+C", "correct", fix);
  assertCode("ln(x^2+1)+C", "ln(x^2+2)+C", "not-equal", fix);
  assertCode("ln(x^2+1)+C", "ln(2*x^2+2)+C", "not-equal", { constant: true, kind: "type" });
});

test("exact answers reject close fractions but accept every honest form", () => {
  const exact = { exact: true };
  for (const [model, input] of [
    ["pi/4", "785398163/10^9"],
    ["pi/4", "785398163/10^9+10^6-10^6"],
    ["pi/4", "7853981633974/10^13"],
    ["14/3", "14/3+1/10^9"],
    ["1/4", "1/4+1/10^12"],
    ["2*x*sqrt(x^6+1)", "2*x*sqrt(x^6+1)+x/10^10"],
  ]) {
    assertCode(model, input, "not-equal", exact);
  }
  for (const [model, input] of [
    ["2*x*e^(3*x)+3*x^2*e^(3*x)", "x*(2+3*x)*e^(3*x)"],
    ["(17^5-1)/10", "(1/10)*(17^5-1^5)"],
    ["2*x/(x^2+1)+2*sin(x)*cos(x)", "2*x/(1+x^2)+sin(2*x)"],
    ["3*sqrt(x)+4/x^2", "(3*x^(5/2)+4)/x^2"],
    ["2*x*sqrt(x^6+1)", "sqrt(4*x^8+4*x^2)*abs(x)/x"],
    ["cos(x)*e^(-sin(x)^2)", "cos(x)*exp(cos(x)^2-1)"],
    ["(e^2-1)/2", "e*(e-1/e)/2"],
    ["(e^2-1)/2", "(e-1)*(e+1)/2"],
    ["sqrt(3)/2", "sin(pi/3)"],
    ["sqrt(3)/2", "3/(2*sqrt(3))"],
    ["ln(3)", "ln(9)/2"],
    ["ln(3)", "ln(6)-ln(2)"],
    ["pi/4", "atan(1)-atan(0)"],
    ["0", "cos(pi/2)"],
    ["14/3", "8/3+2"],
  ]) {
    assertCode(model, input, "correct", exact);
  }
});

test("exact, requires and unexpected variables are reported clearly", () => {
  assert.equal(
    assertCode("1/3", "0.3333", "decimal-not-exact", { exact: true }).status,
    "wrong-form",
  );
  assertCode("1/2", "0.5", "decimal-not-exact", { exact: true });
  assertCode("1/2", "0.5", "correct");
  assertCode("1/2", "2/4", "correct", { exact: true });

  const requires = { requires: ["sqrt"] };
  assert.equal(
    assertCode("sqrt(x)", "x^(1/2)", "required-function", requires).status,
    "wrong-form",
  );
  assertCode("sqrt(x)", "sqrt(x)", "correct", requires);
  assertCode("sqrt(x)", "x", "not-equal", requires);

  assert.match(assertCode("2*x", "2*X", "unexpected-variable").messageEn, /case sensitive/);
  assert.match(assertCode("2*x", "2*t", "unexpected-variable", { kind: "type" }).messageEn, /\bt\b/);

  const broken = assertCode("2*x", "2x", "syntax-error");
  assert.equal(broken.status, "syntax-error");
  assert.equal(broken.error.position, 1);
  assertCode("2x", "2*x", "invalid-model");
});

test("display syntax is available to prompts only", () => {
  for (const source of ["int(x,x)", "int(x,x,0,1)", "diff(x,x)", "lim(x,x,0)", "eq(x,1)", "prime(F,x)"]) {
    assert.ok(parseDisplayMath(source).ok, source);
    assert.equal(parseMath(source).error.code, "unknown-function", source);
  }
  assert.equal(parsedShape("f(x)+x", parseDisplayMath), "(apply[f,x]+x)");
  assert.equal(parseDisplayMath("x(x+1)").error.code, "missing-multiplication");
  assert.equal(parseDisplayMath("int(x,x,1)").error.code, "argument-count");
  assert.equal(parseDisplayMath("int(x,2)").error.code, "invalid-argument");
});

test("listVariables is sorted, distinct and ignores constants", () => {
  assert.deepEqual(listVariables(parseMath("y*x + sin(x)^C - e*pi").ast), ["C", "x", "y"]);
  assert.deepEqual(listVariables(parseMath("2*pi").ast), []);
});

test("MathML uses real fractions, roots and superscripts", () => {
  assert.equal(
    markup("(a+b)/(c+d)"),
    "<mfrac><mrow><mi>a</mi><mo>+</mo><mi>b</mi></mrow><mrow><mi>c</mi><mo>+</mo><mi>d</mi></mrow></mfrac>",
  );
  assert.equal(
    markup("x^(3/2)"),
    "<msup><mi>x</mi><mfrac><mn>3</mn><mn>2</mn></mfrac></msup>",
  );
  assert.equal(markup("sqrt(x)"), "<msqrt><mi>x</mi></msqrt>");
  assert.equal(markup("root(x,3)"), "<mroot><mi>x</mi><mn>3</mn></mroot>");
  assert.equal(markup("abs(x)"), "<mrow><mo>|</mo><mi>x</mi><mo>|</mo></mrow>");
  assert.match(markup("sin(x)^2"), /<msup><mi>sin<\/mi><mn>2<\/mn><\/msup>/);
  assert.match(markup("lg(x,a)"), /<msub><mi>log<\/mi><mi>a<\/mi><\/msub>/);
  assert.match(markup("int(x,x,0,inf)"), /<msubsup><mo>∫<\/mo><mn>0<\/mn><mn>∞<\/mn><\/msubsup>/);
  assert.match(markup("prime(prime(F,x),x)"), /<msup><mi>F<\/mi><mo>′′<\/mo><\/msup>/);
});

test("MathML keeps only the brackets that carry meaning", () => {
  for (const [source, expected] of [
    ["(x)+(y)", "x+y"],
    ["2*(x+1)", "2(x+1)"],
    ["(2*x)*y", "2xy"],
    ["2*3", "2·3"],
    ["2*(1/2)", "2·12"],
    ["a-(b+c)", "a−(b+c)"],
    ["a+(b-c)", "a+b−c"],
    ["a-(-b)", "a−(−b)"],
    ["a+(-b*c)", "a+(−bc)"],
    ["a*(-b)", "a(−b)"],
    ["-(a+b)", "−(a+b)"],
    ["(-x)^2", "(−x)2"],
    ["-x^2", "−x2"],
    ["(a/b)^2", "(ab)2"],
    ["(x^2)^3", "(x2)3"],
    ["ln(x)^2", "(ln(x))2"],
    ["sin(x)^(-1)", "(sin(x))−1"],
    ["int(x+1,x)", "∫(x+1)dx"],
    ["int(x,x)*2", "(∫xdx)·2"],
    ["eq(int(f(x),x),F(x)+C)", "∫f(x)dx=F(x)+C"],
    ["lim(sin(x)/x,x,0)", "limx→0sin(x)x"],
    ["prime(x^2,x)", "(x2)′"],
  ]) {
    assert.equal(visibleText(source), expected, source);
  }
});

test("formula component is accessible, does not leak the source, and survives bad source", () => {
  const render = (component, props) => renderToStaticMarkup(createElement(component, props));
  const html = render(formula.MathFormula, { source: "(x+1)/x^2", locale: "en", block: true });
  assert.match(html, /^<math [^>]*display="block"/);
  assert.match(html, /aria-label="fraction x plus 1 over x to the power 2 end power end fraction"/);
  assert.ok(!html.includes("(x+1)/x^2"));
  assert.match(render(formula.MathFormula, { source: "1/x" }), /aria-label="pecahan 1 per x akhir pecahan"/);
  assert.match(render(formula.MathFormula, { source: "x", label: "custom" }), /aria-label="custom"/);
  assert.equal(
    render(formula.MathFormula, { source: "<b>2x" }),
    "<code>&lt;b&gt;2x</code>",
  );
  assert.match(
    render(formula.MathAstFormula, { ast: parseMath("sqrt(C)").ast, locale: "en" }),
    /aria-label="square root of capital C end root"/,
  );
  const node = math.sourceToMathNode("int(abs(x),x,0,1)", true);
  assert.match(describeMath(node, "en"), /integral from 0 to 1 of absolute value of x/);
  assert.equal(math.sourceToMathNode("int(x,x)"), null);
});

// --- Progress store ---

const storage = new Map();
globalThis.localStorage = {
  getItem: (key) => storage.get(key) ?? null,
  setItem: (key, value) => void storage.set(key, String(value)),
  removeItem: (key) => void storage.delete(key),
};
globalThis.window = { addEventListener() {}, removeEventListener() {} };
const progress = await load("lib", "progress-store.ts");
const STORAGE_KEY = "pseudo-v2-progress";
const current = () => JSON.parse(progress.exportProgressJson());

const OLD_SAVE = {
  version: 2,
  solvedIds: ["sum"],
  starredIds: ["max"],
  drafts: { sum: "program" },
  submissions: {},
  completedLessons: ["intro"],
  quizAnswers: {},
  activeDays: ["2026-01-02"],
};

beforeEach(() => progress.resetProgress());

test("progress saved or exported before the math track still loads", () => {
  const expected = { ...OLD_SAVE, mathSolvedIds: [], mathStarredIds: [], mathDrafts: {} };
  storage.set(STORAGE_KEY, JSON.stringify(OLD_SAVE));
  assert.deepEqual(current(), expected);

  progress.resetProgress();
  const imported = progress.importProgressJson(JSON.stringify(OLD_SAVE));
  assert.equal(imported.ok, true);
  assert.deepEqual(imported.state, expected);
});

test("math progress is stored apart from problem progress", () => {
  storage.set(STORAGE_KEY, JSON.stringify(OLD_SAVE));
  progress.markMathSolved("ms-basics-01");
  progress.markMathSolved("ms-basics-01");
  progress.toggleMathStarred("ms-basics-01");
  progress.toggleMathStarred("ms-basics-02");
  progress.toggleMathStarred("ms-basics-01");
  progress.saveMathDraft("ms-basics-01", "2*x");

  const state = current();
  assert.equal(state.version, 2);
  assert.deepEqual(state.mathSolvedIds, ["ms-basics-01"]);
  assert.deepEqual(state.mathStarredIds, ["ms-basics-02"]);
  assert.deepEqual(state.mathDrafts, { "ms-basics-01": "2*x" });
  assert.deepEqual(state.solvedIds, ["sum"]);
  assert.deepEqual(state.starredIds, ["max"]);
  assert.deepEqual(state.drafts, { sum: "program" });
  assert.equal(state.activeDays.length, 2);
});

test("export, reset and import cover math progress", () => {
  progress.markMathSolved("ms-basics-01");
  progress.saveMathDraft("ms-basics-02", "x^2");
  const exported = progress.exportProgressJson();
  progress.resetProgress();
  assert.deepEqual(current().mathSolvedIds, []);
  assert.deepEqual(current().mathDrafts, {});
  assert.equal(progress.importProgressJson(exported).ok, true);
  assert.deepEqual(current(), JSON.parse(exported));
});

test("import validates the math fields", () => {
  for (const [field, value] of [
    ["mathSolvedIds", {}],
    ["mathStarredIds", "x"],
    ["mathDrafts", []],
  ]) {
    const outcome = progress.importProgressJson(JSON.stringify({ version: 2, [field]: value }));
    assert.equal(outcome.ok, false);
    assert.ok(outcome.error.includes(field));
  }
  const cleaned = progress.importProgressJson(
    JSON.stringify({ version: 2, mathSolvedIds: ["a", "a", 3, ""], mathDrafts: { a: "x", b: 1 } }),
  );
  assert.deepEqual(cleaned.state.mathSolvedIds, ["a"]);
  assert.deepEqual(cleaned.state.mathDrafts, { a: "x" });
});
