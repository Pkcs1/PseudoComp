import test from "node:test";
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
const ts = require(path.join(webRoot, "node_modules", "typescript"));

// Register a lightweight in-process TypeScript + `@/` alias loader so Node tests
// can import `web/lib/judge.ts` and `web/lib/engine/*` directly without a build step.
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

    for (const candidate of [target, `${target}.ts`, path.join(target, "index.ts")]) {
      if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
        return { url: pathToFileURL(candidate).href, shortCircuit: true };
      }
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (url.startsWith("file:") && url.endsWith(".ts")) {
      const filePath = fileURLToPath(url);
      const source = fs.readFileSync(filePath, "utf8");
      const { outputText } = ts.transpileModule(source, {
        fileName: filePath,
        compilerOptions: {
          module: ts.ModuleKind.ESNext,
          target: ts.ScriptTarget.ES2022,
          esModuleInterop: true,
        },
      });
      return { format: "module", source: outputText, shortCircuit: true };
    }
    return nextLoad(url, context);
  },
});

const judge = await import(pathToFileURL(path.join(webRoot, "lib", "judge.ts")).href);
const { tokenizeOutput, compareTokens, runSingleCaseWithTrace, judgeSubmission } = judge;

test("tokenizeOutput handles empty, whitespace-only, and mixed whitespace", () => {
  assert.deepEqual(tokenizeOutput(""), []);
  assert.deepEqual(tokenizeOutput("   \n\t\r\n  "), []);
  assert.deepEqual(tokenizeOutput("  10\t20\r\n30  \n"), ["10", "20", "30"]);
});

test("compareTokens matches exact integer tokens and ignores newline vs space layout", () => {
  assert.deepEqual(compareTokens("42\n", "42"), { match: true });
  assert.deepEqual(compareTokens("1\n2\n3\n", "1 2 3"), { match: true });
  assert.deepEqual(compareTokens("  -7   0\t99 ", "-7\n0\n99"), { match: true });
});

test("compareTokens respects float tolerance and rejects out-of-range or non-numeric tokens", () => {
  assert.deepEqual(compareTokens("153.93804", "153.9", 0.1), { match: true });
  assert.deepEqual(compareTokens("1.5e2", "150", 0.01), { match: true });

  const failTol = compareTokens("154.5", "153.9", 0.1);
  assert.equal(failTol.match, false);
  assert.equal(failTol.mismatchIndex, 0);
  assert.equal(failTol.actualToken, "154.5");
  assert.equal(failTol.expectedToken, "153.9");
  assert.match(failTol.detail ?? "", /154\.5/);
  assert.match(failTol.detail ?? "", /153\.9/);

  // Non-numeric strings must not match via loose parseFloat even with tolerance.
  const failStrict = compareTokens("12px", "12", 0.5);
  assert.equal(failStrict.match, false);
  assert.equal(failStrict.mismatchIndex, 0);
});

test("compareTokens reports token count mismatch and index detail", () => {
  const wrongToken = compareTokens("1 99 3", "1 2 3");
  assert.equal(wrongToken.match, false);
  assert.equal(wrongToken.mismatchIndex, 1);
  assert.equal(wrongToken.actualToken, "99");
  assert.equal(wrongToken.expectedToken, "2");
  assert.ok(wrongToken.detail && wrongToken.detail.includes("#2"));

  const wrongLen = compareTokens("1 2", "1 2 3");
  assert.equal(wrongLen.match, false);
  assert.equal(wrongLen.mismatchIndex, 2);
  assert.equal(wrongLen.actualToken, undefined);
  assert.equal(wrongLen.expectedToken, "3");
  assert.match(wrongLen.detail ?? "", /Jumlah token berbeda/i);
});

test("judgeSubmission returns ACCEPTED for passing multi-case submission with float tolerance", async () => {
  const code = `program LuasLingkaran
kamus
  constant PI : real = 3.14159265
  r, luas : real
algoritma
  input(r)
  luas <- PI * r * r
  output(luas)
endprogram`;

  const verdict = await judgeSubmission(code, [
    { id: "c1", label: "r = 7", input: "7", expected: "153.9", tolerance: 0.1 },
    { id: "c2", label: "r = 10", input: "10", expected: "314.16", tolerance: 0.05 },
  ]);

  assert.equal(verdict.verdict, "ACCEPTED");
  assert.equal(verdict.passedCases, 2);
  assert.equal(verdict.totalCases, 2);
  assert.equal(verdict.kamusValid, true);
  assert.equal(verdict.zeroUninitialized, true);
  assert.equal(verdict.cases.length, 2);
  assert.ok(verdict.cases.every((c) => c.passed && c.status === "pass"));
});

test("judgeSubmission returns WRONG_ANSWER with mismatchDetail", async () => {
  const code = `program TambahSalah
kamus
  a, b : integer
algoritma
  input(a, b)
  output(a - b)
endprogram`;

  const verdict = await judgeSubmission(code, [
    { id: "c1", label: "Sample 1", input: "10 3", expected: "13" },
  ]);

  assert.equal(verdict.verdict, "WRONG_ANSWER");
  assert.equal(verdict.passedCases, 0);
  assert.equal(verdict.totalCases, 1);
  assert.equal(verdict.kamusValid, true);
  assert.equal(verdict.zeroUninitialized, true);
  assert.equal(verdict.cases[0].status, "fail");
  assert.equal(verdict.cases[0].passed, false);
  assert.match(verdict.cases[0].mismatchDetail ?? "", /7/);
  assert.match(verdict.cases[0].mismatchDetail ?? "", /13/);
});

test("judgeSubmission returns COMPILE_ERROR when syntax or Kamus is invalid", async () => {
  const badCode = `program TanpaDeklarasi
kamus
algoritma
  x <- 5
  output(x)
endprogram`;

  const verdict = await judgeSubmission(badCode, [
    { id: "c1", input: "", expected: "5" },
  ]);

  assert.equal(verdict.verdict, "COMPILE_ERROR");
  assert.equal(verdict.passedCases, 0);
  assert.equal(verdict.totalCases, 1);
  assert.equal(verdict.kamusValid, false);
  assert.ok(verdict.compileError);
  assert.ok(verdict.compileError.line >= 1);
  assert.equal(verdict.cases.length, 0);
});

test("judgeSubmission detects UNINITIALIZED runtime error and sets zeroUninitialized=false", async () => {
  const uninitCode = `program BelumDiisi
kamus
  x : integer
algoritma
  output(x)
endprogram`;

  const verdict = await judgeSubmission(uninitCode, [
    { id: "c1", input: "", expected: "0" },
  ]);

  assert.equal(verdict.verdict, "RUNTIME_ERROR");
  assert.equal(verdict.passedCases, 0);
  assert.equal(verdict.kamusValid, true);
  assert.equal(verdict.zeroUninitialized, false);
  assert.equal(verdict.cases[0].status, "error");
  assert.match(verdict.cases[0].error ?? "", /belum diisi/i);
});

test("judgeSubmission classifies infinite loop as TIME_LIMIT_EXCEEDED", async () => {
  const infiniteCode = `program LoopTakBerujung
kamus
  i : integer
algoritma
  i <- 1
  while i > 0 do
    i <- i + 1
  endwhile
endprogram`;

  const verdict = await judgeSubmission(
    infiniteCode,
    [{ id: "c1", input: "", expected: "0" }],
    500
  );

  assert.equal(verdict.verdict, "TIME_LIMIT_EXCEEDED");
  assert.equal(verdict.passedCases, 0);
  assert.equal(verdict.kamusValid, true);
  assert.equal(verdict.cases[0].status, "timeout");
});

test("runSingleCaseWithTrace returns case result, execution trace, variables snapshot, and kamus", async () => {
  const code = `program JumlahDeret
kamus
  n, i, total : integer
algoritma
  input(n)
  total <- 0
  for i <- 1 to n do
    total <- total + i
  endfor
  output(total)
endprogram`;

  const result = await runSingleCaseWithTrace(code, {
    id: "trace-1",
    label: "n = 4",
    input: "4",
    expected: "10",
  });

  assert.equal(result.caseResult.passed, true);
  assert.equal(result.caseResult.status, "pass");
  assert.equal(result.caseResult.label, "n = 4");
  assert.ok(result.trace && result.trace.steps.length > 0);
  assert.ok(result.variables);
  assert.equal(result.variables.total.value, "10");
  assert.equal(result.kamus.variables.total, "integer");
});
