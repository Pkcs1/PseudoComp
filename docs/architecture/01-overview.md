# 01 · Overview: What is Pseudocode Compiler?

> System design level: **context** view — the application seen from the outside.

## One-sentence pitch

Pseudocode Compiler helps Telkom University Alpro 1 students and lecturers write, validate, trace, and execute structured Indonesian pseudocode by combining a zero-dependency Python reference interpreter with an interactive Next.js Web IDE.

## The problem

In *Algoritma dan Pemrograman 1* (`CAK1BAB3` at Telkom University), students learn program structure, typing, branching, and loops using a formal Indonesian pseudocode notation (`program` / `kamus` / `algoritma` / `endprogram`) before writing Go. Without an executable toolchain, students have to trace algorithms by hand, discover type or loop-bound mistakes only during exams, and struggle to connect pseudocode rules (such as `div` vs `/`, 64-bit integer overflow, or `struct` fields) to equivalent Go programs.

## Who uses it

| User type | What they want to do |
|---|---|
| Alpro 1 Student (`CAK1BAB3`) | Write pseudocode in a browser or terminal, see immediate Indonesian syntax/type errors, run interactive `input()`/`output()` sessions, inspect variable traces, run test cases, and compare with generated Go code |
| Lecturer / Teaching Assistant | Verify lecture-slide pseudocode against expected outputs (`examples/`), demonstrate `kamus` symbol tables and step-by-step execution traces (`Tabel Trace`) in class |
| Maintainer / Contributor | Keep language behavior aligned with Weeks 1–15 lecture slides (`docs/SPEC.md`, `docs/DECISIONS.md`) across both the Python CLI and TypeScript Web IDE engines |

## Core features (version 1)

1. **Full Alpro 1 (Weeks 1–15) compilation pipeline**: Lexer → Recursive-Descent Parser → Static Semantic Checker → Interpreter supporting `integer` (64-bit signed wrap-around), `real` (IEEE-754 float64), `string`, `char`, `boolean`, `constant`, `type` aliases, nested `struct` records, `len()`, `if`/`else if`/`else`, `for ... to|downto ... step`, `while`, and `repeat-until`.
2. **Zero-dependency Python CLI & AST Inspector**: Run `.pseudo` files from the terminal (`python pseudo.py` or `python -m compiler`) and inspect tokens, AST, and `kamus` symbol tables as JSON (`python -m compiler.interactive_runner --inspect`).
3. **Interactive Web IDE (`web/`)**: Multi-tab VS Code-style code editor with syntax highlighting, indent-rainbow guides, IntelliSense, auto-closing blocks/brackets, inline Error Lens diagnostics, lint warnings, theme switching, and optional mechanical keyboard sound effects.
4. **Live Execution, Kamus Inspector & Trace Table**: Run programs interactively in the browser terminal, inspect live variable snapshots, and step through a line-by-line execution trace (`Tabel Trace`) including loop iteration frames.
5. **Built-in Test Cases & Go Transpiler**: Run batch input/expected-output test cases with timeout guards and transpile valid pseudocode directly into runnable idiomatic Go (`package main`) source code.
6. **Shared Example Library (`examples/`)**: 52 curriculum `.pseudo`, `.in`, and `.out` fixtures shared by automated Python regression tests and the Next.js `/api/examples` endpoint.

## Not doing (non-goals)

- **No user accounts, cloud storage, or database**: All Web IDE workspace state (tabs, editor settings, theme, sound volume) stays in browser `localStorage`.
- **No subprograms (`procedure`/`function`), arrays, or pointers yet**: Scoped strictly to the Alpro 1 Weeks 1–15 procedural curriculum. (An archived Data Structures `CDK2AAB4` quiz helper lives separately in `tools/strukdat/`.)
- **No server-side Go compilation/execution**: The Go tab transpiles and previews Go source code only; it does not invoke `go run`.
- **No arbitrary file-system or network I/O from pseudocode**: Programs only interact via `input()` and `output()`.

## Tech stack

| Layer | Choice | Why this choice |
|---|---|---|
| Web Frontend & UI | Next.js 16 (App Router, Turbopack), React 19, TypeScript 5, Tailwind CSS v4 | Modern React/TS ergonomics, fast Turbopack dev loop, clean static + API route packaging |
| Web Compiler Engine | Pure TypeScript (`web/lib/engine/`) | Runs directly in the browser for instant keystroke diagnostics, trace generation, and Go transpilation with zero server latency, and is reused by Next.js API routes |
| CLI Reference Engine | Pure Python 3.10+ (`compiler/`, stdlib only) | Zero `pip` dependencies; easy for students and lecturers to read, audit, and execute locally |
| Storage | Browser `localStorage`, in-memory `Map`, local `examples/` files | Keeps the app stateless and free to run locally or deploy without database setup |
| Testing | Python `unittest` (`tests/python/`), Node.js `node --test` (`tests/web/`) | Built into Python and Node.js with zero extra test-framework dependencies |

## Quality goals

1. **Pedagogical clarity**: Diagnostics and lint hints are written in clear Indonesian with exact `line:col` pointers and source snippets.
2. **Spec fidelity & dual-engine parity**: Both `compiler/` (Python) and `web/lib/engine/` (TypeScript) implement `docs/SPEC.md` and `docs/DECISIONS.md` consistently (Go-compatible `int64` wrap-around, `div`/`mod` truncation toward zero, `float64` formatting, and smart-quote/arrow normalization).
3. **Zero-friction setup**: Running the CLI requires only Python 3.10+; running the Web IDE requires only Node.js 18+ and `npm install`.

## Status

- **Stage:** v1
- **Last updated:** 2026-12-13
