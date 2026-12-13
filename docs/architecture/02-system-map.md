# 02 · System map: How the pieces connect

> System design level: **container** view — the runnable parts of Pseudocode Compiler and how they talk to one another.

## The map

```mermaid
flowchart LR
    user(["Student / Lecturer"])
    extClient(["HTTP / E2E Client"])

    cli["Python CLI & Inspector<br/>compiler/ + pseudo.py"]
    webUI["Web IDE Browser UI<br/>Next.js React Client"]
    tsEngine["TypeScript Engine<br/>web/lib/engine/"]
    api["Next.js App Router API<br/>web/app/api/*"]

    examples[("Shared Examples<br/>examples/*.pseudo, .in, .out")]
    browserLS[("Browser localStorage<br/>tabs, settings, theme, sound")]
    sessionMap[("In-Memory SSE Sessions<br/>globalThis.__pseudocodeSessions")]

    user -->|"CLI stdin / stdout"| cli
    cli -->|"reads files"| examples

    user -->|"uses in browser"| webUI
    webUI -->|"direct client-side calls:<br/>inspect, run, trace, Go, tests"| tsEngine
    webUI -->|"reads / writes"| browserLS

    extClient -->|"HTTP JSON & SSE"| api
    api -->|"calls inspectSource &<br/>executePseudocode"| tsEngine
    api -->|"reads fixtures via fs"| examples
    api -->|"registers / looks up sessions"| sessionMap
```

> **Important distinction:** The browser Web IDE (`web/components/sandbox/workspace.tsx`) executes `web/lib/engine/` **directly client-side** — none of the browser UI components currently fetch `/api/examples`, `/api/inspect`, or `/api/session/*`. The Next.js `/api/*` routes are server-side HTTP/SSE endpoints backed by `web/lib/runner.ts` and `web/lib/engine/` (used by API/E2E consumers such as `tests/web/e2e_web_session.mjs`).

## Components

| Component | Its one job | Folder in the code | Talks to |
|---|---|---|---|
| Python CLI & Inspector | Compile, type-check, execute, and inspect `.pseudo` files from the terminal | `compiler/`, `pseudo.py` | `examples/` (filesystem), terminal stdin/stdout |
| Web IDE Browser UI | Render the multi-tab editor, terminal, Kamus/Trace/Go tabs, test cases panel, and `/docs` guide | `web/app/`, `web/components/`, `web/lib/*.ts` | TypeScript Engine (direct in-browser calls), Browser `localStorage` |
| TypeScript Engine | Lex, parse (with recovery), type-check, lint, interpret (with async input & tracing), and transpile pseudocode to Go | `web/lib/engine/` | (nothing; pure runtime-agnostic TS library) |
| Next.js App Router API | Expose server-side HTTP/SSE endpoints (`/api/examples`, `/api/inspect`, `/api/session/start`, `/api/session/input`, `/api/session/kill`) | `web/app/api/`, `web/lib/runner.ts` | TypeScript Engine, Shared Examples (`examples/`), In-Memory SSE Sessions |
| Shared Examples | Store curriculum `.pseudo` source files alongside optional `.in` and `.out` fixtures | `examples/` | (nothing; read by Python CLI/tests and `/api/examples`) |
| Browser `localStorage` | Persist editor tabs, editor preferences, theme, and sound volume across reloads | Browser storage | (nothing; read/written by Web IDE Browser UI) |
| In-Memory SSE Sessions | Track live interactive `ExecutionHandle` sessions with automatic 5-minute idle eviction | `web/lib/runner.ts` (`globalThis.__pseudocodeSessions`) | (nothing; managed by `/api/session/*`) |

## Connections

| From → To | How | What data goes across | Sync or async? |
|---|---|---|---|
| Student → Python CLI | OS process stdin / stdout / stderr | `.pseudo` file path, interactive input lines, program output, formatted errors, or `--inspect` JSON | sync (line-buffered interactive I/O) |
| Student → Web IDE Browser UI | Browser DOM / keyboard / pointer events | Code edits, terminal input lines, test cases, settings changes | interactive |
| Web IDE Browser UI → TypeScript Engine | Direct in-process JS/TS function calls (`inspectSource`, `executePseudocode`, `transpileToGo`, `runTestCase`) | Source string in; `InspectResult`, stdout chunks, `VariableSnapshot`, `ExecutionTrace`, Go code, `TestResult` out | sync (`inspectSource`, `transpileToGo`) & async (`executePseudocode`, `runTestCase`) |
| Web IDE Browser UI → Browser `localStorage` | Web Storage API (`useSyncExternalStore` / `useEffect`) | JSON for tabs & settings; strings for theme & sound volume | sync |
| HTTP / E2E Client → Next.js API | HTTP/JSON (`GET /api/examples`, `POST /api/inspect`, `POST /api/session/input`, `POST /api/session/kill`) and SSE (`POST /api/session/start`) | Source code, `sessionId`, stdin lines; JSON examples/inspection results or `text/event-stream` events (`init`, `stdout`, `need_input`, `error`, `exit`) | sync (JSON routes) & streaming async (SSE) |
| Next.js API → Shared Examples | Node `node:fs` (`readdirSync` / `readFileSync`) via `getProjectRoot()` | `.pseudo`, `.in`, `.out` file contents | sync |
| Next.js API → In-Memory SSE Sessions | In-process `Map<string, ActiveSession>` | `sessionId` → `ExecutionHandle` (`sendInput`, `stop`), timestamps | sync |

## Main flows

### Flow 1: Python CLI execution & inspection

1. User runs `python pseudo.py examples/jarak.pseudo` (or `python -m compiler examples/jarak.pseudo`).
2. `pseudo.py` delegates to `compiler/cli.py`, which reads the `.pseudo` file and runs `compiler/lexer.py` → `compiler/parser.py` → `compiler/checker.py` → `compiler/interpreter.py`.
3. `interpreter.py` reads whitespace-delimited tokens from `stdin`, writes `output(...)` lines to `stdout`, and catches `PseudoError` to print Indonesian diagnostics to `stderr` with exit code `1`.
4. For tooling inspection, `python -m compiler.interactive_runner --inspect examples/jarak.pseudo` outputs a single JSON document containing `tokens`, `ast`, `kamus`, and `error`.

### Flow 2: Web IDE in-browser editing, execution, trace & Go transpilation

1. User edits code in **Web IDE Browser UI** (`workspace.tsx` + `pseudocode-editor.tsx`); tabs auto-save to `localStorage`.
2. After a 250 ms debounce, `workspace.tsx` calls `inspectSource(code)` in **TypeScript Engine** directly in the browser, updating inline diagnostics (`Error Lens`), lint warnings, and the `Kamus` tab.
3. Clicking **Run** calls `executePseudocode(code, callbacks)` in **TypeScript Engine** directly in the browser. When the program hits `input(...)`, `AsyncInputReader` pauses execution, emits `onTrace`, `onVariablesSnapshot`, and `onNeedInput`, and resumes once the user submits a line in the terminal.
4. Switching to the **Go** tab calls `transpileToGo(code)` client-side to render equivalent `package main` Go code; running **Test Cases** invokes `runTestCase()` with pre-queued stdin and a 5-second timeout.

### Flow 3: Server-side interactive SSE session (`/api/session/*`)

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
| None | All compilation, inspection, tracing, Go transpilation, and execution run locally inside Python or Node.js/browser | Nothing — the project works completely offline once dependencies are installed |

## Deployment & filesystem caveats

- **Standalone `web/` deployment and `../examples`:** `web/app/api/examples/route.ts` reads `examples/` from the repository root (`path.join(getProjectRoot(), "examples")`). If `web/` is deployed standalone (for example, setting Vercel Root Directory to `web/` or copying only `web/` into a container image), `../examples` sits outside `web/` and is not traced by Next.js Output File Tracing (NFT), causing `GET /api/examples` to return `{ examples: [] }`. Deploy from the repository root or copy `examples/` alongside `web/` if `/api/examples` is required in production.
- **In-memory SSE sessions:** `globalThis.__pseudocodeSessions` lives in a single Node.js process. Multi-instance or stateless serverless deployments would route `POST /api/session/input` to a different instance than `POST /api/session/start`; browser users are unaffected because the Web IDE executes `web/lib/engine/` directly client-side.

## Config and secrets

| What | Where it lives |
|---|---|
| Python package metadata & `pseudo` console script | `pyproject.toml` |
| Next.js 16 / Turbopack / Tailwind v4 config | `web/next.config.ts`, `web/package.json`, `web/tsconfig.json`, `web/eslint.config.mjs` |
| Local dev preview launch presets | `.claude/launch.json` (git-ignored) |
| Secrets / API keys | None required |
