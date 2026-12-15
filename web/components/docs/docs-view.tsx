"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleX,
  Code2,
  Copy,
  FileCode2,
  Info,
  Lightbulb,
  RotateCcw,
  Search,
  Terminal,
  TriangleAlert,
  Zap,
} from "lucide-react";
import { AppShell } from "@/components/shell";
import { SANDBOX_EXAMPLES, getLocalizedFlashQuiz } from "@/lib/curriculum";
import { getDocSections, DocBlock, DocExample, DocMistake, DocSection } from "@/lib/docs-content";
import { useLocale, useT } from "@/lib/locale";
import { saveFlashQuizScore, useProgress } from "@/lib/progress-store";
import { TOKEN_STYLE, tokenizeLine } from "@/lib/syntax-highlighter";
import { cn } from "@/lib/utils";

type DocsMode = "cheatsheet" | "quiz" | "ebnf";

interface SpecChapter {
  id: string;
  number: number;
  titleId: string;
  titleEn: string;
  sectionIds: string[];
}

const SPEC_CHAPTERS: SpecChapter[] = [
  {
    id: "ch-1",
    number: 1,
    titleId: "1. Kerangka & Kamus",
    titleEn: "1. Skeleton & Kamus",
    sectionIds: [
      "apa-itu-pseudocode",
      "program-pertama",
      "struktur-program",
      "komentar",
      "variabel",
      "konstanta",
    ],
  },
  {
    id: "ch-2",
    number: 2,
    titleId: "2. Tipe Data & Literal",
    titleEn: "2. Data Types & Literals",
    sectionIds: ["tipe-data", "assignment", "input", "output"],
  },
  {
    id: "ch-3",
    number: 3,
    titleId: "3. Operator & Presedensi",
    titleEn: "3. Operators & Precedence",
    sectionIds: ["operator", "prioritas"],
  },
  {
    id: "ch-4",
    number: 4,
    titleId: "4. Percabangan if-else",
    titleEn: "4. Branching (if-else)",
    sectionIds: ["if"],
  },
  {
    id: "ch-5",
    number: 5,
    titleId: "5. Kalang for/while/repeat",
    titleEn: "5. Loops (for/while/repeat)",
    sectionIds: ["for", "while", "repeat", "memilih-perulangan"],
  },
  {
    id: "ch-6",
    number: 6,
    titleId: "6. Tipe Bentukan Struct",
    titleEn: "6. Struct & Records",
    sectionIds: ["tipe-bentukan", "contoh-lengkap"],
  },
  {
    id: "ch-7",
    number: 7,
    titleId: "7. Transpilasi Go & Trace",
    titleEn: "7. Go Transpilation & Tools",
    sectionIds: ["error-peringatan", "test-case", "shortcut", "kata-kunci"],
  },
];

const SKELETON_SNIPPET_ID = `program NamaProgram
kamus
    constant PI : real = 3.14
    type bilangan : integer
    x, y : bilangan // awal: UNINITIALIZED
algoritma
    input(x)
    output(x * PI)
endprogram`;

const SKELETON_SNIPPET_EN = `program ProgramName
kamus
    constant PI : real = 3.14
    type bilangan : integer
    x, y : bilangan // initially: UNINITIALIZED
algoritma
    input(x)
    output(x * PI)
endprogram`;

const PRECEDENCE_LEVELS = [
  {
    level: 1,
    ops: "( )  len(s)  .",
    assocId: "—",
    assocEn: "—",
    descId: "Pengelompokan, panjang string & akses field",
    descEn: "Grouping, string length & struct field access",
  },
  {
    level: 2,
    ops: "^",
    assocId: "Kanan -> kiri",
    assocEn: "Right -> left",
    descId: "Pangkat (asosiatif kanan -> kiri)",
    descEn: "Exponentiation (right-associative: 2^3^2 = 512)",
  },
  {
    level: 3,
    ops: "+  -  (unary)",
    assocId: "Kanan -> kiri",
    assocEn: "Right -> left",
    descId: "Tanda positif / negatif unary",
    descEn: "Unary positive / negation",
  },
  {
    level: 4,
    ops: "*  /  div  mod  <<  >>  &",
    assocId: "Kiri -> kanan",
    assocEn: "Left -> right",
    descId: "Kali, bagi real/bulat, sisa, geser bit, bitwise AND",
    descEn: "Multiply, real/int division, remainder, bit shifts, bitwise AND",
  },
  {
    level: 5,
    ops: "+  -  |",
    assocId: "Kiri -> kanan",
    assocEn: "Left -> right",
    descId: "Tambah / gabung string, kurang, bitwise OR",
    descEn: "Addition / string concat, subtraction, bitwise OR",
  },
  {
    level: 6,
    ops: "<  <=  >  >=  ==  !=  <>",
    assocId: "Non-asosiatif",
    assocEn: "Non-associative",
    descId: "Perbandingan (non-asosiatif)",
    descEn: "Relational comparisons (non-associative)",
  },
  {
    level: 7,
    ops: "not",
    assocId: "Kanan -> kiri",
    assocEn: "Right -> left",
    descId: "Negasi logika boolean",
    descEn: "Boolean logical negation",
  },
  {
    level: 8,
    ops: "and",
    assocId: "Kiri -> kanan",
    assocEn: "Left -> right",
    descId: "DAN logika (short-circuit)",
    descEn: "Logical AND (short-circuit)",
  },
  {
    level: 9,
    ops: "or",
    assocId: "Kiri -> kanan",
    assocEn: "Left -> right",
    descId: "ATAU logika (short-circuit)",
    descEn: "Logical OR (short-circuit)",
  },
];

const EBNF_GRAMMAR = `program        = "program" IDENTIFIER
                 "kamus" { declaration }
                 "algoritma" { statement }
                 "endprogram" EOF ;

declaration    = const_decl | type_decl | var_decl ;
const_decl     = "constant" IDENTIFIER ":" type_name ( "=" | "<-" ) expr ;
type_decl      = "type" IDENTIFIER ( ":" type_name | "<" var_decl { var_decl } ">" ) ;
var_decl       = id_list ":" type_name ;
id_list        = IDENTIFIER { "," IDENTIFIER } ;
type_name      = "integer" | "real" | "string" | "boolean" | "char" | IDENTIFIER ;

statement      = assign_stmt | input_stmt | output_stmt
               | for_stmt | if_stmt | while_stmt | repeat_stmt ;
assign_stmt    = lvalue ( "=" | "<-" ) expr ;
input_stmt     = "input" "(" lvalue { "," lvalue } ")" ;
output_stmt    = "output" "(" expr { "," expr } ")" ;
for_stmt       = "for" IDENTIFIER ( "=" | "<-" ) expr ( "to" | "downto" ) expr
                 [ "step" expr ] "do" { statement } "endfor" ;
if_stmt        = "if" expr "then" { statement }
                 { "else" "if" expr "then" { statement } }
                 [ "else" { statement } ] "endif" ;
while_stmt     = "while" expr "do" { statement } "endwhile" ;
repeat_stmt    = "repeat" { statement } "until" expr ;
lvalue         = IDENTIFIER { "." IDENTIFIER } ;`;

interface EbnfCardItem {
  id: string;
  badgeId: string;
  badgeEn: string;
  titleId: string;
  titleEn: string;
  searchKeywords: string;
  items: Array<{
    labelId: string;
    labelEn: string;
    detailId: string;
    detailEn: string;
  }>;
}

const EBNF_SECTIONS: EbnfCardItem[] = [
  {
    id: "lexical",
    badgeId: "SPEC.md · Bab 2 & DECISIONS #8–9",
    badgeEn: "SPEC.md · Ch. 2 & DECISIONS #8–9",
    titleId: "Aturan Leksikal, Literal & Komentar",
    titleEn: "Lexical Rules, Literals & Comments",
    searchKeywords: "lexical literal integer real string char boolean comment smart quotes arrow",
    items: [
      {
        labelId: "integer (int64 wrap-around)",
        labelEn: "integer (int64 wrap-around)",
        detailId:
          "Bilangan bulat 64-bit signed (-9223372036854775808 s.d. 9223372036854775807) dengan perilaku wrap-around identik `int64` di Go.",
        detailEn:
          "64-bit signed integers (-9223372036854775808 to 9223372036854775807) with two's-complement wrap-around matching Go's `int64`.",
      },
      {
        labelId: "real (IEEE-754 float64)",
        labelEn: "real (IEEE-754 float64)",
        detailId:
          "Bilangan desimal memakai titik (`3.14`, `-0.5`). Format output mengikuti `fmt.Println` Go (bilangan bulat seperti `314.0` dicetak `314`).",
        detailEn:
          "Decimal floating-point values using dot notation (`3.14`, `-0.5`). Output formatting matches Go's `fmt.Println` (whole floats like `314.0` print as `314`).",
      },
      {
        labelId: "char & string",
        labelEn: "char & string",
        detailId:
          "`char` diapit petik tunggal (`'A'`, disimpan sebagai kode integer ASCII/Unicode). `string` diapit petik ganda (`\"Alpro\"`).",
        detailEn:
          "`char` uses single quotes (`'A'`, stored internally as an ASCII/Unicode integer code). `string` uses double quotes (`\"Alpro\"`).",
      },
      {
        labelId: "Komentar & Normalisasi",
        labelEn: "Comments & Normalization",
        detailId:
          "Mendukung `// ...` satu baris dan `{ ... }` blok multi-baris. Kutip pintar PowerPoint (`“”`, `‘’`) dan panah Unicode (`←`) otomatis dinormalisasi.",
        detailEn:
          "Supports single-line `// ...` and multi-line `{ ... }` block comments. Smart quotes (`“”`, `‘’`) and Unicode arrows (`←`) from slides are automatically normalized.",
      },
    ],
  },
  {
    id: "semantic",
    badgeId: "DECISIONS.md · Checker & Runtime",
    badgeEn: "DECISIONS.md · Checker & Runtime",
    titleId: "Invarian Semantic Checker & Runtime",
    titleEn: "Semantic Checker & Runtime Invariants",
    searchKeywords: "semantic checker kamus uninitialized constant else if boolean max_steps disambiguasi disambiguation",
    items: [
      {
        labelId: "Urutan Bebas di Kamus",
        labelEn: "Free Declaration Order in Kamus",
        detailId:
          "Tahap 1 memindai `type` (alias & struct) lebih dulu, sehingga variabel `t : date` sah meski ditulis sebelum `type date < ... >`.",
        detailEn:
          "Pass 1 scans all `type` declarations (aliases & structs) first, so `t : date` is valid even when written before `type date < ... >`.",
      },
      {
        labelId: "Konversi Numerik Satu Arah",
        labelEn: "One-Way Numeric Widening",
        detailId:
          "`integer -> real` otomatis/implisit. Menyimpan `real` ke `integer` ditolak secara statis oleh checker sebelum eksekusi.",
        detailEn:
          "`integer -> real` widens implicitly. Assigning a `real` expression into an `integer` variable is rejected statically by the checker.",
      },
      {
        labelId: "Kondisi Boolean Ketat & Short-Circuit",
        labelEn: "Strict Boolean Conditions & Short-Circuit",
        detailId:
          "Kondisi `if`, `else if`, `while`, dan `repeat-until` wajib bertipe `boolean` (tanpa truthiness implisit). `and`/`or` bersifat short-circuit.",
        detailEn:
          "`if`, `else if`, `while`, and `repeat-until` conditions must be strictly `boolean` (no implicit truthiness). `and`/`or` evaluate short-circuit.",
      },
      {
        labelId: "Disambiguasi `else if` & `x<-5`",
        labelEn: "`else if` & `x<-5` Disambiguation",
        detailId:
          "`else if` pada baris sama berbagi satu `endif`; `else` diikuti `if` baris baru dianggap `if` bersarang (dua `endif`). Di ekspresi, `x<-5` dipecah menjadi `x < -5`.",
        detailEn:
          "Same-line `else if` chains share one `endif`; `else` followed by a newline `if` forms a nested `if` (two `endif`s). Inside expressions, `x<-5` splits into `x < -5`.",
      },
      {
        labelId: "Sentinel UNINITIALIZED & Batas Langkah",
        labelEn: "UNINITIALIZED Sentinel & Step Limit",
        detailId:
          "Membaca variabel/field sebelum di-assign atau dibaca `input()` memicu RuntimeError. Eksekusi web dibatasi `max_steps` untuk mencegah infinite loop.",
        detailEn:
          "Reading any variable or struct field before assignment or `input()` raises a RuntimeError. Web execution enforces `max_steps` to guard against infinite loops.",
      },
    ],
  },
  {
    id: "go-parity",
    badgeId: "Go 100% Parity · package main",
    badgeEn: "Go 100% Parity · package main",
    titleId: "Pemetaan Paritas Pseudocode -> Go",
    titleEn: "Pseudocode -> Go Parity Mapping",
    searchKeywords: "go parity int64 float64 fmt.Scan fmt.Println struct deep copy div mod",
    items: [
      {
        labelId: "integer / real / boolean / char",
        labelEn: "integer / real / boolean / char",
        detailId: "`integer -> int64`, `real -> float64`, `boolean -> bool`, `char -> rune`, `string -> string`.",
        detailEn: "`integer -> int64`, `real -> float64`, `boolean -> bool`, `char -> rune`, `string -> string`.",
      },
      {
        labelId: "Pembagian `/` vs `div` / `mod`",
        labelEn: "Division `/` vs `div` / `mod`",
        detailId:
          "`a / b` ditranspilasi ke `float64(a) / float64(b)`. `a div b` -> `a / b` (truncate toward zero), `a mod b` -> `a % b` (tanda mengikuti dividen).",
        detailEn:
          "`a / b` transpiles to `float64(a) / float64(b)`. `a div b` -> `a / b` (truncates toward zero), `a mod b` -> `a % b` (sign follows dividend).",
      },
      {
        labelId: "Input & Output",
        labelEn: "Input & Output",
        detailId:
          "`input(a, b)` -> `fmt.Scan(&a, &b)` (pemisah spasi/newline). `output(a, b)` -> `fmt.Println(a, b)` (pemisah satu spasi + newline).",
        detailEn:
          "`input(a, b)` -> `fmt.Scan(&a, &b)` (whitespace-separated tokens). `output(a, b)` -> `fmt.Println(a, b)` (single-space separated + newline).",
      },
      {
        labelId: "Tipe Bentukan Struct (Value Copy)",
        labelEn: "Struct Record Types (Value Copy)",
        detailId:
          "`type Titik < x, y : real >` -> `type Titik struct { x float64; y float64 }`. Assignment `p2 <- p1` melakukan salinan mendalam (*value semantics*).",
        detailEn:
          "`type Titik < x, y : real >` -> `type Titik struct { x float64; y float64 }`. Assignment `p2 <- p1` performs a deep copy (*value semantics*).",
      },
    ],
  },
];

// ---------------------------------------------------------------------------
// Inline text: `code`, **bold**, *italic*
// ---------------------------------------------------------------------------
function Inline({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith("`") && part.endsWith("`") && part.length > 1) {
          return (
            <code
              key={i}
              className="rounded border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] px-1 py-px font-mono text-[0.85em] text-[var(--nc-brand)] dark:text-[#5eead4]"
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        if (part.startsWith("**") && part.endsWith("**")) {
          return (
            <strong key={i} className="font-semibold text-[var(--nc-fg)]">
              {part.slice(2, -2)}
            </strong>
          );
        }
        if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
          return <em key={i}>{part.slice(1, -1)}</em>;
        }
        return <React.Fragment key={i}>{part}</React.Fragment>;
      })}
    </>
  );
}

// ---------------------------------------------------------------------------
// Syntax-highlighted code block
// ---------------------------------------------------------------------------
function CodeLines({ code, compact = false }: { code: string; compact?: boolean }) {
  return (
    <pre
      className={cn(
        "min-w-0 overflow-x-auto font-mono",
        compact ? "py-2 text-[12px] leading-5" : "py-2.5 text-[12.5px] leading-6"
      )}
      style={{ tabSize: 4 }}
    >
      {code.split("\n").map((line, i) => (
        <div key={i} className="flex">
          <span className="w-9 shrink-0 select-none pr-3 text-right text-[11px] tabular-nums text-[var(--nc-fg-muted)]/55">
            {String(i + 1).padStart(2, "0")}
          </span>
          <span className="whitespace-pre pr-4">
            {line.length === 0
              ? " "
              : tokenizeLine(line).map((tok, j) => {
                  const st = TOKEN_STYLE[tok.type];
                  return (
                    <span
                      key={j}
                      style={{
                        color: st.color,
                        fontWeight: st.fontWeight,
                        fontStyle: st.fontStyle,
                      }}
                    >
                      {tok.text}
                    </span>
                  );
                })}
          </span>
        </div>
      ))}
    </pre>
  );
}

function CopyButton({ text, label }: { text: string; label?: string }) {
  const t = useT();
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard unavailable
    }
  };
  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] px-2 py-0.5 font-mono text-[11px] text-[var(--nc-fg-secondary)] transition-colors hover:border-[var(--nc-border-strong)] hover:text-[var(--nc-fg)]"
    >
      {copied ? (
        <>
          <Check className="h-3 w-3 text-[var(--nc-emerald)]" />
          <span className="text-[var(--nc-emerald-bright)]">{t.common.copied}</span>
        </>
      ) : (
        <>
          <Copy className="h-3 w-3" />
          <span>{label ?? t.common.copy}</span>
        </>
      )}
    </button>
  );
}

function CodeExample({ example, isEn }: { example: DocExample; isEn: boolean }) {
  const hasOutput = example.output !== undefined;
  return (
    <div className="w-fit max-w-full min-w-[min(100%,340px)] overflow-hidden rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-elevated-0)] shadow-xs">
      <div className="flex items-center justify-between gap-6 border-b border-[var(--nc-border-subtle)] bg-[var(--nc-bg-panel)] px-3 py-1.5">
        <span className="font-mono text-[10px] font-semibold tracking-wider text-[var(--nc-fg-muted)]">
          {hasOutput
            ? isEn
              ? "COMPLETE PROGRAM"
              : "PROGRAM LENGKAP"
            : isEn
              ? "CODE SNIPPET"
              : "POTONGAN KODE"}
        </span>
        <CopyButton text={example.code} />
      </div>

      <div className={cn(hasOutput && "md:flex")}>
        <CodeLines code={example.code} />

        {hasOutput ? (
          <div className="flex flex-col border-t border-[var(--nc-border-subtle)] bg-[var(--nc-bg-panel)]/70 font-mono text-xs md:min-w-[190px] md:border-l md:border-t-0">
            {example.input !== undefined ? (
              <div className="border-b border-[var(--nc-border-subtle)] px-3 py-2">
                <div className="mb-1 text-[10px] font-semibold tracking-wider text-[var(--nc-fg-muted)]">
                  INPUT
                </div>
                <pre className="whitespace-pre-wrap text-[var(--nc-brand)] dark:text-sky-300">
                  {example.input}
                </pre>
              </div>
            ) : null}
            <div className="flex-1 px-3 py-2">
              <div className="mb-1 text-[10px] font-semibold tracking-wider text-[var(--nc-fg-muted)]">
                OUTPUT
              </div>
              <pre className="whitespace-pre text-[var(--nc-emerald-bright)]">{example.output}</pre>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function MistakeCard({ mistake, isEn }: { mistake: DocMistake; isEn: boolean }) {
  return (
    <div className="w-fit max-w-full overflow-hidden rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-elevated-0)] shadow-xs">
      <div className="flex items-center gap-2 border-b border-[var(--nc-border-subtle)] bg-[var(--nc-bg-panel)] px-3 py-2">
        <Lightbulb className="h-3.5 w-3.5 shrink-0 text-[var(--nc-medium)]" />
        <span className="font-mono text-[10px] font-semibold tracking-wider text-[var(--nc-fg-muted)]">
          {isEn ? "COMMON MISTAKE" : "KESALAHAN UMUM"}
        </span>
        <span className="text-sm font-semibold text-[var(--nc-fg)]">{mistake.title}</span>
      </div>

      <div className="md:flex">
        <div className="min-w-0 border-[var(--nc-border-subtle)] md:border-r">
          <div className="flex items-center gap-1.5 px-3 pt-2 text-[11px] font-semibold text-[var(--nc-hard)]">
            <CircleX className="h-3.5 w-3.5" strokeWidth={2.5} /> {isEn ? "Wrong" : "Salah"}
          </div>
          <CodeLines code={mistake.wrong} />
          {mistake.input !== undefined ? (
            <div className="px-3 pb-2 font-mono text-xs text-[var(--nc-fg-muted)]">
              {isEn ? "with input:" : "dengan input:"}{" "}
              <span className="text-[var(--nc-brand)] dark:text-sky-300">{mistake.input}</span>
            </div>
          ) : null}
          <div className="mx-3 mb-3 flex items-start gap-1.5 rounded-lg border border-[var(--nc-hard)]/30 bg-[var(--nc-hard-bg)] px-2.5 py-1.5 font-mono text-xs text-[var(--nc-hard)] md:max-w-[440px]">
            <CircleX className="mt-px h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
            <span>{mistake.error}</span>
          </div>
        </div>

        <div className="min-w-0 border-t border-[var(--nc-border-subtle)] md:border-t-0">
          <div className="flex items-center gap-1.5 px-3 pt-2 text-[11px] font-semibold text-[var(--nc-emerald-bright)]">
            <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2.5} /> {isEn ? "Correct" : "Benar"}
          </div>
          <CodeLines code={mistake.right} />
        </div>
      </div>

      <div className="border-t border-[var(--nc-border-subtle)] bg-[var(--nc-bg-panel)] px-3.5 py-2.5 text-sm leading-6 text-[var(--nc-fg-secondary)]">
        <Inline text={mistake.explain} />
      </div>
    </div>
  );
}

function Block({ block, isEn }: { block: DocBlock; isEn: boolean }) {
  const bodyText = "text-[14.5px] leading-7 text-[var(--nc-fg-secondary)]";
  switch (block.kind) {
    case "p":
      return (
        <p className={bodyText}>
          <Inline text={block.text} />
        </p>
      );
    case "h3":
      return <h3 className="pt-2 text-base font-semibold text-[var(--nc-fg)]">{block.text}</h3>;
    case "code":
      return <CodeExample example={block.example} isEn={isEn} />;
    case "mistake":
      return <MistakeCard mistake={block.mistake} isEn={isEn} />;
    case "list":
      return (
        <ul className={cn("space-y-1.5", bodyText)}>
          {block.items.map((item, i) => (
            <li key={i} className="flex gap-2.5">
              <span className="mt-[11px] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--nc-brand)]" />
              <span>
                <Inline text={item} />
              </span>
            </li>
          ))}
        </ul>
      );
    case "steps":
      return (
        <ol className={cn("space-y-2", bodyText)}>
          {block.items.map((item, i) => (
            <li key={i} className="flex gap-3">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--nc-brand-tint)] font-mono text-xs font-bold text-[var(--nc-brand)] dark:text-[#5eead4]">
                {i + 1}
              </span>
              <span>
                <Inline text={item} />
              </span>
            </li>
          ))}
        </ol>
      );
    case "table":
      return (
        <div className="space-y-1.5">
          {block.caption ? (
            <p className="text-xs text-[var(--nc-fg-muted)]">
              <Inline text={block.caption} />
            </p>
          ) : null}
          <div className="overflow-x-auto rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)]">
            <table className="w-full border-collapse text-sm">
              <thead className="bg-[var(--nc-bg-panel)]">
                <tr>
                  {block.head.map((h, i) => (
                    <th
                      key={i}
                      className="border-b border-[var(--nc-border-subtle)] px-3 py-2 text-left text-[11px] font-semibold uppercase tracking-wider text-[var(--nc-fg-muted)]"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row, i) => (
                  <tr
                    key={i}
                    className="border-b border-[var(--nc-border-subtle)]/70 last:border-b-0"
                  >
                    {row.map((cell, j) => (
                      <td
                        key={j}
                        className="px-3 py-2 align-top leading-6 text-[var(--nc-fg-secondary)]"
                      >
                        <Inline text={cell} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    case "note": {
      const tone = {
        warning: {
          Icon: TriangleAlert,
          label: isEn ? "Warning" : "Perhatian",
          box: "border border-[var(--nc-medium)]/35 bg-[var(--nc-medium-bg)] text-[var(--nc-fg)]",
          icon: "text-[var(--nc-medium)]",
        },
        info: {
          Icon: Info,
          label: isEn ? "Note" : "Catatan",
          box: "border border-[var(--nc-brand)]/30 bg-[var(--nc-brand-tint)] text-[var(--nc-fg)]",
          icon: "text-[var(--nc-brand)] dark:text-[#5eead4]",
        },
        tip: {
          Icon: Lightbulb,
          label: isEn ? "Tip" : "Tips",
          box: "border border-[var(--nc-emerald)]/35 bg-[var(--nc-emerald-tint)] text-[var(--nc-fg)]",
          icon: "text-[var(--nc-emerald-bright)]",
        },
      }[block.tone];
      return (
        <div className={cn("flex gap-2.5 rounded-xl px-3.5 py-2.5 text-sm leading-6", tone.box)}>
          <tone.Icon className={cn("mt-1 h-4 w-4 shrink-0", tone.icon)} />
          <span>
            <strong className="font-semibold">{tone.label}: </strong>
            <Inline text={block.text} />
          </span>
        </div>
      );
    }
  }
}

function sectionText(section: DocSection): string {
  const parts = [section.title, section.summary];
  for (const b of section.blocks) {
    if (b.kind === "p" || b.kind === "note" || b.kind === "h3") parts.push(b.text);
    else if (b.kind === "list" || b.kind === "steps") parts.push(...b.items);
    else if (b.kind === "table") parts.push(...b.head, ...b.rows.flat());
    else if (b.kind === "code") parts.push(b.example.code);
    else if (b.kind === "mistake") parts.push(b.mistake.title, b.mistake.explain, b.mistake.error);
  }
  return parts.join(" ").toLowerCase();
}

export function DocsView() {
  const locale = useLocale();
  const isEn = locale === "en";
  const t = useT();
  const progress = useProgress();

  const [mode, setMode] = useState<DocsMode>("cheatsheet");
  const [activeChapterId, setActiveChapterId] = useState<string>(SPEC_CHAPTERS[0].id);
  const [showAllChapters, setShowAllChapters] = useState(false);
  const [chapterQuery, setChapterQuery] = useState("");
  const [ebnfQuery, setEbnfQuery] = useState("");

  // Flash Quiz state (15 questions)
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizFinished, setQuizFinished] = useState(false);

  const docSections = useMemo(() => getDocSections(locale), [locale]);
  const flashQuizQuestions = useMemo(() => getLocalizedFlashQuiz(locale), [locale]);

  const sectionById = useMemo(
    () => new Map(docSections.map((s) => [s.id, s])),
    [docSections]
  );

  const activeChapter = useMemo(
    () => SPEC_CHAPTERS.find((c) => c.id === activeChapterId) ?? SPEC_CHAPTERS[0],
    [activeChapterId]
  );

  const displayedDocSections = useMemo(() => {
    const q = chapterQuery.trim().toLowerCase();
    if (q) {
      return docSections.filter((s) => sectionText(s).includes(q));
    }
    if (showAllChapters) {
      return docSections;
    }
    return activeChapter.sectionIds
      .map((id) => sectionById.get(id))
      .filter((s): s is DocSection => Boolean(s));
  }, [chapterQuery, showAllChapters, activeChapter, sectionById, docSections]);

  const filteredEbnfSections = useMemo(() => {
    const q = ebnfQuery.trim().toLowerCase();
    if (!q) return EBNF_SECTIONS;
    return EBNF_SECTIONS.filter((s) => {
      const title = isEn ? s.titleEn : s.titleId;
      return (
        title.toLowerCase().includes(q) ||
        s.searchKeywords.toLowerCase().includes(q) ||
        s.items.some((item) => {
          const label = isEn ? item.labelEn : item.labelId;
          const detail = isEn ? item.detailEn : item.detailId;
          return label.toLowerCase().includes(q) || detail.toLowerCase().includes(q);
        })
      );
    });
  }, [ebnfQuery, isEn]);

  const handleOpenQuiz = () => {
    setMode("quiz");
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleSelectChapter = (chapterId: string) => {
    setMode("cheatsheet");
    setActiveChapterId(chapterId);
    setShowAllChapters(false);
    setChapterQuery("");
    setTimeout(() => {
      document.getElementById("chapter-reference")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 40);
  };

  // Quiz handlers
  const currentQuestion = flashQuizQuestions[quizIndex];
  const selectedOption = currentQuestion ? quizAnswers[currentQuestion.id] : undefined;
  const totalQuestions = flashQuizQuestions.length;

  const currentQuizScore = useMemo(
    () =>
      flashQuizQuestions.reduce((acc, q) => {
        return acc + (quizAnswers[q.id] === q.correctIndex ? 1 : 0);
      }, 0),
    [quizAnswers, flashQuizQuestions]
  );

  const handleChooseOption = (optionIndex: number) => {
    if (!currentQuestion || selectedOption !== undefined) return;
    setQuizAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: optionIndex,
    }));
  };

  const handleNextOrFinishQuiz = () => {
    if (quizIndex < totalQuestions - 1) {
      setQuizIndex((idx) => idx + 1);
      return;
    }
    setQuizFinished(true);
    saveFlashQuizScore(currentQuizScore, totalQuestions);
  };

  const handleRetakeQuiz = () => {
    setQuizIndex(0);
    setQuizAnswers({});
    setQuizFinished(false);
  };

  const ctaButton = (
    <button
      type="button"
      onClick={handleOpenQuiz}
      className="nc-press inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg bg-[var(--nc-brand)] px-3.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[var(--nc-brand-hover)]"
    >
      <Zap className="h-3.5 w-3.5" />
      <span>{locale === "en" ? "Start Quiz" : "Mulai Kuis"}</span>
    </button>
  );

  return (
    <AppShell activeNav="docs" ctaSlot={ctaButton}>
      <div className="mx-auto flex w-full max-w-[1440px] flex-col lg:flex-row">
        {/* Left Reference Sidebar (Desktop lg+) */}
        <aside className="hidden w-[264px] shrink-0 border-r border-[var(--nc-border-subtle)] bg-[var(--nc-bg-panel)] lg:block">
          <div className="sticky top-14 flex h-[calc(100dvh-56px)] flex-col justify-between overflow-y-auto p-4">
            <div className="space-y-4">
              <div>
                <h2 className="text-base font-bold tracking-tight text-[var(--nc-fg)]">
                  {locale === "en" ? "Alpro 1 Reference" : "Referensi Alpro 1"}
                </h2>
                <p className="mt-0.5 text-xs text-[var(--nc-fg-muted)]">
                  Telkom Univ · CAK1BAB3 (W1–W15)
                </p>
              </div>

              {/* 3 Primary Mode Tabs */}
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => setMode("cheatsheet")}
                  className={cn(
                    "nc-press flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition-colors",
                    mode === "cheatsheet"
                      ? "bg-[var(--nc-brand)] text-white shadow-xs"
                      : "border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] text-[var(--nc-fg-secondary)] hover:border-[var(--nc-border-strong)] hover:text-[var(--nc-fg)]"
                  )}
                >
                  <BookOpen className="h-4 w-4 shrink-0" />
                  <span>{locale === "en" ? "Syntax Cheatsheet" : "Cheatsheet Sintaks"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setMode("quiz")}
                  className={cn(
                    "nc-press flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition-colors",
                    mode === "quiz"
                      ? "bg-[var(--nc-brand)] text-white shadow-xs"
                      : "border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] text-[var(--nc-fg-secondary)] hover:border-[var(--nc-border-strong)] hover:text-[var(--nc-fg)]"
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    <Zap className="h-4 w-4 shrink-0" />
                    <span>{t.docs.tabs.flashQuiz}</span>
                  </span>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 font-mono text-[10px] font-bold",
                      mode === "quiz"
                        ? "bg-white/20 text-white"
                        : "border border-[var(--nc-emerald)]/35 bg-[var(--nc-emerald-tint)] text-[var(--nc-emerald-bright)]"
                    )}
                  >
                    15 {locale === "en" ? "Qs" : "Soal"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setMode("ebnf")}
                  className={cn(
                    "nc-press flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition-colors",
                    mode === "ebnf"
                      ? "bg-[var(--nc-brand)] text-white shadow-xs"
                      : "border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] text-[var(--nc-fg-secondary)] hover:border-[var(--nc-border-strong)] hover:text-[var(--nc-fg)]"
                  )}
                >
                  <Code2 className="h-4 w-4 shrink-0" />
                  <span>{locale === "en" ? "EBNF Specification" : "Spesifikasi EBNF"}</span>
                </button>
              </div>

              {/* BAB SPESIFIKASI (1-7) */}
              <div className="border-t border-[var(--nc-border-subtle)] pt-4">
                <div className="mb-2 px-1 text-[10px] font-bold uppercase tracking-wider text-[var(--nc-fg-muted)]">
                  {locale === "en" ? "SPEC CHAPTERS (1–7)" : "BAB SPESIFIKASI (1–7)"}
                </div>
                <ul className="space-y-1">
                  {SPEC_CHAPTERS.map((ch) => {
                    const isActive =
                      mode === "cheatsheet" && !showAllChapters && activeChapterId === ch.id;
                    return (
                      <li key={ch.id}>
                        <button
                          type="button"
                          onClick={() => handleSelectChapter(ch.id)}
                          className={cn(
                            "flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition-colors",
                            isActive
                              ? "border border-[var(--nc-brand)]/45 bg-[var(--nc-brand-tint)] font-semibold text-[var(--nc-fg)]"
                              : "border border-transparent text-[var(--nc-fg-muted)] hover:bg-[var(--nc-bg-interactive)] hover:text-[var(--nc-fg)]"
                          )}
                        >
                          <span className="truncate">
                            {locale === "en" ? ch.titleEn : ch.titleId}
                          </span>
                          <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-60" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>

            {/* Bottom Official Source Card */}
            <div className="mt-5 rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] p-3 text-[11px]">
              <div className="font-semibold text-[var(--nc-fg)]">
                {locale === "en" ? "Official Source: docs/SPEC.md" : "Sumber Resmi: docs/SPEC.md"}
              </div>
              <p className="mt-1 leading-relaxed text-[var(--nc-fg-muted)]">
                {locale === "en"
                  ? `Python & TS Engine Parity · ${SANDBOX_EXAMPLES.length} fixture examples/`
                  : `Selaras Python & TS Engine · ${SANDBOX_EXAMPLES.length} fixture examples/`}
              </p>
            </div>
          </div>
        </aside>

        {/* Main Content Viewport */}
        <div className="min-w-0 flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
          {/* Mobile Top Mode Switcher (< lg) */}
          <div className="mb-5 space-y-2.5 lg:hidden">
            <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-[var(--nc-border)] bg-[var(--nc-bg-panel)] p-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setMode("cheatsheet")}
                className={cn(
                  "cursor-pointer rounded-lg py-2 transition-colors",
                  mode === "cheatsheet"
                    ? "bg-[var(--nc-brand)] text-white"
                    : "text-[var(--nc-fg-muted)]"
                )}
              >
                {t.docs.tabs.cheatsheet}
              </button>
              <button
                type="button"
                onClick={() => setMode("quiz")}
                className={cn(
                  "cursor-pointer rounded-lg py-2 transition-colors",
                  mode === "quiz"
                    ? "bg-[var(--nc-brand)] text-white"
                    : "text-[var(--nc-fg-muted)]"
                )}
              >
                {t.docs.tabs.flashQuiz} (15)
              </button>
              <button
                type="button"
                onClick={() => setMode("ebnf")}
                className={cn(
                  "cursor-pointer rounded-lg py-2 transition-colors",
                  mode === "ebnf"
                    ? "bg-[var(--nc-brand)] text-white"
                    : "text-[var(--nc-fg-muted)]"
                )}
              >
                EBNF
              </button>
            </div>
          </div>

          {/* =============================================================== */}
          {/* MODE 1: CHEATSHEET SINTAKS + 7-CHAPTER SPECIFICATION REFERENCE  */}
          {/* =============================================================== */}
          <div key={mode} className="nc-tab-panel-enter">
          {mode === "cheatsheet" ? (
            <div className="space-y-6">
              {/* Header */}
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-[var(--nc-fg)] sm:text-[26px]">
                    {locale === "en"
                      ? "Kamus, Operator & Alpro 1 Specification Cheatsheet"
                      : "Cheatsheet Kamus, Operator & Spesifikasi Alpro 1"}
                  </h1>
                  <p className="mt-1 text-sm text-[var(--nc-fg-muted)]">
                    {locale === "en"
                      ? "Compact CAK1BAB3 syntax overview, UNINITIALIZED runtime rules, 9-level operator precedence, and Go parity."
                      : "Ringkasan padat sintaks CAK1BAB3, aturan runtime UNINITIALIZED, 9 tingkat presedensi, dan paritas Go."}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] font-semibold">
                  <span className="rounded-lg border border-[var(--nc-brand)]/40 bg-[var(--nc-brand-tint)] px-2.5 py-1 text-[var(--nc-brand)] dark:text-[#5eead4]">
                    SPEC.md · W1-W15
                  </span>
                  <span className="rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1 text-cyan-700 dark:text-[#5eead4]">
                    Go 100% Parity
                  </span>
                </div>
              </div>

              {/* 2x2 NeetCode Bento Grid (matches nc-08-cheatsheets-spec.png) */}
              <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                {/* Card 1: Kerangka Wajib & Aturan Kamus */}
                <section className="nc-page-enter nc-stagger-1 nc-card-lift flex flex-col justify-between rounded-2xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] p-4 shadow-xs">
                  <div>
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <h2 className="text-sm font-bold text-[var(--nc-fg)]">
                        {locale === "en"
                          ? "1. Mandatory Skeleton & Kamus Rules"
                          : "1. Kerangka Wajib & Aturan Kamus"}
                      </h2>
                      <span className="rounded-md border border-[var(--nc-brand)]/35 bg-[var(--nc-brand-tint)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--nc-brand)] dark:text-sky-300">
                        {locale === "en" ? "Lowercase Required" : "Wajib Lowercase"}
                      </span>
                    </div>

                    <div className="overflow-hidden rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-elevated-0)]">
                      <CodeLines code={isEn ? SKELETON_SNIPPET_EN : SKELETON_SNIPPET_ID} compact />
                    </div>
                  </div>

                  <div className="mt-3 space-y-2 text-xs">
                    <div className="flex items-center gap-2.5 rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-panel)] px-3 py-2">
                      <span className="shrink-0 rounded-md border border-[var(--nc-medium)]/40 bg-[var(--nc-medium-bg)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--nc-medium)]">
                        UNINITIALIZED
                      </span>
                      <span className="text-[var(--nc-fg-secondary)]">
                        {locale === "en"
                          ? "Reading an unassigned variable triggers RuntimeError."
                          : "Membaca variabel belum diisi memicu RuntimeError."}
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5 rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-panel)] px-3 py-2">
                      <span className="shrink-0 rounded-md border border-sky-500/35 bg-sky-500/10 px-2 py-0.5 font-mono text-[11px] font-bold text-sky-700 dark:text-sky-300">
                        constant
                      </span>
                      <span className="text-[var(--nc-fg-secondary)]">
                        {locale === "en"
                          ? "Fixed value (= or <-); immutable inside algoritma."
                          : "Nilai tetap (= atau <-), tidak boleh diubah di algoritma."}
                      </span>
                    </div>

                    <div className="flex items-center gap-2.5 rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-panel)] px-3 py-2">
                      <span className="shrink-0 rounded-md border border-[var(--nc-emerald)]/35 bg-[var(--nc-emerald-tint)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--nc-emerald-bright)]">
                        {locale === "en" ? "Any Order" : "Urutan Bebas"}
                      </span>
                      <span className="text-[var(--nc-fg-secondary)]">
                        {locale === "en"
                          ? "Variables, constants, aliases, and structs may appear in any order in kamus."
                          : "Variabel, constant, alias, dan struct bebas urut di kamus."}
                      </span>
                    </div>
                  </div>
                </section>

                {/* Card 2: Operator Aritmetika, Pembagian & Logika */}
                <section className="nc-page-enter nc-stagger-2 nc-card-lift flex flex-col rounded-2xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] p-4 shadow-xs">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <h2 className="text-sm font-bold text-[var(--nc-fg)]">
                      {locale === "en"
                        ? "2. Arithmetic, Division & Logical Operators"
                        : "2. Operator Aritmetika, Pembagian & Logika"}
                    </h2>
                    <span className="rounded-md border border-cyan-500/35 bg-cyan-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-cyan-700 dark:text-cyan-300">
                      {locale === "en" ? "Go int64 Semantics" : "Semantik Go int64"}
                    </span>
                  </div>

                  <div className="grid flex-1 grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {[
                      {
                        op: "<-  =",
                        badge: "Assignment",
                        pillClass:
                          "border-[var(--nc-brand)]/40 bg-[var(--nc-brand-tint)] text-[var(--nc-brand)] dark:text-sky-300",
                        descId: "Isi variabel / field struct. Wajib tipe kompatibel.",
                        descEn: "Assign variable / struct field. Types must match.",
                      },
                      {
                        op: "div / mod",
                        badge: locale === "en" ? "int64 Division" : "Bagi Bulat int64",
                        pillClass:
                          "border-[var(--nc-emerald)]/40 bg-[var(--nc-emerald-tint)] text-[var(--nc-emerald-bright)]",
                        descId: "Truncate menuju nol (-7 div 2 = -3), identik Go.",
                        descEn: "Truncates toward zero (-7 div 2 = -3), matching Go.",
                      },
                      {
                        op: "/",
                        badge: locale === "en" ? "IEEE-754 Real" : "Bagi Real IEEE-754",
                        pillClass:
                          "border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-300",
                        descId: "Selalu menghasilkan real (5 / 2 = 2.5).",
                        descEn: "Always produces real (5 / 2 = 2.5).",
                      },
                      {
                        op: "<>  !=",
                        badge: locale === "en" ? "Not Equal" : "Tidak Sama",
                        pillClass:
                          "border-[var(--nc-medium)]/40 bg-[var(--nc-medium-bg)] text-[var(--nc-medium)]",
                        descId: "Operator perbandingan non-asosiatif -> boolean.",
                        descEn: "Non-associative comparison returning boolean.",
                      },
                      {
                        op: "and  or  not",
                        badge: locale === "en" ? "Boolean Logic" : "Logika Boolean",
                        pillClass:
                          "border-purple-500/40 bg-purple-500/15 text-purple-700 dark:text-purple-300",
                        descId: "Short-circuit evaluation; kondisi if/while wajib boolean.",
                        descEn: "Short-circuit evaluation; if/while conditions require boolean.",
                      },
                      {
                        op: "^  len(s)",
                        badge: locale === "en" ? "Power & String" : "Pangkat & String",
                        pillClass:
                          "border-cyan-500/40 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300",
                        descId: "Pangkat kanan-ke-kiri: 2 ^ 3 ^ 2 = 512.",
                        descEn: "Right-associative power: 2 ^ 3 ^ 2 = 512.",
                      },
                    ].map((card) => (
                      <div
                        key={card.op}
                        className="flex flex-col justify-between rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-panel)] p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <code
                            className={cn(
                              "rounded-md border px-2 py-0.5 font-mono text-[11px] font-bold",
                              card.pillClass
                            )}
                          >
                            {card.op}
                          </code>
                          <span className="text-[11px] font-semibold text-[var(--nc-fg)]">
                            {card.badge}
                          </span>
                        </div>
                        <p className="mt-2.5 text-xs leading-relaxed text-[var(--nc-fg-muted)]">
                          {locale === "en" ? card.descEn : card.descId}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Card 3: Presedensi Operator 9 Tingkat */}
                <section className="nc-page-enter nc-stagger-3 nc-card-lift rounded-2xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] p-4 shadow-xs">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <h2 className="text-sm font-bold text-[var(--nc-fg)]">
                      {locale === "en"
                        ? "3. 9-Level Operator Precedence"
                        : "3. Presedensi Operator 9 Tingkat"}
                    </h2>
                    <span className="rounded-md border border-purple-500/35 bg-purple-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-purple-700 dark:text-purple-300">
                      {locale === "en" ? "1 Highest -> 9 Lowest" : "1 Tertinggi -> 9 Terendah"}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    {PRECEDENCE_LEVELS.map((row) => (
                      <div
                        key={row.level}
                        className={cn(
                          "flex flex-wrap items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-xs",
                          row.level === 1
                            ? "border-[var(--nc-brand)]/45 bg-[var(--nc-brand-tint)]"
                            : "border-[var(--nc-border-subtle)] bg-[var(--nc-bg-panel)]"
                        )}
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className={cn(
                              "flex h-5 w-5 shrink-0 items-center justify-center rounded-md font-mono text-[11px] font-bold",
                              row.level === 1
                                ? "bg-[var(--nc-brand)] text-white"
                                : "bg-[var(--nc-bg-interactive)] text-[var(--nc-fg-secondary)]"
                            )}
                          >
                            {row.level}
                          </span>
                          <code className="font-mono text-[11.5px] font-semibold text-[var(--nc-fg)]">
                            {row.ops}
                          </code>
                        </div>
                        <span className="text-[11px] text-[var(--nc-fg-muted)]">
                          {locale === "en" ? row.descEn : row.descId}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Card 4: Pola Perulangan & Tipe Bentukan Struct */}
                <section className="nc-page-enter nc-stagger-4 nc-card-lift flex flex-col justify-between rounded-2xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] p-4 shadow-xs">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-sm font-bold text-[var(--nc-fg)]">
                        {locale === "en"
                          ? "4. Loop Patterns & Record Structs"
                          : "4. Pola Perulangan & Tipe Bentukan Struct"}
                      </h2>
                      <span className="rounded-md border border-[var(--nc-emerald)]/35 bg-[var(--nc-emerald-tint)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--nc-emerald-bright)]">
                        Deep-Copy &amp; Go Parity
                      </span>
                    </div>

                    {/* 3 Loop Mini-Cards */}
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                      {[
                        {
                          name: "for",
                          tag: locale === "en" ? "Counted" : "Cacah",
                          code: "for i <- 1 to n do\n  total <- total + i\nendfor",
                        },
                        {
                          name: "while",
                          tag: "0..N",
                          code: "while x mod 2 == 0 do\n  input(x)\nendwhile",
                        },
                        {
                          name: "repeat",
                          tag: "1..N",
                          code: "repeat\n  k <- k + 1\nuntil k == n",
                        },
                      ].map((lp) => (
                        <div
                          key={lp.name}
                          className="rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-panel)] p-2.5"
                        >
                          <div className="mb-1.5 flex items-center justify-between font-mono text-[11px]">
                            <strong className="text-[var(--nc-fg)]">{lp.name}</strong>
                            <span className="font-semibold text-[var(--nc-brand)] dark:text-sky-300">
                              {lp.tag}
                            </span>
                          </div>
                          <pre className="overflow-x-auto font-mono text-[11px] leading-5 text-[var(--nc-fg-secondary)]">
                            {lp.code}
                          </pre>
                        </div>
                      ))}
                    </div>

                    {/* Side-by-side Struct Deep-Copy vs Go Struct */}
                    <div>
                      <div className="mb-2 font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--nc-fg-muted)]">
                        {locale === "en"
                          ? "RECORD / STRUCT TYPE (WEEKS 4 & 12–15)"
                          : "TIPE BENTUKAN RECORD / STRUCT (MINGGU 4 & 12–15)"}
                      </div>

                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <div className="rounded-xl border border-[var(--nc-brand)]/35 bg-[var(--nc-bg-elevated-0)] p-3">
                          <span className="inline-block rounded-md border border-[var(--nc-brand)]/35 bg-[var(--nc-brand-tint)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--nc-brand)] dark:text-sky-300">
                            Pseudocode Struct (Deep-Copy)
                          </span>
                          <pre className="mt-2 overflow-x-auto font-mono text-[11.5px] leading-5 text-[var(--nc-fg-secondary)]">
{isEn
  ? `type Titik <
    x, y : real
>
p1, p2 : Titik
p2 <- p1 // value copy`
  : `type Titik <
    x, y : real
>
p1, p2 : Titik
p2 <- p1 // salin nilai`}
                          </pre>
                        </div>

                        <div className="rounded-xl border border-cyan-500/35 bg-[var(--nc-bg-elevated-0)] p-3">
                          <span className="inline-block rounded-md border border-cyan-500/35 bg-cyan-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-cyan-700 dark:text-cyan-300">
                            {locale === "en" ? "Go Struct Transpilation" : "Transpilasi Go Struct"}
                          </span>
                          <pre className="mt-2 overflow-x-auto font-mono text-[11.5px] leading-5 text-[var(--nc-fg-secondary)]">
{`type Titik struct {
    x float64
    y float64
}
p2 = p1 // value copy Go`}
                          </pre>
                        </div>
                      </div>
                    </div>
                  </div>

                  <p className="mt-3 text-[11px] text-[var(--nc-fg-muted)]">
                    {locale === "en"
                      ? "Note: Struct assignment deep-copies every field, including nested structs."
                      : "Catatan: Assignment struct menyalin seluruh field (deep-copy), termasuk struct bersarang."}
                  </p>
                </section>
              </div>

              {/* Emerald CTA Banner to Flash Quiz (matches nc-08-cheatsheets-spec.png) */}
              <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[var(--nc-emerald)]/40 bg-[var(--nc-emerald-tint)] p-4 sm:flex-row sm:items-center sm:px-5">
                <div className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--nc-emerald)]/40 bg-[var(--nc-bg-elevated-0)]/80 text-[var(--nc-emerald-bright)]">
                    <Zap className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-[var(--nc-fg)]">
                      {locale === "en"
                        ? "Ready to Test Your Alpro 1 Kamus, Operators & Loop Skills?"
                        : "Siap Uji Pemahaman Kamus, Operator & Kalang Alpro 1?"}
                    </h3>
                    <p className="mt-0.5 text-xs text-[var(--nc-fg-secondary)]">
                      {progress.flashQuizScore
                        ? locale === "en"
                          ? `15 interactive rapid-fire questions · Last saved score: ${progress.flashQuizScore.score}/${progress.flashQuizScore.total} (localStorage).`
                          : `15 soal kilat interaktif lengkap dengan evaluasi tipe & transpilasi Go · Skor terakhir: ${progress.flashQuizScore.score}/${progress.flashQuizScore.total}.`
                        : locale === "en"
                          ? "15 interactive rapid-fire questions covering typing & Go parity · Saved locally in localStorage."
                          : "15 soal kilat interaktif lengkap dengan evaluasi tipe & transpilasi Go · Progres tersimpan di localStorage."}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleOpenQuiz}
                  className="nc-press inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-[var(--nc-emerald)] px-4 py-2.5 text-xs font-bold text-[#041718] shadow-xs transition-opacity hover:opacity-90"
                >
                  <span>
                    {locale === "en"
                      ? "Start 15-Question Alpro 1 Flash Quiz"
                      : "Mulai Kuis Kilat 15 Soal Alpro 1"}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Detailed Curriculum Reference Chapters (all 22 v1 DOC_SECTIONS accessible!) */}
              <section
                id="chapter-reference"
                className="scroll-mt-20 space-y-5 border-t border-[var(--nc-border-subtle)] pt-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--nc-brand)] dark:text-[#5eead4]">
                      {locale === "en" ? "DETAILED CURRICULUM GUIDE" : "PANDUAN LENGKAP BAB SPESIFIKASI"}
                    </span>
                    <h2 className="mt-0.5 text-lg font-bold text-[var(--nc-fg)]">
                      {chapterQuery.trim()
                        ? `${locale === "en" ? "Search results for" : "Hasil pencarian"} "${chapterQuery}"`
                        : showAllChapters
                          ? locale === "en"
                            ? "All 7 Chapters (Complete Reference)"
                            : "Semua 7 Bab (Referensi Lengkap)"
                          : locale === "en"
                            ? activeChapter.titleEn
                            : activeChapter.titleId}
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <label className="relative">
                      <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--nc-fg-muted)]" />
                      <input
                        type="search"
                        value={chapterQuery}
                        onChange={(e) => setChapterQuery(e.target.value)}
                        placeholder={t.docs.searchPlaceholder}
                        className="h-8 w-52 rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-card)] pl-8 pr-2.5 font-mono text-xs text-[var(--nc-fg)] outline-none placeholder:text-[var(--nc-fg-muted)] focus:border-[var(--nc-brand)] sm:w-64"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setChapterQuery("");
                        setShowAllChapters((prev) => !prev);
                      }}
                      className={cn(
                        "h-8 cursor-pointer rounded-lg border px-2.5 text-xs font-semibold transition-colors",
                        showAllChapters
                          ? "border-[var(--nc-brand)] bg-[var(--nc-brand)] text-white"
                          : "border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] text-[var(--nc-fg-secondary)] hover:text-[var(--nc-fg)]"
                      )}
                    >
                      {showAllChapters
                        ? locale === "en"
                          ? "Single Chapter"
                          : "Per Bab"
                        : locale === "en"
                          ? "Show All 7 Chapters"
                          : "Tampilkan Semua Bab"}
                    </button>
                  </div>
                </div>

                {/* Mobile / Compact Chapter Selector Pills */}
                <div className="flex flex-wrap gap-1.5 lg:hidden">
                  {SPEC_CHAPTERS.map((ch) => (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => handleSelectChapter(ch.id)}
                      className={cn(
                        "cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors",
                        !showAllChapters && activeChapterId === ch.id
                          ? "bg-[var(--nc-brand)] text-white"
                          : "border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] text-[var(--nc-fg-muted)]"
                      )}
                    >
                      {locale === "en" ? ch.titleEn : ch.titleId}
                    </button>
                  ))}
                </div>

                {displayedDocSections.length === 0 ? (
                  <div className="rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] p-6 text-center text-sm text-[var(--nc-fg-muted)]">
                    {locale === "en"
                      ? `No reference sections matched "${chapterQuery}".`
                      : `Tidak ada bagian referensi yang cocok dengan "${chapterQuery}".`}
                  </div>
                ) : (
                  <div className="space-y-8">
                    {displayedDocSections.map((sec) => (
                      <article
                        key={sec.id}
                        id={sec.id}
                        className="scroll-mt-20 rounded-2xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] p-5 shadow-xs"
                      >
                        <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[var(--nc-brand)] dark:text-[#5eead4]">
                          {sec.group}
                        </div>
                        <h3 className="mt-1 text-xl font-bold tracking-tight text-[var(--nc-fg)]">
                          {sec.title}
                        </h3>
                        <p className="mt-1 text-xs text-[var(--nc-fg-muted)]">{sec.summary}</p>
                        <div className="mt-4 space-y-4">
                          {sec.blocks.map((block, idx) => (
                            <Block key={idx} block={block} isEn={isEn} />
                          ))}
                        </div>
                      </article>
                    ))}
                  </div>
                )}

                {/* Prev / Next Chapter Navigation */}
                {!showAllChapters && !chapterQuery.trim() ? (
                  <div className="flex items-center justify-between gap-2 pt-2">
                    {activeChapter.number > 1 ? (
                      <button
                        type="button"
                        onClick={() => handleSelectChapter(`ch-${activeChapter.number - 1}`)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--nc-border)] bg-[var(--nc-bg-card)] px-3.5 py-2 text-xs font-semibold text-[var(--nc-fg)] transition-colors hover:border-[var(--nc-brand)]"
                      >
                        <span>&lt;-</span>
                        <span>
                          {locale === "en"
                            ? SPEC_CHAPTERS[activeChapter.number - 2].titleEn
                            : SPEC_CHAPTERS[activeChapter.number - 2].titleId}
                        </span>
                      </button>
                    ) : (
                      <div />
                    )}

                    {activeChapter.number < SPEC_CHAPTERS.length ? (
                      <button
                        type="button"
                        onClick={() => handleSelectChapter(`ch-${activeChapter.number + 1}`)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--nc-border)] bg-[var(--nc-bg-card)] px-3.5 py-2 text-xs font-semibold text-[var(--nc-fg)] transition-colors hover:border-[var(--nc-brand)]"
                      >
                        <span>
                          {locale === "en"
                            ? SPEC_CHAPTERS[activeChapter.number].titleEn
                            : SPEC_CHAPTERS[activeChapter.number].titleId}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </section>
            </div>
          ) : null}

          {/* =============================================================== */}
          {/* MODE 2: KUIS KILAT — 15 SOAL INTERAKTIF                         */}
          {/* =============================================================== */}
          {mode === "quiz" ? (
            <div className="mx-auto max-w-3xl space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-[var(--nc-fg)]">
                    {t.docs.flashQuiz.title}
                  </h1>
                  <p className="mt-1 text-sm text-[var(--nc-fg-muted)]">
                    {t.docs.flashQuiz.subtitle}
                  </p>
                </div>

                {progress.flashQuizScore ? (
                  <div className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--nc-emerald)]/35 bg-[var(--nc-emerald-tint)] px-3 py-1.5 font-mono text-xs font-semibold text-[var(--nc-emerald-bright)]">
                    <Award className="h-4 w-4" />
                    <span>
                      {t.docs.flashQuiz.bestScoreLabel}: {progress.flashQuizScore.score}/
                      {progress.flashQuizScore.total}
                    </span>
                  </div>
                ) : null}
              </div>

              {!quizFinished && currentQuestion ? (
                <div className="space-y-4 rounded-2xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] p-5 shadow-xs">
                  {/* Progress Bar & Meta */}
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-semibold text-[var(--nc-fg)]">
                        {t.docs.flashQuiz.questionProgress} {quizIndex + 1} / {totalQuestions}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="rounded-md border border-[var(--nc-brand)]/35 bg-[var(--nc-brand-tint)] px-2 py-0.5 font-mono text-[11px] font-semibold text-[var(--nc-brand)] dark:text-sky-300">
                          {currentQuestion.category}
                        </span>
                        <span className="rounded-md border border-[var(--nc-emerald)]/35 bg-[var(--nc-emerald-tint)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--nc-emerald-bright)]">
                          {t.docs.flashQuiz.scoreLabel}: {currentQuizScore}
                        </span>
                      </div>
                    </div>

                    <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--nc-bg-interactive)]">
                      <div
                        className="h-full rounded-full bg-[var(--nc-brand)] transition-[width] duration-500 ease-out"
                        style={{ width: `${Math.round(((quizIndex + 1) / totalQuestions) * 100)}%` }}
                      />
                    </div>
                  </div>

                  {/* Question Prompt */}
                  <h2 className="text-base font-bold leading-relaxed text-[var(--nc-fg)]">
                    <Inline text={currentQuestion.prompt} />
                  </h2>

                  {/* Optional Syntax-Highlighted Code Snippet */}
                  {currentQuestion.codeSnippet ? (
                    <div className="overflow-hidden rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-elevated-0)]">
                      <CodeLines code={currentQuestion.codeSnippet} compact />
                    </div>
                  ) : null}

                  {/* 4 Clickable Options */}
                  <div className="space-y-2">
                    {currentQuestion.options.map((opt, idx) => {
                      const letter = String.fromCharCode(65 + idx);
                      const isAnswered = selectedOption !== undefined;
                      const isSelected = selectedOption === idx;
                      const isCorrect = idx === currentQuestion.correctIndex;

                      return (
                        <button
                          key={idx}
                          type="button"
                          disabled={isAnswered}
                          onClick={() => handleChooseOption(idx)}
                          className={cn(
                            "nc-press flex w-full items-start gap-3 rounded-xl border px-3.5 py-3 text-left text-sm transition-all",
                            !isAnswered &&
                              "cursor-pointer border-[var(--nc-border)] bg-[var(--nc-bg-panel)] text-[var(--nc-fg-secondary)] hover:border-[var(--nc-brand)] hover:text-[var(--nc-fg)]",
                            isAnswered &&
                              isCorrect &&
                              "border-[var(--nc-emerald)] bg-[var(--nc-emerald-tint)] text-[var(--nc-fg)]",
                            isAnswered &&
                              isSelected &&
                              !isCorrect &&
                              "border-[var(--nc-hard)] bg-[var(--nc-hard-bg)] text-[var(--nc-fg)]",
                            isAnswered &&
                              !isCorrect &&
                              !isSelected &&
                              "border-[var(--nc-border-subtle)] bg-[var(--nc-bg-panel)]/50 text-[var(--nc-fg-muted)] opacity-70"
                          )}
                        >
                          <span
                            className={cn(
                              "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold",
                              isAnswered && isCorrect
                                ? "bg-[var(--nc-emerald)] text-[#041718]"
                                : isAnswered && isSelected && !isCorrect
                                  ? "bg-[var(--nc-hard)] text-white"
                                  : "bg-[var(--nc-bg-interactive)] text-[var(--nc-fg-secondary)]"
                            )}
                          >
                            {letter}
                          </span>
                          <span className="flex-1 leading-relaxed">
                            <Inline text={opt} />
                          </span>
                          {isAnswered && isCorrect ? (
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--nc-emerald-bright)]" />
                          ) : null}
                          {isAnswered && isSelected && !isCorrect ? (
                            <CircleX className="mt-0.5 h-4 w-4 shrink-0 text-[var(--nc-hard)]" />
                          ) : null}
                        </button>
                      );
                    })}
                  </div>

                  {/* Instant Explanation Card */}
                  {selectedOption !== undefined ? (
                    <div
                      key={`${currentQuestion.id}-${selectedOption}`}
                      className={cn(
                        "rounded-xl border p-3.5 text-sm leading-relaxed",
                        selectedOption === currentQuestion.correctIndex
                          ? "nc-verdict-accepted border-[var(--nc-emerald)]/40 bg-[var(--nc-emerald-tint)]"
                          : "nc-verdict-shake border-[var(--nc-medium)]/40 bg-[var(--nc-medium-bg)]"
                      )}
                    >
                      <div className="mb-1 flex items-center gap-1.5 text-xs font-bold text-[var(--nc-fg)]">
                        <Lightbulb className="h-4 w-4 text-[var(--nc-emerald-bright)]" />
                        <span>{t.docs.flashQuiz.explanationLabel}</span>
                      </div>
                      <p className="text-[var(--nc-fg-secondary)]">
                        <Inline text={currentQuestion.explanation} />
                      </p>
                    </div>
                  ) : null}

                  {/* Footer Next/Finish Action */}
                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      onClick={handleRetakeQuiz}
                      className="nc-press inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] px-3 py-1.5 text-xs font-semibold text-[var(--nc-fg-muted)] transition-colors hover:text-[var(--nc-fg)]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>{t.common.reset}</span>
                    </button>

                    <button
                      type="button"
                      disabled={selectedOption === undefined}
                      onClick={handleNextOrFinishQuiz}
                      className="nc-press inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[var(--nc-brand)] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[var(--nc-brand-hover)] disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      <span>
                        {quizIndex < totalQuestions - 1
                          ? t.docs.flashQuiz.nextQuestion
                          : t.docs.flashQuiz.finishQuiz}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ) : (
                /* Final Score Summary */
                <div className="space-y-5 rounded-2xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] p-6 shadow-xs">
                  <div className="flex flex-col items-center text-center">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--nc-emerald)]/40 bg-[var(--nc-emerald-tint)] text-[var(--nc-emerald-bright)]">
                      <Award className="h-6 w-6" />
                    </span>
                    <h2 className="mt-3 text-xl font-bold text-[var(--nc-fg)]">
                      {locale === "en" ? "Flash Quiz Complete!" : "Kuis Kilat Selesai!"}
                    </h2>
                    <div className="mt-2 font-mono text-3xl font-extrabold text-[var(--nc-emerald-bright)]">
                      {currentQuizScore} / {totalQuestions}
                    </div>
                    <p className="mt-1 text-sm text-[var(--nc-fg-muted)]">
                      {currentQuizScore >= 13
                        ? locale === "en"
                          ? "Excellent mastery of Alpro 1 syntax, typing, and Go parity."
                          : "Penguasaan sangat kuat terhadap sintaks Alpro 1, aturan tipe, dan paritas Go."
                        : currentQuizScore >= 9
                          ? locale === "en"
                            ? "Solid foundation! Review the missed rules below to hit 15/15."
                            : "Fondasi sudah baik! Ulas kembali soal yang keliru di bawah untuk mencapai 15/15."
                          : locale === "en"
                            ? "Keep practicing! Revisit the Cheatsheet bento cards and retake the quiz."
                            : "Terus berlatih! Baca kembali kartu Cheatsheet lalu ulangi kuis."}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={handleRetakeQuiz}
                        className="nc-press inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[var(--nc-brand)] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[var(--nc-brand-hover)]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>{t.docs.flashQuiz.retakeQuiz}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setMode("cheatsheet")}
                        className="nc-press inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] px-4 py-2 text-xs font-semibold text-[var(--nc-fg)] transition-colors hover:border-[var(--nc-brand)]"
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        <span>{t.docs.tabs.cheatsheet}</span>
                      </button>
                    </div>
                  </div>

                  {/* Per-question recap */}
                  <div className="space-y-2 border-t border-[var(--nc-border-subtle)] pt-4">
                    <div className="text-xs font-bold uppercase tracking-wider text-[var(--nc-fg-muted)]">
                      {locale === "en" ? "Answer Breakdown" : "Ringkasan Jawaban"}
                    </div>
                    {flashQuizQuestions.map((q, idx) => {
                      const picked = quizAnswers[q.id];
                      const ok = picked === q.correctIndex;
                      return (
                        <div
                          key={q.id}
                          className="flex items-start gap-2.5 rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-panel)] p-3 text-xs"
                        >
                          {ok ? (
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--nc-emerald-bright)]" />
                          ) : (
                            <CircleX className="mt-0.5 h-4 w-4 shrink-0 text-[var(--nc-hard)]" />
                          )}
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="font-semibold text-[var(--nc-fg)]">
                              #{idx + 1} [{q.category}] <Inline text={q.prompt} />
                            </div>
                            <div className="text-[var(--nc-fg-muted)]">
                              <Inline text={q.explanation} />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ) : null}

          {/* =============================================================== */}
          {/* MODE 3: SPESIFIKASI FORMAL EBNF & DECISIONS                     */}
          {/* =============================================================== */}
          {mode === "ebnf" ? (
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-[var(--nc-fg)]">
                    {locale === "en"
                      ? "Formal EBNF Grammar & Semantic Specification"
                      : "Spesifikasi Formal EBNF & Semantik Alpro 1"}
                  </h1>
                  <p className="mt-1 text-sm text-[var(--nc-fg-muted)]">
                    {locale === "en"
                      ? "Authoritative grammar rules from docs/SPEC.md and docs/DECISIONS.md shared by the Python compiler and TypeScript engine."
                      : "Aturan tata bahasa formal dari docs/SPEC.md dan docs/DECISIONS.md yang diterapkan identik di compiler Python dan engine TypeScript."}
                  </p>
                </div>

                <label className="relative">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--nc-fg-muted)]" />
                  <input
                    type="search"
                    value={ebnfQuery}
                    onChange={(e) => setEbnfQuery(e.target.value)}
                    placeholder={
                      locale === "en"
                        ? "Filter EBNF rules, Go parity..."
                        : "Cari aturan EBNF, paritas Go..."
                    }
                    className="h-9 w-60 rounded-xl border border-[var(--nc-border)] bg-[var(--nc-bg-card)] pl-8 pr-3 font-mono text-xs text-[var(--nc-fg)] outline-none placeholder:text-[var(--nc-fg-muted)] focus:border-[var(--nc-brand)]"
                  />
                </label>
              </div>

              {/* Formal EBNF Grammar Card */}
              <section className="overflow-hidden rounded-2xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] shadow-xs">
                <div className="flex items-center justify-between gap-2 border-b border-[var(--nc-border-subtle)] bg-[var(--nc-bg-panel)] px-4 py-2.5">
                  <div className="flex items-center gap-2">
                    <FileCode2 className="h-4 w-4 text-[var(--nc-brand)] dark:text-[#5eead4]" />
                    <span className="font-mono text-xs font-bold text-[var(--nc-fg)]">
                      {isEn
                        ? "docs/SPEC.md · Formal Grammar (EBNF)"
                        : "docs/SPEC.md · Tata Bahasa Formal (EBNF)"}
                    </span>
                  </div>
                  <CopyButton text={EBNF_GRAMMAR} />
                </div>
                <pre className="overflow-x-auto bg-[var(--nc-bg-elevated-0)] p-4 font-mono text-[12.5px] leading-6 text-[var(--nc-fg-secondary)]">
                  {EBNF_GRAMMAR}
                </pre>
              </section>

              {/* Precedence & Associativity Full Table */}
              <section className="overflow-hidden rounded-2xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] shadow-xs">
                <div className="border-b border-[var(--nc-border-subtle)] bg-[var(--nc-bg-panel)] px-4 py-2.5">
                  <h2 className="text-xs font-bold text-[var(--nc-fg)]">
                    {locale === "en"
                      ? "Operator Precedence & Associativity (Levels 1–9)"
                      : "Tabel Prioritas & Asosiativitas Operator (Tingkat 1–9)"}
                  </h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead className="border-b border-[var(--nc-border-subtle)] bg-[var(--nc-bg-panel)]/70 font-mono text-[11px] text-[var(--nc-fg-muted)]">
                      <tr>
                        <th className="px-4 py-2">Level</th>
                        <th className="px-4 py-2">Operator</th>
                        <th className="px-4 py-2">
                          {locale === "en" ? "Associativity" : "Asosiativitas"}
                        </th>
                        <th className="px-4 py-2">
                          {locale === "en" ? "Description" : "Keterangan"}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--nc-border-subtle)]/70">
                      {PRECEDENCE_LEVELS.map((row) => (
                        <tr key={row.level} className="hover:bg-[var(--nc-bg-interactive)]/40">
                          <td className="px-4 py-2 font-mono font-bold text-[var(--nc-brand)] dark:text-[#5eead4]">
                            {row.level}
                          </td>
                          <td className="px-4 py-2 font-mono font-semibold text-[var(--nc-fg)]">
                            {row.ops}
                          </td>
                          <td className="px-4 py-2 font-mono text-[var(--nc-fg-muted)]">
                            {locale === "en" ? row.assocEn : row.assocId}
                          </td>
                          <td className="px-4 py-2 text-[var(--nc-fg-secondary)]">
                            {locale === "en" ? row.descEn : row.descId}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Filtered Semantic, Lexical & Go Parity Spec Cards */}
              <div className="grid grid-cols-1 gap-4">
                {filteredEbnfSections.map((sec) => (
                  <section
                    key={sec.id}
                    className="rounded-2xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] p-4 shadow-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-sm font-bold text-[var(--nc-fg)]">
                        {isEn ? sec.titleEn : sec.titleId}
                      </h2>
                      <span className="rounded-md border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--nc-fg-muted)]">
                        {isEn ? sec.badgeEn : sec.badgeId}
                      </span>
                    </div>
                    <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-2">
                      {sec.items.map((item) => (
                        <div
                          key={item.labelId}
                          className="rounded-xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-panel)] p-3"
                        >
                          <div className="font-mono text-xs font-bold text-[var(--nc-fg)]">
                            {isEn ? item.labelEn : item.labelId}
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-[var(--nc-fg-secondary)]">
                            <Inline text={isEn ? item.detailEn : item.detailId} />
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>
                ))}
              </div>

              {/* Quick Link to Sandbox */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-panel)] px-4 py-3 text-xs">
                <span className="text-[var(--nc-fg-secondary)]">
                  {locale === "en"
                    ? "Want to test any EBNF construct live with Error Lens and Go transpilation?"
                    : "Ingin menguji aturan EBNF di atas secara langsung dengan Error Lens dan transpilasi Go?"}
                </span>
                <Link
                  href="/sandbox"
                  className="nc-press inline-flex items-center gap-1.5 rounded-lg bg-[var(--nc-brand)] px-3 py-1.5 font-semibold text-white transition-colors hover:bg-[var(--nc-brand-hover)]"
                >
                  <Terminal className="h-3.5 w-3.5" />
                  <span>{t.nav.openSandbox}</span>
                </Link>
              </div>
            </div>
          ) : null}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
