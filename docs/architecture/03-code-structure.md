# 03 · Code structure: Where things go

> System design level: **component** view — exact folders, module responsibilities, and dependency rules for `compiler/`, `scripts/`, and `web/`.

## Folder layout

```text
Pseudocode Compiler/
├── compiler/                                    # Python 3.10+ reference compiler/interpreter (stdlib only, frozen at Alpro 1 W1–15)
│   ├── __init__.py                              # Package exports: run_source, main
│   ├── __main__.py                              # Enables `python -m compiler <file.pseudo>`
│   ├── ast_nodes.py                             # AST dataclass definitions (Program, Decl, Stmt, Expr)
│   ├── errors.py                                # PseudoError hierarchy and Indonesian diagnostic formatter
│   ├── lexer.py                                 # Tokenizer, smart-quote/arrow normalizer, comment stripper
│   ├── parser.py                                # Recursive-descent parser (9 precedence levels)
│   ├── checker.py                               # Static semantic & type checker (kamus + algoritma)
│   ├── interpreter.py                           # AST evaluator, 64-bit int wrap-around, I/O, copy semantics
│   ├── cli.py                                   # CLI entry point (run_source, main)
│   └── interactive_runner.py                    # JSON streaming runner & `--inspect` AST/Kamus dump
├── scripts/
│   ├── build_curriculum.py                      # Build-time generator: docs/curriculum/ + i18n/ + examples/ -> web/lib/curriculum/generated-*.ts
│   └── i18n/                                    # English translation source JSONs consumed by build_curriculum.py
│       ├── problems_en_part1.json               # EN translations for problem bank (part 1)
│       └── problems_en_part2.json               # EN translations for problem bank (part 2)
├── pseudo.py                                    # Thin backward-compatible root CLI shim -> compiler.cli
├── pyproject.toml                               # Python package metadata & `pseudo` CLI script
├── examples/                                    # Shared curriculum fixtures (36 .pseudo + .in/.out = 52 files)
├── tests/
│   ├── python/                                  # Python unittest suite
│   │   ├── test_compiler.py                     # Lexer, parser, checker, interpreter & CLI fixture tests
│   │   ├── test_interactive_runner.py           # Streaming JSON & `--inspect` mode tests
│   │   └── test_curriculum_bank.py              # Verifies 143 problems, 11 DAG nodes, 143 starters & 399/399 io checks
│   └── web/                                     # Node.js web utility, judge & E2E tests
│       ├── test_download_filename.mjs           # Unit tests for web/lib/download.ts
│       ├── test_judge.mjs                       # Unit tests for web/lib/judge.ts (tokenizer, tol, verdicts, trace)
│       └── e2e_web_session.mjs                  # End-to-end SSE test against /api/session/*
├── tools/
│   └── strukdat/                                # Archived standalone Data Structures (CDK2AAB4) helper
│       ├── SKILL.md                             # Quiz authoring instructions for Telkom Univ Strukdat
│       └── sim_strukdat.py                      # Simulation verifier for Strukdat quiz keys
├── docs/
│   ├── SPEC.md                                  # Formal Alpro 1 pseudocode language specification & EBNF
│   ├── DECISIONS.md                             # Semantic & edge-case decisions (Milestones 1–6)
│   ├── curriculum/                              # Authoritative Alpro 1 curriculum Markdown sources
│   │   ├── MATERI.md                            # Weeks 1–16 syllabus & concept notes
│   │   └── SOAL-LATIHAN.md                      # 147 problem entries (143 runnable + ALG-01..04 conceptual)
│   ├── design/                                  # UI & brand mockups (.figcraft, .fig, PNG exports incl. exports/neetcode/)
│   └── architecture/                            # Living architecture docs & ADRs (this folder)
│       ├── 01-overview.md
│       ├── 02-system-map.md
│       ├── 03-code-structure.md
│       ├── 04-data-model.md
│       ├── glossary.md
│       └── decisions/
│           ├── 0000-adr-template.md
│           ├── 0001-dual-engine-python-and-ts.md
│           └── 0002-static-curriculum-and-client-token-judge.md
├── slides/                                      # Alpro 1 lecture slide references (.ppsx / .md)
├── web/                                         # Next.js 16 + React 19 + Tailwind v4 Web Platform & IDE
│   ├── app/                                     # App Router pages (9 page files / 8 v2 surfaces) & server API routes
│   │   ├── layout.tsx                           # Root HTML layout, Inter/JetBrains Mono fonts, dark-default & locale boot script
│   │   ├── globals.css                          # Tailwind v4 theme, --nc-* tokens (#121358/#232F72/#2F578A/#36ADA3 dark palette), .nc-dot-grid, motion & syntax styles
│   │   ├── page.tsx                             # Surface 1: Landing Hero & Mini-DAG preview (LandingView)
│   │   ├── roadmap/page.tsx                     # Surface 2: Interactive 11-node DAG Roadmap & 16-week view (RoadmapView)
│   │   ├── practice/page.tsx                    # Surface 3: 143-problem Practice Accordions & tracks (PracticeView)
│   │   ├── courses/
│   │   │   ├── page.tsx                         # Surface 4a: 4-track Courses Catalog (CoursesCatalogView)
│   │   │   └── [trackSlug]/[lessonSlug]/page.tsx# Surface 4b: Statically generated lesson + Concept Quiz (CourseLessonView)
│   │   ├── problems/[id]/page.tsx               # Surface 5: Statically generated Problem Judge split IDE (ProblemJudgeView)
│   │   ├── sandbox/page.tsx                     # Surface 6: Multi-tab Sandbox IDE + 36 examples + Go Split (Workspace)
│   │   ├── trace/page.tsx                       # Surface 7: Full-screen Step Trace Debugger + CSV export (TraceDebuggerView)
│   │   ├── docs/page.tsx                        # Surface 8: Cheatsheets, 15-Q Flash Quiz & EBNF Spec (DocsView)
│   │   └── api/
│   │       ├── examples/route.ts                # GET /api/examples (reads ../examples)
│   │       ├── inspect/route.ts                 # POST /api/inspect
│   │       └── session/
│   │           ├── start/route.ts               # POST /api/session/start (SSE stream)
│   │           ├── input/route.ts               # POST /api/session/input
│   │           └── kill/route.ts                # POST /api/session/kill
│   ├── components/                              # React UI components grouped by surface
│   │   ├── shell/                               # Shared v2 chrome: AppShell (56px desktop navbar + 5-tab mobile bar; no hamburger/left rail), CommandPalette (Ctrl+K), QuickSettingsModal
│   │   │   ├── app-shell.tsx
│   │   │   ├── command-palette.tsx
│   │   │   ├── quick-settings-modal.tsx
│   │   │   └── index.ts
│   │   ├── landing/landing-view.tsx             # Landing Hero, 2x2 stats, interactive Mini-DAG, bento cards
│   │   ├── roadmap/                             # Interactive DAG canvas, RoadmapView, TopicDrawer / mobile bottom sheet
│   │   │   ├── dag-canvas.tsx
│   │   │   ├── roadmap-view.tsx
│   │   │   └── topic-drawer.tsx
│   │   ├── practice/practice-view.tsx           # Left track sidebar, quick filters, 9 collapsible topic accordions
│   │   ├── courses/                             # Courses catalog grid & interactive lesson view + Concept Quiz
│   │   │   ├── courses-catalog-view.tsx
│   │   │   └── course-lesson-view.tsx
│   │   ├── problems/                            # Split problem judge workspace & 4-space pseudocode formatter
│   │   │   ├── problem-judge-view.tsx
│   │   │   └── pseudocode-formatter.ts
│   │   ├── sandbox/                             # IDE workspace, editor, tabs, terminal, trace, Go, tests, settings, audio
│   │   │   ├── workspace.tsx
│   │   │   ├── pseudocode-editor.tsx
│   │   │   ├── editor-tabs.tsx
│   │   │   ├── indent-guides.tsx
│   │   │   ├── interactive-terminal.tsx
│   │   │   ├── results-pane.tsx
│   │   │   ├── trace-view.tsx
│   │   │   ├── go-view.tsx
│   │   │   ├── test-cases-panel.tsx
│   │   │   ├── settings-modal.tsx
│   │   │   ├── sound-volume-control.tsx
│   │   │   └── theme-toggle.tsx
│   │   ├── trace/trace-debugger-view.tsx        # Full-screen Trace Debugger, playback bar, loop card, Kamus slots, CSV export
│   │   └── docs/docs-view.tsx                   # 3-mode Cheatsheets, 15-Q Flash Quiz & EBNF specification hub
│   ├── lib/
│   │   ├── engine/                              # Runtime-agnostic TypeScript compiler/interpreter engine (frozen)
│   │   │   ├── index.ts                         # Public barrel export for the TS engine
│   │   │   ├── errors.ts                        # PseudoError + Indonesian formatter
│   │   │   ├── ast.ts                           # AST TypeScript interfaces
│   │   │   ├── lexer.ts                         # Tokenizer (strict & error-recovery modes)
│   │   │   ├── parser.ts                        # Recursive-descent parser (strict & parseWithRecovery)
│   │   │   ├── checker.ts                       # SemanticChecker (strict & collectErrors + warnings)
│   │   │   ├── interpreter.ts                   # Async Interpreter, AsyncInputReader, ExecutionTrace
│   │   │   ├── lint.ts                          # Non-blocking lint warnings (unused vars, bad loop bounds)
│   │   │   ├── go-transpiler.ts                 # AST -> idiomatic Go `package main` converter
│   │   │   ├── inspect.ts                       # inspectSource(): tokens + AST + kamus + diagnostics
│   │   │   └── runner.ts                        # executePseudocode(): callbacks, snapshots, trace, stop
│   │   ├── curriculum/                          # Static bilingual (ID/EN) v2.0 curriculum datasets & localized lookup helpers
│   │   │   ├── types.ts                         # Shared TS interfaces (ProblemItem, DagNodeSpec, CourseTrack, etc.)
│   │   │   ├── generated-problems.ts            # Auto-generated 143 runnable problems (ID, 395 io cases)
│   │   │   ├── generated-problems-en.ts         # Auto-generated 143 runnable problems (EN)
│   │   │   ├── generated-examples.ts            # Auto-generated 36 bundled examples/*.pseudo (ID)
│   │   │   ├── generated-examples-en.ts         # Auto-generated 36 bundled examples/*.pseudo (EN)
│   │   │   ├── dag-roadmap.ts                   # 11 DAG_NODES (6 tiers, ID/EN), 14 DAG_EDGES, 16 WEEK_GROUPS
│   │   │   ├── courses-data.ts                  # 4 COURSE_TRACKS (16 lessons, ID) & 15 FLASH_QUIZ_QUESTIONS (ID)
│   │   │   ├── courses-data-en.ts               # 4 COURSE_TRACKS_EN (16 lessons, EN) & 15 FLASH_QUIZ_QUESTIONS_EN (EN)
│   │   │   └── index.ts                         # Barrel exports + locale-aware helpers (getLocalizedProblems, getProblemById, TOPIC_GROUPS, TRACK_DEFS)
│   │   ├── judge.ts                             # Client Token + Float-Tolerance Judge (judgeSubmission, runSingleCaseWithTrace)
│   │   ├── progress-store.ts                    # Learner progress external store (`pseudo-v2-progress`)
│   │   ├── locale.ts                            # UI locale external store (`pseudo-locale`, useLocale, useT)
│   │   ├── i18n-dict.ts                         # Typed ID/EN UI chrome dictionary (`I18N_DICT`)
│   │   ├── runner.ts                            # Server-only facade: getProjectRoot(), SSE session Map
│   │   ├── test-runner.ts                       # Sandbox batch test-case executor with timeout guard
│   │   ├── editor-settings.ts                   # EditorSettings external store (`pseudo-editor-settings`)
│   │   ├── theme.ts                             # ThemePreference external store (`pseudo-theme`, dark default: #121358/#232F72/#2F578A/#36ADA3)
│   │   ├── sound-volume.ts                      # Keyboard volume external store (`pseudo-sound-volume`)
│   │   ├── syntax-highlighter.ts                # Pseudocode tokenizer/highlighter for editor & code cards
│   │   ├── intellisense.ts                      # Keyword, type, kamus & struct-field autocomplete
│   │   ├── auto-close.ts                        # Block (`endif`/`endfor`/...) & bracket auto-closing
│   │   ├── download.ts                          # Safe `.pseudo` / `.go` / `.csv` filename helpers & browser download
│   │   ├── docs-content.ts                      # Structured 7-chapter / 23-section spec content (ID) + getDocSections(locale)
│   │   ├── docs-content-en.ts                   # Full English translation of all 23 docs sections (`DOC_SECTIONS_EN`)
│   │   ├── use-animated-presence.ts             # Zero-dependency React 19 enter/exit mount-stage hook for modals & drawers
│   │   ├── use-audio.ts                         # Web Audio mechanical key-sound sprite hook
│   │   └── utils.ts                             # Tailwind `cn()` helper
│   ├── public/                                  # Static assets & keyboard sound sprite (`sounds/sound.ogg`)
│   ├── AGENTS.md                                # Next.js 16 auto-maintained agent notice (do not remove block)
│   └── package.json                             # Next.js, React, Tailwind, ESLint & TypeScript dependencies
├── AGENTS.md                                    # Repository-wide AI agent rules
├── CLAUDE.md                                    # Claude Code pointer to AGENTS.md
└── README.md                                    # Project introduction, usage & syntax guide
```

## Layers and the dependency rule

Code may only import **downward**. Lower layers never know about higher layers.

### 1. Python reference compiler & curriculum generator (`compiler/`, `scripts/`)

```mermaid
flowchart TD
    gen["Build-Time Generator (scripts/build_curriculum.py)"]
    shims["Root & Package Shims (pseudo.py, compiler/__main__.py, __init__.py)"]
    entry["Orchestrators (compiler/cli.py, compiler/interactive_runner.py)"]
    stages["Pipeline Stages (lexer.py, parser.py, checker.py, interpreter.py)"]
    core["Core Models (ast_nodes.py, errors.py)"]

    gen --> stages
    gen --> core
    shims --> entry
    entry --> stages
    entry --> core
    stages --> core
```

| Layer | Files | May import from | Must NOT import from |
|---|---|---|---|
| Build-time generator | `scripts/build_curriculum.py` | Python stdlib, `compiler/lexer.py`, `compiler/parser.py`, `compiler/ast_nodes.py` | `web/` |
| Shims | `pseudo.py`, `compiler/__main__.py`, `compiler/__init__.py` | `compiler/cli.py` | pipeline internals directly, `scripts/` |
| Orchestrators | `compiler/cli.py`, `compiler/interactive_runner.py` | pipeline stages, core models | shims, `scripts/` |
| Pipeline stages | `lexer.py`, `parser.py`, `checker.py`, `interpreter.py` | core models (`parser.py` may also read `lexer.py` token types/helpers) | orchestrators, shims, `scripts/`, `web/` |
| Core models | `ast_nodes.py`, `errors.py` | Python stdlib only | any other `compiler/` module |

### 2. Web Platform & IDE (`web/`)

```mermaid
flowchart TD
    pages["App Pages - 9 Routes (web/app/**/page.tsx)"]
    routes["Server API Routes (web/app/api/**/route.ts)"]
    shellUI["Shell & Surface UI Components (web/components/{shell,landing,roadmap,practice,courses,problems,sandbox,trace,docs})"]
    clientStores["Client Stores, i18n & Editor Helpers (progress-store.ts, locale.ts, i18n-dict.ts, theme.ts, editor-settings.ts, test-runner.ts)"]
    judge["Client Token Judge (web/lib/judge.ts)"]
    curriculum["Static Curriculum Data (web/lib/curriculum/**)"]
    serverLib["Server Runner Facade (web/lib/runner.ts - node:fs, sessions)"]
    engine["Pure TS Compiler Engine (web/lib/engine/**)"]

    pages --> shellUI
    pages --> curriculum
    shellUI --> clientStores
    shellUI --> judge
    shellUI --> curriculum
    shellUI --> engine
    clientStores --> judge
    clientStores --> engine
    judge --> engine
    routes --> serverLib
    routes --> engine
    serverLib --> engine
```

| Layer | Folder / Files | May import from | Must NOT import from |
|---|---|---|---|
| App Pages | `web/app/**/page.tsx` | `web/components/**`, `web/lib/curriculum/` (for static params/metadata) | `web/lib/runner.ts`, `web/app/api/` |
| Server API Routes | `web/app/api/**/route.ts` | `web/lib/runner.ts`, `web/lib/engine/` | `web/components/` |
| Shell & Surface UI Components | `web/components/**` | `web/lib/*` (client stores/helpers), `web/lib/judge.ts`, `web/lib/curriculum/`, `web/lib/engine/` | `web/lib/runner.ts` (Node-only `fs`/session map), `web/app/api/` |
| Client Stores, i18n & Helpers | `web/lib/{progress-store,locale,i18n-dict,theme,editor-settings,sound-volume,test-runner,syntax-highlighter,intellisense,auto-close,download,docs-content,docs-content-en,use-animated-presence,use-audio,utils}.ts` | `web/lib/engine/`, `web/lib/judge.ts` (types only in `progress-store.ts`), browser APIs | `web/components/`, `web/lib/runner.ts`, `web/lib/curriculum/` |
| Client Token Judge | `web/lib/judge.ts` | `web/lib/engine/` only | React, `next/*`, `window`/`localStorage`, `web/components/`, `web/lib/runner.ts` |
| Static Curriculum Data | `web/lib/curriculum/**` | Internal `./types` and sibling curriculum data files only | `web/components/`, `web/lib/engine/`, `web/lib/runner.ts`, browser/Node APIs |
| Server Runner Facade | `web/lib/runner.ts` | `web/lib/engine/`, Node stdlib (`node:fs`, `node:path`) | `web/components/`, React |
| Pure TS Compiler Engine | `web/lib/engine/**` | TypeScript/JS standard built-ins only | React, `next/*`, `window`/`localStorage`, `node:*`, `web/components/`, `web/lib/judge.ts`, `web/lib/curriculum/` |

Inside `web/lib/engine/`, the internal dependency order mirrors `compiler/`:
- **Base:** `errors.ts`, `ast.ts` (zero internal imports)
- **Stages:** `lexer.ts` → `parser.ts` → `checker.ts` / `interpreter.ts` / `lint.ts` / `go-transpiler.ts`
- **Facades:** `inspect.ts`, `runner.ts`, `index.ts`

**Why:** Keeping `web/lib/engine/`, `web/lib/judge.ts`, and `web/lib/curriculum/` completely decoupled from React, browser globals, and Node filesystem APIs lets the compiler and judge run identically inside browser pages and standalone Node.js unit tests (`tests/web/test_judge.mjs`) while keeping `/api/*` server bundles cleanly isolated.

## Rules for tidy code

- **One job per file.** Lexing, parsing, semantic checking, interpretation, linting, Go transpilation, token judging, progress persistence, and localization each live in their own module.
- **Never hand-edit generated curriculum bundles.** Edit `docs/curriculum/SOAL-LATIHAN.md`, `scripts/i18n/problems_en_part{1,2}.json`, or `examples/*.pseudo` and re-run `py scripts/build_curriculum.py` to update `web/lib/curriculum/generated-problems*.ts` and `generated-examples*.ts`.
- **Keep `pseudo.py` thin.** All CLI logic belongs in `compiler/cli.py`; root `pseudo.py` exists only for backward compatibility.
- **No client-to-server-helper imports.** Client components must import `InspectResult` and engine types from `@/lib/engine`, never `@/lib/runner`.
- **Keep `tools/strukdat/` decoupled.** Nothing in `compiler/`, `scripts/`, or `web/` may import from `tools/strukdat/`.
- **Mirror tests by runtime.** Python compiler and curriculum-bank oracle tests go in `tests/python/`; JavaScript/Next.js judge, utility, and E2E tests go in `tests/web/`.

## Naming conventions

| Thing | Style | Example |
|---|---|---|
| Python modules, scripts & functions | `snake_case` | `build_curriculum.py`, `interactive_runner.py`, `run_source()`, `wrap_int64()` |
| Python classes & AST nodes | `PascalCase` | `SemanticChecker`, `BinaryExpr`, `PseudoError` |
| TypeScript / React files | `kebab-case` | `progress-store.ts`, `problem-judge-view.tsx`, `dag-roadmap.ts` |
| TypeScript functions & hooks | `camelCase` (`use*` for hooks) | `judgeSubmission()`, `useProgress()`, `useLocale()`, `useT()` |
| React components & TS interfaces | `PascalCase` | `AppShell`, `ProblemJudgeView`, `JudgeVerdict`, `UserProgressState` |
| Token types, constants & static datasets | `UPPER_SNAKE_CASE` | `TYPE_INTEGER`, `UNINITIALIZED`, `PROBLEMS`, `DAG_NODES`, `COURSE_TRACKS` |
| Problem IDs | `<TOPIC>-<NN>` uppercase | `ALG-05`, `NUM-01`, `IF-15`, `SEQ-09` |
| Example fixtures | `snake_case` matching `.pseudo` / `.in` / `.out` | `examples/tabung_properti.pseudo`, `examples/jarak.in` |
