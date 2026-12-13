# 04 · Data model: What the app stores

> Pseudocode Compiler has **no relational or NoSQL database**. All state lives in four places: in-memory compiler/runtime structures, the in-memory Next.js SSE session map, static curriculum fixtures in `examples/`, and browser `localStorage`.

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
    BROWSER_STORAGE ||--o{ EDITOR_TAB : "persists"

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
    BROWSER_STORAGE {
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
| `TraceStep` | `index`, `line`, `kind`, `note?`, `changes: TraceVarChange[]`, `state: Record<string, string \| null>`, `loops: TraceLoopFrame[]`, `iterationStart?`, `condition?`, `output?`, `loopId?` | Powers the Web IDE `Tabel Trace` (`kind`: `assign`, `input`, `output`, `if`, `else`, `loop`, `loop-check`, `loop-end`) |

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
| `pseudo-editor-tabs` | `web/components/sandbox/workspace.tsx` | `{ tabs: Array<{ id: string, untitledName: string, code: string }>, activeId: string }` | Single empty `Untitled-1` tab (not written until user edits or restores) |
| `pseudo-editor-settings` | `web/lib/editor-settings.ts` | `EditorSettings`: `{ tabSize: 2\|4\|8, insertSpaces, intellisense, autoCloseBlocks, autoCloseBrackets, fontSize: 10..32, rainbow: { enabled, style: "fill"\|"line"\|"both", colors: string[], opacity: 0..1, highlightErrors } }` | `tabSize: 4`, `insertSpaces: true`, `fontSize: 14`, rainbow enabled (`"fill"`, opacity `0.1`) |
| `pseudo-theme` | `web/lib/theme.ts` | `"light" \| "dark" \| "system"` | `"light"` |
| `pseudo-sound-volume` | `web/lib/sound-volume.ts` | Numeric string clamped to `0`–`1` | `"0"` (muted by default) |

## Filesystem fixtures (`examples/`)

Each curriculum example is keyed by `<id>` (`examples/<id>.pseudo`, optional `<id>.in`, optional `<id>.out`) and returned by `GET /api/examples` as `ExampleProgram`:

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

## Rules (invariants)

- **No silent zero-initialization:** Every declared variable starts at the `UNINITIALIZED` sentinel; reading it before assignment or `input()` raises a runtime error.
- **64-bit signed integer wrap-around:** All `integer` arithmetic wraps to `[-9223372036854775808, 9223372036854775807]` to match Go `int64`.
- **Constant immutability:** Identifiers in `constants` cannot be reassigned or passed to `input()`.
- **Acyclic types:** Alias chains and `struct` definitions must be finite and non-recursive (enforced by `SemanticChecker`).
- **Strict boolean conditions:** Conditions in `if`, `else if`, `while`, and `repeat-until` must have type `boolean` (no implicit truthiness).
- **Infinite-loop & memory guards:** Web execution caps interpreter steps at `500_000`, trace recording caps at `3_000` steps (`truncated: true`), batch test cases time out after `5_000` ms, and idle server SSE sessions are swept after 5 minutes.
- **Hydration-safe browser storage:** All `localStorage` reads are deferred until after client hydration (`useSyncExternalStore` with server snapshots or post-mount `useEffect`) so SSR and initial client renders match.
