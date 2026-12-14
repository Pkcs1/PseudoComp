# ADR 0002: Static TypeScript curriculum generation and client-side token judge above frozen compiler engines

- **Date:** 2026-12-14
- **Status:** accepted

## Context

PseudoComp v2.0 (NeetCode Edition) expands Pseudocode Compiler from a single-page Sandbox IDE into a multi-surface Alpro 1 learning platform with 143 runnable problems, 395 `io` test cases (many involving `real` outputs with explicit `tol=` float tolerances), 11 DAG roadmap topics, 4 structured course tracks (16 lessons), and 36 bundled sandbox examples — all sourced from `docs/curriculum/SOAL-LATIHAN.md`, `docs/curriculum/MATERI.md`, and `examples/*.pseudo`.

Two architectural constraints shaped how v2.0 should ingest curriculum content and grade student submissions:

1. **Zero-backend, static-friendly deployment:** The platform intentionally has no database, user accounts, or external CMS (`docs/architecture/01-overview.md`). Pages like `/problems/[id]` (143 routes) and `/courses/[trackSlug]/[lessonSlug]` (16 routes) should statically pre-render cleanly in Next.js 16 (`generateStaticParams`) and work even when `web/` is deployed standalone without `../docs` or `../examples` present at runtime.
2. **Frozen dual-engine core:** Both `compiler/` (Python) and `web/lib/engine/` (TypeScript) are verified against `docs/SPEC.md` and `docs/DECISIONS.md` for Alpro 1 Weeks 1–15 (ADR 0001). Adding grading policies (tokenization, `tol=` float tolerance, verdict priority, timeout/step-limit classification) inside the compiler engines would bloat language semantics and risk dual-engine parity drift.

## Options considered

| Option | Pros | Cons |
|---|---|---|
| **Build-time Python generator (`scripts/build_curriculum.py`) → static TS modules (`web/lib/curriculum/`) + standalone client Token Judge (`web/lib/judge.ts`) above frozen `web/lib/engine/`** | Zero runtime filesystem reads or Markdown parsing; Next.js statically pre-renders all 143 problem and 16 lesson routes; full TypeScript type safety; zero server latency or compute cost for grading; `compiler/` and `web/lib/engine/` stay frozen and clean; Python generator can reuse `compiler.lexer`/`parser` to synthesize valid starter skeletons and AST-backed hints | Maintainers must re-run `py scripts/build_curriculum.py` when `SOAL-LATIHAN.md` or `examples/` change; generated TS files increase repository diff size; client-side test cases are visible in the browser bundle (acceptable for an open educational practice bank) |
| **Runtime Markdown parsing in Next.js Server Components / API routes (`node:fs` reading `docs/curriculum/`)** | No generated `.ts` files committed to git | Breaks standalone `web/` deployments where `../docs` sits outside `web/`; duplicates Markdown/AST parsing logic in TypeScript without Python `compiler/` access; adds server latency and cold-start overhead on every problem/example request |
| **External database / headless CMS + server-side judge worker** | Supports hidden private test cases and centralized progress sync | Violates the zero-database / zero-account / offline-first design goal; requires hosting, secrets, migrations, and sandboxed server compute for untrusted student loops |
| **Embed token/tolerance judging directly inside `web/lib/engine/` (and `compiler/`)** | Fewer top-level files in `web/lib/` | Mixes educational grading policy (`ACCEPTED`/`WRONG_ANSWER`/`tol`) with Alpro 1 language semantics; breaks the frozen-engine boundary and forces redundant changes across Python and TypeScript engines |

## Decision

1. **Compile curriculum statically at build/author time:** Use a zero-dependency Python 3.10+ script (`scripts/build_curriculum.py`) that parses `docs/curriculum/SOAL-LATIHAN.md` and `examples/*.pseudo` (using `compiler.lexer` and `compiler.parser` for starter skeletons and 3-tier hints) to emit strongly typed TypeScript modules (`web/lib/curriculum/generated-problems.ts` and `web/lib/curriculum/generated-examples.ts`), alongside hand-curated static modules (`dag-roadmap.ts`, `courses-data.ts`).
2. **Layer client-side grading above the frozen engine:** Implement token-based output comparison, strict finite float-tolerance matching (`|a - e| <= tol`), sequential test execution, `UNINITIALIZED` detection, wall-clock/step-limit timeouts, and verdict aggregation (`TIME_LIMIT_EXCEEDED` > `RUNTIME_ERROR` > `WRONG_ANSWER` / `ACCEPTED`) in `web/lib/judge.ts`, which imports only from `@/lib/engine` without modifying `compiler/` or `web/lib/engine/`.

## Consequences

- **Easier:**
  - All 143 `/problems/[id]` pages, 16 `/courses/[trackSlug]/[lessonSlug]` pages, `/roadmap`, `/practice`, `/sandbox`, `/trace`, and `/docs` load instantaneously, work offline, and deploy cleanly as a pure Next.js app with zero database or backend judge costs.
  - The dual compiler engines (`compiler/` and `web/lib/engine/`) stay completely untouched and strictly faithful to `docs/SPEC.md`.
  - `web/lib/judge.ts` remains pure TypeScript (no React or browser globals), enabling fast unit tests in Node.js (`tests/web/test_judge.mjs`).
- **Harder:**
  - Editing `docs/curriculum/SOAL-LATIHAN.md` or `examples/*.pseudo` requires regenerating `web/lib/curriculum/generated-*.ts` via `py scripts/build_curriculum.py`.
  - All problem test cases and reference solutions ship in the client bundle (protected pedagogically by the UI **Spoiler Guard**, not cryptographic secrecy, so this architecture is intended for self-paced learning rather than proctored closed-book exams).
- **Mitigations to watch:**
  - `tests/python/test_curriculum_bank.py` verifies on every test run that `generated-problems.ts` and `generated-examples.ts` stay in sync with `docs/curriculum/SOAL-LATIHAN.md` and `examples/`, that all 143 starter skeletons pass `compiler.lexer` + `parser` + `checker`, and that all 399 solution×case `io` checks pass on `compiler.cli.run_source`.
  - `tests/web/test_judge.mjs` verifies `tokenizeOutput`, `compareTokens` (exact + float tolerance), `judgeSubmission` verdicts, `UNINITIALIZED` flagging, timeout handling, and `runSingleCaseWithTrace` directly against `web/lib/engine/`.
