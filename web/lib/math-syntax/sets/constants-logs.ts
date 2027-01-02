import type { MathSet } from "../types";

export const constantsLogsSet: MathSet = {
  id: "constants-logs",
  order: 4,
  title: {
    id: "Konstanta, Eksponensial & Logaritma",
    en: "Constants, Exponentials & Logs",
  },
  description: {
    id: "Menulis pi, e, exp(x), logaritma natural ln(x)/log(x), serta logaritma basis 10 dan basis a dengan lg.",
    en: "Typing pi, e, exp(x), natural log ln(x)/log(x), and base-10 or base-a logs with lg.",
  },
  syntax: ["pi", "e^x", "exp(x)", "ln(x)", "lg(x)", "lg(x,a)"],
  exercises: [
    {
      id: "ms-constants-logs-01",
      setId: "constants-logs",
      kind: "type",
      difficulty: "easy",
      prompt: {
        id: "Ketik rumus keliling lingkaran berikut.",
        en: "Type this circumference formula.",
      },
      display: "2*pi*r",
      answer: "2*pi*r",
      hints: [
        {
          id: "Konstanta π ditulis dengan huruf kecil pi.",
          en: "The constant π is typed in lower case as pi.",
        },
        {
          id: "Sisipkan tanda * sebelum dan sesudah pi.",
          en: "Put a * sign both before and after pi.",
        },
      ],
      explanation: {
        id: "Konstanta pi ditulis huruf kecil dan tetap membutuhkan * di kedua sisinya: 2*pi*r.",
        en: "The constant pi is lower case and still needs * on both sides: 2*pi*r.",
      },
    },
    {
      id: "ms-constants-logs-02",
      setId: "constants-logs",
      kind: "type",
      difficulty: "easy",
      prompt: {
        id: "Ketik fungsi peluruhan eksponensial berikut.",
        en: "Type this exponential decay expression.",
      },
      display: "e^(-2*x)",
      answer: "e^(-2*x)",
      hints: [
        {
          id: "Gunakan huruf kecil e dengan pangkat bertanda di dalam kurung, atau pakai fungsi exp(...).",
          en: "Use lower-case e with the signed exponent in brackets, or use exp(...).",
        },
        {
          id: "Pastikan ada tanda * antara 2 dan x di dalam kurung pangkat.",
          en: "Make sure there is a * between 2 and x inside the exponent brackets.",
        },
      ],
      explanation: {
        id: "Baik e^(-2*x) maupun exp(-2*x) diterima; pangkat negatif pada e^ wajib diberi kurung.",
        en: "Both e^(-2*x) and exp(-2*x) are accepted; a negative exponent after e^ must be bracketed.",
      },
    },
    {
      id: "ms-constants-logs-03",
      setId: "constants-logs",
      kind: "type",
      difficulty: "easy",
      prompt: {
        id: "Ketik bentuk eksponensial berikut sesuai tampilannya.",
        en: "Type this exponential expression as shown.",
      },
      display: "exp(x^2 - 1)",
      answer: "exp(x^2 - 1)",
      requires: ["exp"],
      hints: [
        {
          id: "Masukkan seluruh eksponen ke dalam kurung milik exp(...).",
          en: "Put the entire exponent inside the brackets of exp(...).",
        },
        {
          id: "Argumennya adalah x^2 - 1.",
          en: "Its argument is x^2 - 1.",
        },
      ],
      explanation: {
        id: "Notasi exp(x^2 - 1) sering lebih rapi daripada e^(...) saat pangkatnya panjang.",
        en: "Using exp(x^2 - 1) is often cleaner than e^(...) when the exponent is a compound expression.",
      },
    },
    {
      id: "ms-constants-logs-04",
      setId: "constants-logs",
      kind: "fix",
      difficulty: "easy",
      prompt: {
        id: "Perbaiki penulisan konstanta dan pangkat negatif berikut.",
        en: "Fix the constant and negative exponent below.",
      },
      display: "pi*r^2 + e^(-x)",
      broken: "PI*r^2 + e^-x",
      answer: "pi*r^2 + e^(-x)",
      hints: [
        {
          id: "Periksa huruf besar pada konstanta pertama dan kurung pangkat pada suku kedua.",
          en: "Check the letter case on the first constant and the exponent brackets on the second term.",
        },
        {
          id: "Ubah PI menjadi pi, dan beri kurung pada -x setelah ^.",
          en: "Change PI to pi, and wrap -x in brackets after ^.",
        },
      ],
      explanation: {
        id: "Konstanta pi harus huruf kecil dan pangkat negatif harus dikurung: pi*r^2 + e^(-x).",
        en: "The constant pi must be lower case and negative powers must be bracketed: pi*r^2 + e^(-x).",
      },
    },
    {
      id: "ms-constants-logs-05",
      setId: "constants-logs",
      kind: "type",
      difficulty: "easy",
      prompt: {
        id: "Ketik logaritma natural berikut.",
        en: "Type this natural logarithm.",
      },
      display: "ln(3*x + 1)",
      answer: "ln(3*x + 1)",
      hints: [
        {
          id: "Argumen logaritma selalu dikurung, dan 3x tetap perlu tanda *.",
          en: "The argument of a logarithm is always bracketed, and 3x still needs *.",
        },
        {
          id: "Tulis ln(...) dengan 3*x + 1 di dalamnya.",
          en: "Write ln(...) with 3*x + 1 inside.",
        },
      ],
      explanation: {
        id: "Di STACK, ln(3*x + 1) dan log(3*x + 1) sama-sama berarti logaritma natural berbasis e.",
        en: "In STACK, both ln(3*x + 1) and log(3*x + 1) denote the natural logarithm base e.",
      },
    },
    {
      id: "ms-constants-logs-06",
      setId: "constants-logs",
      kind: "type",
      difficulty: "medium",
      prompt: {
        id: "Ketik penjumlahan logaritma basis 10 dan basis 2 berikut.",
        en: "Type this sum of base-10 and base-2 logarithms.",
      },
      display: "lg(x) + lg(x, 2)",
      answer: "lg(x) + lg(x, 2)",
      requires: ["lg"],
      hints: [
        {
          id: "Logaritma basis 10 cukup satu argumen di dalam lg(...); basis lain ditulis sebagai argumen kedua.",
          en: "A base-10 log takes one argument in lg(...); any other base goes as a second argument.",
        },
        {
          id: "Untuk basis 2, tulis x dulu lalu koma lalu 2.",
          en: "For base 2, write x first, then a comma, then 2.",
        },
      ],
      explanation: {
        id: "Gunakan lg(x) untuk log basis 10 dan lg(x, a) untuk log basis a, dengan basis selalu di posisi kedua.",
        en: "Use lg(x) for base 10 and lg(x, a) for base a, with the base always in the second position.",
      },
    },
    {
      id: "ms-constants-logs-07",
      setId: "constants-logs",
      kind: "fix",
      difficulty: "medium",
      prompt: {
        id: "Tulis ulang logaritma basis 3 ini dengan fungsi lg.",
        en: "Rewrite this base-3 logarithm with the lg function.",
      },
      display: "lg(x + 1, 3)",
      broken: "log_3(x + 1)",
      answer: "lg(x + 1, 3)",
      requires: ["lg"],
      hints: [
        {
          id: "Logaritma basis a ditulis dengan fungsi lg yang menerima dua argumen dipisahkan koma.",
          en: "A base-a logarithm is written with the lg function taking two comma-separated arguments.",
        },
        {
          id: "Letakkan x + 1 sebagai argumen pertama dan basis 3 sebagai argumen kedua.",
          en: "Put x + 1 as the first argument and base 3 as the second argument.",
        },
      ],
      explanation: {
        id: "Logaritma basis 3 dari x + 1 ditulis dengan dua argumen: lg(x + 1, 3).",
        en: "The base-3 logarithm of x + 1 is written with two arguments: lg(x + 1, 3).",
      },
    },
    {
      id: "ms-constants-logs-08",
      setId: "constants-logs",
      kind: "fix",
      difficulty: "hard",
      prompt: {
        id: "Jawaban ini terbaca tanpa error, tetapi basis logaritma pertamanya salah. Perbaiki.",
        en: "This parses with no error, but the first logarithm has the wrong base. Fix it.",
      },
      display: "lg(2*x + 1) - ln(x^2 + 1)",
      broken: "log(2*x + 1) - ln(x^2 + 1)",
      answer: "lg(2*x + 1) - ln(x^2 + 1)",
      requires: ["lg"],
      hints: [
        {
          id: "Ingat bahwa log(x) dan ln(x) di STACK sama-sama berarti logaritma natural.",
          en: "Remember that log(x) and ln(x) in STACK are both the natural logarithm.",
        },
        {
          id: "Ganti log pada suku pertama menjadi fungsi untuk basis 10.",
          en: "Change log in the first term to the base-10 log function.",
        },
      ],
      explanation: {
        id: "Karena log(...) berarti logaritma natural, log basis 10 harus ditulis lg(2*x + 1).",
        en: "Because log(...) is the natural logarithm, base-10 log must be written lg(2*x + 1).",
      },
    },
  ],
};
