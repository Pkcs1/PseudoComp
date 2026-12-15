# 01 · Overview: What is Pseudocode Compiler?

> System design level: **context** view — the application seen from the outside.

## One-sentence pitch

Pseudocode Compiler (PseudoComp v2.0 — NeetCode Edition) helps Telkom University Alpro 1 students and lecturers learn, practice, validate, trace, and execute structured Indonesian pseudocode by pairing a zero-dependency Python reference interpreter with an interactive, static-curriculum Next.js learning platform and Web IDE.

## The problem

In *Algoritma dan Pemrograman 1* (`CAK1BAB3` at Telkom University), students learn program structure, typing, branching, and loops using a formal Indonesian pseudocode notation (`program` / `kamus` / `algoritma` / `endprogram`) before writing Go. Without an executable toolchain and guided practice environment, students have to trace algorithms by hand, discover type or loop-bound mistakes only during exams, lack structured topic progressions across the 16-week syllabus, and struggle to connect pseudocode rules (such as `div` vs `/`, 64-bit integer overflow, or `struct` deep-copy) to equivalent Go programs.

## Who uses it

| User type | What they want to do |
|---|---|
| Alpro 1 Student (`CAK1BAB3`) | Follow the 11-topic DAG learning roadmap, read structured courses with interactive concept quizzes, solve 143 auto-graded Alpro 1 problems with hints and token+tolerance judging, experiment in the multi-tab Sandbox IDE, step through visual execution traces (`Tabel Trace`), drill with the 15-question Flash Quiz, and compare solutions with generated Go code |
| Lecturer / Teaching Assistant | Verify lecture-slide pseudocode and curriculum problem sets against expected outputs (`examples/`, `docs/curriculum/`), demonstrate `kamus` symbol tables and step-by-step execution traces in class, and export trace tables as CSV |
| Maintainer / Contributor | Keep language behavior aligned with Weeks 1–15 lecture slides (`docs/SPEC.md`, `docs/DECISIONS.md`) across both the Python CLI and TypeScript Web IDE engines, and regenerate static curriculum bundles when `docs/curriculum/` or `examples/` change |

## Core features (v2.0 — NeetCode Edition)

1. **Frozen Alpro 1 (Weeks 1–15) Dual Compilation Pipeline**: Lexer → Recursive-Descent Parser → Static Semantic Checker → Interpreter supporting `integer` (64-bit signed wrap-around), `real` (IEEE-754 float64), `string`, `char`, `boolean`, `constant`, `type` aliases, nested `struct` records, `len()`, `if`/`else if`/`else`, `for ... to|downto ... step`, `while`, and `repeat-until`.
2. **Zero-dependency Python CLI & AST Inspector**: Run `.pseudo` files from the terminal (`python pseudo.py` or `python -m compiler`) and inspect tokens, AST, and `kamus` symbol tables as JSON (`python -m compiler.interactive_runner --inspect`).
3. **Landing Hero & Unified App Shell (`/`)**: Two-column hero with live local-progress Mini-DAG preview, `Ctrl+K` fuzzy **Command Palette** across all 11 DAG topics, 143 problems, 16 lessons, and 36 examples, quick settings modal (with JSON export/import/reset), streamlined navigation (56px top navbar on desktop and 5-tab bottom bar + top-bar locale/settings on mobile — no redundant navbar hamburger or roadmap left icon rail), zero-dependency CSS enter/exit overlays (`useAnimatedPresence`), **full bilingual `ID`/`EN` localization** across UI chrome and all curriculum content (143 problems, 36 sandbox examples, 4 courses/16 lessons, 15 flash quiz questions, and 23 docs sections, while keeping Alpro 1 pseudocode keywords authentic), and **dark-default** theme (`pseudo-theme`) styled with the `#121358 / #232F72 / #2F578A / #36ADA3` indigo-ocean-teal palette.
4. **11-Node 6-Tier Interactive DAG Roadmap (`/roadmap`)**: Pan/zoom prerequisite dependency graph partitioning all 143 problems across 11 topics and 6 tiers (plus a `Minggu Kuliah 1-15` 16-week syllabus toggle), slide-over topic drawers / mobile bottom sheets, difficulty breakdowns, and local streak/completion tracking.
5. **143-Problem Practice Accordions & Token+Tolerance Judge (`/practice`, `/problems/[id]`)**: Four curated tracks (`Inti 15`, `Essential 50`, `Alpro 143`, `Persiapan UTS & UAS`), 9 collapsible topic accordions, and a NeetCode-style resizable split workspace with 3-tier progressive hints, 1-click **Spoiler Guard** editorial + Go solution, live Error Lens diagnostics, 4-space formatter, custom stdin testing, and client-side token + float-tolerance (`tol`) judging across 395 unique `io` test cases.
6. **4-Track Structured Courses with Concept Quizzes (`/courses`, `/courses/[trackSlug]/[lessonSlug]`)**: Four curriculum tracks (`dasar-alpro-1`, `percabangan-perulangan`, `struct-tipe-data`, `transpilasi-go`) spanning 16 statically generated lessons synthesized from `docs/curriculum/MATERI.md`, featuring visual comparison cards (e.g., `div` vs `/`), runnable `.pseudo` examples with 1-click Sandbox handoff, Kamus/Go parity callouts, and persisted 4-option Concept Quizzes.
7. **Upgraded Sandbox IDE (`/sandbox`)**: Multi-tab VS Code-style code editor with syntax highlighting, indent-rainbow guides, IntelliSense, auto-closing blocks/brackets, inline Error Lens diagnostics, lint warnings, optional mechanical keyboard sound effects, collapsible **36 bundled `examples/`** file explorer, optional live **Go Split** transpiler pane (`Ekspor .go`), 4-space formatter, batch test runner, and 1-click handoff to `/trace`.
8. **Full-Screen Step Trace Debugger (`/trace`)**: Dedicated interactive debugger for any of the 36 examples, 143 problems, or Sandbox handoff code, with playback controls (`0.5x`/`1.0x`/`2.0x`), active `TraceLoopFrame` tracking, `Kamus` memory slot cards highlighting mutations and `UNINITIALIZED` slots, filterable `Tabel Trace`, and **CSV export**.
9. **Cheatsheets, 15-Question Flash Quiz & Searchable EBNF (`/docs`)**: Three-mode bilingual (`ID`/`EN`) reference hub combining a 2×2 NeetCode-style bento cheatsheet, a persisted 15-question rapid-fire **Flash Quiz**, and a searchable 23-section specification + formal EBNF grammar + 9-level precedence & Go-parity reference derived from `docs/SPEC.md` and `docs/DECISIONS.md`.

## Not doing (non-goals)

- **No user accounts, cloud storage, or database**: All learner progress (solved/starred problems, code drafts, submission history, completed lessons, quiz scores, active streak days) and IDE settings stay in browser `localStorage` (with manual JSON export/import for backup).
- **No subprograms (`procedure`/`function`), arrays, or pointers yet**: Both compiler engines (`compiler/` and `web/lib/engine/`) remain frozen strictly at the Alpro 1 Weeks 1–15 procedural curriculum. (An archived Data Structures `CDK2AAB4` quiz helper lives separately in `tools/strukdat/`.)
- **No server-side Go compilation/execution**: The Go transpiler previews and exports `.go` source code client-side only; it does not invoke `go run`.
- **No arbitrary file-system or network I/O from pseudocode**: Programs only interact via `input()` and `output()`.

## Tech stack

| Layer | Choice | Why this choice |
|---|---|---|
| Web Frontend & UI | Next.js 16 (App Router, Turbopack), React 19, TypeScript 5, Tailwind CSS v4 | Modern React/TS ergonomics, static generation for all 143 problem and 16 lesson routes, clean App Router + API route packaging |
| Web Compiler Engine & Judge | Pure TypeScript (`web/lib/engine/`) + Client Token Judge (`web/lib/judge.ts`) | Runs directly in the browser for instant keystroke diagnostics, trace generation, Go transpilation, and token+tolerance grading with zero server latency; engine is also reused by Next.js API routes |
| Static Curriculum Generator | Pure Python 3.10+ (`scripts/build_curriculum.py`, `scripts/i18n/problems_en_part{1,2}.json`, stdlib only) | Parses `docs/curriculum/SOAL-LATIHAN.md`, English translation bundles, and `examples/*.pseudo` once at build/author time into typed bilingual TypeScript modules (`web/lib/curriculum/`) so production web bundles need zero runtime filesystem reads or Markdown parsing |
| CLI Reference Engine | Pure Python 3.10+ (`compiler/`, stdlib only) | Zero `pip` dependencies; serves as both the student/lecturer terminal interpreter and the regression oracle for all 143 problem solutions |
| Storage | Browser `localStorage`, ephemeral `sessionStorage` handoffs, in-memory `Map`, local `examples/` & `docs/curriculum/` files | Keeps the platform stateless, privacy-first, offline-capable, and free to deploy without database setup |
| Testing | Python `unittest` (`tests/python/`), Node.js `node --test` (`tests/web/`) | Built into Python and Node.js with zero extra test-framework dependencies; covers compiler semantics, 143-problem curriculum bank (399 solution×case checks), token judge, download helper, and SSE E2E |

## Quality goals

1. **Pedagogical clarity**: Diagnostics, lint hints, progressive hints, and quiz explanations are written in clear Indonesian with exact `line:col` pointers, source snippets, and explicit Go parity mappings.
2. **Spec fidelity & dual-engine parity**: Both `compiler/` (Python) and `web/lib/engine/` (TypeScript) implement `docs/SPEC.md` and `docs/DECISIONS.md` consistently (Go-compatible `int64` wrap-around, `div`/`mod` truncation toward zero, `float64` formatting, and smart-quote/arrow normalization).
3. **Zero-friction setup & offline-first execution**: Running the CLI or regenerating curriculum bundles requires only Python 3.10+; running the Web platform requires only Node.js 18+ and `npm install`, with all judging and execution running locally in-browser.

## Status

- **Stage:** v2.0 (NeetCode Edition)
- **Last updated:** 2026-12-15
