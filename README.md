# Pseudocode Compiler & Interpreter

A compiler and interpreter toolchain for **Telkom University *Algoritma dan Pemrograman 1* (Alpro 1)** structured pseudocode (`CAK1BAB3`, Weeks 1–15). It combines a **zero-dependency Python 3.10+ reference engine** (`compiler/`) with an **interactive Next.js 16 + TypeScript Web IDE** (`web/`) powered by a runtime-agnostic TypeScript engine (`web/lib/engine/`).

For system architecture, module boundaries, data structures, and design decisions, see [`docs/architecture/`](docs/architecture/01-overview.md) (and the formal language rules in [`docs/SPEC.md`](docs/SPEC.md) and [`docs/DECISIONS.md`](docs/DECISIONS.md)).

---

## Table of Contents
1. [Key Features](#key-features)
2. [Architecture & Compilation Pipeline](#architecture--compilation-pipeline)
3. [Prerequisites](#prerequisites)
4. [How to Run](#how-to-run)
   - [1. Command-Line Interface (CLI)](#1-command-line-interface-cli)
   - [2. Interactive Runner & AST Inspector](#2-interactive-runner--ast-inspector)
   - [3. Web IDE](#3-web-ide)
5. [Pseudocode Syntax Guide](#pseudocode-syntax-guide)
   - [Program Skeleton](#program-skeleton)
   - [Primitive Data Types](#primitive-data-types)
   - [Declarations in the Dictionary (`kamus`)](#declarations-in-the-dictionary-kamus)
   - [Instructions in the Algorithm (`algoritma`)](#instructions-in-the-algorithm-algoritma)
   - [Control Structures & Loops](#control-structures--loops)
   - [Operators & Precedence](#operators--precedence)
6. [Code Examples](#code-examples)
7. [Error Handling & Diagnostics](#error-handling--diagnostics)
8. [Project Structure](#project-structure)
9. [Automated Testing](#automated-testing)

---

## Key Features

- **Modular 4-Stage Compilation Pipeline**: Fully separated *Lexer*, *Parser*, *Semantic Checker*, and *Runtime Interpreter* stages implemented in both Python (`compiler/`, stdlib only) and TypeScript (`web/lib/engine/`).
- **Static Semantic & Type Analysis**: Pre-execution verification of variable declarations, type compatibility, constant immutability, non-recursive struct definitions, and strict boolean conditions.
- **64-bit Integer Arithmetic**: Implements signed 64-bit integer representation with wrap-around semantics on overflow (matching Go `int64`) and Go-compatible `div`/`mod` truncation toward zero.
- **Flexible I/O**: Multi-value whitespace-delimited terminal input reading (`input`) and formatted output printing (`output`).
- **Comprehensive Control Flow**: `if ... then ... else if ... else ... endif` branching, plus `for` (`to` / `downto`, with optional `step`), `while`, and `repeat-until` loops.
- **User-Defined Types**: Full support for type aliases and multi-field record/struct types with deep-copy assignment semantics.
- **Format Tolerance**: Automatic normalization of typographic smart quotes (`"`, `"`, `'`, `'`) and PowerPoint assignment arrow symbols (`<-` and `←`).
- **Modern Web IDE (`web/`)**: Multi-tab VS Code-style editor with syntax highlighting, indent-rainbow guides, IntelliSense, inline Error Lens diagnostics, non-blocking lint warnings, live interactive terminal, Kamus & variable snapshot inspector, step-by-step **Tabel Trace**, built-in **Test Cases** runner, **Pseudocode-to-Go** transpiler, and optional mechanical keyboard audio feedback.

---

## Architecture & Compilation Pipeline

Source code is processed through 4 sequential stages in both `compiler/` (Python) and `web/lib/engine/` (TypeScript):

```text
[ Source Code (.pseudo) ]
           │
           ▼
┌──────────────────────────────────────────────┐
│  1. Lexer (compiler/lexer.py | lexer.ts)     │  Tokenizes source text, tracks line/col,
│                                              │  normalizes quotes/arrows, strips // and { }.
└───────────────────────┬──────────────────────┘
                        │
                        ▼
┌──────────────────────────────────────────────┐
│  2. Parser (compiler/parser.py | parser.ts)  │  Recursive-Descent Parser with 9 levels of
│                                              │  operator precedence building the AST.
└───────────────────────┬──────────────────────┘
                        │
                        ▼
┌──────────────────────────────────────────────┐
│  3. Checker (compiler/checker.py | checker.ts)│ Static Semantic Analysis: validates kamus,
│                                              │  constant immutability, and strict types.
└───────────────────────┬──────────────────────┘
                        │
                        ▼
┌──────────────────────────────────────────────┐
│  4. Interpreter (interpreter.py | .ts)       │  Executes AST statements, manages runtime
│                                              │  memory, I/O, 64-bit int wrap-around & trace.
└───────────────────────┬──────────────────────┘
                        │
                        ▼
               [ Execution Output ]
```

### Architecture Documentation

- [`docs/architecture/01-overview.md`](docs/architecture/01-overview.md) — Product overview, users, features, and non-goals
- [`docs/architecture/02-system-map.md`](docs/architecture/02-system-map.md) — System container diagram, flows, and deployment notes
- [`docs/architecture/03-code-structure.md`](docs/architecture/03-code-structure.md) — Exact folder map and dependency rules for `compiler/` and `web/`
- [`docs/architecture/04-data-model.md`](docs/architecture/04-data-model.md) — In-memory compiler/runtime models, SSE sessions, and `localStorage` schemas
- [`docs/architecture/glossary.md`](docs/architecture/glossary.md) — Shared domain and compiler terminology
- [`docs/architecture/decisions/`](docs/architecture/decisions/0001-dual-engine-python-and-ts.md) — Architecture Decision Records (ADRs)
- [`docs/SPEC.md`](docs/SPEC.md) & [`docs/DECISIONS.md`](docs/DECISIONS.md) — Formal Alpro 1 language specification and semantic notes

---

## Prerequisites

- **Python 3.10** or newer (required for the Python CLI & reference compiler; zero external packages needed).
- **Node.js 18+** & **npm** (required only for the Web IDE and `tests/web/`).

Verify your Python version:

```bash
python --version
```

> On Windows PowerShell, you can use `py` instead of `python`, and `npm.cmd` / `npx.cmd` if PowerShell script execution policies restrict `npm`/`npx`.

---

## How to Run

### 1. Command-Line Interface (CLI)

Run any `.pseudo` file using either the backward-compatible root shim (`pseudo.py`) or the `compiler` package module:

```bash
python pseudo.py examples/jarak.pseudo
# or
python -m compiler examples/jarak.pseudo
```

If you install the package locally in editable mode (`pip install -e .`), the `pseudo` console command from `pyproject.toml` is also available:

```bash
pseudo examples/jarak.pseudo
```

If the program requires terminal inputs (`input`), type the values and press **Enter**, or redirect input from a file:

```bash
python pseudo.py examples/jarak.pseudo < examples/jarak.in
```

### 2. Interactive Runner & AST Inspector

The `compiler.interactive_runner` module supports both JSON-streaming interactive execution and static inspection (`--inspect`) of tokens, AST, and the `kamus` symbol table without executing the program:

```bash
python -m compiler.interactive_runner --inspect examples/jarak.pseudo
```

### 3. Web IDE

To run the interactive Next.js Web IDE locally:

```bash
cd web
npm install
npm run dev
```

Open your browser at `http://localhost:3000` for the Web IDE (or `http://localhost:3000/docs` for the built-in Indonesian Alpro 1 language guide).

---

## Pseudocode Syntax Guide

All language keywords are **case-insensitive** (typically written in lowercase). Comments can be written as single-line (`// ...`) or bracketed multi-line (`{ ... }`).

### Program Skeleton

Every pseudocode program must define three main blocks: `program`, a `kamus` dictionary section, and an `algoritma` instruction block, terminated by `endprogram`:

```text
program ProgramName
kamus
    // Declarations: types, constants, and variables
algoritma
    // Program instructions and execution logic
endprogram
```

### Primitive Data Types

| Data Type | Example Literal | Description |
| :--- | :--- | :--- |
| `integer` | `10`, `-5`, `0` | Signed 64-bit integer |
| `real` | `3.14`, `-0.5` | 64-bit floating-point decimal |
| `string` | `"Hello World"` | Double-quoted text string |
| `char` | `'A'`, `'9'`, `'\n'` | Single character enclosed in single quotes |
| `boolean` | `true`, `false` | Logical boolean values |

### Declarations in the Dictionary (`kamus`)

Declarations inside the `kamus` block can appear in any order:

```text
kamus
    // 1. Variable Declarations
    x, y, total : integer
    width, height : real
    name : string
    isActive : boolean

    // 2. Constant Declarations (immutable values)
    constant PI : real = 3.1415926535
    constant MAX_LIMIT : integer <- 100

    // 3. Type Aliases
    type Number : integer

    // 4. Record / Struct Types
    type Point <
        x, y : real
    >
    type Student <
        id : integer
        name : string
        gpa : real
    >

    p1 : Point
    s1 : Student
```

### Instructions in the Algorithm (`algoritma`)

#### Value Assignment
You can use either the `=` operator or the assignment arrow `<-` (or `←`):

```text
total = 0
x <- 10
p1.x = 2.5
p1.y <- 4.0
```

#### Input and Output (`input` & `output`)
- `input(var1, var2, ...)` reads whitespace-delimited tokens (spaces, tabs, newlines) from standard input.
- `output(expr1, expr2, ...)` prints expression values separated by spaces and terminated with a newline.

```text
input(x, y)
output("Sum result:", x + y)
```

### Control Structures & Loops

#### Conditional Branching (`if ... then ... else if ... else ... endif`)
Evaluates boolean expressions:

```text
if score >= 80 then
    output("Grade: A")
else if score >= 70 then
    output("Grade: B")
else if score >= 60 then
    output("Grade: C")
else
    output("Grade: D")
endif
```

#### Counted Loops (`for`)
Iterates from a start value to an end value, inclusive. Use `to` to count up (default step `+1`) and `downto` to count down (default step `-1`). With `downto`, `step k` is the amount subtracted each round and must be positive:

```text
// Ascending loop with default step (+1)
for i = 1 to 5 do
    output(i)
endfor

// Ascending loop with custom step
for i = 0 to 10 step 2 do
    output(i)
endfor

// Descending loop with downto (9, 8, ..., 1)
for i = 9 downto 1 do
    output(i)
endfor

// Descending loop, subtracting 2 each round (10, 8, ..., 0)
for i = 10 downto 0 step 2 do
    output(i)
endfor

// Equivalent older form: negative step with `to`
for i = 10 to 1 step -1 do
    output(i)
endfor
```

#### Condition-Based Loops (`while` & `repeat-until`)
- `while <condition> do ... endwhile`: Evaluates the condition upfront; repeats **while** the condition is `true`.
- `repeat ... until <condition>`: Executes the block at least once; repeats **until** the condition becomes `true` (checked at the end).

```text
// While loop
while n > 0 do
    output(n)
    n = n - 1
endwhile

// Repeat-until loop
repeat
    count = count + 1
    output("Iteration:", count)
until count == 5
```

### Operators & Precedence

Operator precedence is evaluated from highest (1) to lowest (9):

| Level | Category | Operator | Associativity | Description |
| :---: | :--- | :--- | :---: | :--- |
| **1** | Grouping & Access | `( )`, `.`, `len()` | Left-to-Right | Parentheses priority and struct field access |
| **2** | Unary | `+`, `-`, `not` | Right-to-Left | Sign prefix and logical negation |
| **3** | Exponentiation | `^` | Right-to-Left | Power operation |
| **4** | Multiplicative & Bitwise | `*`, `/`, `div`, `mod`, `<<`, `>>`, `&` | Left-to-Right | `/` always produces `real`; `div` & `mod` require `integer` |
| **5** | Additive & Bitwise Or | `+`, `-`, `\|` | Left-to-Right | `+` also concatenates `string` operands |
| **6** | Relational Comparison | `<`, `<=`, `>`, `>=` | Left-to-Right | Returns a `boolean` result |
| **7** | Equality Comparison | `==`, `!=`, `<>` | Left-to-Right | `<>` is equivalent to `!=` |
| **8** | Logical And | `and` | Left-to-Right | Short-circuit evaluation |
| **9** | Logical Or | `or` | Left-to-Right | Short-circuit evaluation |

---

## Code Examples

### 1. Cylinder Volume Calculation (Struct & Constant)

```text
program CalculateCylinder
kamus
    constant PI : real = 3.1415926535
    type Cylinder <
        radius : real
        height : real
        volume : real
    >
    c : Cylinder
algoritma
    input(c.radius, c.height)
    c.volume = PI * (c.radius ^ 2) * c.height
    output("Cylinder volume:", c.volume)
endprogram
```

### 2. Number Sequence & Conditional Loop

```text
program NumberSequence
kamus
    limit, total, num : integer
algoritma
    input(limit)
    total = 0
    num = 1

    while num <= limit do
        if num mod 2 == 0 then
            total = total + num
        endif
        num = num + 1
    endwhile

    output("Sum of even numbers:", total)
endprogram
```

---

## Error Handling & Diagnostics

The compiler enforces strict verification at each stage, producing informative error messages with precise line and column numbers:

1. **Syntax Errors**:
   Detected during the *Lexer* or *Parser* stage when code violates grammatical rules (e.g., invalid characters, unclosed strings, or missing closing keywords like `endprogram`, `endif`, `endfor`).
2. **Semantic & Type Errors**:
   Caught by the *Semantic Checker* before execution:
   - Use of undeclared variables in `algoritma`.
   - Mutation of a `constant` (via assignment or `input`).
   - Type mismatches (e.g., assigning a `real` value directly to an `integer` variable).
   - Access to undefined struct fields.
3. **Runtime Errors**:
   Raised during execution in the *Interpreter*:
   - Division by zero (`/`, `div`, or `mod` with a `0` denominator).
   - Reading an uninitialized variable before any value has been assigned.
   - Exhausted or invalid input data stream.
   - Loop `step` parameter evaluated to `0`.

---

## Project Structure

```text
Pseudocode Compiler/
├── compiler/                         # Python 3.10+ reference compiler/interpreter package
│   ├── __init__.py                   # Exports run_source and main
│   ├── __main__.py                   # `python -m compiler` entry point
│   ├── ast_nodes.py                  # AST node dataclass definitions
│   ├── lexer.py                      # Lexical analysis & tokenization
│   ├── parser.py                     # Recursive-descent parser (AST construction)
│   ├── checker.py                    # Static semantic analysis & type validation
│   ├── interpreter.py                # Runtime engine & 64-bit integer execution
│   ├── errors.py                     # Error hierarchy & Indonesian diagnostic formatting
│   ├── cli.py                        # CLI entry logic (run_source, main)
│   └── interactive_runner.py         # JSON streaming runner & `--inspect` utility
├── pseudo.py                         # Backward-compatible root CLI shim -> compiler.cli
├── pyproject.toml                    # Python package metadata & `pseudo` console script
├── examples/                         # Shared .pseudo, .in, and .out curriculum fixtures
├── tests/
│   ├── python/                       # Python unittest suite (test_compiler.py, test_interactive_runner.py)
│   └── web/                          # Node.js web unit & SSE E2E tests (test_download_filename.mjs, e2e_web_session.mjs)
├── tools/
│   └── strukdat/                     # Archived Telkom Univ Data Structures (CDK2AAB4) quiz helper
├── docs/
│   ├── SPEC.md                       # Formal Alpro 1 language specification & EBNF
│   ├── DECISIONS.md                  # Language semantic decisions & edge cases
│   └── architecture/                 # Living architecture docs, system map, data model, glossary & ADRs
├── slides/                           # Alpro 1 lecture slide references
├── web/                              # Interactive Web IDE (Next.js 16, React 19, Tailwind CSS v4)
│   ├── app/                          # App Router pages (/, /docs) & server API routes (/api/*)
│   ├── components/                   # Sandbox IDE components (editor, tabs, terminal, trace, Go, tests)
│   └── lib/
│       └── engine/                   # TypeScript compiler, interpreter, trace, linter & Go transpiler
├── AGENTS.md                         # AI agent engineering rules & verification commands
└── CLAUDE.md                         # Claude Code entry pointing to AGENTS.md
```

---

## Automated Testing

### Python Compiler & Inspector Tests

```bash
python -m unittest discover -s tests/python -p "test_*.py" -v
```

### Web Utility & E2E Tests

Run the standalone filename helper tests:

```bash
node --test tests/web/test_download_filename.mjs
```

With the Web IDE running on `http://localhost:3000`, run the interactive SSE session E2E test:

```bash
node tests/web/e2e_web_session.mjs
```

### Web Type-Check, Lint & Production Build

```bash
cd web
npx tsc --noEmit
npm run lint
npm run build
```
