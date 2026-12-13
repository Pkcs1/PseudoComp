# ADR 0001: Maintain dual compiler engines (Python reference + TypeScript Web IDE)

- **Date:** 2026-12-13
- **Status:** accepted

## Context

Pseudocode Compiler started as a pure Python 3.10+ CLI compiler and interpreter (`compiler/`) with zero external dependencies so Telkom University Alpro 1 students and lecturers could run and inspect `.pseudo` programs from any terminal.

When the interactive Next.js Web IDE (`web/`) was added, it needed capabilities that a CLI subprocess cannot provide cleanly:
- Instant keystroke diagnostics (250 ms debounced Error Lens with recovery lexing/parsing and non-blocking lint warnings).
- In-browser interactive execution with `AsyncInputReader`, live variable snapshots, step-by-step `Tabel Trace`, batch test cases, and Pseudocode-to-Go transpilation.
- Deployment as a pure Node.js / Next.js application (including serverless hosts like Vercel) without requiring Python installed on the web server or spawning untrusted child processes per request.

## Options considered

| Option | Pros | Cons |
|---|---|---|
| Dual engines: Python (`compiler/`) + TypeScript (`web/lib/engine/`) | Zero-dependency Python CLI stays intact; Web IDE runs entirely in-browser with instant feedback and deploys cleanly as pure Next.js; TS engine is strongly typed for Trace UI and Go transpiler | Every language/spec change must be implemented in two codebases, creating parity drift risk |
| Python-only via server subprocesses (`child_process.spawn`) | Single compiler codebase | Requires Python on the web server (fails on standard Vercel Node serverless); network round-trip latency on every keystroke; child-process isolation and scaling overhead |
| TypeScript-only (retire Python CLI) | Single compiler codebase | Breaks the zero-dependency Python CLI workflow, `python -m compiler`, and the Python `unittest` reference suite used for Alpro 1 coursework |
| Python compiled to WebAssembly in the browser (Pyodide) | Single Python codebase running client-side | Multi-megabyte cold download and slow startup on campus/mobile networks; awkward interop with React/TypeScript UI types for Error Lens, Trace Table, and Go transpiler |

## Decision

Maintain **two parallel engines** governed by a single language specification (`docs/SPEC.md` and `docs/DECISIONS.md`):
1. **`compiler/` (Python 3.10+, stdlib only)** is the CLI and academic reference implementation.
2. **`web/lib/engine/` (pure, runtime-agnostic TypeScript)** powers the browser Web IDE directly (live inspection, execution, trace table, linter, Go transpiler, test runner) as well as the Next.js `/api/inspect` and `/api/session/*` routes.

## Consequences

- **Easier:** Browser editing, diagnostics, execution, tracing, and Go transpilation are instant and work offline with zero backend compute cost; Python CLI remains zero-dependency; `web/` deploys cleanly without a Python runtime.
- **Harder:** Language grammar, semantic rules, and runtime edge cases must be kept in sync across `compiler/` and `web/lib/engine/`.
- **Mitigations to watch:**
  - Treat `docs/SPEC.md` and `docs/DECISIONS.md` as the single source of truth before editing either engine.
  - Share curriculum `.pseudo`/`.in`/`.out` fixtures in root `examples/` so both engines are validated against the same programs.
  - Enforce dual-engine parity as a project rule in `AGENTS.md`, and track known subtle divergences (such as JS `BigInt`/`number` equality or `parseFloat` leniency vs Python strict parsing) explicitly when prioritizing engine fixes.
