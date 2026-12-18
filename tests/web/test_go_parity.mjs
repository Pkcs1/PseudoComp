import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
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

const engine = await import(pathToFileURL(path.join(webRoot, "lib", "engine", "index.ts")).href);
const { transpileToGo } = await import(
  pathToFileURL(path.join(webRoot, "lib", "engine", "go-transpiler.ts")).href
);

/** Run a program in the interpreter with queued input; resolves to { output, error }. */
function interpret(source, input = "") {
  const queue = input.split(/\s+/).filter(Boolean);
  return new Promise((resolve) => {
    let output = "";
    const handle = engine.executePseudocode(source, {
      onStdout: (text) => {
        output += text;
      },
      onNeedInput: () => queueMicrotask(() => handle.sendInput(queue.shift() ?? "")),
      onError: (err) => resolve({ output, error: err.message }),
      onExit: () => resolve({ output, error: null }),
    });
  });
}

const hasGo = spawnSync("go", ["version"], { stdio: "ignore" }).status === 0;

/** Build and run the generated Go program; resolves to { output, error } like interpret(). */
function runGo(goCode, input = "") {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pseudo-go-"));
  try {
    fs.writeFileSync(path.join(dir, "main.go"), goCode);
    const res = spawnSync("go", ["run", "main.go"], { cwd: dir, input, encoding: "utf8" });
    const panic = /^panic: (.*)$/m.exec(res.stderr);
    if (res.status !== 0 && !panic) throw new Error(`go run gagal:\n${res.stderr}`);
    return { output: res.stdout, error: panic ? panic[1] : null };
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

const program = (kamus, body) =>
  `program Tes\nkamus\n${kamus}\nalgoritma\n${body}\nendprogram\n`;

// Programs that stop with a runtime error in the interpreter must stop with the same
// message in Go, instead of printing Infinity, returning 1, or looping forever.
const PARITY_CASES = [
  {
    name: "KAN-24: real division by a zero variable",
    source: program("    a, b : real", "    input(a, b)\n    output(a / b)"),
    input: "1 0",
  },
  {
    name: "KAN-24: real division by a zero literal compiles and stops",
    source: program("", "    output(1.0 / 0.0)"),
  },
  {
    name: "KAN-24: div and mod by a zero literal compile and stop",
    source: program("    a : integer", "    input(a)\n    output(a mod 3)\n    output(a div 0)"),
    input: "7",
  },
  {
    name: "KAN-24: division by a non-zero literal still prints normally",
    source: program("    a : real", "    input(a)\n    output(a / 4)"),
    input: "1",
  },
  {
    name: "KAN-25: integer power with a negative exponent",
    source: program("    a, b : integer", "    input(a, b)\n    output(a ^ b)"),
    input: "2 -1",
  },
  {
    name: "KAN-25: integer power with a positive exponent still works",
    source: program("    a, b : integer", "    input(a, b)\n    output(a ^ b)"),
    input: "2 10",
  },
  {
    name: "KAN-25: zero to a negative power, real",
    source: program("    x : real", "    input(x)\n    output(x ^ -1)"),
    input: "0",
  },
  {
    name: "KAN-25: negative base to a fractional power",
    source: program("    x : real", "    input(x)\n    output(x ^ 0.5)"),
    input: "-4",
  },
  {
    name: "KAN-26: for ... to with a step variable of 0",
    source: program(
      "    i, n : integer",
      "    input(n)\n    for i <- 1 to 3 step n do\n        output(i)\n    endfor\n    output(0)"
    ),
    input: "0",
  },
  {
    name: "KAN-26: for ... to with a literal step of 0",
    source: program("    i : integer", "    for i <- 1 to 3 step 0 do\n        output(i)\n    endfor"),
  },
  {
    name: "KAN-26: for ... downto with a negative step variable",
    source: program(
      "    i, n : integer",
      "    input(n)\n    for i <- 9 downto 1 step n do\n        output(i)\n    endfor"
    ),
    input: "-2",
  },
  {
    name: "KAN-26: for ... downto with a step of 0",
    source: program(
      "    i, n : integer",
      "    input(n)\n    for i <- 9 downto 1 step n do\n        output(i)\n    endfor"
    ),
    input: "0",
  },
  {
    name: "KAN-26: a valid step variable still counts the same way",
    source: program(
      "    i, n : integer",
      "    input(n)\n    for i <- 1 to 9 step n do\n        output(i)\n    endfor\n    for i <- 9 downto 1 step n do\n        output(i)\n    endfor"
    ),
    input: "4",
  },
];

for (const tc of PARITY_CASES) {
  test(`Go matches the interpreter: ${tc.name}`, { skip: !hasGo && "go tidak terpasang" }, async () => {
    const expected = await interpret(tc.source, tc.input ?? "");
    const go = transpileToGo(tc.source);
    assert.ok(go.ok, go.ok ? "" : go.error.message);
    const actual = runGo(go.code, tc.input ?? "");
    assert.deepEqual(actual, expected);
  });
}

test("generated Go checks the step only when it isn't a fine literal", () => {
  const plain = transpileToGo(
    program("    i : integer", "    for i <- 1 to 9 step 2 do\n        output(i)\n    endfor")
  );
  assert.ok(plain.ok);
  assert.doesNotMatch(plain.code, /panic\(/);

  const variable = transpileToGo(
    program("    i, n : integer", "    input(n)\n    for i <- 1 to 9 step n do\n        output(i)\n    endfor")
  );
  assert.ok(variable.ok);
  assert.match(variable.code, /if langkah\d+ == 0 \{\n\t+panic\("nilai langkah \(step\)/);
});

test("KAN-27: scientific notation gets its own syntax error", () => {
  for (const literal of ["1e308", "2.5E-3", "7e+2"]) {
    const errors = [];
    engine.tokenize(`r <- ${literal} * 10.0`, errors);
    assert.equal(errors.length, 1);
    assert.match(errors[0].message, /notasi ilmiah/);
    assert.ok(errors[0].message.includes(literal), errors[0].message);
  }
  const ok = [];
  engine.tokenize("x <- 7div 2", ok);
  assert.equal(ok.length, 0);
});

test("KAN-27: chained comparisons get their own syntax error", async () => {
  for (const expr of ["1 < 2 < 3", "1 == 1 == 1", "r <-5 < 3"]) {
    const { error } = await interpret(program("    r : real", `    output(${expr})`));
    assert.match(error ?? "", /tidak bisa dirangkai/, expr);
  }
  const { output, error } = await interpret(program("", "    output((1 < 2) and (2 < 3))"));
  assert.equal(error, null);
  assert.equal(output, "true\n");
});
