import type { MathSet } from "../types";

export const basicsSet: MathSet = {
  id: "basics",
  order: 1,
  title: {
    id: "Dasar Perkalian & Kurung",
    en: "Multiplication & Brackets",
  },
  description: {
    id: "Tanda kali eksplisit *, kurung biasa ( ), pangkat ^, dan perbedaan huruf besar-kecil.",
    en: "Explicit * multiplication, round brackets ( ), powers with ^, and case-sensitive variables.",
  },
  syntax: ["*", "( )", "^", "A vs a"],
  exercises: [
    {
      id: "ms-basics-01",
      setId: "basics",
      kind: "type",
      difficulty: "easy",
      prompt: {
        id: "Ketik bentuk aljabar berikut dalam sintaks STACK.",
        en: "Type this algebraic expression in STACK syntax.",
      },
      display: "3*x + 5",
      answer: "3*x + 5",
      hints: [
        {
          id: "Setiap perkalian antara angka dan variabel harus ditulis secara eksplisit.",
          en: "Every product between a number and a variable must be written explicitly.",
        },
        {
          id: "Gunakan tanda * di antara 3 dan x.",
          en: "Place a * sign between 3 and x.",
        },
      ],
      explanation: {
        id: "Dalam sintaks STACK, perkalian tidak pernah tersirat sehingga 3x harus ditulis 3*x.",
        en: "In STACK syntax multiplication is never implied, so 3x must be typed as 3*x.",
      },
    },
    {
      id: "ms-basics-02",
      setId: "basics",
      kind: "type",
      difficulty: "easy",
      prompt: {
        id: "Ketik polinomial kuadrat berikut.",
        en: "Type this quadratic polynomial.",
      },
      display: "2*x^2 - 7*x + 4",
      answer: "2*x^2 - 7*x + 4",
      hints: [
        {
          id: "Pangkat ditulis dengan tanda ^, dan setiap koefisien perlu tanda *.",
          en: "Powers use ^, and every coefficient needs a * sign.",
        },
        {
          id: "Tulis suku pertama sebagai 2*x^2, lalu kurangi 7*x dan tambah 4.",
          en: "Write the first term as 2*x^2, then subtract 7*x and add 4.",
        },
      ],
      explanation: {
        id: "Gunakan ^ untuk pangkat dan sisipkan * antara koefisien dan variabel pada setiap suku.",
        en: "Use ^ for exponents and put * between each coefficient and its variable.",
      },
    },
    {
      id: "ms-basics-03",
      setId: "basics",
      kind: "type",
      difficulty: "easy",
      prompt: {
        id: "Ketik hasil kali variabel dengan ekspresi di dalam kurung ini.",
        en: "Type this product of a variable and a bracketed sum.",
      },
      display: "x*(x + 3)",
      answer: "x*(x + 3)",
      hints: [
        {
          id: "Di depan kurung buka, tanda kali tetap wajib ditulis.",
          en: "A multiplication sign is still required right before an opening bracket.",
        },
        {
          id: "Sisipkan * antara x dan kurung (x + 3).",
          en: "Insert * between x and the bracket (x + 3).",
        },
      ],
      explanation: {
        id: "Menulis x(x + 3) membuat sistem membacanya seperti pemanggilan fungsi, jadi tambahkan * sebelum kurung.",
        en: "Writing x(x + 3) looks like a function call to the parser, so put * before the opening bracket.",
      },
    },
    {
      id: "ms-basics-04",
      setId: "basics",
      kind: "fix",
      difficulty: "easy",
      prompt: {
        id: "Perbaiki jawaban ini agar semua perkaliannya terbaca dengan benar.",
        en: "Fix this answer so every multiplication is recognised.",
      },
      display: "4*x*y - 2*y^2",
      broken: "4xy - 2y^2",
      answer: "4*x*y - 2*y^2",
      hints: [
        {
          id: "Variabel hanya satu huruf; dua huruf yang menempel dibaca sebagai satu nama tak dikenal.",
          en: "Variables are single letters; two letters stuck together are read as one unknown name.",
        },
        {
          id: "Pisahkan 4, x, dan y dengan *, begitu juga antara 2 dan y^2.",
          en: "Separate 4, x and y with *, and do the same between 2 and y^2.",
        },
      ],
      explanation: {
        id: "Tambahkan * di antara setiap angka dan variabel, termasuk antara x dan y, sehingga menjadi 4*x*y - 2*y^2.",
        en: "Insert * between every number and variable, including between x and y, giving 4*x*y - 2*y^2.",
      },
    },
    {
      id: "ms-basics-05",
      setId: "basics",
      kind: "type",
      difficulty: "medium",
      prompt: {
        id: "Ketik perkalian dua faktor berikut.",
        en: "Type this product of two factors.",
      },
      display: "(2*x - 1)*(x + 5)",
      answer: "(2*x - 1)*(x + 5)",
      hints: [
        {
          id: "Dua pasang kurung yang bersebelahan tetap membutuhkan tanda kali.",
          en: "Two pairs of brackets placed side by side still need a multiplication sign.",
        },
        {
          id: "Jangan lupa * di dalam faktor pertama dan * di antara kedua kurung.",
          en: "Remember * inside the first factor as well as * between the two brackets.",
        },
      ],
      explanation: {
        id: "Letakkan * di antara kurung tutup dan kurung buka: (2*x - 1)*(x + 5).",
        en: "Place * between the closing and opening brackets: (2*x - 1)*(x + 5).",
      },
    },
    {
      id: "ms-basics-06",
      setId: "basics",
      kind: "fix",
      difficulty: "medium",
      prompt: {
        id: "Perbaiki tanda kurung pada ekspresi bertingkat ini.",
        en: "Fix the brackets in this nested expression.",
      },
      display: "3*(2*(x - 1) + 4)",
      broken: "3*[2*(x - 1) + 4]",
      answer: "3*(2*(x - 1) + 4)",
      hints: [
        {
          id: "Hanya kurung biasa yang boleh dipakai untuk mengelompokkan operasi.",
          en: "Only round brackets may be used to group terms.",
        },
        {
          id: "Ganti kedua kurung siku [ dan ] dengan ( dan ).",
          en: "Replace both square brackets [ and ] with ( and ).",
        },
      ],
      explanation: {
        id: "Kurung siku [ ] dan kurung kurawal { } tidak dipakai untuk pengelompokan; gunakan kurung biasa ( ) di setiap tingkat.",
        en: "Square brackets [ ] and braces { } are not used for grouping; use round brackets ( ) at every level.",
      },
    },
    {
      id: "ms-basics-07",
      setId: "basics",
      kind: "type",
      difficulty: "medium",
      prompt: {
        id: "Ketik ekspresi berikut dengan memperhatikan huruf besar dan kecil.",
        en: "Type this expression, paying attention to letter case.",
      },
      display: "A*t^2 + b*t - c",
      answer: "A*t^2 + b*t - c",
      hints: [
        {
          id: "Huruf besar dan huruf kecil dianggap variabel yang berbeda.",
          en: "Upper-case and lower-case letters are treated as different variables.",
        },
        {
          id: "Gunakan A kapital untuk koefisien pertama, sedangkan t, b, dan c huruf kecil.",
          en: "Use capital A for the first coefficient, with lower-case t, b and c.",
        },
      ],
      explanation: {
        id: "Variabel bersifat peka huruf besar-kecil, jadi A dan a tidak saling menggantikan.",
        en: "Variables are case sensitive, so A and a are not interchangeable.",
      },
    },
    {
      id: "ms-basics-08",
      setId: "basics",
      kind: "fix",
      difficulty: "medium",
      prompt: {
        id: "Perbaiki operator pangkat dan perkalian yang tidak valid di bawah ini.",
        en: "Fix the invalid power and multiplication operators below.",
      },
      display: "-(x - 3)^2 + 5*x",
      broken: "-(x - 3)**2 + 5×x",
      answer: "-(x - 3)^2 + 5*x",
      hints: [
        {
          id: "Operator pangkat bukan bintang ganda, dan perkalian memakai karakter keyboard biasa.",
          en: "The power operator is not a double asterisk, and multiplication uses an ordinary keyboard character.",
        },
        {
          id: "Ganti ** dengan ^ dan ganti simbol × dengan *.",
          en: "Replace ** with ^ and replace the × symbol with *.",
        },
      ],
      explanation: {
        id: "Gunakan ^ untuk pangkat dan * untuk perkalian, bukan ** atau simbol Unicode ×.",
        en: "Use ^ for powers and * for multiplication, rather than ** or the Unicode symbol ×.",
      },
    },
  ],
};
