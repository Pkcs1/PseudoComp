import type { CourseTrack, FlashQuizQuestion } from "./types";

export const COURSE_TRACKS_EN: CourseTrack[] = [
  {
    slug: "dasar-alpro-1",
    title: "Algorithms & Pseudocode for Beginners",
    level: "Pemula",
    accent: "emerald",
    weeksLabel: "Weeks 1–5",
    hoursLabel: "6 Hours",
    description:
      "Program-kamus-algoritma structure, algorithmic thinking exercises (ALG-01..04), integer/real/boolean/char/string primitive types, assignment <-, div/mod vs /, and basic input/output.",
    lessons: [
      {
        slug: "anatomi-program-kamus",
        chapterTitle: "Chapter 1 · Structure & Kamus",
        code: "1.1",
        title: "Algorithmic Thinking (ALG-01..04) & Program Anatomy",
        durationMin: 10,
        weekLabel: "Week 1",
        specBadge: "docs/SPEC.md · Required Skeleton",
        summary:
          "Distinguish learning to program from learning a programming language, solve 4 everyday algorithmic exercises (ALG-01..04), and master the three mandatory sections of Alpro 1 pseudocode.",
        sections: [
          {
            heading: "Computer Model & Essence of an Algorithm",
            bodyMd:
              "A computer model consists of **input** devices, **memory/RAM**, a **processor**, and **output** devices. An **algorithm** is a sequential list of instructions with a clear name, composed of basic actions understood by the executor, producing a **net effect** (a difference between the final state and the initial state). Learning to program means training problem-solving strategy — not merely memorizing language syntax.",
          },
          {
            heading: "Code-Free Algorithmic Thinking Exercises (ALG-01 to ALG-04)",
            bodyMd: [
              "Four Week 1 introductory problems train logic before touching code:",
              "- **ALG-01 — Wardrobe (Sequential):** Measure length (`p`), width (`l`), and height (`t`), compute `volume = p * l * t`, then record the result.",
              "- **ALG-02 — Making Coffee (Conditional Loop / While):** *While sugar is not empty **and** coffee is not empty*: take a cup, add 1 spoon of coffee, 1 spoon of sugar, pour hot water, then stir. The stopping condition is checked **before** making the next cup.",
              "- **ALG-03 — Sorted Balls (Swapping / Swap):** Place 3 balls in positions 1, 2, 3. Compare and swap (1,2), then (2,3), then (1,2) again using one temporary slot (`temp`) so they are sorted in ascending order.",
              "- **ALG-04 — Heaviest Ball (Maximum Pattern):** Weigh ball 1 vs 2 and keep the heavier one as `kandidat`. Compare `kandidat` with ball 3, then ball 4 (3 weighings in total).",
            ].join("\n"),
          },
          {
            heading: "Three Mandatory Sections of Alpro 1 Pseudocode Notation",
            bodyMd:
              "Every Alpro 1 program must have a **Header** (`program Nama`), a **Dictionary** (`kamus` — declaring all variables, constants, and types), and an **Algorithm** (`algoritma` ... `endprogram`). All keywords must be lowercase. Comments use `//` or `{ ... }` (compiler note: `/* ... */` is not supported).",
          },
        ],
        exampleFile: "anatomi_jarak.pseudo",
        exampleCode: [
          "program JarakTempuh",
          "kamus",
          "    posisi0, kecepatan, waktu, posisi : integer",
          "algoritma",
          "    posisi0 <- 3",
          "    kecepatan <- 4",
          "    waktu <- 5",
          "    posisi <- posisi0 + kecepatan * waktu",
          "    output(posisi)",
          "endprogram",
          "",
        ].join("\n"),
        exampleOutput: "23",
        goNote:
          "In Go, the `program`/`kamus`/`algoritma` blocks map to `package main`, `func main()`, and `var` declarations.",
        kamusNote:
          "All variable names must be declared in `kamus`, start with a letter, and contain no spaces (e.g. `posisi0`, `rerata_nilai`).",
        quiz: {
          id: "q-dasar-1-1",
          prompt:
            "In ALG-02 (Making Coffee until sugar or coffee runs out), when is the best time to check ingredient availability?",
          options: [
            "After finishing pouring hot water into the cup",
            "Before taking a cup and making the next coffee (while pattern)",
            "Only once at the end after 10 cups have been made",
            "No check is needed because hot water is always available",
          ],
          correctIndex: 1,
          explanation:
            "If sugar or coffee is already empty from the start, no cup should be made. Checking the condition up front is the essence of a while loop.",
        },
      },
      {
        slug: "tipe-primitif-assignment",
        chapterTitle: "Chapter 1 · Structure & Kamus",
        code: "1.2",
        title: "Primitive Types, UNINITIALIZED & Swap Pattern",
        durationMin: 10,
        weekLabel: "Weeks 1–2",
        specBadge: "docs/SPEC.md · 5 Primitive Types",
        summary:
          "Learn the 5 primitive data types in Alpro 1, the strict runtime UNINITIALIZED rule, the assignment operator `<-` / `=`, and how to swap variable values using a temporary variable.",
        sections: [
          {
            heading: "Five Primitive Data Types in Alpro 1",
            bodyMd: [
              "- `integer`: 64-bit whole numbers (`-45`, `0`, `1234`).",
              "- `real`: IEEE-754 64-bit floating-point numbers (`3.14`, `0.5`). An `integer` may be assigned to a `real`, but a `real` **cannot** be assigned to an `integer`.",
              "- `boolean`: pure logical values (`true` or `false`), not numbers 0/1.",
              "- `char` / `character`: a single symbol in single quotes (`'A'` = ASCII 65, `'a'` = 97; difference between uppercase and lowercase = 32).",
              "- `string`: a sequence of characters in double quotes (`\"IF-48\"`).",
            ].join("\n"),
          },
          {
            heading: "UNINITIALIZED Rule & Swap Pattern",
            bodyMd:
              "Unlike Go, which automatically assigns a *zero-value* (`0`, `false`, `\"\"`), variables declared in Alpro 1 `kamus` start as **UNINITIALIZED** until populated via `input(...)` or assignment (`<-` / `=`). Reading a variable before assigning it triggers a runtime error. To swap `a` and `b`, you must use a temporary variable `temp` because parallel assignment (`a, b = b, a`) is disallowed.",
          },
        ],
        visualCards: [
          {
            badge: "integer -> real",
            tone: "emerald",
            expression: "r <- 5",
            result: "5.0 (valid)",
            caption: "Automatic widening from integer to real is allowed.",
          },
          {
            badge: "real -> integer",
            warningBadge: "Type Error",
            tone: "amber",
            expression: "n <- 3.5",
            result: "CompileError",
            caption: "The compiler rejects implicit narrowing from real to integer.",
          },
          {
            badge: "Unassigned",
            warningBadge: "Runtime Error",
            tone: "sky",
            expression: "output(x)",
            result: "UNINITIALIZED",
            caption: "Variables must be assigned in algoritma before being read.",
          },
        ],
        exampleFile: "swap_variabel.pseudo",
        exampleCode: [
          "program TukarNilai",
          "kamus",
          "    a, b, temp : integer",
          "algoritma",
          "    a <- 10",
          "    b <- 25",
          "    temp <- a",
          "    a <- b",
          "    b <- temp",
          "    output(a, b)",
          "endprogram",
          "",
        ].join("\n"),
        exampleOutput: "25 10",
        goNote:
          "Go supports `a, b = b, a`, but Alpro 1 lab guidelines (Module 1.4) forbid parallel assignment and require a `temp` variable.",
        kamusNote:
          "The `temp` variable must have the exact same data type as the two variables being swapped.",
        quiz: {
          id: "q-dasar-1-2",
          prompt:
            "What happens if variable `x : integer` is declared in `kamus` and immediately printed with `output(x)` without ever being assigned a value?",
          options: [
            "Prints 0 automatically just like in Go",
            "Triggers an UNINITIALIZED runtime error because the variable has not been initialized",
            "Prints the text 'null'",
            "The program stops with no output and no error",
          ],
          correctIndex: 1,
          explanation:
            "Per docs/SPEC.md and Alpro 1 principles, every variable must be assigned before being read; reading an empty variable triggers an UNINITIALIZED error.",
        },
      },
      {
        slug: "konstanta-dan-io",
        chapterTitle: "Chapter 1 · Structure & Kamus",
        code: "1.3",
        title: "Constant Declarations, Token Input & Output",
        durationMin: 9,
        weekLabel: "Weeks 2 & 4",
        specBadge: "docs/SPEC.md · I/O & Constant",
        summary:
          "Use fixed constants (`constant`), read multiple values at once via `input(...)`, and format output statements with `output(...)` and string concatenation `+`.",
        sections: [
          {
            heading: "Constants in Kamus",
            bodyMd:
              "Use `constant NAMA : tipe = nilai` for fixed values such as `constant PI : real = 3.14`. Alpro 1 convention uses `UPPER_CASE`. Attempting to modify a constant inside the `algoritma` block is immediately rejected by the semantic checker before the program runs.",
          },
          {
            heading: "How input(...) and output(...) Behave",
            bodyMd:
              "`input(a, b, c)` reads input by **token** (separated by spaces or newlines). For `string`, a single `input(nama)` call reads one word without spaces. `output(e1, e2, ...)` prints arguments separated by a single space and **always ends with a newline**. The `+` operator on strings only accepts `string + string` (you cannot concatenate a string directly with a number).",
          },
        ],
        exampleFile: "lingkaran_konstanta.pseudo",
        exampleCode: [
          "program LingkaranKonstanta",
          "kamus",
          "    constant PI : real = 3.14",
          "    r : integer",
          "    luas, keliling : real",
          "algoritma",
          "    input(r)",
          "    luas <- PI * r * r",
          "    keliling <- 2 * PI * r",
          "    output(luas, keliling)",
          "endprogram",
          "",
        ].join("\n"),
        exampleInput: "1",
        exampleOutput: "3.14 6.28",
        goNote:
          "`input(a, b)` is equivalent to `fmt.Scan(&a, &b)` and `output(a, b)` to `fmt.Println(a, b)`. Constants map to `const PI float64 = 3.14`.",
        kamusNote:
          "The order of `constant`, `type`, and variable declarations inside `kamus` is flexible, as long as everything is defined before `algoritma`.",
        quiz: {
          id: "q-dasar-1-3",
          prompt:
            "What is the valid way to print a text label followed by a numeric variable `nilai : integer` in Pseudocode Compiler?",
          options: [
            'output("Nilai: " + nilai)',
            'output("Nilai:", nilai)',
            'output("Nilai: %d", nilai)',
            "print(Nilai: nilai)",
          ],
          correctIndex: 1,
          explanation:
            "The `+` operator only concatenates two `string` values. To mix text and numbers, pass them as separate arguments: `output(\"Nilai:\", nilai)`.",
        },
      },
      {
        slug: "pembagian-div-mod-vs-real",
        chapterTitle: "Chapter 2 · Operators & Expressions",
        code: "2.1",
        title: "Integer Division div & mod vs Real Division /",
        durationMin: 11,
        weekLabel: "Week 2",
        specBadge: "docs/DECISIONS.md · Go int64 Parity",
        summary:
          "Understand the crucial difference between integer division (`div`), remainder (`mod`) truncating toward zero like Go, and floating-point division `/` which always returns `real`.",
        sections: [
          {
            heading: "Truncate Toward Zero (Identical to Go int64)",
            bodyMd:
              "The `div` and `mod` operators only apply to two `integer` operands. The result of `a div b` is **truncated** toward zero — not floored downward like Python's `//`. Consequently, `-7 div 2` evaluates to `-3` (not `-4`), and the remainder follows the dividend's sign: `-7 mod 2 = -1`, satisfying the identity `dividend = (dividend div divisor) * divisor + (dividend mod divisor)`.",
          },
          {
            heading: "The / Operator Always Returns real",
            bodyMd:
              "In Alpro 1 pseudocode (and this project's compiler), `a / b` **always** produces a `real` (IEEE-754 float64) even when both operands are `integer` (`7 / 2 = 3.5`). This differs from Go, where `7 / 2` on two `int` values yields `3`! The classic digit-extraction pattern always uses `x mod 10` (ones digit) and `x div 10` (drop ones digit).",
          },
        ],
        visualCards: [
          {
            badge: "integer (int64)",
            tone: "emerald",
            expression: "7 div 2",
            result: "3",
            caption: "Positive integer quotient — remainder 1 is obtained via 7 mod 2 = 1.",
          },
          {
            badge: "integer (trunc -> 0)",
            warningBadge: "Common Trap",
            tone: "amber",
            expression: "-7 div 2",
            result: "-3",
            caption: "Truncated toward zero (not -4), matching Go's int64 division.",
          },
          {
            badge: "real (float64)",
            tone: "sky",
            expression: "7 / 2",
            result: "3.5",
            caption: "The / operator always yields a real decimal even with two integers.",
          },
        ],
        exampleFile: "uji_pembagian.pseudo",
        exampleCode: [
          "program UjiPembagian",
          "kamus",
          "    a, b, qPos, qNeg : integer",
          "    r : real",
          "algoritma",
          "    a <- 7",
          "    b <- 2",
          "    qPos <- a div b",
          "    qNeg <- (-a) div b",
          "    r <- a / b",
          "    output(qPos, qNeg, r)",
          "endprogram",
          "",
        ].join("\n"),
        exampleOutput: "3 -3 3.5",
        goNote: "Go: `int64(-7) / int64(2) == -3` and `float64(7) / float64(2) == 3.5`.",
        kamusNote:
          "A variable receiving the result of `/` must be typed `real`. Storing `7 / 2` into an `integer` is rejected with a Kamus type error.",
        quiz: {
          id: "q-dasar-2-1",
          prompt:
            "What is the value and data type of the expression `-9 div 4` in Alpro 1 Pseudocode?",
          options: [
            "-3 (integer, floor rounded downward)",
            "-2 (integer, truncated toward zero)",
            "-2.25 (real, floating-point quotient)",
            "Compile error (div is only for positive numbers)",
          ],
          correctIndex: 1,
          explanation:
            "Per docs/DECISIONS.md, -9 / 4 = -2.25, which truncates toward zero to -2 of type integer. Its remainder matches the dividend's sign: -9 mod 4 = -1.",
        },
      },
      {
        slug: "presedensi-operator-boolean",
        chapterTitle: "Chapter 2 · Operators & Expressions",
        code: "2.2",
        title: "9-Level Precedence, Boolean Logic & Strings",
        durationMin: 11,
        weekLabel: "Week 3",
        specBadge: "docs/SPEC.md · 9-Level Precedence",
        summary:
          "Master the 9-level operator evaluation order (`-2 ^ 2 = -4`, `not 3 == 4 = true`), write direct boolean expressions without `if`, and use string `+` and `len(s)`.",
        sections: [
          {
            heading: "9-Level Precedence Table (Highest to Lowest)",
            bodyMd: [
              "1. `( )`, `len(s)`, field access `.`",
              "2. `^` (exponentiation, right-associative: `2 ^ 3 ^ 2 = 512`)",
              "3. unary `+`, `-` (so `-2 ^ 2 = -(2 ^ 2) = -4`!)",
              "4. `*`, `/`, `div`, `mod`, `<<`, `>>`, `&`",
              "5. `+`, `-`, `|`",
              "6. `<`, `<=`, `>`, `>=`, `==`, `!=`, `<>` (non-associative comparisons)",
              "7. `not` (lower than comparisons, so `not a == b` means `not (a == b)`)",
              "8. `and` (short-circuit)",
              "9. `or` (short-circuit)",
            ].join("\n"),
          },
          {
            heading: "Direct Boolean Expressions & Strings",
            bodyMd:
              "Comparison and logical expressions already evaluate to `boolean`, so write `status <- bilangan >= 0` directly instead of `if ... then status <- true else status <- false endif`. For strings, `s1 + s2` concatenates text and `len(s)` returns its character count as an `integer`.",
          },
        ],
        visualCards: [
          {
            badge: "Power > Unary",
            warningBadge: "Often Missed",
            tone: "amber",
            expression: "-2 ^ 2",
            result: "-4",
            caption: "Level-2 exponentiation runs before level-3 unary minus.",
          },
          {
            badge: "Compare > not",
            tone: "emerald",
            expression: "not 3 == 4",
            result: "true",
            caption: "Parsed as not (3 == 4) per the Week 3 precedence table.",
          },
          {
            badge: "and > or",
            tone: "sky",
            expression: "true or false and false",
            result: "true",
            caption: "and (level 8) binds tighter than or (level 9).",
          },
        ],
        exampleFile: "uji_boolean_string.pseudo",
        exampleCode: [
          "program UjiBooleanString",
          "kamus",
          "    tahun : integer",
          "    kabisat : boolean",
          "    kata : string",
          "algoritma",
          "    tahun <- 2024",
          "    kabisat <- (tahun mod 400 == 0) or (tahun mod 4 == 0 and tahun mod 100 != 0)",
          '    kata <- "Alpro" + "1"',
          "    output(kabisat, kata, len(kata))",
          "endprogram",
          "",
        ].join("\n"),
        exampleOutput: "true Alpro1 6",
        goNote:
          "Go logical operators: `&&` (`and`), `||` (`or`), `!` (`not`). Watch out: in Go `^` is bitwise XOR, whereas in pseudocode `^` is exponentiation!",
        kamusNote:
          "Conditions in `if`, `while`, and `until` must be strictly `boolean` — integers are never implicitly treated as booleans.",
        quiz: {
          id: "q-dasar-2-2",
          prompt:
            "According to the Alpro 1 9-level precedence table (Week 3), what are the values of `-2 ^ 2` and `not 3 == 4`?",
          options: [
            "4 and false",
            "-4 and true",
            "-4 and type error",
            "4 and true",
          ],
          correctIndex: 1,
          explanation:
            "Exponentiation `^` (level 2) is evaluated before unary `-` (level 3) -> `-(2^2) = -4`. Comparison `==` (level 6) binds tighter than `not` (level 7) -> `not (3 == 4) = true`.",
        },
      },
    ],
  },
  {
    slug: "percabangan-perulangan",
    title: "Structured Branching & Looping Logic",
    level: "Menengah",
    accent: "cobalt",
    weeksLabel: "Weeks 5–15",
    hoursLabel: "9 Hours",
    description:
      "if/else if/nested branching, tiered range validation, for to/downto/step loops, sentinel while loops, repeat-until, and control-flow composition & sequential processing.",
    lessons: [
      {
        slug: "percabangan-if-else-if",
        chapterTitle: "Chapter 1 · Branching",
        code: "1.1",
        title: "if / else if / else Branching & Separate-If Pitfall",
        durationMin: 10,
        weekLabel: "Weeks 9–10",
        specBadge: "docs/SPEC.md · If-Else If",
        summary:
          "Select exactly one execution branch with an `if / else if / else / endif` chain and avoid the classic overwrite bug caused by multiple standalone `if` blocks.",
        sections: [
          {
            heading: "One Exclusive Chain vs Multiple Separate Ifs",
            bodyMd:
              "In an `if ... then ... else if ... then ... else ... endif` chain, conditions are evaluated from **top to bottom** and stop at the first branch that evaluates to `true`. Conversely, a series of standalone `if` statements evaluates **all of them**, allowing the final value to be overwritten (see problem `IF-19` NAM to NMK).",
          },
          {
            heading: "Compiler Syntax Rules",
            bodyMd:
              "Write **two words** `else if` (not a single word `elseif` as in some printed slides). Always close the block with `endif`. For Module 11 lab problems using `switch-case` / `depend on`, the official equivalent in this compiler is an `else if` chain.",
          },
        ],
        exampleFile: "predikat_tak.pseudo",
        exampleCode: [
          "program PredikatTAK",
          "kamus",
          "    tak : real",
          "    predikat : string",
          "algoritma",
          "    input(tak)",
          "    if tak >= 3.5 then",
          '        predikat <- "Sangat Memuaskan"',
          "    else if tak >= 2.5 then",
          '        predikat <- "Memuaskan"',
          "    else",
          '        predikat <- "Cukup"',
          "    endif",
          "    output(predikat)",
          "endprogram",
          "",
        ].join("\n"),
        exampleInput: "3.75",
        exampleOutput: "Sangat Memuaskan",
        goNote:
          "The `if / else if / else` structure maps 1-to-1 directly to Go's `if ... { } else if ... { } else { }`.",
        kamusNote:
          "If `predikat` is only assigned inside `if` branches, make sure an `else` branch exists so it cannot remain `UNINITIALIZED` at `output(predikat)`.",
        quiz: {
          id: "q-ctrl-1-1",
          prompt:
            "Why is writing three separate `if` blocks (`if nilai >= 80 ... endif`, `if nilai >= 60 ... endif`) wrong for letter-grade conversion?",
          options: [
            "Because the compiler only permits one `if` block per program",
            "Because every true condition executes in sequence, causing a score of 85 to be overwritten with B/C",
            "Because separate `if` blocks cannot use the `>=` operator",
            "Because `endif` may only be used together with `else`",
          ],
          correctIndex: 1,
          explanation:
            "With separate `if` statements, 85 satisfies `>= 80` and then also satisfies `>= 60`, overwriting the grade variable. Use `else if` instead.",
        },
      },
      {
        slug: "validasi-rentang-nested-if",
        chapterTitle: "Chapter 1 · Branching",
        code: "1.2",
        title: "Nested If, Range Validation & Case Analysis",
        durationMin: 12,
        weekLabel: "Weeks 10–11 & 15",
        specBadge: "CAK1BAB3 · Modules 10–11",
        summary:
          "Build nested conditionals (*nested if*) and safe upper/lower bound checks for triangle classification, tiered tariffs, and time validation.",
        sections: [
          {
            heading: "Validation Order: Check Invalid Cases First",
            bodyMd:
              "For problems like triangle classification (`IF-35`) or water pH suitability (`IF-20`), always check invalid conditions first (e.g. `a <= 0 or b <= 0 or c <= 0` or the triangle inequality `a + b <= c`). Once past the initial *guard*, the remaining branches become much cleaner and free of overlapping conditions.",
          },
          {
            heading: "Tracing Nested Conditionals",
            bodyMd:
              "When tracing a *nested if* (like the Week 10 slide example: check positive/negative on the outside, then even/odd on the inside), make sure every `if` matches its own `endif` and use 4-space indentation so execution flow is easy to trace on written exams.",
          },
        ],
        exampleFile: "nested_positif_genap.pseudo",
        exampleCode: [
          "program CekPositifGenap",
          "kamus",
          "    val : integer",
          "algoritma",
          "    input(val)",
          "    if val >= 0 then",
          '        output("Positive")',
          "        if val mod 2 == 0 then",
          '            output("Even")',
          "        else",
          '            output("Odd")',
          "        endif",
          "    else",
          '        output("Negative")',
          "    endif",
          "endprogram",
          "",
        ].join("\n"),
        exampleInput: "11",
        exampleOutput: "Positive\nOdd",
        goNote:
          "Lab rules forbid *fallthrough*; every branch must terminate cleanly at the end of its block.",
        kamusNote:
          "Avoid redundant expressions like `if valid == true then`; simply write `if valid then` or `if not valid then`.",
        quiz: {
          id: "q-ctrl-1-2",
          prompt:
            "In the `CekPositifGenap` program above, what output is produced when `val = 0`?",
          options: [
            "Negative",
            "Positive then Odd",
            "Positive then Even",
            "No output",
          ],
          correctIndex: 2,
          explanation:
            "Because `0 >= 0` is `true` and `0 mod 2 == 0` is `true`, the program prints `Positive` followed by `Even`.",
        },
      },
      {
        slug: "for-loop-akumulator",
        chapterTitle: "Chapter 2 · Counted Loops",
        code: "2.1",
        title: "For-Loop (to, downto, step) & Accumulator Pattern",
        durationMin: 11,
        weekLabel: "Weeks 5–6",
        specBadge: "docs/SPEC.md · For Loop",
        summary:
          "Use counted loops when the iteration count is known up front, along with the accumulator pattern, `downto`/`step`, and variable resets inside nested loops.",
        sections: [
          {
            heading: "Three Components of a For-Loop",
            bodyMd:
              "The standard form `for i <- a to b do ... endfor` runs the loop body from `a` through `b` inclusive (`i <= b`). If `a > b` initially, the loop body runs **0 times**. The compiler also supports `downto` (counting down) and `step k` (positive stride `k > 0`).",
          },
          {
            heading: "Accumulator Pattern & Nested Loop Resets",
            bodyMd:
              "The most common pattern: initialize `total <- 0` (for sums) or `hasil <- 1` (for factorials/products) **before** the loop starts. Inside nested loops (e.g. summing steps per day across 7 days), the per-row accumulator must be **reset** at the start of every outer iteration.",
          },
        ],
        exampleFile: "for_akumulator.pseudo",
        exampleCode: [
          "program JumlahGenapStep",
          "kamus",
          "    n, i, total : integer",
          "algoritma",
          "    input(n)",
          "    total <- 0",
          "    for i <- 2 to n step 2 do",
          "        total <- total + i",
          "    endfor",
          "    output(total)",
          "endprogram",
          "",
        ].join("\n"),
        exampleInput: "10",
        exampleOutput: "30",
        goNote:
          "`for i <- a to b do` maps to `for i = a; i <= b; i++ { }`; `downto` maps to `i >= b; i--`.",
        kamusNote:
          "The iterator variable `i` must be declared as `integer` in `kamus` — unlike `for i := 1; ...` in Go.",
        quiz: {
          id: "q-ctrl-2-1",
          prompt:
            "How many times does the body of `for i <- 5 to 1 do output(i) endfor` execute?",
          options: [
            "5 times (counting down from 5 to 1)",
            "1 time (only i = 5)",
            "0 times (because start bound 5 > end bound 1 in `to` mode)",
            "Infinitely (infinite loop)",
          ],
          correctIndex: 2,
          explanation:
            "`to` mode always counts upward (`i <= b`). Since `5 <= 1` is immediately `false`, the body never executes. Use `downto` to count downward.",
        },
      },
      {
        slug: "while-sentinel-loop",
        chapterTitle: "Chapter 3 · Conditional Loops",
        code: "3.1",
        title: "While-Loop, Sentinel/Marker Pattern & Digit Loop",
        durationMin: 12,
        weekLabel: "Weeks 11–12 & 16",
        specBadge: "MATERI.md · Ch. 9 & 11",
        summary:
          "Handle an unknown number of iterations with `while ... do ... endwhile`, read data streams up to a marker without processing the marker itself, and apply the digit loop scheme.",
        sections: [
          {
            heading: "Reading Input with a Sentinel / Marker",
            bodyMd:
              "The #1 exam mistake: putting `input(x)` only at the top of the `while` body, causing the sentinel value (e.g. `9999` or an odd number) to be added into the sum! The right pattern: do the **first** `input(x)` **outside the loop**, process `x` inside the loop, then do the **next** `input(x)` **at the bottom of the loop body**.",
          },
          {
            heading: "Empty Data Case & Maximum Initialization",
            bodyMd:
              "If the very first datum can already be `MARKER`, guard it with `if dat == MARKER then ... else ... endif`. When finding a maximum/minimum, never start with `max <- 0` (it fails for negative temperatures!); initialize `max <- dat` from the first valid element.",
          },
        ],
        exampleFile: "while_sentinel_rata.pseudo",
        exampleCode: [
          "program RerataMarker",
          "kamus",
          "    constant MARKER : integer = 9999",
          "    x, total, cacah : integer",
          "algoritma",
          "    total <- 0",
          "    cacah <- 0",
          "    input(x)",
          "    while x != MARKER do",
          "        total <- total + x",
          "        cacah <- cacah + 1",
          "        input(x)",
          "    endwhile",
          "    if cacah > 0 then",
          "        output(total / cacah)",
          "    else",
          '        output("kosong")',
          "    endif",
          "endprogram",
          "",
        ].join("\n"),
        exampleInput: "10 20 30 9999",
        exampleOutput: "20",
        goNote:
          "Go has no `while` keyword; `while x != MARKER do` is written directly as `for x != MARKER { }`.",
        kamusNote:
          "Follow the single-entry, single-exit rule: never use `break`/`continue`; control loop termination solely through the `while` condition.",
        quiz: {
          id: "q-ctrl-3-1",
          prompt:
            "Where should `input(x)` be placed in the `while x != MARKER do` pattern so `MARKER` is never included in the calculation?",
          options: [
            "Only once on the first line inside the while body",
            "Once before `while`, and once again at the end of the `while` body",
            "Twice in a row before `while`",
            "After `endwhile`",
          ],
          correctIndex: 1,
          explanation:
            "A priming read before `while` lets the condition inspect the first element immediately, and `input(x)` at the end of the body stops the loop before `MARKER` is processed.",
        },
      },
      {
        slug: "repeat-until-komposisi",
        chapterTitle: "Chapter 3 · Conditional Loops",
        code: "3.2",
        title: "Repeat-Until vs While & Control-Flow Composition",
        durationMin: 12,
        weekLabel: "Weeks 12–14",
        specBadge: "MATERI.md · Ch. 9–10",
        summary:
          "Distinguish continuation conditions (`while`) from termination conditions (`repeat ... until`), and compose `if` inside loops as well as *nested loops*.",
        sections: [
          {
            heading: "Stop Condition = Negation of Continue Condition",
            bodyMd:
              "`while kondisi do` runs **0..N times** while `kondisi` is `true`. In contrast, `repeat ... until kondisi` runs **at least once (1..N)** and stops when `kondisi` becomes `true`. Thus `while k` corresponds to `repeat ... until not k` (aside from the guaranteed first iteration).",
          },
          {
            heading: "Control-Flow Composition",
            bodyMd:
              "Real problems combine control structures: `if` inside `for` (finding factors/primes), `while` digit loops (`d <- x mod 10`, `x <- x div 10`), and *nested for-loops* for matrix patterns. Decide the outer control structure (rows) first, then design the inner body (columns).",
          },
        ],
        visualCards: [
          {
            badge: "while (0..N)",
            tone: "sky",
            expression: "while x <= 0 do",
            result: "Continue Condition",
            caption: "Checked at the top; can run 0 times if initially false.",
          },
          {
            badge: "repeat-until (1..N)",
            tone: "emerald",
            expression: "repeat ... until x > 0",
            result: "Stop Condition",
            caption: "Checked at the bottom; body always executes at least once.",
          },
          {
            badge: "Logical Relation",
            warningBadge: "Negation",
            tone: "amber",
            expression: "while k  <=>  until not k",
            result: "Inverted",
            caption: "Common mistake: copying a while condition straight into until.",
          },
        ],
        exampleFile: "repeat_validasi_positif.pseudo",
        exampleCode: [
          "program MintaPositif",
          "kamus",
          "    x, percobaan : integer",
          "algoritma",
          "    percobaan <- 0",
          "    repeat",
          "        input(x)",
          "        percobaan <- percobaan + 1",
          "    until x > 0",
          "    output(x, percobaan)",
          "endprogram",
          "",
        ].join("\n"),
        exampleInput: "-3 0 7",
        exampleOutput: "7 3",
        goNote:
          "In Go, `repeat ... until cond` is emulated with `for selesai := false; !selesai; { ...; selesai = cond }`.",
        kamusNote:
          "Make sure every iteration updates a variable tested in `until` so the loop is guaranteed to terminate.",
        quiz: {
          id: "q-ctrl-3-2",
          prompt:
            "You want to rewrite `while iterasi != n do ... endwhile` as `repeat ... until ...` (for `n >= 1`). Which `until` condition is correct?",
          options: [
            "until iterasi != n",
            "until iterasi == n",
            "until iterasi < n",
            "until n == 0",
          ],
          correctIndex: 1,
          explanation:
            "`until` requires a stopping condition, which is the negation of the continue condition `iterasi != n`, yielding `until iterasi == n`.",
        },
      },
    ],
  },
  {
    slug: "struct-tipe-data",
    title: "Composite Types: Structs, Aliases & Data Design",
    level: "Lanjutan",
    accent: "amber",
    weeksLabel: "Weeks 4 & 12–15",
    hoursLabel: "7 Hours",
    description:
      "Constant declarations, type aliases, composite record types type Nama < field : tipe >, dot field access (mhs.ipk), nested structs, and deep-copy semantics.",
    lessons: [
      {
        slug: "alias-tipe-konstanta",
        chapterTitle: "Chapter 1 · Aliases & Constants",
        code: "1.1",
        title: "Type Aliases & Managing Constants in Kamus",
        durationMin: 9,
        weekLabel: "Week 4",
        specBadge: "docs/SPEC.md · Type Alias",
        summary:
          "Give meaningful domain names to primitive types using `type alias` and lock fixed parameters with `constant`.",
        sections: [
          {
            heading: "Why Use Type Aliases?",
            bodyMd:
              "Declaring `type bilangan : integer` or `type rupiah : integer` makes `kamus` more expressive without changing the underlying representation. Variables of an alias type still support every operation of the original type (`+`, `-`, `div`, `mod`, comparisons).",
          },
          {
            heading: "Constant Discipline",
            bodyMd:
              "Use `constant` for conversion factors or standard rates (`constant PAJAK : real = 0.11`). The Alpro 1 semantic checker verifies that a constant never appears on the left side of `<-` or inside `input(...)`.",
          },
        ],
        exampleFile: "alias_harga.pseudo",
        exampleCode: [
          "program HitungPajak",
          "kamus",
          "    type rupiah : integer",
          "    constant PAJAK : real = 0.1",
          "    harga : rupiah",
          "    total : real",
          "algoritma",
          "    input(harga)",
          "    total <- harga + harga * PAJAK",
          "    output(total)",
          "endprogram",
          "",
        ].join("\n"),
        exampleInput: "50000",
        exampleOutput: "55000",
        goNote:
          "Pseudocode `type bilangan : integer` maps to Go `type bilangan = int64` (alias) or `type bilangan int64`.",
        kamusNote:
          "Remember the distinction: `rupiah` is a **type name**, not a variable! You still must declare `harga : rupiah`.",
        quiz: {
          id: "q-struct-1-1",
          prompt:
            "Which `type alias` declaration is valid inside an Alpro 1 `kamus` block?",
          options: [
            "alias bilangan = integer",
            "type bilangan : integer",
            "var bilangan as integer",
            "typedef integer bilangan",
          ],
          correctIndex: 1,
          explanation:
            "The official Alpro 1 syntax (Week 4 & docs/SPEC.md) for a type alias is `type <new_name> : <base_type>`.",
        },
      },
      {
        slug: "record-struct-field",
        chapterTitle: "Chapter 2 · Composite Record Types",
        code: "2.1",
        title: "Struct Composite Type < ... > & Dot Field Access",
        durationMin: 12,
        weekLabel: "Week 4",
        specBadge: "docs/SPEC.md · Struct Record",
        summary:
          "Group related fields into a single record type `type Nama < ... >`, read input directly into fields, and construct nested structs.",
        sections: [
          {
            heading: "Alpro 1 Record / Struct Syntax",
            bodyMd:
              "A record groups related data together (e.g. `Tabung`, `Date`, `PersegiPanjang`). Definitions use angle brackets `< ... >`, and each field is accessed via the dot operator `.` (e.g. `tbg.r`, `tgl.tahun`). Fields inside a struct can be primitive types or other struct types (nested structs).",
          },
          {
            heading: "A Type Is Not a Variable",
            bodyMd:
              "The most common beginner mistake is writing `input(Tabung.r)` directly. `Tabung` is only a blueprint (*type*); you must declare a variable of that type in `kamus` first (`tbg : Tabung`) and then access `tbg.r`.",
          },
        ],
        exampleFile: "struct_tabung.pseudo",
        exampleCode: [
          "program VolumeTabung",
          "kamus",
          "    constant PI : real = 3.14",
          "    type Tabung <",
          "        r, tinggi, volume : real",
          "    >",
          "    t : Tabung",
          "algoritma",
          "    input(t.r, t.tinggi)",
          "    t.volume <- PI * t.r * t.r * t.tinggi",
          "    output(t.volume)",
          "endprogram",
          "",
        ].join("\n"),
        exampleInput: "10 5",
        exampleOutput: "1570",
        goNote:
          "Pseudocode `type Tabung < r, tinggi, volume : real >` maps 1-to-1 to Go `type Tabung struct { r, tinggi, volume float64 }`.",
        kamusNote:
          "Each struct field starts as `UNINITIALIZED` independently — assigning `t.r` does not initialize `t.tinggi`.",
        quiz: {
          id: "q-struct-2-1",
          prompt:
            "After writing `type Titik < x, y : real >` in kamus, what else must you write before you can use `p.x` in algoritma?",
          options: [
            "Nothing, `Titik.x` can be used directly",
            "Declare a variable of that struct type, such as `p : Titik`",
            "Write `new Titik()` in algoritma",
            "Add `constant p : Titik`",
          ],
          correctIndex: 1,
          explanation:
            "`Titik` is a type definition, not a variable. A variable `p : Titik` must be declared in `kamus` so it has memory storage.",
        },
      },
      {
        slug: "deep-copy-komposisi-struct",
        chapterTitle: "Chapter 3 · Value Semantics & Case Studies",
        code: "3.1",
        title: "Struct Deep-Copy Semantics & Data Composition",
        durationMin: 11,
        weekLabel: "Weeks 12–15",
        specBadge: "docs/DECISIONS.md · Value Copy",
        summary:
          "Understand that assigning one struct variable to another (`p2 <- p1`) copies all field values independently (deep-copy), identical to Go struct value semantics.",
        sections: [
          {
            heading: "Value Copy (Deep-Copy), Not Reference",
            bodyMd:
              "When you write `p2 <- p1`, the compiler copies every field of `p1` (including any nested struct fields) into `p2`. Modifying `p2.x <- 99` afterward **will not** change `p1.x`. This behavior is 100% consistent with Go's struct *value semantics*.",
          },
          {
            heading: "Field Arithmetic & Comparisons",
            bodyMd:
              "Use dot field access for arithmetic and comparisons, such as computing stock price changes (`REC-07`) or the distance between two `Titik` points (`p2.x - p1.x`).",
          },
        ],
        visualCards: [
          {
            badge: "Before Copy",
            tone: "sky",
            expression: "p1.x <- 10; p2 <- p1",
            result: "p1.x=10, p2.x=10",
            caption: "Every field value of p1 is copied into p2.",
          },
          {
            badge: "Mutating p2",
            tone: "emerald",
            expression: "p2.x <- 99",
            result: "p1.x=10, p2.x=99",
            caption: "p1 stays untouched (deep-copy, not a shared pointer).",
          },
          {
            badge: "Go Parity",
            tone: "amber",
            expression: "p2 = p1 // Go struct",
            result: "Value Copy",
            caption: "100% identical to non-pointer struct assignment in Go.",
          },
        ],
        exampleFile: "struct_deep_copy.pseudo",
        exampleCode: [
          "program SalinStruct",
          "kamus",
          "    type Titik <",
          "        x, y : integer",
          "    >",
          "    p1, p2 : Titik",
          "algoritma",
          "    p1.x <- 10",
          "    p1.y <- 20",
          "    p2 <- p1",
          "    p2.x <- 99",
          "    output(p1.x, p2.x)",
          "endprogram",
          "",
        ].join("\n"),
        exampleOutput: "10 99",
        goNote:
          "In Go, `p2 = p1` on a struct also copies all fields by value (not by reference).",
        kamusNote:
          "The assignment `p2 <- p1` is only valid when both variables share the same struct type and the source fields are initialized.",
        quiz: {
          id: "q-struct-3-1",
          prompt:
            "If `p1.x <- 5`, then `p2 <- p1`, then `p2.x <- 42`, what is the output of `output(p1.x, p2.x)`?",
          options: [
            "42 42",
            "5 42",
            "5 5",
            "Compile error because structs cannot be assigned",
          ],
          correctIndex: 1,
          explanation:
            "Struct assignment in Alpro 1 and Go performs a value copy (*deep-copy*), so changing `p2.x` does not affect `p1.x`.",
        },
      },
    ],
  },
  {
    slug: "transpilasi-go",
    title: "Bridge from Pseudocode to Go (int64, float64 & Struct Parity)",
    level: "Menengah",
    accent: "cyan",
    weeksLabel: "Lab Enrichment",
    hoursLabel: "4 Hours",
    description:
      "1-to-1 mapping to Go package main: integer -> int64, real -> float64, truncate-toward-zero div, struct literals, and fmt.Scan/Println for lab sessions.",
    lessons: [
      {
        slug: "pemetaan-kamus-ke-go",
        chapterTitle: "Chapter 1 · Go Structure & Types",
        code: "1.1",
        title: "Mapping Kamus, Data Types & fmt.Scan/Println",
        durationMin: 9,
        weekLabel: "Lab Modules 1–4",
        specBadge: "MATERI.md · Ch. 13",
        summary:
          "Translate theory-class pseudocode skeletons into compilable Go code (`go build`), covering zero-value differences and the `&` prefix in `fmt.Scan`.",
        sections: [
          {
            heading: "Data Type Equivalence Table",
            bodyMd: [
              "- `integer` ↔ `int64` (or `int` in lab exercises)",
              "- `real` ↔ `float64`",
              "- `boolean` ↔ `bool`",
              "- `char` / `character` ↔ `byte` / `rune`",
              "- `string` ↔ `string`",
              "- `constant PI : real = 3.14` ↔ `const PI float64 = 3.14`",
            ].join("\n"),
          },
          {
            heading: "The `&` Memory Address in fmt.Scan",
            bodyMd:
              "In pseudocode, you simply write `input(a, b)`. In Go, `fmt.Scan(&a, &b)` requires the `&` prefix to pass each variable's **memory address** so `Scan` can store the read value. For output, `output(a, b)` matches `fmt.Println(a, b)` (automatic space between arguments and trailing newline).",
          },
        ],
        visualCards: [
          {
            badge: "Pseudocode",
            tone: "emerald",
            expression: "input(a, b)",
            result: "output(a + b)",
            caption: "Concise syntax from CAK1BAB3 theory lectures.",
          },
          {
            badge: "Go Lab",
            tone: "sky",
            expression: "fmt.Scan(&a, &b)",
            result: "fmt.Println(a + b)",
            caption: "Requires & prefix in fmt.Scan so values are written back.",
          },
          {
            badge: "Initial Value",
            warningBadge: "Behavior Diff",
            tone: "amber",
            expression: "var x int64",
            result: "Go: 0 | Pseudo: UNINIT",
            caption: "Go assigns zero-value 0; Pseudocode forbids reading before assignment.",
          },
        ],
        exampleFile: "go_parity_dasar.pseudo",
        exampleCode: [
          "program GoParityDasar",
          "kamus",
          "    a, b : integer",
          "algoritma",
          "    input(a, b)",
          "    output(a + b, a * b)",
          "endprogram",
          "",
        ].join("\n"),
        exampleInput: "6 7",
        exampleOutput: "13 42",
        goNote:
          "Direct transpilation: `var a, b int64; fmt.Scan(&a, &b); fmt.Println(a+b, a*b)`.",
        kamusNote:
          "Use the Go Transpile tab in the Sandbox IDE to view the `package main` equivalent live as you write pseudocode.",
        quiz: {
          id: "q-go-1-1",
          prompt:
            "Why does `fmt.Scan(&x)` in Go require the `&` symbol in front of variable `x`?",
          options: [
            "To perform a bitwise AND operation",
            "To pass the memory address of `x` so `fmt.Scan` can update the original variable",
            "So `x` is automatically converted to float64",
            "The `&` symbol is optional in Go",
          ],
          correctIndex: 1,
          explanation:
            "Go passes arguments *by value*; the `&` prefix passes a pointer/memory address to `x` so `fmt.Scan` can write the scanned input into `x`.",
        },
      },
      {
        slug: "pembagian-kontrol-go",
        chapterTitle: "Chapter 2 · Go Operators & Control Flow",
        code: "2.1",
        title: "Go vs Pseudocode Division Trap & Go Loops",
        durationMin: 10,
        weekLabel: "Lab Modules 5–13",
        specBadge: "Go int64 / float64 Parity",
        summary:
          "Avoid the biggest trap when switching from pseudocode to Go: `2 / 5` in Go evaluates to `0` (not `0.4`), and translate `while` and `repeat-until` into Go's single `for` keyword.",
        sections: [
          {
            heading: "Biggest Trap: The / Operator in Go",
            bodyMd:
              "In pseudocode, `c <- (f - 32) * 5 / 9` is safe because `/` always produces a `real`. In Go, if `f` is an `int`, then `(f - 32) * 5 / 9` uses **integer division**, truncating the decimal part! The Go fix: cast explicitly with `float64(f - 32) * 5.0 / 9.0`.",
          },
          {
            heading: "All Loops in Go Use the for Keyword",
            bodyMd: [
              "- `for i <- 1 to n do` → `for i = 1; i <= n; i++ { }`",
              "- `while cond do` → `for cond { }`",
              "- `repeat ... until stop` → `for done := false; !done; { ...; done = stop }`",
            ].join("\n"),
          },
        ],
        exampleFile: "go_konversi_suhu.pseudo",
        exampleCode: [
          "program KonversiSuhu",
          "kamus",
          "    f : integer",
          "    c : real",
          "algoritma",
          "    input(f)",
          "    c <- (f - 32) * 5 / 9",
          "    output(c)",
          "endprogram",
          "",
        ].join("\n"),
        exampleInput: "77",
        exampleOutput: "25",
        goNote:
          "In Go, write `c = float64(f-32) * 5.0 / 9.0` so integer division does not truncate the result.",
        kamusNote:
          "Notice that `c` is typed `real` because it receives the result of the `/` operator.",
        quiz: {
          id: "q-go-2-1",
          prompt:
            "In Go, if `a` and `b` are `int` with `a = 5` and `b = 2`, what is the result of `a / b`?",
          options: [
            "2.5 (float64)",
            "2 (int, integer division equivalent to `5 div 2` in pseudocode)",
            "3 (rounded up)",
            "Compile error in Go",
          ],
          correctIndex: 1,
          explanation:
            "In Go, `/` on two integers performs integer division (truncating toward zero), equivalent to `div` in pseudocode. For `2.5`, write `float64(a) / float64(b)`.",
        },
      },
      {
        slug: "struct-praktikum-go",
        chapterTitle: "Chapter 3 · Structs & Lab Guidelines",
        code: "3.1",
        title: "Go Structs, %.2f Formatting & Lab Rules",
        durationMin: 10,
        weekLabel: "Lab Modules 14–16",
        specBadge: "MATERI.md · Ch. 12–13",
        summary:
          "Map Alpro 1 structs to Go `struct`, understand `fmt.Printf(\"%.2f\")` precision formatting vs auto-grader tolerance, and apply the 9 lab clean-code rules.",
        sections: [
          {
            heading: "Structs & Decimal Formatting in Labs",
            bodyMd:
              "In Go lab problems, decimal output is often formatted with `fmt.Printf(\"%.2f\\n\", x)`. Because Alpro 1 pseudocode has no fixed-precision formatter in `output(...)`, the PseudoComp auto-grader compares real numbers using per-token tolerance (`tol=`).",
          },
          {
            heading: "Lab Clean-Code & Ethics Summary (Module 1.4)",
            bodyMd:
              "Use meaningful variable names (`rerata`, `ketemu`, `terbesar`), clean 4-space indentation, **single entry & single exit** (no `break`/`continue`), appropriate data types (use `boolean`, not 0/1), and remove all debugging `output` statements before submitting.",
          },
        ],
        exampleFile: "go_struct_transaksi.pseudo",
        exampleCode: [
          "program TransaksiGo",
          "kamus",
          "    type Barang <",
          "        nama : string",
          "        harga, qty : integer",
          "    >",
          "    b : Barang",
          "    subtotal : integer",
          "algoritma",
          "    input(b.nama, b.harga, b.qty)",
          "    subtotal <- b.harga * b.qty",
          "    output(b.nama, subtotal)",
          "endprogram",
          "",
        ].join("\n"),
        exampleInput: "Buku 25000 3",
        exampleOutput: "Buku 75000",
        goNote:
          "Go lab CLI commands: `go build file.go`, `go fmt file.go`, and `go run file.go`.",
        kamusNote:
          "Avoid declaring unused fields or variables — in Go, an unused local variable immediately causes a compile error!",
        quiz: {
          id: "q-go-3-1",
          prompt:
            "Which coding rule MUST be followed in both Alpro 1 theory and lab sessions (Module 1.4)?",
          options: [
            "Using `break` in the middle of a `while` loop is allowed for brevity",
            "Use `integer` 0/1 instead of `boolean`",
            "Single entry & single exit: loops terminate only via their condition, without `break`/`continue`",
            "Leave all debugging `output` statements in place when submitting assignments",
          ],
          correctIndex: 2,
          explanation:
            "Rule 4 in Module 1.4 (MATERI.md Ch. 12) enforces the *single entry, single exit* principle: never use `break` or `continue` inside loops.",
        },
      },
    ],
  },
];

export const FLASH_QUIZ_QUESTIONS_EN: FlashQuizQuestion[] = [
  {
    id: "fq-01",
    category: "Skeleton & Kamus",
    prompt: "Which program skeleton keyword order and casing is VALID in the Alpro 1 Pseudocode Compiler?",
    codeSnippet: "program Uji\nkamus\n    x : integer\nalgoritma\n    x <- 1\n    output(x)\nendprogram",
    options: [
      "PROGRAM / KAMUS / ALGORITMA / ENDPROGRAM (all uppercase)",
      "program / kamus / algoritma / endprogram (must be lowercase)",
      "begin / var / main / end",
      "program / algoritma / kamus / endprogram (kamus at the end)",
    ],
    correctIndex: 1,
    explanation:
      "Per docs/SPEC.md, all keywords (`program`, `kamus`, `algoritma`, `endprogram`) must be lowercase and ordered header -> kamus -> algoritma.",
  },
  {
    id: "fq-02",
    category: "Runtime UNINITIALIZED",
    prompt: "What happens when running the following code?",
    codeSnippet: "program Cek\nkamus\n    x : integer\nalgoritma\n    output(x + 1)\nendprogram",
    options: [
      "Prints 1 because x defaults to 0",
      "Triggers an UNINITIALIZED runtime error because x is read before being assigned",
      "Prints 0",
      "Accepted if using `=` instead of `<-`",
    ],
    correctIndex: 1,
    explanation:
      "A variable newly declared in `kamus` holds no value yet (UNINITIALIZED). Reading it before assigning via `input` or assignment triggers a runtime error.",
  },
  {
    id: "fq-03",
    category: "div & mod Division",
    prompt: "What is the result of `-7 div 2` in Alpro 1 Pseudocode (Go int64 parity)?",
    codeSnippet: "output(-7 div 2)",
    options: ["-4", "-3", "-3.5", "3"],
    correctIndex: 1,
    explanation:
      "`div` truncates the fractional part toward zero, identical to `int64` division in Go: `-7 / 2 = -3.5 -> -3`.",
  },
  {
    id: "fq-04",
    category: "div & mod Division",
    prompt: "What is the result of `-7 mod 2` in Alpro 1 Pseudocode?",
    codeSnippet: "output(-7 mod 2)",
    options: ["1", "-1", "0", "-3"],
    correctIndex: 1,
    explanation:
      "The `mod` remainder takes the dividend's sign so that `a = (a div b) * b + (a mod b)` holds: `-7 = (-3) * 2 + (-1)`.",
  },
  {
    id: "fq-05",
    category: "Data Types & /",
    prompt: "Why is the following code snippet rejected during semantic checking (Kamus)?",
    codeSnippet: "kamus\n    hasil : integer\nalgoritma\n    hasil <- 10 / 2",
    options: [
      "Because 10 cannot be divided by 2",
      "Because the `/` operator always produces type `real`, which cannot be stored in `integer`",
      "Because there are no parentheses around `10 / 2`",
      "Because the `<-` operator is only for `string`",
    ],
    correctIndex: 1,
    explanation:
      "In Alpro 1, `/` always returns `real` (float64) even when the quotient is exact like `5.0`. Use `10 div 2` for an `integer` result.",
  },
  {
    id: "fq-06",
    category: "9-Level Precedence",
    prompt: "What are the values of `-2 ^ 2` and `2 ^ 3 ^ 2` under Alpro 1's 9-level precedence?",
    codeSnippet: "output(-2 ^ 2, 2 ^ 3 ^ 2)",
    options: [
      "4 and 64",
      "-4 and 512",
      "-4 and 64",
      "4 and 512",
    ],
    correctIndex: 1,
    explanation:
      "Exponentiation `^` (level 2, right-associative) has higher precedence than unary `-` (level 3): `-2 ^ 2 = -(2^2) = -4`, and `2 ^ (3 ^ 2) = 2 ^ 9 = 512`.",
  },
  {
    id: "fq-07",
    category: "9-Level Precedence",
    prompt: "How does the compiler parse the expression `not 3 == 4`?",
    codeSnippet: "output(not 3 == 4)",
    options: [
      "Type error because `(not 3) == 4`",
      "`not (3 == 4)` which evaluates to `true`",
      "`not (3 == 4)` which evaluates to `false`",
      "The `not` operator cannot be used with `==`",
    ],
    correctIndex: 1,
    explanation:
      "Comparison `==` (level 6) has higher precedence than `not` (level 7), so it is parsed as `not (3 == 4)` -> `not false` -> `true`.",
  },
  {
    id: "fq-08",
    category: "Branching",
    prompt: "Which chained-branch syntax is VALID in the Pseudocode Compiler?",
    options: [
      "elseif x > 0 then",
      "elif x > 0:",
      "else if x > 0 then",
      "otherwise if x > 0 then",
    ],
    correctIndex: 2,
    explanation:
      "The compiler only accepts two separate words `else if <condition> then`, closed by a single `endif` at the end of the chain.",
  },
  {
    id: "fq-09",
    category: "Boolean Logic",
    prompt: "How do `and` / `or` evaluate when the left operand already determines the result (e.g. `b != 0 and (a div b > 2)`)?",
    options: [
      "Both sides are always evaluated, still causing division-by-zero when b = 0",
      "Short-circuit: if `b != 0` is `false`, the right-hand side is not evaluated",
      "Only `or` short-circuits, `and` does not",
      "Short-circuit only works in Go, not in the compiler",
    ],
    correctIndex: 1,
    explanation:
      "Both the Python compiler and TypeScript engine implement *short-circuit* evaluation for `and` and `or`, matching Go (`&&` / `||`).",
  },
  {
    id: "fq-10",
    category: "For Loop",
    prompt: "What output does the following loop produce?",
    codeSnippet: "for i <- 9 downto 3 step 3 do\n    output(i)\nendfor",
    options: [
      "9 6 3",
      "9 6",
      "3 6 9",
      "No output",
    ],
    correctIndex: 0,
    explanation:
      "In `downto` mode with `step 3`, `i` decreases by 3 each iteration while `i >= 3`: 9, then 6, then 3.",
  },
  {
    id: "fq-11",
    category: "While vs Repeat-Until",
    prompt: "What is the main difference between `while k do ... endwhile` and `repeat ... until k`?",
    options: [
      "`while` runs at least once; `repeat-until` can run 0 times",
      "`while` repeats while `k` is true (0..N times); `repeat-until` stops when `k` is true (at least once)",
      "Both always execute at least once",
      "`repeat-until` is only allowed for `integer` variables",
    ],
    correctIndex: 1,
    explanation:
      "`while` checks its continuation condition at the start (can run 0 times), whereas `repeat-until` checks its stopping condition at the end (at least 1 run).",
  },
  {
    id: "fq-12",
    category: "Sequential Processing",
    prompt: "Why should finding the maximum temperature NOT start with `max <- 0`?",
    options: [
      "Because `0` is not a real number",
      "Because if all input temperatures are negative (e.g. -10, -5, -8), the result is wrongly 0",
      "Because `max` is a reserved keyword",
      "Because `max` must start at `9999`",
    ],
    correctIndex: 1,
    explanation:
      "Per MATERI.md Ch. 11 (first-element pattern), initialize `max` with the first valid element so it remains accurate for negative numbers.",
  },
  {
    id: "fq-13",
    category: "Digit Extraction",
    prompt: "For a 3-digit integer `x = 546`, which expression extracts the middle digit (`4`)?",
    options: [
      "x mod 10",
      "x div 100",
      "(x div 10) mod 10",
      "(x mod 10) div 10",
    ],
    correctIndex: 2,
    explanation:
      "`546 div 10 = 54` (drops the ones digit), then `54 mod 10 = 4` (extracts the new ones digit).",
  },
  {
    id: "fq-14",
    category: "Constant & Struct",
    prompt: "Which statement is TRUE regarding `constant` and `struct` in Alpro 1?",
    options: [
      "A constant may be modified once inside algoritma",
      "Struct assignment `b <- a` shares a reference so changing `b.x` changes `a.x`",
      "Constants cannot be reassigned, and struct assignment `b <- a` copies by value (deep-copy)",
      "Struct fields cannot be read directly with `input(s.x)`",
    ],
    correctIndex: 2,
    explanation:
      "The semantic checker rejects constant mutation, `input(s.x)` is fully supported, and `b <- a` deep-copies all struct fields.",
  },
  {
    id: "fq-15",
    category: "Strings & Go Parity",
    prompt: "What is the result of `len(\"Alpro\" + \" 1\")` and which comment styles are valid in the compiler?",
    options: [
      "7, and comments use `//` or `{ ... }` (no `/* ... */`)",
      "6, and comments use `/* ... */` only",
      "Error because `+` cannot be used on strings",
      "7, and spaces inside quotes are not counted by `len`",
    ],
    correctIndex: 0,
    explanation:
      "`\"Alpro\" + \" 1\"` yields `\"Alpro 1\"` with length 7 (spaces are counted). The compiler supports `//` and `{ ... }` comments.",
  },
];
