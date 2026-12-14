# 04 · Data model: What the app stores

> Pseudocode Compiler v2.0 has **no relational or NoSQL database**. All state lives in five places: static curriculum bundles (`web/lib/curriculum/`), in-memory compiler/judge/runtime structures, the in-memory Next.js SSE session map, filesystem fixtures (`examples/`, `docs/curriculum/`), and browser storage (`localStorage` + ephemeral `sessionStorage` handoffs).

## Entity diagram

```mermaid
erDiagram
    PROGRAM ||--o{ DECLARATION : "declares in kamus"
    PROGRAM ||--o{ STATEMENT : "executes in algoritma"
    PROGRAM ||--|| KAMUS_TABLE : "produces"
    PROGRAM ||--o{ DIAGNOSTIC : "reports"

    INTERPRETER_STATE ||--o{ VARIABLE_SLOT : "tracks"
    INTERPRETER_STATE ||--o| EXECUTION_TRACE : "records"
    EXECUTION_TRACE ||--o{ TRACE_STEP : "contains"

    ACTIVE_SESSION ||--|| INTERPRETER_STATE : "owns handle for"

    DAG_NODE_SPEC ||--o{ PROBLEM_ITEM : "groups"
    PROBLEM_ITEM ||--o{ PROBLEM_TEST_CASE : "graded against"
    PROBLEM_ITEM ||--o{ SUBMISSION_RECORD : "has history"
    COURSE_TRACK ||--o{ COURSE_LESSON : "contains"

    JUDGE_VERDICT ||--o{ CASE_JUDGE_RESULT : "summarizes"
    USER_PROGRESS_STATE ||--o{ SUBMISSION_RECORD : "stores up to 10 per problem"
    BROWSER_STORAGE ||--|| USER_PROGRESS_STATE : "persists pseudo-v2-progress"
    BROWSER_STORAGE ||--o{ EDITOR_TAB : "persists pseudo-editor-tabs"

    PROGRAM {
        string name
        int line
        int col
    }
    DECLARATION {
        string _type
        string name
        string typeName
    }
    STATEMENT {
        string _type
        int line
        int col
    }
    KAMUS_TABLE {
        map aliases
        map structs
        set constants
        map variables
    }
    DIAGNOSTIC {
        string severity
        string category
        string message
        int line
        int col
        int length
    }
    INTERPRETER_STATE {
        int stepCount
        int maxSteps
        bool stopped
    }
    VARIABLE_SLOT {
        string name
        string typeName
        any value_or_UNINITIALIZED
    }
    EXECUTION_TRACE {
        bool truncated
        int maxSteps
    }
    TRACE_STEP {
        int index
        int line
        string kind
        string output
    }
    ACTIVE_SESSION {
        string id
        number createdAt
        number lastActivity
    }
    DAG_NODE_SPEC {
        string id
        int tier
        string weeks
        int x
        int y
    }
    PROBLEM_ITEM {
        string id
        string code
        string difficulty
        string dagNodeId
    }
    PROBLEM_TEST_CASE {
        string id
        string label
        string input
        string expected
        number tolerance
    }
    COURSE_TRACK {
        string slug
        string title
        string level
        string accent
    }
    COURSE_LESSON {
        string slug
        string code
        string title
        int durationMin
    }
    JUDGE_VERDICT {
        string verdict
        int passedCases
        int totalCases
        bool kamusValid
        bool zeroUninitialized
    }
    CASE_JUDGE_RESULT {
        string caseId
        string status
        bool passed
        number durationMs
    }
    USER_PROGRESS_STATE {
        int version
        array solvedIds
        array starredIds
        array completedLessons
        array activeDays
    }
    SUBMISSION_RECORD {
        string id
        number timestamp
        string verdict
        int passedCases
        int totalCases
    }
    BROWSER_STORAGE {
        json pseudo_v2_progress
        string pseudo_locale
        string pseudo_theme
        string pseudo_sound_volume
        json pseudo_editor_settings
        json pseudo_editor_tabs
    }
    EDITOR_TAB {
        string id
        string untitledName
        string code
    }
```

## v2.0 Client domain & curriculum entities

### 1. `ProblemItem` & `ProblemTestCase` (`web/lib/curriculum/types.ts`, `generated-problems.ts`)

Static curriculum bank of **143 runnable Alpro 1 problems** compiled from `docs/curriculum/SOAL-LATIHAN.md` (`ALG-05`, `NUM-01..26`, `BOOL-01..11`, `REC-01..07`, `FOR-01..20`, `IF-01..35`, `LOOP-01..19`, `COMP-01..15`, `SEQ-01..09`) containing **395 unique `io` test cases**.

| Field (`ProblemItem`) | Type | Required? | Notes |
|---|---|---|---|
| `id` | string | yes | Canonical ID (`"IF-15"`, `"NUM-01"`) used in `/problems/[id]` and progress records |
| `code` | `TopicCode` | yes | One of `"ALG" \| "NUM" \| "BOOL" \| "REC" \| "FOR" \| "IF" \| "LOOP" \| "COMP" \| "SEQ"` |
| `number` | number | yes | Numeric index within the topic |
| `title` | string | yes | Indonesian problem title |
| `difficulty` | `"easy" \| "medium" \| "hard"` | yes | Mapped from `Mudah` / `Sedang` / `Sulit` |
| `source` | string | yes | Lecture/exam attribution (e.g. Week 5 slide, UTS, UAS) |
| `weekLabel` | string | yes | Syllabus week label (e.g. `"Minggu 9–11"`) |
| `dagNodeId` | `DagNodeId` | yes | Deterministic assignment to one of the 11 DAG nodes (partition sum = 143) |
| `tracks` | `ProblemTrackId[]` | yes | Curated tracks (`"inti-15"`, `"essential-50"`, `"alpro-143"`, `"uts-uas"`) |
| `descriptionMd` | string | yes | Problem prompt text |
| `inputSpec`, `outputSpec` | string | yes | Input/output format descriptions |
| `constraints` | `string[]` | yes | Kamus and numeric constraints |
| `testCases` | `ProblemTestCase[]` | yes | Test cases (`{ id, label, input, expected, tolerance?, explanation? }`) |
| `starterCode` | string | yes | Valid empty `program <Name> kamus ... algoritma ... endprogram` skeleton |
| `solutionCode` | string | yes | Reference Alpro 1 solution verified against Python `compiler/` |
| `editorialNotes` | string | no | Explanation displayed behind the Spoiler Guard |
| `hints` | `ProblemHint[]` | yes | 3 progressive hints (`{ tier: 1 \| 2 \| 3, title, badge, content }`) |
| `complexity` | `{ time: string; space: string }` | yes | Target time/space complexity (e.g. `O(1)`, `O(N)`) |

### 2. `DagNodeSpec` (`web/lib/curriculum/dag-roadmap.ts`)

Defines the **11 prerequisite topic nodes** across **6 tiers** (connected by 14 `DagEdge` entries `{ from, to }`) rendered on `/roadmap` and the Landing Mini-DAG.

| Field | Type | Required? | Notes |
|---|---|---|---|
| `id` | `DagNodeId` | yes | `"program-kamus"`, `"tipe-konstanta"`, `"aritmetika-div-mod"`, `"io-format"`, `"relasional-boolean"`, `"percabangan-if"`, `"nested-if-validasi"`, `"for-loop"`, `"while-sentinel"`, `"repeat-until"`, `"alias-struct"` |
| `tier` | `1 \| 2 \| 3 \| 4 \| 5 \| 6` | yes | Vertical progression tier in the DAG |
| `titleId`, `titleEn`, `shortId`, `shortEn` | string | yes | Full and compact Indonesian/English node labels |
| `weeks` | string | yes | Alpro 1 syllabus week range |
| `prereqIds` | `DagNodeId[]` | yes | Upstream prerequisite node IDs |
| `x`, `y` | number | yes | Desktop node coordinates in the `960×760` canvas space |
| `mobileX`, `mobileY` | number | yes | Mobile node coordinates in the `350×640` canvas space |
| `syntaxSnippet` | string | yes | Preview pseudocode pattern shown inside `TopicDrawer` |
| `courseHref` | string | yes | Deep link to the matching `/courses/[trackSlug]/[lessonSlug]` lesson |

*(Companion datasets in `web/lib/curriculum/`: `WEEK_GROUPS` for Weeks 1–16 view toggle, `TOPIC_GROUPS` for the 9 practice accordions, `TRACK_DEFS` for the 4 practice tracks, `FLASH_QUIZ_QUESTIONS` with 15 rapid-fire questions, and `SANDBOX_EXAMPLES` bundling all 36 `examples/*.pseudo` programs.)*

### 3. `CourseTrack` & `CourseLesson` (`web/lib/curriculum/courses-data.ts`)

Four curriculum tracks (`dasar-alpro-1`, `percabangan-perulangan`, `struct-tipe-data`, `transpilasi-go`) totaling **16 statically generated lessons**.

| Entity | Key fields | Notes |
|---|---|---|
| `CourseTrack` | `slug`, `title`, `level` (`"Pemula" \| "Menengah" \| "Lanjutan"`), `accent` (`"emerald" \| "cobalt" \| "amber" \| "cyan"`), `weeksLabel`, `hoursLabel`, `description`, `lessons: CourseLesson[]` | Rendered on `/courses` catalog and lesson sidebar |
| `CourseLesson` | `slug`, `chapterTitle`, `code`, `title`, `durationMin`, `weekLabel`, `specBadge`, `summary`, `sections: Array<{ heading, bodyMd }>`, `visualCards?: VisualComparisonCard[]`, `exampleFile`, `exampleCode`, `exampleInput?`, `exampleOutput`, `goNote`, `kamusNote`, `quiz: ConceptQuizQuestion` | Rendered on `/courses/[trackSlug]/[lessonSlug]`; lesson 1.1 incorporates conceptual exercises `ALG-01..04`; `quiz` stores `{ id, prompt, options, correctIndex, explanation }` |

### 4. `JudgeVerdict` & `CaseJudgeResult` (`web/lib/judge.ts`)

Returned asynchronously by `judgeSubmission(code, testCases, timeoutMs)`.

| Field (`JudgeVerdict`) | Type | Required? | Notes |
|---|---|---|---|
| `verdict` | `JudgeVerdictType` | yes | `"ACCEPTED" \| "WRONG_ANSWER" \| "COMPILE_ERROR" \| "RUNTIME_ERROR" \| "TIME_LIMIT_EXCEEDED"` |
| `passedCases`, `totalCases` | number | yes | Count of passed vs total test cases |
| `totalDurationMs` | number | yes | Sum of per-case runtime durations |
| `kamusValid` | boolean | yes | `false` when static `inspectSource()` fails before runtime |
| `zeroUninitialized` | boolean | yes | `false` if any case raises a `belum diisi` / `UNINITIALIZED` runtime error |
| `compileError` | `{ message: string; line: number; col: number }` | no | Populated when `verdict === "COMPILE_ERROR"` |
| `cases` | `CaseJudgeResult[]` | yes | Per-case `{ caseId, label, passed, status: "pass" \| "fail" \| "error" \| "timeout", input, actualOutput, expectedOutput, tolerance?, durationMs, error?, errorLine?, mismatchDetail? }` |

### 5. `UserProgressState` & `SubmissionRecord` (`web/lib/progress-store.ts`)

Persisted as JSON under `localStorage["pseudo-v2-progress"]` with schema validation and import/export helpers.

| Field (`UserProgressState`) | Type | Required? | Notes |
|---|---|---|---|
| `version` | `2` | yes | Schema version guard checked by `importProgressJson()` |
| `solvedIds` | `string[]` | yes | Deduplicated problem IDs (auto-added on `ACCEPTED` or toggled manually) |
| `starredIds` | `string[]` | yes | Bookmarked problem IDs |
| `drafts` | `Record<string, string>` | yes | Latest unsaved/auto-saved code per problem ID |
| `submissions` | `Record<string, SubmissionRecord[]>` | yes | Up to **10** most recent submissions per problem (`{ id, timestamp, verdict, passedCases, totalCases, durationMs, code }`) |
| `completedLessons` | `string[]` | yes | Completed course lesson keys |
| `quizAnswers` | `Record<string, { selected: number; correct: boolean }>` | yes | Persisted Concept Quiz answers per lesson quiz ID |
| `flashQuizScore` | `{ score: number; total: number; completedAt: number }` | no | Latest `/docs` 15-question Flash Quiz score |
| `activeDays` | `string[]` | yes | Sorted local `YYYY-MM-DD` activity dates used by `getStreakDays()` |

## In-memory compiler & runtime structures

### 1. Token (`compiler/lexer.py`, `web/lib/engine/lexer.ts`)

One lexical unit produced after normalizing smart quotes (`“”‘’`) and PowerPoint arrows (`←`, `\uf0df` → `<-`) and stripping `//` and `{ ... }` comments.

| Field | Type | Required? | Notes |
|---|---|---|---|
| `type` | string | yes | Uppercase token kind (`PROGRAM`, `KAMUS`, `IDENT`, `INT_LIT`, `REAL_LIT`, `STRING_LIT`, `CHAR_LIT`, `BOOL_LIT`, `ASSIGN`, `EOF`, etc.) |
| `value` | string / int / bigint / float / bool / null | yes | Parsed literal value or raw lexeme |
| `line` | int | yes | 1-based source line |
| `col` | int | yes | 1-based source column |

### 2. Abstract Syntax Tree (`compiler/ast_nodes.py`, `web/lib/engine/ast.ts`)

Immutable tree rooted at `Program`. Every node records `line`, `col`, and `_type` (explicit field in TS; serialized from class name in Python `ast_to_dict`).

| Node group | Concrete node types | Key fields |
|---|---|---|
| Root | `Program` | `name`, `declarations: Decl[]`, `statements: Stmt[]` |
| Declarations (`Decl`) | `VarDecl`, `ConstDecl`, `AliasDecl`, `StructDecl` | Variable name lists & `typeName`, constant `value` expr, alias `targetType`, struct `fields: VarDecl[]` |
| Expressions (`Expr`) | `LiteralExpr`, `VarExpr`, `FieldAccessExpr`, `UnaryExpr`, `BinaryExpr`, `LenExpr` | Literal values, lvalue chains (`a.b.c`), operators, `len(arg)` |
| Statements (`Stmt`) | `AssignStmt`, `InputStmt`, `OutputStmt`, `ForStmt`, `IfStmt` (+ `IfBranch`), `WhileStmt`, `RepeatStmt` | Lvalue targets, loop `varName`/`start`/`end`/`step`/`downto`, conditional branches & bodies |

### 3. Kamus Symbol Table (`SemanticChecker` & `InspectResult.kamus`)

Built in two passes over `Program.declarations` so declarations in `kamus` may appear in any order.

| Field | Type | Required? | Notes |
|---|---|---|---|
| `aliases` | `Record<string, string>` | yes | Maps alias name → target type name (checked for cycles) |
| `structs` | `Record<string, Record<string, string>>` | yes | Maps struct name → `{ fieldName: resolvedType }` (checked for non-recursion) |
| `constants` | `string[]` (TS) / `dict` (Python inspector) | yes | Immutable identifiers declared with `constant` |
| `variables` | `Record<string, string>` | yes | Maps every declared variable & constant name → resolved type name |

### 4. Inspection & Diagnostics (`InspectResult`, `Diagnostic`)

Produced by `inspectSource()` in `web/lib/engine/inspect.ts` (and `inspect_source()` in `compiler/interactive_runner.py` for tokens/AST/kamus/error).

| Field | Type | Required? | Notes |
|---|---|---|---|
| `tokens` | `Token[]` | yes | Non-`EOF` tokens for inspection |
| `ast` | JSON object / `null` | yes | JSON-serialized `Program` (`bigint` serialized as string in TS) |
| `kamus` | `KamusTable` | yes | Resolved aliases, structs, constants, and variables |
| `error` | `ErrorDetail \| null` | yes | First fatal error (`category`, `message`, `line`, `col`, `formatted`) |
| `diagnostics` | `Diagnostic[]` (TS engine) | yes | Sorted errors & non-blocking `lintProgram()` warnings (`severity: "error" \| "warning"`, `category`, `message`, `line`, `col`, `length`) |

### 5. Runtime Memory, Variable Snapshots & Execution Trace (`interpreter.py`, `web/lib/engine/interpreter.ts`)

Runtime state held while executing `Program.statements`.

| Structure | Fields | Notes |
|---|---|---|
| Interpreter Environment | `env` (`Map<name, value \| UNINITIALIZED>`), `varTypes`, `constants`, `structs` | Struct values are nested plain dicts/objects deep-copied on assignment (`copyRuntimeValue`). `integer` values wrap to signed 64-bit (`wrapInt64`). `char` values are stored internally as integer character codes. |
| `VariableSnapshot` | `Record<string, { type, value, numericValue? }>` | Emitted on `input` pauses and program exit for the Web IDE inspector (`(belum diisi)` when `UNINITIALIZED`) |
| `ExecutionTrace` | `steps: TraceStep[]`, `truncated: boolean`, `maxSteps: number` | Records up to `DEFAULT_MAX_TRACE_STEPS` (`3000`) steps |
| `TraceStep` | `index`, `line`, `kind`, `note?`, `changes: TraceVarChange[]`, `state: Record<string, string \| null>`, `loops: TraceLoopFrame[]`, `iterationStart?`, `condition?`, `output?`, `loopId?` | Powers both the Sandbox `Tabel Trace` and the full-screen `/trace` debugger (`kind`: `assign`, `input`, `output`, `if`, `else`, `loop`, `loop-check`, `loop-end`) |

## Server-side in-memory SSE session state (`web/lib/runner.ts`)

### `ActiveSession`

Stored in `globalThis.__pseudocodeSessions` (`Map<string, ActiveSession>`).

| Field | Type | Required? | Notes |
|---|---|---|---|
| `id` | string (UUID) | yes | Returned immediately in the SSE `init` event |
| `handle` | `ExecutionHandle` (`{ sendInput, stop }`) | no | Controls the paused/running `Interpreter` instance |
| `createdAt` | number (epoch ms) | yes | Session creation timestamp |
| `lastActivity` | number (epoch ms) | yes | Refreshed on `getSession()`; sessions idle > 5 minutes are evicted every 60 seconds |

**SSE event payloads (`POST /api/session/start`):**
- `{ type: "init", sessionId: string }`
- `{ type: "stdout", text: string }`
- `{ type: "need_input" }`
- `{ type: "error", error: ExecutionErrorDetail, durationMs: number }`
- `{ type: "exit", code: number, durationMs: number }`

## Browser `localStorage` persistence (`web/`)

| Key | Owner module | Stored shape | Default |
|---|---|---|---|
| `pseudo-v2-progress` | `web/lib/progress-store.ts` | `UserProgressState` (`version: 2`, `solvedIds`, `starredIds`, `drafts`, `submissions` capped at 10/problem, `completedLessons`, `quizAnswers`, `flashQuizScore?`, `activeDays`) | `EMPTY_PROGRESS` (frozen empty v2 object) |
| `pseudo-locale` | `web/lib/locale.ts` | `"id" \| "en"` | `"id"` |
| `pseudo-theme` | `web/lib/theme.ts` | `"light" \| "dark" \| "system"` | `"dark"` (changed from `"light"` in v2.0 NeetCode Edition) |
| `pseudo-editor-tabs` | `web/components/sandbox/workspace.tsx` | `{ tabs: Array<{ id: string, untitledName: string, code: string }>, activeId: string }` | Initial `tabung_properti.pseudo` tab from `SANDBOX_EXAMPLES` (not written until user edits or restores) |
| `pseudo-editor-settings` | `web/lib/editor-settings.ts` | `EditorSettings`: `{ tabSize: 2\|4\|8, insertSpaces, intellisense, autoCloseBlocks, autoCloseBrackets, fontSize: 10..32, rainbow: { enabled, style: "fill"\|"line"\|"both", colors: string[], opacity: 0..1, highlightErrors } }` | `tabSize: 4`, `insertSpaces: true`, `fontSize: 14`, rainbow enabled (`"fill"`, opacity `0.1`) |
| `pseudo-sound-volume` | `web/lib/sound-volume.ts` | Numeric string clamped to `0`–`1` | `"0"` (muted by default) |

## Browser `sessionStorage` cross-surface handoffs (`web/`)

One-shot ephemeral handoff keys are written right before `router.push(...)` and immediately removed (`sessionStorage.removeItem`) upon consumption on mount.

| Key | Producer → Consumer | Stored shape | Notes |
|---|---|---|---|
| `pseudo-sandbox-handoff` | `course-lesson-view.tsx` → `workspace.tsx` (`/sandbox`) | JSON `{ code: string, title?: string, input?: string, expected?: string, tab?: "go" }` (also accepts plain pseudocode string fallback) | Opens a tab with the lesson snippet and preloads its example input/expected test case |
| `pseudo-trace-handoff` | `workspace.tsx` → `trace-debugger-view.tsx` (`/trace`) | JSON `{ code?: string, title?: string, input?: string }` (also accepts plain pseudocode string fallback) | Loads the active Sandbox tab and first test-case stdin directly into the full-screen Trace Debugger |

## Filesystem fixtures (`examples/`)

Each of the 36 curriculum examples is keyed by `<id>` (`examples/<id>.pseudo`, optional `<id>.in`, optional `<id>.out` — 52 files total), bundled at build time into `SANDBOX_EXAMPLES` (`web/lib/curriculum/generated-examples.ts`) and also served dynamically by `GET /api/examples` as `ExampleProgram`:

| Field | Type | Required? | Notes |
|---|---|---|---|
| `id` | string | yes | Filename stem (e.g. `jarak`, `tabung_properti`) |
| `title` | string | yes | Display title (featured mapping or formatted filename) |
| `category` | string | yes | Alpro 1 week/topic group |
| `filename` | string | yes | `<id>.pseudo` |
| `code` | string | yes | UTF-8 contents of `<id>.pseudo` |
| `defaultInput` | string | no | Trimmed contents of `<id>.in` if present |
| `expectedOutput` | string | no | Trimmed contents of `<id>.out` if present |
| `description` | string | yes | Short Indonesian summary |
| `tag`, `weekBadge` | string | yes (in `SandboxExampleItem`) | Filter chip (`"Dasar" \| "If" \| "Loop" \| "Struct" \| "Kamus"`) and week badge in the Sandbox explorer |

## Rules (invariants)

- **No silent zero-initialization:** Every declared variable starts at the `UNINITIALIZED` sentinel; reading it before assignment or `input()` raises a runtime error (and sets `zeroUninitialized: false` on `JudgeVerdict`).
- **64-bit signed integer wrap-around:** All `integer` arithmetic wraps to `[-9223372036854775808, 9223372036854775807]` to match Go `int64`.
- **Constant immutability:** Identifiers in `constants` cannot be reassigned or passed to `input()`.
- **Acyclic types:** Alias chains and `struct` definitions must be finite and non-recursive (enforced by `SemanticChecker`).
- **Strict boolean conditions:** Conditions in `if`, `else if`, `while`, and `repeat-until` must have type `boolean` (no implicit truthiness).
- **Judge verdict precedence & tolerance:** `judgeSubmission()` checks `COMPILE_ERROR` first; after running cases, verdict priority is `TIME_LIMIT_EXCEEDED` > `RUNTIME_ERROR` > `WRONG_ANSWER` (else `ACCEPTED`). Float tolerance (`|a - e| <= tol`) applies only when both tokens match a strict finite numeric regex.
- **Bounded local history & execution guards:** Submissions are capped at `10` per problem; web execution caps interpreter steps at `500_000`; trace recording caps at `3_000` steps (`truncated: true`); judge/test cases time out after `5_000` ms; idle server SSE sessions are swept after 5 minutes.
- **Hydration-safe, referentially-stable stores:** All `localStorage` stores use React 19 `useSyncExternalStore` with constant server snapshots and cached parsed snapshots (e.g. `cachedRaw` / `EMPTY_PROGRESS` in `progress-store.ts`) to prevent SSR hydration mismatches and infinite re-render loops.
