import type { MathSet } from "../types";

export const rootsAbsSet: MathSet = {
  id: "roots-abs",
  order: 3,
  title: {
    id: "Akar & Nilai Mutlak",
    en: "Roots & Absolute Value",
  },
  description: {
    id: "Menulis akar kuadrat dengan sqrt, akar pangkat n dengan root(x,n), dan nilai mutlak dengan abs.",
    en: "Writing square roots with sqrt, nth roots with root(x,n), and absolute values with abs.",
  },
  syntax: ["sqrt(x)", "root(x,n)", "abs(x)"],
  exercises: [
    {
      id: "ms-roots-abs-01",
      setId: "roots-abs",
      kind: "type",
      difficulty: "easy",
      prompt: {
        id: "Ketik bentuk akar kuadrat ini menggunakan fungsi akar.",
        en: "Type this square root using the square root function.",
      },
      display: "sqrt(x + 4)",
      answer: "sqrt(x + 4)",
      requires: ["sqrt"],
      hints: [
        {
          id: "Akar kuadrat ditulis dengan nama fungsi diikuti kurung biasa.",
          en: "A square root is written with a function name followed by round brackets.",
        },
        {
          id: "Masukkan seluruh x + 4 ke dalam sqrt(...).",
          en: "Place the whole x + 4 inside sqrt(...).",
        },
      ],
      explanation: {
        id: "Akar kuadrat ditulis sebagai sqrt(...) dengan seluruh ekspresi di bawah tanda akar berada di dalam kurung.",
        en: "Square roots use sqrt(...) with the entire radicand placed inside the brackets.",
      },
    },
    {
      id: "ms-roots-abs-02",
      setId: "roots-abs",
      kind: "type",
      difficulty: "easy",
      prompt: {
        id: "Ketik bentuk nilai mutlak berikut.",
        en: "Type this absolute value expression.",
      },
      display: "abs(2*x - 5)",
      answer: "abs(2*x - 5)",
      requires: ["abs"],
      hints: [
        {
          id: "Garis tegak | | tidak bisa dipakai; gunakan fungsi nilai mutlak.",
          en: "Vertical bars | | are not allowed; use the absolute value function.",
        },
        {
          id: "Tulis abs(...) dengan 2*x - 5 di dalamnya.",
          en: "Write abs(...) with 2*x - 5 inside.",
        },
      ],
      explanation: {
        id: "Nilai mutlak selalu ditulis abs(...) karena tanda | tidak diterima parser STACK.",
        en: "Absolute values are always written abs(...) because vertical bars | are rejected by the STACK parser.",
      },
    },
    {
      id: "ms-roots-abs-03",
      setId: "roots-abs",
      kind: "fix",
      difficulty: "easy",
      prompt: {
        id: "Perbaiki simbol akar dan perkalian pada jawaban ini.",
        en: "Fix the root symbol and multiplication in this answer.",
      },
      display: "3*sqrt(x^2 + 1)",
      broken: "3√(x^2 + 1)",
      answer: "3*sqrt(x^2 + 1)",
      requires: ["sqrt"],
      hints: [
        {
          id: "Simbol √ dari copy-paste tidak dikenali, dan koefisien di depan fungsi tetap perlu *.",
          en: "A pasted √ symbol is not recognised, and a coefficient before a function still needs *.",
        },
        {
          id: "Ganti √ dengan sqrt dan tambahkan * setelah angka 3.",
          en: "Replace √ with sqrt and insert * after 3.",
        },
      ],
      explanation: {
        id: "Ketik sqrt(...) dengan huruf biasa dan sisipkan * antara 3 dan sqrt.",
        en: "Type sqrt(...) in plain ASCII and place * between 3 and sqrt.",
      },
    },
    {
      id: "ms-roots-abs-04",
      setId: "roots-abs",
      kind: "type",
      difficulty: "easy",
      prompt: {
        id: "Ketik akar pangkat tiga berikut menggunakan fungsi akar (bukan pangkat pecahan).",
        en: "Type this cube root using a root function (not a fractional power).",
      },
      display: "root(x, 3)",
      answer: "root(x, 3)",
      requires: ["root"],
      hints: [
        {
          id: "Fungsi root menerima dua argumen yang dipisahkan koma.",
          en: "The root function takes two comma-separated arguments.",
        },
        {
          id: "Urutannya adalah bilangan di dalam akar dulu, baru derajat akarnya.",
          en: "The order is the expression inside the root first, then the root degree.",
        },
      ],
      explanation: {
        id: "Akar pangkat n dari x ditulis root(x, n), jadi akar pangkat tiga dari x adalah root(x, 3).",
        en: "The nth root of x is written root(x, n), so the cube root of x is root(x, 3).",
      },
    },
    {
      id: "ms-roots-abs-05",
      setId: "roots-abs",
      kind: "fix",
      difficulty: "medium",
      prompt: {
        id: "Ubah tanda garis tegak di bawah ini menjadi sintaks STACK yang valid.",
        en: "Convert the vertical bars below into valid STACK syntax.",
      },
      display: "abs(x - 3) + 2*abs(x)",
      broken: "|x - 3| + 2*|x|",
      answer: "abs(x - 3) + 2*abs(x)",
      requires: ["abs"],
      hints: [
        {
          id: "Setiap pasangan garis tegak harus diganti dengan fungsi abs(...).",
          en: "Each pair of vertical bars must be replaced with abs(...).",
        },
        {
          id: "Pertahankan tanda * antara 2 dan fungsi abs kedua.",
          en: "Keep the * sign between 2 and the second abs call.",
        },
      ],
      explanation: {
        id: "Ganti setiap |...| dengan abs(...), sehingga menjadi abs(x - 3) + 2*abs(x).",
        en: "Replace each |...| with abs(...), giving abs(x - 3) + 2*abs(x).",
      },
    },
    {
      id: "ms-roots-abs-06",
      setId: "roots-abs",
      kind: "type",
      difficulty: "medium",
      prompt: {
        id: "Ketik akar pangkat empat berikut menggunakan fungsi akar (bukan pangkat pecahan).",
        en: "Type this fourth root using a root function (not a fractional power).",
      },
      display: "root(2*x - 1, 4)",
      answer: "root(2*x - 1, 4)",
      requires: ["root"],
      hints: [
        {
          id: "Letakkan seluruh ekspresi di bawah akar sebagai argumen pertama root.",
          en: "Put the whole expression inside the radical as the first argument to root.",
        },
        {
          id: "Jangan lupa * pada 2*x, lalu koma, lalu derajat 4.",
          en: "Remember * in 2*x, then a comma, then the degree 4.",
        },
      ],
      explanation: {
        id: "Argumen pertama root adalah ekspresi 2*x - 1 dan argumen keduanya adalah derajat akar 4.",
        en: "The first argument of root is the radicand 2*x - 1 and the second argument is the degree 4.",
      },
    },
    {
      id: "ms-roots-abs-07",
      setId: "roots-abs",
      kind: "fix",
      difficulty: "medium",
      prompt: {
        id: "Urutan argumen pada fungsi root ini terbalik. Perbaiki agar cocok dengan rumus.",
        en: "The arguments to root are swapped. Fix them to match the formula.",
      },
      display: "root(x^2 + 1, 3)",
      broken: "root(3, x^2 + 1)",
      answer: "root(x^2 + 1, 3)",
      requires: ["root"],
      hints: [
        {
          id: "root(a, b) berarti akar pangkat b dari a, bukan sebaliknya.",
          en: "root(a, b) means the bth root of a, not the other way round.",
        },
        {
          id: "Tukar posisi 3 dan x^2 + 1 di dalam kurung root.",
          en: "Swap 3 and x^2 + 1 inside the root brackets.",
        },
      ],
      explanation: {
        id: "Dalam root(x, n), ekspresi yang diakarkan ditulis pertama dan derajat akar ditulis kedua: root(x^2 + 1, 3).",
        en: "In root(x, n), the radicand comes first and the degree comes second: root(x^2 + 1, 3).",
      },
    },
    {
      id: "ms-roots-abs-08",
      setId: "roots-abs",
      kind: "type",
      difficulty: "hard",
      prompt: {
        id: "Ketik pecahan yang memuat akar dan nilai mutlak berikut.",
        en: "Type this fraction combining a square root and an absolute value.",
      },
      display: "sqrt(1 - x^2)/(abs(x) + 1)",
      answer: "sqrt(1 - x^2)/(abs(x) + 1)",
      hints: [
        {
          id: "Pembilang memakai sqrt(...), sedangkan penyebut berupa penjumlahan sehingga perlu dikurung.",
          en: "The numerator uses sqrt(...), while the denominator is a sum and needs brackets.",
        },
        {
          id: "Bungkus abs(x) + 1 dengan kurung biasa di belakang tanda /.",
          en: "Wrap abs(x) + 1 in round brackets after the / sign.",
        },
      ],
      explanation: {
        id: "Penyebut abs(x) + 1 terdiri dari dua suku, jadi harus dikurung menjadi sqrt(1 - x^2)/(abs(x) + 1).",
        en: "The denominator abs(x) + 1 has two terms, so it must be bracketed: sqrt(1 - x^2)/(abs(x) + 1).",
      },
    },
  ],
};
