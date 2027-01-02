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

const load = (file) => import(pathToFileURL(path.join(webRoot, "lib", "math-syntax", file)).href);
const { checkMathAnswer, parseMath, parseDisplayMath } = await load("index.ts");
const { MATH_SETS } = await load("sets.ts");
const { MATH_DOC_SECTIONS } = await load("docs-content.ts");

const SET_IDS = [
  "basics",
  "fractions-powers",
  "roots-abs",
  "constants-logs",
  "trigonometry",
  "antiderivatives",
  "definite-exact",
  "exam-mix",
];
const exercises = MATH_SETS.flatMap((set) => set.exercises);

/** Collect every problem, so one run shows all faulty content. */
function report(problems) {
  assert.equal(problems.length, 0, problems.join("\n"));
}

function hasBothLanguages(text) {
  return Boolean(text?.id?.trim() && text?.en?.trim());
}

test("sets and exercise ids match the plan", () => {
  assert.deepEqual(MATH_SETS.map((set) => set.id), SET_IDS);
  assert.deepEqual(MATH_SETS.map((set) => set.order), [1, 2, 3, 4, 5, 6, 7, 8]);
  for (const set of MATH_SETS) {
    assert.deepEqual(
      set.exercises.map((ex) => [ex.id, ex.setId]),
      Array.from({ length: 8 }, (_, i) => ["ms-" + set.id + "-0" + (i + 1), set.id]),
    );
  }
});

test("every model answer is accepted by the checker", () => {
  report(
    exercises.flatMap((ex) => {
      const result = checkMathAnswer(ex, ex.answer);
      return result.status === "correct" ? [] : [ex.id + ": " + ex.answer + " -> " + result.code];
    }),
  );
});

test("every broken answer is rejected", () => {
  report(
    exercises.flatMap((ex) => {
      if (ex.kind !== "fix") return ex.broken ? [ex.id + ": broken on a " + ex.kind] : [];
      if (!ex.broken) return [ex.id + ": no broken text"];
      return checkMathAnswer(ex, ex.broken).status === "correct" ? [ex.id + ": broken text passes"] : [];
    }),
  );
});

test("every displayed formula renders, and type exercises show the model answer", () => {
  report(
    exercises.flatMap((ex) => {
      if (ex.kind === "type" && !ex.display) return [ex.id + ": nothing to show"];
      if (!ex.display) return [];
      if (!parseDisplayMath(ex.display).ok) return [ex.id + ": bad display " + ex.display];
      if (ex.kind === "type" && checkMathAnswer(ex, ex.display).status !== "correct") {
        return [ex.id + ": display " + ex.display + " differs from " + ex.answer];
      }
      return [];
    }),
  );
});

test("type prompts do not contain the answer", () => {
  const squash = (text) => text.replace(/\s/g, "");
  report(
    exercises
      .filter((ex) => ex.kind === "type")
      .filter((ex) => [ex.prompt.id, ex.prompt.en].some((p) => squash(p).includes(squash(ex.answer))))
      .map((ex) => ex.id),
  );
});

test("all text exists in both languages", () => {
  report([
    ...MATH_SETS.flatMap((set) =>
      [set.title, set.description].every(hasBothLanguages) ? [] : [set.id],
    ),
    ...exercises
      .filter((ex) => !ex.hints.length || ![ex.prompt, ex.explanation, ...ex.hints].every(hasBothLanguages))
      .map((ex) => ex.id),
    ...MATH_DOC_SECTIONS.filter(
      (s) => ![s.title, s.intro, ...s.rows.map((row) => row.note)].every(hasBothLanguages),
    ).map((s) => s.id),
  ]);
});

test("every docs example is valid syntax", () => {
  report(
    MATH_DOC_SECTIONS.flatMap((s) =>
      s.rows.flatMap((row) => (parseMath(row.write).ok ? [] : [s.id + ": " + row.write])),
    ),
  );
});
