/**
 * English content for the /docs page (Pseudocode Alpro 1 language reference),
 * written for complete beginners.
 *
 * Inline text supports `code`, **bold** and *italic*.
 *
 * All runnable examples (`code`, `input`, `output`) and compiler diagnostics
 * (`mistake.wrong`, `mistake.right`, `mistake.input`, `mistake.error`) are kept
 * verbatim from `docs-content.ts` so they remain truthful to the interpreter.
 */

import type { DocSection } from "./docs-content";

export const DOC_SECTIONS_EN: DocSection[] = [
  // ======================================================== Getting Started
  {
    id: "apa-itu-pseudocode",
    group: "Getting Started",
    title: "What Is Pseudocode?",
    summary: "A quick introduction for anyone learning programming for the first time.",
    blocks: [
      {
        kind: "p",
        text: "An **algorithm** is a sequence of steps to solve a problem. An everyday example is a cooking recipe: it lists the ingredients you need, followed by the cooking steps in order.",
      },
      {
        kind: "p",
        text: "**Pseudocode** is a way of writing an algorithm in a form that looks like a programming language, yet stays simpler and easier to read. The pseudocode here follows the rules of the *Algorithms and Programming 1 (Alpro 1)* course. Unlike writing on paper, this compiler can **check** your code and **run** it like a real program.",
      },
      {
        kind: "table",
        head: ["Cooking recipe", "Pseudocode program"],
        rows: [
          ["Recipe title", "`program NamaProgram`"],
          ["List of ingredients and containers", "The `kamus` section: list of variables (containers to store data)"],
          ["Cooking steps", "The `algoritma` section: instructions executed in order"],
          ["“Done, ready to serve”", "`endprogram`"],
        ],
      },
      {
        kind: "p",
        text: "Almost every program follows the same pattern: **read input → process → display output**. For example, a program to compute a rectangle's area asks for length and width (input), multiplies them (process), and prints the area (output).",
      },
    ],
  },
  {
    id: "program-pertama",
    group: "Getting Started",
    title: "Your First Program",
    summary: "Step-by-step guide to writing and running a program in the editor.",
    blocks: [
      {
        kind: "steps",
        items: [
          "Click **Open Editor** (or the ← Editor button in the top-left).",
          "Copy the program below (the **Copy** button) and paste it into the editor.",
          "Press the **Run** button or `Ctrl + Enter`.",
          "The program will pause and wait for input. Click the **Terminal** tab, type `4 5`, and press Enter.",
          "The result appears in the Terminal: `Luas = 20`.",
        ],
      },
      {
        kind: "code",
        example: {
          code: `program LuasPersegiPanjang
kamus
    panjang, lebar, luas : integer
algoritma
    input(panjang, lebar)
    luas <- panjang * lebar
    output("Luas =", luas)
endprogram`,
          input: "4 5",
          output: "Luas = 20",
        },
      },
      {
        kind: "p",
        text: "Let's read this program line by line:",
      },
      {
        kind: "table",
        head: ["Line", "Meaning"],
        rows: [
          ["`program LuasPersegiPanjang`", "Names the program."],
          ["`kamus`", "Starts the list of variables."],
          ["`panjang, lebar, luas : integer`", "Prepares three containers named `panjang`, `lebar`, and `luas` for storing whole numbers."],
          ["`algoritma`", "Starts the program steps."],
          ["`input(panjang, lebar)`", "Asks the user for two numbers. The first goes into `panjang`, the second into `lebar`."],
          ["`luas <- panjang * lebar`", "Computes length × width and stores the result in `luas`."],
          ["`output(\"Luas =\", luas)`", "Prints the text `Luas =` followed by the value of `luas`."],
          ["`endprogram`", "Ends the program."],
        ],
      },
      {
        kind: "note",
        tone: "tip",
        text: "If there is a mistake in your code, the editor immediately shows a **red wavy underline** and a message at the end of the line. See the *Errors & Warnings* section to learn how to read them.",
      },
    ],
  },

  // ======================================================== Basics
  {
    id: "struktur-program",
    group: "Basics",
    title: "Program Structure",
    summary: "The required skeleton of every program: program, kamus, algoritma, endprogram.",
    blocks: [
      {
        kind: "p",
        text: "Every program **must** contain these four sections, in this exact order:",
      },
      {
        kind: "code",
        example: {
          code: `program NamaProgram
kamus
    { daftar variabel, konstanta, dan tipe }
algoritma
    { langkah-langkah program }
endprogram`,
        },
      },
      {
        kind: "list",
        items: [
          "`program NamaProgram`: the first line, giving the program's name. Choose any name without spaces (e.g. `LuasLingkaran` or `luas_lingkaran`).",
          "`kamus`: where you register every variable you will use. It may be left empty if the program uses no variables.",
          "`algoritma`: where your instructions go. Instructions execute **one by one from top to bottom**.",
          "`endprogram`: the closing marker. No code may appear after it.",
        ],
      },
      { kind: "h3", text: "Naming rules" },
      {
        kind: "list",
        items: [
          "Names (programs, variables, types) may contain only letters, digits, and underscores `_`, and must begin with a letter or `_`. Valid: `nilai1`, `total_harga`, `_x`. Invalid: `1nilai`, `total harga`, `harga-akhir`.",
          "Uppercase and lowercase letters are distinct: `total` and `Total` are two different names.",
          "**Keywords** (`program`, `if`, `output`, etc.) must be all lowercase and cannot be used as variable names.",
          "Indentation (leading spaces) is optional, but makes programs much easier to read. Press `Tab` in the editor to insert 4 spaces.",
        ],
      },
      {
        kind: "mistake",
        mistake: {
          title: "Capitalizing a keyword",
          wrong: `Program Sapa
kamus
algoritma
    output("Halo!")
endprogram`,
          error: "kata kunci harus ditulis dengan huruf kecil: gunakan 'program', bukan 'Program'.",
          right: `program Sapa
kamus
algoritma
    output("Halo!")
endprogram`,
          explain: "All keywords must be lowercase. `Program`, `IF`, or `Output` are not recognized as keywords.",
        },
      },
      {
        kind: "mistake",
        mistake: {
          title: "Forgetting to close with endprogram",
          wrong: `program Sapa
kamus
algoritma
    output("Halo!")`,
          error: "kata kunci 'endprogram' tidak ditemukan di akhir program.",
          right: `program Sapa
kamus
algoritma
    output("Halo!")
endprogram`,
          explain: "Every program must end with `endprogram`, just as every sentence ends with a period.",
        },
      },
    ],
  },
  {
    id: "komentar",
    group: "Basics",
    title: "Comments",
    summary: "Notes inside your code that are ignored when the program runs.",
    blocks: [
      {
        kind: "p",
        text: "Comments are notes for humans reading the code, such as formula explanations or reminders. The computer skips comments completely, so you can write anything inside them.",
      },
      {
        kind: "list",
        items: [
          "`//` starts a comment that lasts until the end of the line.",
          "`{ ... }` creates a single-line or multi-line block comment (the style used in lecture slides).",
        ],
      },
      {
        kind: "code",
        example: {
          code: `program Komentar
kamus
    harga : integer
algoritma
    // harga dalam rupiah
    harga <- 15000   // komentar juga boleh di akhir baris
    { komentar blok
      bisa beberapa baris }
    output(harga)
endprogram`,
          output: "15000",
        },
      },
      {
        kind: "note",
        tone: "warning",
        text: "A block comment opened with `{` must be closed with `}`. If you forget, all following code becomes part of the comment and the editor flags an error on the opening line.",
      },
    ],
  },
  {
    id: "tipe-data",
    group: "Basics",
    title: "Data Types",
    summary: "Kinds of values: integer, real, string, char, and boolean.",
    blocks: [
      {
        kind: "p",
        text: "Every value has a **type**. A type determines what values can be stored and which operations are allowed. For example, numbers can be multiplied, but text cannot.",
      },
      {
        kind: "table",
        head: ["Type", "Used for", "Example values", "Common uses"],
        rows: [
          ["`integer`", "Whole numbers (no decimal point)", "`42`, `-5`, `0`", "age, item count, sequence number"],
          ["`real`", "Decimal numbers", "`3.14`, `-0.5`, `2.0`", "height, GPA, temperature"],
          ["`string`", "Text (sequence of characters)", '`"Informatika"`, `"A-12"`', "name, address, message"],
          ["`char`", "Exactly one character", "`'A'`, `'k'`, `'7'`", "letter grade, initial"],
          ["`boolean`", "True or false", "`true`, `false`", "passed/failed, even/odd"],
        ],
      },
      { kind: "h3", text: "How to write literals" },
      {
        kind: "list",
        items: [
          "Decimal numbers use a **dot**, not a comma: `3.14`, not `3,14`. At least one digit must follow the dot (`3.` is invalid).",
          'Text (`string`) is enclosed in double quotes: `"Halo"`.',
          "A character (`char`) is enclosed in single quotes and must contain exactly one character: `'A'`. Writing `'AB'` is invalid.",
          "Notice the difference: `10` is a number, whereas `\"10\"` is text that happens to contain digits.",
        ],
      },
      {
        kind: "code",
        example: {
          code: `program TipeData
kamus
    umur : integer
    tinggi : real
    nama : string
    huruf : char
    lulus : boolean
algoritma
    umur <- 19
    tinggi <- 170.5
    nama <- "Sari"
    huruf <- 'B'
    lulus <- true
    output(nama, umur, tinggi, huruf, lulus)
endprogram`,
          output: "Sari 19 170.5 B true",
        },
      },
      { kind: "h3", text: "Mixing integer and real" },
      {
        kind: "p",
        text: "An `integer` value may be stored in a `real` variable (for example, `tinggi <- 170` becomes `170.0`). The reverse is **not allowed**: a decimal value does not fit in an integer variable because the fractional part would be lost.",
      },
      {
        kind: "mistake",
        mistake: {
          title: "Storing a decimal result in an integer variable",
          wrong: `program Rata
kamus
    rata : integer
algoritma
    rata <- 7 / 2
    output(rata)
endprogram`,
          error: "tidak dapat mengisi 'rata' yang bertipe 'integer' dengan nilai bertipe 'real'.",
          right: `program Rata
kamus
    rata : real
algoritma
    rata <- 7 / 2
    output(rata)
endprogram`,
          explain: "The `/` operator always produces a `real` (`7 / 2` = `3.5`). Change the variable's type to `real`, or use `div` if you really want an integer quotient (`7 div 2` = `3`).",
        },
      },
      {
        kind: "mistake",
        mistake: {
          title: "Writing a number inside quotes",
          wrong: `program Nilai
kamus
    nilai : integer
algoritma
    nilai <- "90"
    output(nilai)
endprogram`,
          error: "tidak dapat mengisi 'nilai' yang bertipe 'integer' dengan nilai bertipe 'string'.",
          right: `program Nilai
kamus
    nilai : integer
algoritma
    nilai <- 90
    output(nilai)
endprogram`,
          explain: 'Quotes turn a value into text. `"90"` is a `string`, while `90` is an `integer`.',
        },
      },
    ],
  },

  // ======================================================== Kamus
  {
    id: "variabel",
    group: "Kamus",
    title: "Variables",
    summary: "Named containers for storing values, declared in the kamus section.",
    blocks: [
      {
        kind: "p",
        text: "Think of a variable as a **labeled box**. The label is the variable name, and what is inside is its value. Each box can hold only one kind of item (matching its type), and its contents can be replaced at any time.",
      },
      {
        kind: "p",
        text: "Declaration format: `nama : tipe`. Multiple variables of the same type can be written on one line, separated by commas.",
      },
      {
        kind: "code",
        example: {
          code: `kamus
    a, b, c : integer
    rata_rata : real
    pesan : string`,
        },
      },
      {
        kind: "list",
        items: [
          "Every variable used in `algoritma` **must** be declared in `kamus` first.",
          "Each name may only be declared once.",
          "When the program starts, variables are still **empty**. Assign a value with `<-` or `input(...)` before reading it.",
          "Pick descriptive names: `total_harga` is much clearer than `th` or `x`.",
        ],
      },
      {
        kind: "mistake",
        mistake: {
          title: "Using an undeclared variable",
          wrong: `program Luas
kamus
    sisi : integer
algoritma
    sisi <- 5
    luas <- sisi * sisi
    output(luas)
endprogram`,
          error: "variabel 'luas' belum dideklarasikan di kamus.",
          right: `program Luas
kamus
    sisi, luas : integer
algoritma
    sisi <- 5
    luas <- sisi * sisi
    output(luas)
endprogram`,
          explain: "The variable `luas` is used in `algoritma` but missing from `kamus`. Add it to the variable list.",
        },
      },
      {
        kind: "mistake",
        mistake: {
          title: "Reading a variable before assigning it",
          wrong: `program Total
kamus
    total, harga : integer
algoritma
    harga <- 5000
    total <- total + harga
    output(total)
endprogram`,
          error: "variabel 'total' belum diisi nilainya (belum pernah di-assign atau dibaca lewat input).",
          right: `program Total
kamus
    total, harga : integer
algoritma
    harga <- 5000
    total <- 0
    total <- total + harga
    output(total)
endprogram`,
          explain: "`total <- total + harga` needs the previous value of `total`, but `total` was never assigned. Give it an initial value first, such as `total <- 0`. This error only appears when the program **runs**.",
        },
      },
    ],
  },
  {
    id: "konstanta",
    group: "Kamus",
    title: "Constants",
    summary: "Fixed values that cannot change while the program runs.",
    blocks: [
      {
        kind: "p",
        text: "A constant is like a variable, except its value is **set once** in `kamus` and cannot be modified. It is ideal for values that never change, such as π, tax rates, or upper limits. Good habit: write constant names in uppercase (`PI`, `PAJAK`) so they stand out from variables.",
      },
      {
        kind: "p",
        text: "Format: `constant NAMA : tipe = nilai` (`<-` is also accepted).",
      },
      {
        kind: "code",
        example: {
          code: `program Lingkaran
kamus
    constant PI : real = 3.14
    r, luas : real
algoritma
    input(r)
    luas <- PI * r * r
    output(luas)
endprogram`,
          input: "10",
          output: "314",
        },
      },
      {
        kind: "note",
        tone: "tip",
        text: "Advantage of constants: if you ever need to update the value (say, changing `PI` to `3.14159`), you only edit one place.",
      },
      {
        kind: "mistake",
        mistake: {
          title: "Reassigning a constant",
          wrong: `program Batas
kamus
    constant MAKS : integer = 10
algoritma
    MAKS <- 20
    output(MAKS)
endprogram`,
          error: "konstanta 'MAKS' tidak boleh diubah nilainya.",
          right: `program Batas
kamus
    constant MAKS : integer = 20
algoritma
    output(MAKS)
endprogram`,
          explain: "A constant's value is only set in `kamus`. If the value needs to change during execution, use a regular variable instead.",
        },
      },
    ],
  },
  {
    id: "tipe-bentukan",
    group: "Kamus",
    title: "Custom Types (Aliases & Structs)",
    summary: "Create your own types: another name for a type, or a record holding multiple fields.",
    blocks: [
      { kind: "h3", text: "Alias: another name for a type" },
      {
        kind: "p",
        text: "Format: `type nama_baru : tipe_lama`. An alias does not create a brand-new type; it simply gives a more meaningful name. For example, `type rupiah : integer` makes it clear that a variable stores currency.",
      },
      { kind: "h3", text: "Struct: one container holding multiple values" },
      {
        kind: "p",
        text: "A struct (record) groups several related values together. Picture a **form**: one form has multiple fields, such as day, month, and year. Each entry is called a **field**.",
      },
      {
        kind: "list",
        items: [
          "Fields are written between `<` and `>`, **one declaration per line**.",
          "Access a field using a dot: `t.tanggal` means *the tanggal field belonging to variable t*.",
          "Order inside `kamus` is flexible: a variable may be declared before its struct type.",
        ],
      },
      {
        kind: "code",
        example: {
          code: `program Tanggal
kamus
    type bilangan : integer
    type date <
        tanggal, tahun : bilangan
        bulan : string
    >
    t : date
algoritma
    input(t.tanggal, t.bulan, t.tahun)
    output(t.tanggal, t.bulan, t.tahun)
endprogram`,
          input: "17 Agustus 1945",
          output: "17 Agustus 1945",
        },
      },
      {
        kind: "list",
        items: [
          "You cannot pass an entire struct directly to `input` or `output`. Specify each field individually, e.g. `output(t.tanggal, t.bulan)`.",
          "Assigning one struct to another of the same type (`t2 <- t1`) **copies** all of its fields. Modifying `t2` afterward does not change `t1`.",
        ],
      },
    ],
  },

  // ======================================================== Statements
  {
    id: "assignment",
    group: "Statements",
    title: "Assignment",
    summary: "Store a value into a variable using <- or =.",
    blocks: [
      {
        kind: "p",
        text: "Assignment means **putting a value into a variable**. Write `variabel <- nilai` and read it as *variabel is assigned nilai*. The `=` sign is also accepted and means the same thing.",
      },
      {
        kind: "p",
        text: "The computer always evaluates the **right-hand side first**, then stores the result in the variable on the left. Any previous value in that variable is overwritten.",
      },
      {
        kind: "note",
        tone: "info",
        text: "`x <- x + 1` is **not** a math equation. It means: take the current value of `x`, add 1, and store it back into `x`. If `x` held 5, afterward `x` holds 6.",
      },
      {
        kind: "code",
        example: {
          code: `program Tukar
kamus
    a, b, temp : integer
algoritma
    a <- 3
    b <- 8
    temp <- a
    a <- b
    b <- temp
    output(a, b)
endprogram`,
          output: "8 3",
        },
      },
      {
        kind: "table",
        caption: "Value of each variable after each line runs:",
        head: ["Instruction", "a", "b", "temp"],
        rows: [
          ["`a <- 3`", "3", "–", "–"],
          ["`b <- 8`", "3", "8", "–"],
          ["`temp <- a`", "3", "8", "3"],
          ["`a <- b`", "**8**", "8", "3"],
          ["`b <- temp`", "8", "**3**", "3"],
        ],
      },
      {
        kind: "p",
        text: "Why do we need `temp`? If you wrote `a <- b` followed by `b <- a`, the old value of `a` (3) would already be overwritten by 8, leaving both equal to 8. `temp` safely holds the old value in the meantime.",
      },
    ],
  },
  {
    id: "input",
    group: "Statements",
    title: "Input: input(...)",
    summary: "Ask the user for values and store them into variables.",
    blocks: [
      {
        kind: "p",
        text: "`input(...)` makes the program **pause and wait** for the user to type values. Each typed value is stored in the corresponding variable inside the parentheses, in order.",
      },
      {
        kind: "code",
        example: {
          code: `program Jumlah
kamus
    a, b : integer
algoritma
    input(a, b)
    output(a + b)
endprogram`,
          input: "5 3",
          output: "8",
        },
      },
      { kind: "h3", text: "How values are read" },
      {
        kind: "p",
        text: "Input is split by **spaces or newlines**, then consumed one token at a time for each variable. Because of this, all three ways of typing below give the **exact same** result for `input(a, b)`:",
      },
      {
        kind: "table",
        head: ["What you type", "Value of a", "Value of b"],
        rows: [
          ["`5 3` (one line)", "5", "3"],
          ["`5` Enter `3` (two lines)", "5", "3"],
          ["`5      3` (extra spaces)", "5", "3"],
        ],
      },
      {
        kind: "list",
        items: [
          "Typed values must match the variable's type. Typing `abc` for an `integer` variable causes an error.",
          "For a struct, read each field individually: `input(p.x, p.y)`.",
          "You may write multiple separate `input` calls. Each one reads the next unused token.",
        ],
      },
      {
        kind: "note",
        tone: "warning",
        text: "Because input is split on whitespace, `input` into a `string` variable reads only **one word**. Typing `Budi Santoso` for `input(nama)` stores only `Budi` into `nama`.",
      },
      {
        kind: "note",
        tone: "tip",
        text: "In the **Terminal** tab, type your input and press Enter whenever the program waits. In **Test Cases**, enter all inputs at once in the *Input* box so you do not have to retype them every run.",
      },
      {
        kind: "mistake",
        mistake: {
          title: "Fewer inputs than variables",
          wrong: `program Jumlah
kamus
    a, b : integer
algoritma
    input(a, b)
    output(a + b)
endprogram`,
          input: "5",
          error: "masukan (input) habis terlalu cepat sebelum semua variabel terbaca.",
          right: `program Jumlah
kamus
    a, b : integer
algoritma
    input(a, b)
    output(a + b)
endprogram`,
          explain: "The program asks for two values (`a` and `b`) but received only one (`5`). The code itself is fine—supply two values, such as `5 3`.",
        },
      },
    ],
  },
  {
    id: "output",
    group: "Statements",
    title: "Output: output(...)",
    summary: "Display text and values on screen.",
    blocks: [
      {
        kind: "p",
        text: "`output(...)` displays the values inside the parentheses on screen. Values are separated by **commas** in code and printed with **one space** between them. Each `output` ends with a new line.",
      },
      {
        kind: "code",
        example: {
          code: `program Cetak
kamus
    nama : string
    umur : integer
algoritma
    nama <- "Rina"
    umur <- 20
    output("Nama:", nama)
    output("Umur:", umur, "tahun")
    output("Tahun depan:", umur + 1)
endprogram`,
          output: `Nama: Rina
Umur: 20 tahun
Tahun depan: 21`,
        },
      },
      {
        kind: "p",
        text: "Notice: text in quotes is printed as-is, while a variable name is replaced by its **current value**. Expressions like `umur + 1` are evaluated first before being printed.",
      },
      { kind: "h3", text: "How each type is displayed" },
      {
        kind: "table",
        head: ["Type", "Value", "Displayed as"],
        rows: [
          ["Whole-valued `real`", "`314.0`", "`314` (without `.0`)"],
          ["Decimal `real`", "`10 / 4`", "`2.5`"],
          ["Long decimal `real`", "`1 / 3`", "`0.3333333333333333`"],
          ["`char`", "`'A'`", "`A`"],
          ["`boolean`", "`5 > 3`", "`true`"],
        ],
      },
      {
        kind: "mistake",
        mistake: {
          title: "Forgetting a comma between values",
          wrong: `program Cetak
kamus
    x : integer
algoritma
    x <- 7
    output("x =" x)
endprogram`,
          error: "diharapkan tanda ')' untuk menutup 'output(...)'.",
          right: `program Cetak
kamus
    x : integer
algoritma
    x <- 7
    output("x =", x)
endprogram`,
          explain: "Every value inside `output` must be separated by a comma. Without a comma, the compiler expects `output` to close right after `\"x =\"` and gets confused by `x`.",
        },
      },
    ],
  },

  // ======================================================== Expressions
  {
    id: "operator",
    group: "Expressions",
    title: "Operators",
    summary: "Calculate, compare, and combine values.",
    blocks: [
      { kind: "h3", text: "Arithmetic (calculations)" },
      {
        kind: "table",
        head: ["Operator", "Meaning", "Example", "Result"],
        rows: [
          ["`+`", "addition", "`7 + 2`", "`9`"],
          ["`-`", "subtraction", "`7 - 2`", "`5`"],
          ["`*`", "multiplication", "`7 * 2`", "`14`"],
          ["`/`", "division; result is **always** `real`", "`7 / 2`", "`3.5`"],
          ["`div`", "integer division (drops remainder)", "`7 div 2`", "`3`"],
          ["`mod`", "remainder after division", "`7 mod 2`", "`1`"],
          ["`^`", "exponentiation (power)", "`2 ^ 3`", "`8`"],
        ],
      },
      {
        kind: "p",
        text: "**div and mod** are often paired together. Imagine sharing 7 candies among 2 children: each child gets `7 div 2` = 3 candies, with `7 mod 2` = 1 candy left over.",
      },
      {
        kind: "list",
        items: [
          "Check even/odd: `n mod 2 == 0` is `true` when `n` is even.",
          "Get the last digit: `1234 mod 10` = `4`.",
          "Drop the last digit: `1234 div 10` = `123`.",
          "Convert minutes to hours: `135 div 60` = 2 hours, `135 mod 60` = 15 minutes.",
        ],
      },
      { kind: "h3", text: "Comparison (result is true/false)" },
      {
        kind: "table",
        head: ["Operator", "Meaning", "Example", "Result"],
        rows: [
          ["`==`", "equal to", "`5 == 5`", "`true`"],
          ["`!=` or `<>`", "not equal to", "`5 != 3`", "`true`"],
          ["`<`", "less than", "`5 < 3`", "`false`"],
          ["`<=`", "less than or equal to", "`5 <= 5`", "`true`"],
          ["`>`", "greater than", "`5 > 3`", "`true`"],
          ["`>=`", "greater than or equal to", "`3 >= 5`", "`false`"],
        ],
      },
      {
        kind: "note",
        tone: "warning",
        text: "To **compare**, use `==` (two equals signs). A single `=` means **assignment**, just like `<-`.",
      },
      { kind: "h3", text: "Logic (combining conditions)" },
      {
        kind: "table",
        head: ["Operator", "Meaning", "Example", "Result"],
        rows: [
          ["`and`", "both must be true", "`(5 > 3) and (2 > 4)`", "`false`"],
          ["`or`", "at least one must be true", "`(5 > 3) or (2 > 4)`", "`true`"],
          ["`not`", "flips true/false", "`not (5 > 3)`", "`false`"],
        ],
      },
      {
        kind: "p",
        text: "Example: checking whether a score is between 0 and 100 is written `nilai >= 0 and nilai <= 100`.",
      },
      { kind: "h3", text: "Text" },
      {
        kind: "list",
        items: [
          '`+` on two strings **concatenates** them: `"Halo" + " " + "Dunia"` → `Halo Dunia`.',
          '`len(s)` counts the number of characters in string `s`: `len("Halo")` → `4`.',
        ],
      },
      {
        kind: "code",
        example: {
          code: `program Operator
kamus
    menit : integer
    s : string
algoritma
    menit <- 135
    output(menit div 60, "jam", menit mod 60, "menit")
    output(17 / 5, 17 div 5, 17 mod 5)
    s <- "Halo" + " " + "Dunia"
    output(s, len(s))
endprogram`,
          output: `2 jam 15 menit
3.4 3 2
Halo Dunia 10`,
        },
      },
      {
        kind: "note",
        tone: "info",
        text: "For advanced use, bitwise operators `<<`, `>>`, `&`, and `|` are also supported (e.g. `5 << 2` → `20`).",
      },
    ],
  },
  {
    id: "prioritas",
    group: "Expressions",
    title: "Operator Precedence",
    summary: "Which operators are evaluated first.",
    blocks: [
      {
        kind: "p",
        text: "Just like in math, multiplication runs before addition: `2 + 3 * 4` evaluates to `14`, not `20`. Use parentheses to override the order: `(2 + 3) * 4` evaluates to `20`.",
      },
      {
        kind: "table",
        head: ["Order", "Operators", "Notes"],
        rows: [
          ["1 (highest)", "`( )`, `len(...)`", "parentheses are evaluated first"],
          ["2", "`^`", "power; `2 ^ 3 ^ 2` evaluates right-to-left = `2 ^ 9` = `512`"],
          ["3", "unary `-`", "e.g. `-5`"],
          ["4", "`*` `/` `div` `mod`", "evaluated left to right"],
          ["5", "`+` `-`", "evaluated left to right"],
          ["6", "`<` `<=` `>` `>=` `==` `!=`", "comparisons"],
          ["7", "`not`", ""],
          ["8", "`and`", ""],
          ["9 (lowest)", "`or`", ""],
        ],
      },
      {
        kind: "note",
        tone: "tip",
        text: "When in doubt, add parentheses. Extra parentheses never hurt correctness and make your expression easier to read.",
      },
    ],
  },

  // ======================================================== Control Flow
  {
    id: "if",
    group: "Control Flow",
    title: "Branching: if",
    summary: "Run instructions only when a condition holds.",
    blocks: [
      {
        kind: "p",
        text: "Branching lets a program **choose**. Just like everyday life: *if it rains, bring an umbrella; otherwise, wear a hat*. The condition must evaluate to `true` or `false`, usually via a comparison.",
      },
      { kind: "h3", text: "Form 1: if-then (only when true)" },
      {
        kind: "code",
        example: {
          code: `if nilai >= 75 then
    output("Lulus")
endif`,
        },
      },
      { kind: "h3", text: "Form 2: if-then-else (two choices)" },
      {
        kind: "code",
        example: {
          code: `if n mod 2 == 0 then
    output("Genap")
else
    output("Ganjil")
endif`,
        },
      },
      { kind: "h3", text: "Form 3: else if (multiple choices)" },
      {
        kind: "p",
        text: "Conditions are checked **from top to bottom**. As soon as one condition is true, its block runs and the rest are skipped. If none match, the `else` block runs.",
      },
      {
        kind: "code",
        example: {
          code: `program NilaiHuruf
kamus
    n : integer
algoritma
    input(n)
    if n >= 80 then
        output("A")
    else if n >= 70 then
        output("B")
    else if n >= 60 then
        output("C")
    else
        output("D")
    endif
endprogram`,
          input: "75",
          output: "B",
        },
      },
      {
        kind: "p",
        text: "With input `75`: `75 >= 80` is false, next `75 >= 70` is true, so it prints `B` and stops checking.",
      },
      {
        kind: "note",
        tone: "warning",
        text: "`else if` must be written **on the same line**. Putting `if` on a new line after `else` creates a nested `if` inside `else`, which requires its own `endif`.",
      },
      {
        kind: "mistake",
        mistake: {
          title: "Using = for comparison",
          wrong: `program Cek
kamus
    x : integer
algoritma
    input(x)
    if x = 5 then
        output("lima")
    endif
endprogram`,
          error: "diharapkan kata kunci 'then' sesudah kondisi 'if'.",
          right: `program Cek
kamus
    x : integer
algoritma
    input(x)
    if x == 5 then
        output("lima")
    endif
endprogram`,
          explain: "A single `=` means *assign*, not *compare*. To check equality, use `==`.",
        },
      },
      {
        kind: "mistake",
        mistake: {
          title: "Forgetting to close with endif",
          wrong: `program Cek
kamus
    x : integer
algoritma
    input(x)
    if x > 0 then
        output("positif")
endprogram`,
          error: "kata kunci 'endif' tidak ditemukan untuk menutup percabangan 'if'.",
          right: `program Cek
kamus
    x : integer
algoritma
    input(x)
    if x > 0 then
        output("positif")
    endif
endprogram`,
          explain: "Every `if` must be closed by `endif`. The editor highlights the unclosed `if` line.",
        },
      },
    ],
  },
  {
    id: "for",
    group: "Control Flow",
    title: "Loops: for",
    summary: "Repeat a known number of times, counting up (to) or down (downto).",
    blocks: [
      {
        kind: "p",
        text: "Use `for` when **the number of repetitions is known ahead of time**, such as *print numbers 1 to 5* or *read 10 scores*. The counter variable (usually `i`) automatically increases by 1 each round.",
      },
      {
        kind: "code",
        example: {
          code: `program Kuadrat
kamus
    i : integer
algoritma
    for i <- 1 to 4 do
        output(i, "x", i, "=", i * i)
    endfor
endprogram`,
          output: `1 x 1 = 1
2 x 2 = 4
3 x 3 = 9
4 x 4 = 16`,
        },
      },
      {
        kind: "table",
        caption: "What happens on each round:",
        head: ["Round", "Value of i", "Printed output"],
        rows: [
          ["1", "1", "`1 x 1 = 1`"],
          ["2", "2", "`2 x 2 = 4`"],
          ["3", "3", "`3 x 3 = 9`"],
          ["4", "4", "`4 x 4 = 16`"],
          ["–", "done", "because `i` reached 4 (the end bound is inclusive)"],
        ],
      },
      { kind: "h3", text: "Counting down: downto" },
      {
        kind: "p",
        text: "`to` counts **up** (`i` increases by 1). To count **down**, replace `to` with `downto`: `i` decreases by 1 each round. The end value is still included.",
      },
      {
        kind: "code",
        example: {
          code: `program HitungMundur
kamus
    i : integer
algoritma
    for i <- 5 downto 1 do
        output(i)
    endfor
    output("Selesai!")
endprogram`,
          output: `5
4
3
2
1
Selesai!`,
        },
      },
      {
        kind: "note",
        tone: "warning",
        text: "`for i <- 5 to 1 do` does **not** count down. Because 5 is already greater than 1, the loop does not run at all. The editor will show a warning suggesting `downto`.",
      },
      { kind: "h3", text: "Steps other than 1: step" },
      {
        kind: "p",
        text: "Add `step` to change the increment size. With `to`, step is the **amount added**. With `downto`, step is the **amount subtracted**, so it is still written as a positive number.",
      },
      {
        kind: "code",
        example: {
          code: `program Loncat
kamus
    i : integer
algoritma
    for i <- 0 to 10 step 5 do
        output("naik", i)
    endfor
    for i <- 10 downto 0 step 5 do
        output("turun", i)
    endfor
endprogram`,
          output: `naik 0
naik 5
naik 10
turun 10
turun 5
turun 0`,
        },
      },
      {
        kind: "table",
        head: ["Code", "Successive values of i"],
        rows: [
          ["`for i <- 1 to 5 do`", "1, 2, 3, 4, 5"],
          ["`for i <- 5 downto 1 do`", "5, 4, 3, 2, 1"],
          ["`for i <- 1 to 9 step 2 do`", "1, 3, 5, 7, 9"],
          ["`for i <- 9 downto 1 step 2 do`", "9, 7, 5, 3, 1"],
          ["`for i <- 5 to 1 do`", "does not run (5 is already past 1)"],
        ],
      },
      { kind: "h3", text: "Example: summing several numbers" },
      {
        kind: "code",
        example: {
          code: `program JumlahN
kamus
    n, i, x, total : integer
algoritma
    input(n)
    total <- 0
    for i <- 1 to n do
        input(x)
        total <- total + x
    endfor
    output("Total:", total)
endprogram`,
          input: `3
10 20 30`,
          output: "Total: 60",
        },
      },
      {
        kind: "list",
        items: [
          "The counter, start bound, end bound, and step must all be `integer`.",
          "If the start bound is already past the end bound (e.g. `for i <- 5 to 1` or `for i <- 1 downto 5`), the loop body runs 0 times.",
          "With `downto`, step must be positive. `step -2` is an error; write `step 2`.",
          "Do not modify `i` inside the loop body. The editor will warn you because the iteration count can become unpredictable.",
        ],
      },
      {
        kind: "mistake",
        mistake: {
          title: "Forgetting the do keyword",
          wrong: `program Ulang
kamus
    i : integer
algoritma
    for i <- 1 to 3
        output(i)
    endfor
endprogram`,
          error: "diharapkan kata kunci 'do' sesudah nilai batas akhir (atau 'step') perulangan 'for'.",
          right: `program Ulang
kamus
    i : integer
algoritma
    for i <- 1 to 3 do
        output(i)
    endfor
endprogram`,
          explain: "A `for` header always ends with `do`, and the loop closes with `endfor`.",
        },
      },
    ],
  },
  {
    id: "while",
    group: "Control Flow",
    title: "Loops: while",
    summary: "Keep repeating as long as a condition remains true.",
    blocks: [
      {
        kind: "p",
        text: "Use `while` when **the number of repetitions is unknown**, but you know when to stop. Read it as: *while the condition is true, repeat*. The condition is checked **before** each round, so if it is false from the start, the loop body does not run at all.",
      },
      {
        kind: "code",
        example: {
          code: `program JumlahDigit
kamus
    n, jumlah : integer
algoritma
    input(n)
    jumlah <- 0
    while n > 0 do
        jumlah <- jumlah + n mod 10
        n <- n div 10
    endwhile
    output(jumlah)
endprogram`,
          input: "1234",
          output: "10",
        },
      },
      {
        kind: "table",
        caption: "With input 1234, each round takes the last digit and then drops it:",
        head: ["Round", "n at start", "n mod 10", "jumlah", "n div 10"],
        rows: [
          ["1", "1234", "4", "4", "123"],
          ["2", "123", "3", "7", "12"],
          ["3", "12", "2", "9", "1"],
          ["4", "1", "1", "10", "0"],
          ["–", "0", "", "", "stops, because `0 > 0` is false"],
        ],
      },
      {
        kind: "mistake",
        mistake: {
          title: "An infinite loop that never stops",
          wrong: `program Hitung
kamus
    x : integer
algoritma
    x <- 1
    while x <= 3 do
        output(x)
    endwhile
endprogram`,
          error: "batas maksimum langkah eksekusi (500000) terlampaui (kemungkinan perulangan tak berujung).",
          right: `program Hitung
kamus
    x : integer
algoritma
    x <- 1
    while x <= 3 do
        output(x)
        x <- x + 1
    endwhile
endprogram`,
          explain: "`x` never changes, so `x <= 3` stays true forever and the loop runs endlessly. Make sure an instruction inside the loop eventually makes the condition false.",
        },
      },
    ],
  },
  {
    id: "repeat",
    group: "Control Flow",
    title: "Loops: repeat-until",
    summary: "Repeat until a condition becomes true (runs at least once).",
    blocks: [
      {
        kind: "p",
        text: "Read it as: *repeat ... until the condition is true*. Unlike `while`, the loop body executes **first**, and the condition is checked at the end. Therefore the body **always runs at least once**. The loop **stops** when the condition evaluates to `true`.",
      },
      {
        kind: "p",
        text: "The best-fit use case: prompting for input until it is valid.",
      },
      {
        kind: "code",
        example: {
          code: `program Validasi
kamus
    x : integer
algoritma
    repeat
        input(x)
    until x > 0
    output("Bilangan positif:", x)
endprogram`,
          input: `-3
0
8`,
          output: "Bilangan positif: 8",
        },
      },
      {
        kind: "p",
        text: "Inputs `-3` and `0` are rejected because `x > 0` is still false, so the program asks again. Once `8` is entered, the condition becomes true and the loop stops. There is no `endrepeat` because the `until` line already closes the loop.",
      },
    ],
  },
  {
    id: "memilih-perulangan",
    group: "Control Flow",
    title: "Choosing the Right Loop",
    summary: "When to use for, while, or repeat-until.",
    blocks: [
      {
        kind: "table",
        head: ["", "for", "while", "repeat-until"],
        rows: [
          ["Use when", "iteration count is known", "stopping depends on a condition", "stopping depends on a condition, must run at least once"],
          ["Condition checked", "automatically by counter", "at the **start** of each round", "at the **end** of each round"],
          ["Can run 0 times?", "yes", "yes", "no, at least 1 time"],
          ["Stops when", "counter passes the end bound", "condition becomes `false`", "condition becomes `true`"],
          ["Example", "print 1 to 10 (`to`), or 10 to 1 (`downto`)", "sum the digits of a number", "prompt for input until valid"],
        ],
      },
    ],
  },

  // ======================================================== Complete Example
  {
    id: "contoh-lengkap",
    group: "Practice",
    title: "Complete Program Example",
    summary: "Combining input, loops, branching, and output.",
    blocks: [
      {
        kind: "p",
        text: "This program reads the number of students and each student's score, then displays the average, the highest score, and how many students passed (minimum score 75).",
      },
      {
        kind: "code",
        example: {
          code: `program RekapNilai
kamus
    constant BATAS_LULUS : integer = 75
    n, i, nilai, total, tertinggi, lulus : integer
    rata : real
algoritma
    input(n)
    total <- 0
    lulus <- 0
    tertinggi <- 0
    for i <- 1 to n do
        input(nilai)
        total <- total + nilai
        if nilai > tertinggi then
            tertinggi <- nilai
        endif
        if nilai >= BATAS_LULUS then
            lulus <- lulus + 1
        endif
    endfor
    rata <- total / n
    output("Rata-rata:", rata)
    output("Tertinggi:", tertinggi)
    output("Lulus:", lulus, "dari", n, "siswa")
endprogram`,
          input: `4
80 65 90 75`,
          output: `Rata-rata: 77.5
Tertinggi: 90
Lulus: 3 dari 4 siswa`,
        },
      },
      {
        kind: "steps",
        items: [
          "`input(n)` reads the number of students (4).",
          "Accumulator variables (`total`, `lulus`, `tertinggi`) are initialized to 0.",
          "`for` repeats 4 times. Each round reads one score, adds it to `total`, updates `tertinggi` if the score is higher, and increments `lulus` if the score is at least 75.",
          "After the loop, the average is computed with `/` so the result is `real` (310 / 4 = 77.5).",
          "All three results are printed with `output`.",
        ],
      },
      {
        kind: "note",
        tone: "tip",
        text: "Try modifying this program yourself: add the lowest score, or display *No one passed* when `lulus` is 0.",
      },
    ],
  },

  // ======================================================== Editor Tools
  {
    id: "error-peringatan",
    group: "Editor Tools",
    title: "Errors & Warnings",
    summary: "How to read red and yellow markers in the editor.",
    blocks: [
      {
        kind: "p",
        text: "The editor checks your code **as you type**. When there is an issue, you will see:",
      },
      {
        kind: "list",
        items: [
          "A **wavy underline** beneath the problematic code.",
          "A **message** at the end of the line explaining the issue.",
          "An **icon** beside the line number (⊗ for errors, ⚠ for warnings).",
          "A **full list of issues** in the **Problems** tab. Click any entry to jump straight to that line.",
        ],
      },
      {
        kind: "table",
        head: ["Kind", "Meaning", "Examples"],
        rows: [
          ["**Syntax error** (red)", "Code does not follow grammar rules. The program cannot run yet.", "missing `then`, `endif`, `:`, or comma"],
          ["**Type/declaration error** (red)", "Grammar is valid, but meaning is wrong. The program cannot run yet.", "undeclared variable, assigning text to a number variable"],
          ["**Runtime error** (red)", "Only discovered while the program is running.", "division by zero, missing input, uninitialized variable"],
          ["**Warning** (yellow)", "The program can still run, but something might be unintended.", "unused variable, infinite `while true` loop"],
        ],
      },
      { kind: "h3", text: "Steps to fix an error" },
      {
        kind: "steps",
        items: [
          "Start with the **topmost** error. Sometimes one mistake triggers cascading errors below it, and they all disappear once you fix the first one.",
          "Read the message carefully. It usually states what was **expected** (for example, *expected keyword 'then'*).",
          "Inspect both the highlighted line **and the line above it**. When something is missing (like `then` or a comma), it often belongs at the end of the previous line.",
          "Apply the fix and check if the marker disappears. Checking runs automatically shortly after you stop typing.",
        ],
      },
    ],
  },
  {
    id: "test-case",
    group: "Editor Tools",
    title: "Test Cases",
    summary: "Test your program against multiple inputs at once.",
    blocks: [
      {
        kind: "p",
        text: "Instead of running your program and retyping input over and over, save pairs of *input* and *expected output* as **test cases**. Your program will be checked against all of them at once.",
      },
      {
        kind: "steps",
        items: [
          "Click **+ Case** to add a new row.",
          "Fill in the **Input** column with all inputs, exactly as you would type them in the Terminal.",
          "Fill in the **Expected Output** column with the correct answer.",
          "Click **Run Tests** (or `Ctrl + Shift + Enter`) to run every case, or ▶ to run a single case.",
          "Check the **Status** column: **Passed** means your program's output matches the expected output. **Failed** means they differ—compare *Program Output* with *Expected Output*.",
        ],
      },
      {
        kind: "list",
        items: [
          "Trailing spaces on lines and trailing blank lines are ignored when comparing output.",
          "Leave *Expected Output* blank if you only want to inspect the output without comparing.",
          "Also test edge cases such as 0, negative numbers, or exact boundary values (e.g. exactly 75 for a passing threshold).",
        ],
      },
    ],
  },
  {
    id: "shortcut",
    group: "Editor Tools",
    title: "Keyboard Shortcuts",
    summary: "Quick keys in the editor.",
    blocks: [
      {
        kind: "table",
        head: ["Key", "Action"],
        rows: [
          ["`Ctrl + Enter`", "Run the program (or stop it if currently running)"],
          ["`Ctrl + Shift + Enter`", "Run all test cases"],
          ["`Tab` / `Shift + Tab`", "Indent / outdent by 4 spaces"],
          ["`Enter`", "New line keeping the same indentation as the previous line"],
        ],
      },
    ],
  },
  {
    id: "kata-kunci",
    group: "Reference",
    title: "Keyword Reference",
    summary: "Reserved words used by the language that cannot be variable names.",
    blocks: [
      {
        kind: "table",
        head: ["Group", "Keywords"],
        rows: [
          ["Structure", "`program` `kamus` `algoritma` `endprogram`"],
          ["Declarations", "`constant` `type`"],
          ["Types", "`integer` `real` `string` `char` `boolean`"],
          ["Values", "`true` `false`"],
          ["Input/Output", "`input` `output`"],
          ["Branching", "`if` `then` `else` `endif`"],
          ["Loops", "`for` `to` `downto` `step` `do` `endfor` `while` `endwhile` `repeat` `until`"],
          ["Operators", "`div` `mod` `and` `or` `not` `len`"],
        ],
      },
      {
        kind: "p",
        text: "All keywords are written in **lowercase**.",
      },
    ],
  },
];
