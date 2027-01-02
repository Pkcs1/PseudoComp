<div align="center">

# PseudoComp

**Write pseudocode. Run it. Trace it. Learn from it.**

A pseudocode compiler, interpreter and learning platform: a zero-dependency Python engine
and an interactive web app with a sandbox IDE, step-by-step trace table, practice problems,
and a Go transpiler.

![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?logo=python&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)

[Features](#-features) · [Quick start](#-quick-start) · [Language guide](#-language-guide) · [Math Syntax](#-math-syntax) · [How it works](#-how-it-works) · [Testing](#-testing)

</div>

---

## ✨ Features

| | |
| :--- | :--- |
| **Sandbox IDE** | Multi-tab editor with syntax highlighting, indent guides, IntelliSense, inline error diagnostics, a live terminal, and a built-in test-case runner. |
| **Trace table** | Step through a program and watch every variable change, line by line. |
| **Practice & judge** | A bank of 140+ problems with automatic judging against test cases. |
| **Math Syntax** | 64 exercises in 8 sets that teach typing formulas in STACK syntax, with a live formula preview, specific error messages and a timed exam mix. |
| **Courses & roadmap** | Structured lessons with quizzes, plus an interactive topic roadmap that tracks your progress. |
| **Go transpiler** | Convert any pseudocode program into runnable Go (`package main`). |
| **Two engines, one behavior** | A pure-Python reference compiler and a TypeScript engine for the browser, kept in lockstep by shared fixtures. |
| **Bilingual UI** | Full English and Indonesian interface, light and dark themes. |
| **Local-first** | Progress and drafts live in your browser. No account, no backend database. |

---

## 🚀 Quick start

### Requirements

- **Python 3.10+** for the command-line compiler (standard library only, nothing to install)
- **Node.js 18+** and **npm** for the web app

### Run the web app

```bash
cd web
npm install
npm run dev
```

Open <http://localhost:3000>.

### Run a program from the command line

```bash
python pseudo.py examples/jarak.pseudo
# or
python -m compiler examples/jarak.pseudo
```

Feed input from a file:

```bash
python pseudo.py examples/jarak.pseudo < examples/jarak.in
```

Inspect tokens, the AST and the symbol table without running anything:

```bash
python -m compiler.interactive_runner --inspect examples/jarak.pseudo
```

> On Windows PowerShell use `py` instead of `python`, and `npm.cmd` / `npx.cmd` if script execution is restricted.

Optional: `pip install -e .` adds a `pseudo` command.

---

## 📖 Language guide

Keywords must be lowercase. Comments use `// ...` or `{ ... }`.

### Program skeleton

```text
program Hello
kamus
    // declarations: variables, constants, types
algoritma
    // instructions
endprogram
```

`kamus` ("dictionary") holds declarations; `algoritma` holds the logic.

### Types

| Type | Example | Notes |
| :--- | :--- | :--- |
| `integer` | `10`, `-5` | Signed 64-bit, wraps on overflow like Go `int64` |
| `real` | `3.14` | 64-bit float |
| `string` | `"hello"` | Double-quoted |
| `char` | `'A'` | Single character |
| `boolean` | `true`, `false` | |

### Declarations

```text
kamus
    x, y, total : integer
    name : string
    constant PI : real = 3.1415926535
    type Point <
        x, y : real
    >
    p : Point
```

### Statements

```text
total = 0              // assignment with = ...
x <- 10                // ... or with <- (also ←)
input(x, y)            // read whitespace-separated values
output("Sum:", x + y)  // print, space-separated

if score >= 80 then
    output("A")
else if score >= 70 then
    output("B")
else
    output("C")
endif

for i = 1 to 5 do            // also: downto, and optional step
    output(i)
endfor

while n > 0 do
    n = n - 1
endwhile

repeat
    count = count + 1
until count == 5
```

### Operator precedence (highest to lowest)

| Level | Operators |
| :---: | :--- |
| 1 | `( )`  `.`  `len()` |
| 2 | unary `+` `-` `not` |
| 3 | `^` |
| 4 | `*` `/` `div` `mod` `<<` `>>` `&` |
| 5 | `+` `-` `\|` |
| 6 | `<` `<=` `>` `>=` |
| 7 | `==` `!=` `<>` |
| 8 | `and` |
| 9 | `or` |

### Example

```text
program Cylinder
kamus
    constant PI : real = 3.1415926535
    type Tube <
        radius, height, volume : real
    >
    t : Tube
algoritma
    input(t.radius, t.height)
    t.volume = PI * (t.radius ^ 2) * t.height
    output("Volume:", t.volume)
endprogram
```

---

## 🧮 Math Syntax

Online math quizzes built on STACK expect answers typed as plain text, such as `(x + 1)/(x - 2)`. The Math Syntax track, on the **Practice** page, teaches that notation. A matching reference is in the **Math Syntax** tab of the docs page.

| Write | Instead of | Why |
| :--- | :--- | :--- |
| `2*x` | `2x` | Multiplication is never implied |
| `x*(x + 1)` | `x(x + 1)` | Without `*`, it reads as a function call |
| `x^(1/2)` | `x^1/2` | Brackets keep the whole fraction in the power |
| `sin(x)^2` | `sin^2(x)` | The power goes after the function call |

- **Sets:** multiplication and brackets, fractions and powers, roots and absolute value, constants and logs, trigonometry, antiderivatives, definite integrals, and a timed exam mix.
- **Exercise types:** type a displayed formula, fix a broken answer, or solve a problem.
- **Checking:** equivalent forms are accepted where the exercise allows it, and common mistakes such as a missing `+ C` get their own message.

The checker runs in the browser and is separate from the pseudocode engine. It is a practice tool, not the STACK grader itself.

---

## 🧠 How it works

Source code flows through four stages. Each one exists twice: in Python (`compiler/`) and in TypeScript (`web/lib/engine/`).

```text
 source (.pseudo)
        │
        ▼
 ┌─────────────┐   tokens, line/column, quote and arrow normalization
 │ 1. Lexer    │
 └──────┬──────┘
        ▼
 ┌─────────────┐   recursive descent, 9 precedence levels → AST
 │ 2. Parser   │
 └──────┬──────┘
        ▼
 ┌─────────────┐   declarations, types, constants, struct rules
 │ 3. Checker  │
 └──────┬──────┘
        ▼
 ┌─────────────┐   execution, I/O, int64 wrap-around, step trace
 │ 4. Runtime  │
 └──────┬──────┘
        ▼
     output
```

**Diagnostics** carry exact line and column numbers:

- **Syntax**: invalid characters, unclosed strings, missing `endif` / `endfor` / `endprogram`
- **Semantic**: undeclared variables, assigning to a `constant`, type mismatches, unknown struct fields
- **Runtime**: division by zero, reading an uninitialized variable, exhausted input, zero `step`

---

## 🗂 Project structure

```text
.
├── compiler/        Python reference compiler and interpreter (stdlib only)
├── pseudo.py        Thin CLI shim → compiler.cli
├── examples/        Shared .pseudo / .in / .out fixtures
├── tests/
│   ├── python/      unittest suite
│   └── web/         Node tests and SSE end-to-end test
├── scripts/         Curriculum build scripts
└── web/             Next.js 16 · React 19 · Tailwind CSS v4
    ├── app/         Pages and API routes
    ├── components/  Sandbox, trace, practice, courses, roadmap, shell
    └── lib/
        ├── engine/       TypeScript compiler, interpreter, linter, Go transpiler
        └── math-syntax/  Math parser, answer checker, formula preview, exercise sets
```

The engine in `web/lib/engine/` has no React, Next.js or Node-only imports, so the same code runs in the browser and in API routes.

---

## 🧪 Testing

```bash
# Python compiler and inspector
python -m unittest discover -s tests/python -p "test_*.py" -v

# Web helpers
node --test tests/web/test_download_filename.mjs

# Math Syntax parser, checker and exercise content (needs Node.js 22.15+)
node --test tests/web/test_math_syntax.mjs tests/web/test_math_content.mjs

# Web type-check, lint, production build
cd web
npx tsc --noEmit
npm run lint
npm run build

# End-to-end (with the web app running on :3000)
node tests/web/e2e_web_session.mjs
```

Both engines are checked against the same fixtures in `examples/`, so a language change must land in `compiler/` and `web/lib/engine/` together.
