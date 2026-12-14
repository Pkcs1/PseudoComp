# Glossary: The words we use

> One meaning per word, everywhere: in conversation, docs, and code.

| Term | Meaning | Avoid saying |
|---|---|---|
| `program` / `endprogram` | Opening and closing delimiters of every Alpro 1 pseudocode file (`program NamaProgram ... endprogram`) | module, main block |
| `kamus` | Declaration section inside a program where variables, constants, type aliases, and structs are declared (in any order) | header, declarations block |
| `algoritma` | Executable statement section inside a program where assignments, I/O, branches, and loops run | body, main function |
| `integer` | Signed 64-bit whole number with wrap-around overflow semantics (matching Go `int64`) | int, bigint, number |
| `real` | IEEE-754 64-bit floating-point number (printed like Go `float64`, e.g. `314.0` → `314`) | float, double, decimal |
| `char` | Single character literal (`'A'`) stored internally as its integer ASCII/Unicode code and formatted back as a character on `output()` | byte, 1-char string |
| `constant` | Immutable named value declared in `kamus` (`constant PI : real = 3.14`); cannot be modified by assignment or `input()` | final, readonly var |
| `alias` | Named shorthand for another type declared via `type AliasName : TargetType` | typedef, subtype |
| `struct` | Composite record type declared via `type Name < field : type >`, accessed with dot notation (`p.x`) and copied deeply on assignment | class, object, map |
| `div` / `mod` | Integer division (truncating toward zero) and remainder (`a - (a div b) * b`), matching Go `/` and `%` on integers | floor division, `%` |
| `/` (real division) | Division operator that always produces a `real` result even when both operands are `integer` | integer slash |
| `lvalue` | Assignable target expression: either a variable (`VarExpr`) or a chained struct field (`FieldAccessExpr`, e.g. `a.b.c`) | target expr, LHS |
| `UNINITIALIZED` | Runtime sentinel (`belum diisi`) placed in every declared variable until assigned or read via `input()` | null, undefined, zero-init |
| Lexer | Stage 1 of the pipeline (`lexer.py` / `lexer.ts`): normalizes smart quotes and arrows, strips `//` and `{ ... }` comments, and produces `Token`s | scanner, tokenizer-only |
| AST | Abstract Syntax Tree (`ast_nodes.py` / `ast.ts`): typed tree of `Program`, `Decl`, `Stmt`, and `Expr` nodes produced by the recursive-descent parser | parse tree, CST |
| Semantic Checker | Stage 3 of the pipeline (`checker.py` / `checker.ts`): resolves `kamus` types, enforces constant immutability, validates operator/assignment types, and checks boolean conditions before execution | validator, linter |
| Diagnostic | One inline error or warning (`severity: "error" \| "warning"`) positioned at `line:col` with underline `length`, rendered in the editor (Error Lens) and Problems tab | lint item, alert |
| Linter (`lintProgram`) | Non-blocking static pass (`web/lib/engine/lint.ts`) that reports likely student mistakes (unused variables, `for` loops with mismatched `to`/`downto` bounds) without blocking execution | checker, formatter |
| Execution Trace (`Tabel Trace`) | Step-by-step execution log (`ExecutionTrace` / `TraceStep[]`) recording variable before/after diffs, active loop frames, condition results, and output lines (capped at 3,000 steps) | debugger log, history |
| Go Transpiler | AST-to-Go converter (`web/lib/engine/go-transpiler.ts`) that emits runnable `package main` Go code preserving Alpro 1 semantics | Go compiler, Go exporter |
| SSE Session | Server-side interactive execution session opened by `POST /api/session/start` (streaming `init`, `stdout`, `need_input`, `error`, `exit`), fed by `POST /api/session/input`, and closed by `POST /api/session/kill` | WebSocket session, runner socket |
| Example Fixture | Shared curriculum program in `examples/<id>.pseudo` with optional `<id>.in` and `<id>.out`, bundled into `SANDBOX_EXAMPLES` (36 programs) and used by `tests/python/` and `GET /api/examples` | sample, snippet |
| Dual-Engine Parity | Requirement that `compiler/` (Python) and `web/lib/engine/` (TypeScript) produce matching language behavior per `docs/SPEC.md` and `docs/DECISIONS.md` | engine sync |
| Problem Bank | Statically generated collection of 143 runnable Alpro 1 problems (`PROBLEMS` in `web/lib/curriculum/generated-problems.ts`) compiled from `docs/curriculum/SOAL-LATIHAN.md`, partitioned across 9 topic codes and 4 curated practice tracks | question list, quiz bank |
| DAG Roadmap | Directed acyclic prerequisite graph (`DAG_NODES` + `DAG_EDGES` on `/roadmap`) organizing all 143 problems into 11 topic nodes across 6 progression tiers with live local-progress bars | tree view, flowchart |
| Token Judge | Client-side submission evaluator (`web/lib/judge.ts`) that runs static Kamus inspection followed by sequential test-case execution and whitespace-delimited token comparison without modifying the core compiler engines | auto-grader backend, test runner |
| Float Tolerance (`tol`) | Optional non-negative numeric threshold parsed from `io` test-case blocks (`tol=...`) allowing differing strict finite numeric tokens to pass when `\|actual - expected\| <= tol` | fuzzy match, rounding hack |
| Starter Skeleton | Clean, syntactically valid `program <Name> / kamus / algoritma / endprogram` template generated by `scripts/build_curriculum.py` for each problem so the editor opens with zero initial syntax errors | boilerplate, stub code |
| Course Track | One of four structured Alpro 1 learning modules (`COURSE_TRACKS` in `web/lib/curriculum/courses-data.ts`: `dasar-alpro-1`, `percabangan-perulangan`, `struct-tipe-data`, `transpilasi-go`) grouping sequenced `CourseLesson` pages | playlist, tutorial series |
| Concept Quiz | Persisted 4-option comprehension check (`ConceptQuizQuestion`, `Uji Pemahaman Konsep`) embedded at the bottom of every `/courses/[trackSlug]/[lessonSlug]` lesson | exam, poll |
| Flash Quiz | Interactive 15-question rapid-fire Alpro 1 diagnostic quiz (`FLASH_QUIZ_QUESTIONS`) in `/docs` testing Kamus rules, `UNINITIALIZED`, `div`/`mod` vs `/`, operator precedence, loops, struct deep-copy, and Go parity | trivia, assessment |
| Spoiler Guard | Explicit 1-click reveal gate in the `Pembahasan & Go` tab of `/problems/[id]` that conceals the reference `solutionCode`, editorial notes, and transpiled Go code until the student opts in | paywall, lock screen |
