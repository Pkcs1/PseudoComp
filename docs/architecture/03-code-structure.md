# 03 · Code structure: Where things go

> System design level: **component** view — exact folders, module responsibilities, and dependency rules for both `compiler/` and `web/`.

## Folder layout

```text
Pseudocode Compiler/
├── compiler/                         # Python 3.10+ reference compiler/interpreter (stdlib only)
│   ├── __init__.py                   # Package exports: run_source, main
│   ├── __main__.py                   # Enables `python -m compiler <file.pseudo>`
│   ├── ast_nodes.py                  # AST dataclass definitions (Program, Decl, Stmt, Expr)
│   ├── errors.py                     # PseudoError hierarchy and Indonesian diagnostic formatter
│   ├── lexer.py                      # Tokenizer, smart-quote/arrow normalizer, comment stripper
│   ├── parser.py                     # Recursive-descent parser (9 precedence levels)
│   ├── checker.py                    # Static semantic & type checker (kamus + algoritma)
│   ├── interpreter.py                # AST evaluator, 64-bit int wrap-around, I/O, copy semantics
│   ├── cli.py                        # CLI entry point (run_source, main)
│   └── interactive_runner.py         # JSON streaming runner & `--inspect` AST/Kamus dump
├── pseudo.py                         # Thin backward-compatible root CLI shim -> compiler.cli
├── pyproject.toml                    # Python package metadata & `pseudo` CLI script
├── examples/                         # Shared .pseudo, .in, .out curriculum fixtures (52 files)
├── tests/
│   ├── python/                       # Python unittest suite
│   │   ├── test_compiler.py          # Lexer, parser, checker, interpreter & CLI fixture tests
│   │   └── test_interactive_runner.py# Streaming JSON & `--inspect` mode tests
│   └── web/                          # Node.js web utility & E2E tests
│       ├── test_download_filename.mjs# Unit tests for web/lib/download.ts
│       └── e2e_web_session.mjs       # End-to-end SSE test against /api/session/*
├── tools/
│   └── strukdat/                     # Archived standalone Data Structures (CDK2AAB4) helper
│       ├── SKILL.md                  # Quiz authoring instructions for Telkom Univ Strukdat
│       └── sim_strukdat.py           # Simulation verifier for Strukdat quiz keys
├── docs/
│   ├── SPEC.md                       # Formal Alpro 1 pseudocode language specification & EBNF
│   ├── DECISIONS.md                  # Semantic & edge-case decisions (Milestones 1–6)
│   └── architecture/                 # Living architecture docs & ADRs (this folder)
│       ├── 01-overview.md
│       ├── 02-system-map.md
│       ├── 03-code-structure.md
│       ├── 04-data-model.md
│       ├── glossary.md
│       └── decisions/
│           ├── 0000-adr-template.md
│           └── 0001-dual-engine-python-and-ts.md
├── slides/                           # Alpro 1 lecture slide references (.ppsx / .md)
├── web/                              # Next.js 16 + React 19 + Tailwind v4 Web IDE
│   ├── app/                          # App Router pages & server API routes
│   │   ├── layout.tsx                # Root HTML layout & dark-mode boot script
│   │   ├── page.tsx                  # Main IDE page (renders Workspace)
│   │   ├── docs/page.tsx             # Interactive language docs page (renders DocsView)
│   │   ├── globals.css               # Tailwind v4 theme & editor styling
│   │   └── api/
│   │       ├── examples/route.ts     # GET /api/examples (reads ../examples)
│   │       ├── inspect/route.ts      # POST /api/inspect
│   │       └── session/
│   │           ├── start/route.ts    # POST /api/session/start (SSE stream)
│   │           ├── input/route.ts    # POST /api/session/input
│   │           └── kill/route.ts     # POST /api/session/kill
│   ├── components/                   # React UI components
│   │   ├── sandbox/                  # IDE workspace, editor, tabs, terminal, trace, Go, tests, settings
│   │   └── docs/docs-view.tsx        # Structured documentation UI
│   ├── lib/
│   │   ├── engine/                   # Runtime-agnostic TypeScript compiler/interpreter engine
│   │   │   ├── index.ts              # Public barrel export for the TS engine
│   │   │   ├── errors.ts             # PseudoError + Indonesian formatter
│   │   │   ├── ast.ts                # AST TypeScript interfaces
│   │   │   ├── lexer.ts              # Tokenizer (strict & error-recovery modes)
│   │   │   ├── parser.ts             # Recursive-descent parser (strict & parseWithRecovery)
│   │   │   ├── checker.ts            # SemanticChecker (strict & collectErrors + warnings)
│   │   │   ├── interpreter.ts        # Async Interpreter, AsyncInputReader, ExecutionTrace
│   │   │   ├── lint.ts               # Non-blocking lint warnings (unused vars, bad loop bounds)
│   │   │   ├── go-transpiler.ts      # AST -> idiomatic Go `package main` converter
│   │   │   ├── inspect.ts            # inspectSource(): tokens + AST + kamus + diagnostics
│   │   │   └── runner.ts             # executePseudocode(): callbacks, snapshots, trace, stop
│   │   ├── runner.ts                 # Server-only facade: getProjectRoot(), SSE session Map
│   │   ├── test-runner.ts            # Client batch test-case executor with timeout guard
│   │   ├── editor-settings.ts        # EditorSettings external store (`pseudo-editor-settings`)
│   │   ├── theme.ts                  # ThemePreference external store (`pseudo-theme`)
│   │   ├── sound-volume.ts           # Keyboard volume external store (`pseudo-sound-volume`)
│   │   ├── syntax-highlighter.ts     # Pseudocode tokenizer/highlighter for editor overlay
│   │   ├── intellisense.ts           # Keyword, type, kamus & struct-field autocomplete
│   │   ├── auto-close.ts             # Block (`endif`/`endfor`/...) & bracket auto-closing
│   │   ├── download.ts               # Safe `.pseudo` filename extraction & file download
│   │   ├── docs-content.ts           # Structured curriculum docs content for /docs
│   │   ├── use-audio.ts              # Web Audio mechanical key-sound sprite hook
│   │   └── utils.ts                  # Tailwind `cn()` helper
│   ├── public/                       # Static assets & keyboard sound sprite (`sounds/sound.ogg`)
│   ├── AGENTS.md                     # Next.js 16 auto-maintained agent notice (do not remove block)
│   └── package.json                  # Next.js, React, Tailwind, ESLint & TypeScript dependencies
├── AGENTS.md                         # Repository-wide AI agent rules
├── CLAUDE.md                         # Claude Code pointer to AGENTS.md
└── README.md                         # Project introduction, usage & syntax guide
```

## Layers and the dependency rule

Code may only import **downward**. Lower layers never know about higher layers.

### 1. Python reference compiler (`compiler/`)

```mermaid
flowchart TD
    shims["Root & Package Shims<br/>pseudo.py, compiler/__main__.py, __init__.py"]
    entry["Orchestrators<br/>compiler/cli.py, compiler/interactive_runner.py"]
    stages["Pipeline Stages<br/>lexer.py, parser.py, checker.py, interpreter.py"]
    core["Core Models<br/>ast_nodes.py, errors.py"]

    shims --> entry
    entry --> stages
    entry --> core
    stages --> core
```

| Layer | Files | May import from | Must NOT import from |
|---|---|---|---|
| Shims | `pseudo.py`, `compiler/__main__.py`, `compiler/__init__.py` | `compiler/cli.py` | pipeline internals directly |
| Orchestrators | `compiler/cli.py`, `compiler/interactive_runner.py` | pipeline stages, core models | shims |
| Pipeline stages | `lexer.py`, `parser.py`, `checker.py`, `interpreter.py` | core models (`parser.py` may also read `lexer.py` token types/helpers) | orchestrators, shims, `web/` |
| Core models | `ast_nodes.py`, `errors.py` | Python stdlib only | any other `compiler/` module |

### 2. Web IDE (`web/`)

```mermaid
flowchart TD
    pages["App Pages<br/>web/app/page.tsx, docs/page.tsx"]
    routes["Server API Routes<br/>web/app/api/**/route.ts"]
    ui["UI Components<br/>web/components/**"]
    clientLib["Client Helpers & Stores<br/>web/lib/*.ts (except runner.ts)"]
    serverLib["Server Runner Facade<br/>web/lib/runner.ts (node:fs, sessions)"]
    engine["Pure TS Compiler Engine<br/>web/lib/engine/**"]

    pages --> ui
    ui --> clientLib
    ui --> engine
    clientLib --> engine
    routes --> serverLib
    routes --> engine
    serverLib --> engine
```

| Layer | Folder / Files | May import from | Must NOT import from |
|---|---|---|---|
| App Pages | `web/app/page.tsx`, `web/app/docs/page.tsx` | `web/components/` | `web/lib/runner.ts`, `web/app/api/` |
| Server API Routes | `web/app/api/**/route.ts` | `web/lib/runner.ts`, `web/lib/engine/` | `web/components/` |
| UI Components | `web/components/**` | `web/lib/*` (client helpers), `web/lib/engine/` | `web/lib/runner.ts` (Node-only `fs`/session map), `web/app/api/` |
| Client Helpers & Stores | `web/lib/*.ts` (excluding `runner.ts`) | `web/lib/engine/`, browser APIs | `web/components/`, `web/lib/runner.ts` |
| Server Runner Facade | `web/lib/runner.ts` | `web/lib/engine/`, Node stdlib (`node:fs`, `node:path`) | `web/components/`, React |
| Pure TS Engine | `web/lib/engine/**` | TypeScript/JS standard built-ins only | React, `next/*`, `window`/`localStorage`, `node:*`, `web/components/` |

Inside `web/lib/engine/`, the internal dependency order mirrors `compiler/`:
- **Base:** `errors.ts`, `ast.ts` (zero internal imports)
- **Stages:** `lexer.ts` → `parser.ts` → `checker.ts` / `interpreter.ts` / `lint.ts` / `go-transpiler.ts`
- **Facades:** `inspect.ts`, `runner.ts`, `index.ts`

**Why:** Keeping `web/lib/engine/` completely runtime-agnostic lets the exact same engine power instant in-browser diagnostics/execution/tracing AND server-side `/api/*` routes without Node-only bundler leaks into client bundles.

## Rules for tidy code

- **One job per file.** Lexing, parsing, semantic checking, interpretation, linting, and Go transpilation each live in their own module.
- **Keep `pseudo.py` thin.** All CLI logic belongs in `compiler/cli.py`; root `pseudo.py` exists only for backward compatibility.
- **No client-to-server-helper imports.** Client components must import `InspectResult` and engine types from `@/lib/engine`, never `@/lib/runner`.
- **Keep `tools/strukdat/` decoupled.** Nothing in `compiler/` or `web/` may import from `tools/strukdat/`.
- **Mirror tests by runtime.** Python compiler tests go in `tests/python/`; JavaScript/Next.js utility and E2E tests go in `tests/web/`.

## Naming conventions

| Thing | Style | Example |
|---|---|---|
| Python modules & functions | `snake_case` | `interactive_runner.py`, `run_source()`, `wrap_int64()` |
| Python classes & AST nodes | `PascalCase` | `SemanticChecker`, `BinaryExpr`, `PseudoError` |
| TypeScript / React files | `kebab-case` | `go-transpiler.ts`, `results-pane.tsx`, `editor-settings.ts` |
| TypeScript functions & hooks | `camelCase` (`use*` for hooks) | `inspectSource()`, `executePseudocode()`, `useEditorSettings()` |
| React components & TS interfaces | `PascalCase` | `Workspace`, `TraceView`, `InspectResult`, `EditorTab` |
| Token types & constants | `UPPER_SNAKE_CASE` | `TYPE_INTEGER`, `UNINITIALIZED`, `DEFAULT_MAX_TRACE_STEPS` |
| Example fixtures | `snake_case` matching `.pseudo` / `.in` / `.out` | `examples/tabung_properti.pseudo`, `examples/jarak.in` |
