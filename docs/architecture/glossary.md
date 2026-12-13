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
| Example Fixture | Shared curriculum program in `examples/<id>.pseudo` with optional `<id>.in` and `<id>.out`, used by both `tests/python/` and `GET /api/examples` | sample, snippet |
| Dual-Engine Parity | Requirement that `compiler/` (Python) and `web/lib/engine/` (TypeScript) produce matching language behavior per `docs/SPEC.md` and `docs/DECISIONS.md` | engine sync |
