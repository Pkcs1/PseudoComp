# 02 · System map: How the pieces connect

> System design level: **container** view — the runnable and build-time parts of Pseudocode Compiler v2.0 and how they talk to one another.

## The map

```mermaid
flowchart LR
    user(["Student / Lecturer"])
    extClient(["HTTP / E2E Client"])

    subgraph buildTime["Build-Time Curriculum Pipeline"]
        currDocs[("Curriculum Sources - docs/curriculum/*.md")]
        examples[("Shared Examples - examples/*.pseudo, .in, .out")]
        genScript["Curriculum Generator - scripts/build_curriculum.py"]
    end

    subgraph pythonRuntime["Local Python CLI"]
        cli["Python CLI & Inspector - compiler/ + pseudo.py"]
    end

    subgraph browserRuntime["Web Platform Browser Runtime (Next.js App Router)"]
        webPages["8 v2 Surfaces (9 App Pages: /, /roadmap, /practice, /courses, /courses/[t]/[l], /problems/[id], /sandbox, /trace, /docs)"]
        currData["Static Curriculum Data - web/lib/curriculum/"]
        judge["Client Token Judge - web/lib/judge.ts"]
        stores["Client Stores & i18n - progress-store.ts, locale.ts, theme.ts, editor-settings.ts"]
        tsEngine["Pure TS Compiler Engine - web/lib/engine/"]
        browserLS[("Browser localStorage - pseudo-v2-progress, pseudo-locale, pseudo-theme, editor tabs & settings")]
        browserSS[("Browser sessionStorage - pseudo-sandbox-handoff, pseudo-trace-handoff")]
    end

    subgraph serverRuntime["Next.js Server API (Node.js)"]
        api["Next.js App Router API - web/app/api/* + web/lib/runner.ts"]
        sessionMap[("In-Memory SSE Sessions - globalThis.__pseudocodeSessions")]
    end

    currDocs -->|"parses 143 problems + 395 io cases"| genScript
    examples -->|"bundles 36 .pseudo + .in/.out"| genScript
    genScript -->|"validates AST via compiler/"| cli
    genScript -->|"emits typed TS modules"| currData

    user -->|"CLI stdin / stdout"| cli
    cli -->|"reads files"| examples

    user -->|"uses in browser"| webPages
    webPages -->|"reads problems, DAG, courses, examples"| currData
    webPages -->|"submits & traces solutions"| judge
    webPages -->|"direct inspect, run, trace, Go, tests"| tsEngine
    webPages -->|"reads / mutates reactive state"| stores
    webPages -->|"cross-surface handoffs"| browserSS
    judge -->|"calls inspectSource & executePseudocode"| tsEngine
    stores -->|"reads / writes"| browserLS

    extClient -->|"HTTP JSON & SSE"| api
    api -->|"calls inspectSource & executePseudocode"| tsEngine
    api -->|"reads fixtures via fs"| examples
    api -->|"registers / looks up sessions"| sessionMap
```

> **Important distinction:** Every browser surface in PseudoComp v2.0 runs **entirely client-side** against statically bundled `web/lib/curriculum/`, `web/lib/judge.ts`, and `web/lib/engine/` — none of the 9 App Router page surfaces fetch `/api/examples`, `/api/inspect`, or `/api/session/*` at runtime. The Next.js `/api/*` routes remain intact as server-side HTTP/SSE endpoints backed by `web/lib/runner.ts` and `web/lib/engine/` (validated by `tests/web/e2e_web_session.mjs`).

## Components

| Component | Its one job | Folder / File in the code | Talks to |
|---|---|---|---|
| Curriculum Sources | Authoritative Alpro 1 syllabus notes (`MATERI.md`) and 147-entry problem bank (`SOAL-LATIHAN.md`, yielding 143 runnable problems + 4 conceptual `ALG-01..04` lessons) | `docs/curriculum/` | Read by `scripts/build_curriculum.py` and synthesized into `courses-data.ts` |
| Shared Examples | Store 36 curriculum `.pseudo` source files alongside optional `.in` and `.out` fixtures (52 files total) | `examples/` | Read by Python CLI/tests, `scripts/build_curriculum.py`, and `GET /api/examples` |
| Curriculum Generator | Parse `SOAL-LATIHAN.md` and `examples/`, derive AST-backed starter skeletons and 3-tier hints, and emit static TS modules | `scripts/build_curriculum.py` | `docs/curriculum/`, `examples/`, `compiler/` (lexer/parser), writes `web/lib/curriculum/generated-*.ts` |
| Python CLI & Inspector | Compile, type-check, execute, and inspect `.pseudo` files from the terminal; also acts as the reference test oracle | `compiler/`, `pseudo.py` | `examples/` (filesystem), terminal stdin/stdout |
| Static Curriculum Data | Provide strongly typed in-memory datasets for 143 problems, 36 sandbox examples, 11 DAG nodes + 14 edges, 16-week groups, 4 course tracks (16 lessons), and 15 flash quiz questions | `web/lib/curriculum/` | (nothing; pure static TS modules) |
| Web Platform Browser UI (9 App Pages) | Render the 8 v2 surfaces inside `AppShell`: Landing (`/`), DAG Roadmap (`/roadmap`), Practice (`/practice`), Courses Catalog & Lesson (`/courses`, `/courses/[trackSlug]/[lessonSlug]`), Problem Judge (`/problems/[id]`), Sandbox IDE (`/sandbox`), Trace Debugger (`/trace`), and Cheatsheets/Quiz/EBNF (`/docs`) | `web/app/` (non-API), `web/components/` | Static Curriculum Data, Client Token Judge, Pure TS Compiler Engine, Client Stores & i18n, Browser `sessionStorage` |
| Client Token Judge | Grade submissions with static Kamus inspection, sequential test-case execution, token + float-tolerance (`tol`) comparison, `UNINITIALIZED` detection, and step/wall-clock timeouts | `web/lib/judge.ts` | Pure TS Compiler Engine (`@/lib/engine`) |
| Client Stores & i18n | Manage hydration-safe React 19 `useSyncExternalStore` persistence for learner progress (`progress-store.ts`), UI locale (`locale.ts` + `i18n-dict.ts`), dark-default theme (`theme.ts`), editor settings (`editor-settings.ts`), and keyboard audio volume (`sound-volume.ts`) | `web/lib/progress-store.ts`, `web/lib/locale.ts`, `web/lib/i18n-dict.ts`, `web/lib/theme.ts`, `web/lib/editor-settings.ts`, `web/lib/sound-volume.ts` | Browser `localStorage` |
| Pure TS Compiler Engine | Lex, parse (with recovery), type-check, lint, interpret (with async input & tracing), and transpile pseudocode to Go | `web/lib/engine/` | (nothing; pure runtime-agnostic TS library) |
| Next.js App Router API | Expose server-side HTTP/SSE endpoints (`/api/examples`, `/api/inspect`, `/api/session/start`, `/api/session/input`, `/api/session/kill`) | `web/app/api/`, `web/lib/runner.ts` | Pure TS Compiler Engine, Shared Examples (`examples/`), In-Memory SSE Sessions |
| Browser `localStorage` | Persist v2 learner progress, locale (`id`/`en`), theme (`dark` default), editor tabs, editor settings, and sound volume across reloads | Browser storage | Read/written by Client Stores and `workspace.tsx` |
| Browser `sessionStorage` | Pass one-shot code/input handoffs between Courses → Sandbox (`pseudo-sandbox-handoff`) and Sandbox → Trace Debugger (`pseudo-trace-handoff`) | Browser storage | Read/written by `course-lesson-view.tsx`, `workspace.tsx`, `trace-debugger-view.tsx` |
| In-Memory SSE Sessions | Track live interactive `ExecutionHandle` sessions with automatic 5-minute idle eviction | `web/lib/runner.ts` (`globalThis.__pseudocodeSessions`) | Managed by `/api/session/*` |

## Connections

| From → To | How | What data goes across | Sync or async? |
|---|---|---|---|
| `docs/curriculum/` + `examples/` → `scripts/build_curriculum.py` | Local Python file I/O (`py scripts/build_curriculum.py`) | Markdown problem specs, fenced `io` blocks with optional `tol=`, reference solutions, `.pseudo`/`.in`/`.out` fixtures | sync (build/author time) |
| `scripts/build_curriculum.py` → `web/lib/curriculum/` | Generates formatted TypeScript source files | `generated-problems.ts` (143 `ProblemItem`s) and `generated-examples.ts` (36 `SandboxExampleItem`s) | sync (build/author time) |
| Student → Python CLI | OS process stdin / stdout / stderr | `.pseudo` file path, interactive input lines, program output, formatted errors, or `--inspect` JSON | sync (line-buffered interactive I/O) |
| Student → Web Platform Browser UI | Browser DOM / keyboard (`Ctrl+K`, `Ctrl+E`, `Ctrl+T`) / pointer events | Route navigation, DAG pan/zoom, code edits, judge submissions, quiz answers, terminal input | interactive |
| Web UI → Client Token Judge | Direct JS/TS calls (`judgeSubmission`, `runSingleCaseWithTrace`) | Pseudocode source + `JudgeTestCaseInput[]` in; `JudgeVerdict` or single-case `ExecutionTrace` + `VariableSnapshot` out | async |
| Web UI & Judge → Pure TS Compiler Engine | Direct in-process calls (`inspectSource`, `executePseudocode`, `transpileToGo`, `runTestCase`) | Source string in; `InspectResult`, stdout chunks, `VariableSnapshot`, `ExecutionTrace`, Go code, `TestResult` out | sync (`inspectSource`, `transpileToGo`) & async (`executePseudocode`, `runTestCase`) |
| Web UI & Stores → Browser `localStorage` | Web Storage API (`useSyncExternalStore` + `storage` cross-tab sync) | JSON for `pseudo-v2-progress`, `pseudo-editor-tabs`, `pseudo-editor-settings`; strings for `pseudo-locale`, `pseudo-theme`, `pseudo-sound-volume` | sync |
| Web UI → Browser `sessionStorage` | One-shot `setItem` / `getItem` + `removeItem` on navigation | JSON payload (`{ code, title?, input?, expected?, tab? }`) for `pseudo-sandbox-handoff` and `pseudo-trace-handoff` | sync |
| HTTP / E2E Client → Next.js API | HTTP/JSON (`GET /api/examples`, `POST /api/inspect`, `POST /api/session/input`, `POST /api/session/kill`) and SSE (`POST /api/session/start`) | Source code, `sessionId`, stdin lines; JSON examples/inspection results or `text/event-stream` events (`init`, `stdout`, `need_input`, `error`, `exit`) | sync (JSON routes) & streaming async (SSE) |
| Next.js API → Shared Examples | Node `node:fs` (`readdirSync` / `readFileSync`) via `getProjectRoot()` | `.pseudo`, `.in`, `.out` file contents | sync |
| Next.js API → In-Memory SSE Sessions | In-process `Map<string, ActiveSession>` | `sessionId` → `ExecutionHandle` (`sendInput`, `stop`), timestamps | sync |

## Main flows

### Flow 1: Build-time curriculum compilation & verification

1. Maintainer edits `docs/curriculum/SOAL-LATIHAN.md` or `examples/*.pseudo` and runs `py scripts/build_curriculum.py`.
2. The generator parses all 147 problem entries, extracts the 143 runnable problems and 395 unique `io` test cases (including `tol=` float tolerances), parses each reference solution with `compiler.lexer` and `compiler.parser` to synthesize clean `starterCode` and 3-tier AST-backed hints, partitions all 143 problems across the 11 DAG nodes, and bundles all 36 `examples/*.pseudo` files.
3. The generator writes `web/lib/curriculum/generated-problems.ts` and `web/lib/curriculum/generated-examples.ts`.
4. `py -m unittest discover -s tests/python -p "test_*.py" -v` runs `tests/python/test_curriculum_bank.py`, verifying all 143 starter skeletons parse/type-check cleanly and all 399 solution×case `io` checks pass on the Python reference interpreter.

### Flow 2: Python CLI execution & inspection

1. User runs `python pseudo.py examples/jarak.pseudo` (or `python -m compiler examples/jarak.pseudo`).
2. `pseudo.py` delegates to `compiler/cli.py`, which reads the `.pseudo` file and runs `compiler/lexer.py` → `compiler/parser.py` → `compiler/checker.py` → `compiler/interpreter.py`.
3. `interpreter.py` reads whitespace-delimited tokens from `stdin`, writes `output(...)` lines to `stdout`, and catches `PseudoError` to print Indonesian diagnostics to `stderr` with exit code `1`.
4. For tooling inspection, `python -m compiler.interactive_runner --inspect examples/jarak.pseudo` outputs a single JSON document containing `tokens`, `ast`, `kamus`, and `error`.

### Flow 3: Client-side Problem Judging & Progress Persistence (`/problems/[id]`)

1. Student opens a statically generated problem route (`/problems/IF-15`) from `/roadmap`, `/practice`, or `Ctrl+K` Command Palette; `ProblemJudgeView` loads any saved draft from `progress-store.ts` (`pseudo-v2-progress`) or falls back to `problem.starterCode`.
2. While typing, debounced `inspectSource(code)` displays inline Error Lens diagnostics and Kamus status, and `saveDraft()` persists code every 300 ms.
3. Clicking **Jalankan** calls `runSingleCaseWithTrace(code, selectedCase)` to capture single-case output, `ExecutionTrace`, and `VariableSnapshot` without mutating submission history.
4. Clicking **Submit** calls `judgeSubmission(code, problem.testCases)` in `web/lib/judge.ts`, which validates Kamus statically, executes every case sequentially with a 5-second wall-clock guard and token + float-tolerance (`tol`) comparison, computes verdict precedence (`TIME_LIMIT_EXCEEDED` > `RUNTIME_ERROR` > `WRONG_ANSWER`, or `ACCEPTED`), and calls `recordSubmission()` to update `solvedIds`, `submissions` (capped at 10 per problem), and `activeDays` in `localStorage`.

### Flow 4: Sandbox IDE, Go Transpilation & Cross-Surface Handoffs (`/courses` → `/sandbox` → `/trace`)

1. In `/courses/[trackSlug]/[lessonSlug]`, clicking **Buka di Sandbox IDE** writes `{ code, title, input, expected }` to `sessionStorage["pseudo-sandbox-handoff"]` and navigates to `/sandbox`.
2. In `/sandbox`, `Workspace` consumes the handoff (or opens any of the 36 bundled `SANDBOX_EXAMPLES` from the left explorer), runs live `inspectSource(code)`, interactive `executePseudocode(code, callbacks)`, optional live **Go Split** (`transpileToGo(code)` + `.go` download), and batch `runTestCase()`.
3. Clicking **Tabel Trace** writes `{ code, title, input }` to `sessionStorage["pseudo-trace-handoff"]` and navigates to `/trace`, where `TraceDebuggerView` replays `ExecutionTrace` step-by-step and exports CSV.

### Flow 5: Server-side interactive SSE session (`/api/session/*`)

```mermaid
sequenceDiagram
    actor Client as HTTP / E2E Client
    participant Start as POST /api/session/start
    participant Input as POST /api/session/input
    participant Store as Session Map (runner.ts)
    participant Engine as TS Engine (executePseudocode)

    Client->>Start: POST { source }
    Start-->>Client: SSE event: { type: "init", sessionId }
    Start->>Engine: executePseudocode(source, callbacks)
    Start->>Store: registerSession(sessionId, handle)
    Engine-->>Start: onNeedInput()
    Start-->>Client: SSE event: { type: "need_input" }
    Client->>Input: POST { sessionId, input: "10" }
    Input->>Store: getSession(sessionId)
    Input->>Engine: handle.sendInput("10")
    Input-->>Client: 200 { ok: true }
    Engine-->>Start: onStdout("50\n") & onExit(0, ms)
    Start-->>Client: SSE events: stdout, exit
    Start->>Store: removeSession(sessionId)
```

## External services

| Service | Used for | What breaks if it goes down |
|---|---|---|
| None | All compilation, inspection, judging, tracing, Go transpilation, and execution run locally inside Python or Node.js/browser | Nothing — the platform works completely offline once built/installed |

## Deployment & filesystem caveats

- **Static curriculum vs `/api/examples` in standalone `web/` deployments:** In v2.0, all 9 browser pages read `SANDBOX_EXAMPLES` and `PROBLEMS` directly from `web/lib/curriculum/`, so the Web UI works even when `web/` is deployed standalone (e.g., Vercel Root Directory = `web/`). Only the legacy `GET /api/examples` server route reads `../examples` via `getProjectRoot()` and requires the repository root (or copied `examples/`) to be present at runtime.
- **In-memory SSE sessions:** `globalThis.__pseudocodeSessions` lives in a single Node.js process. Multi-instance or stateless serverless deployments would route `POST /api/session/input` to a different instance than `POST /api/session/start`; browser users are unaffected because all Web UI surfaces execute `web/lib/engine/` directly client-side.

## Config and secrets

| What | Where it lives |
|---|---|
| Python package metadata & `pseudo` console script | `pyproject.toml` |
| Next.js 16 / Turbopack / Tailwind v4 config | `web/next.config.ts`, `web/package.json`, `web/tsconfig.json`, `web/eslint.config.mjs` |
| Local dev preview launch presets | `.claude/launch.json` (git-ignored) |
| Secrets / API keys | None required |
