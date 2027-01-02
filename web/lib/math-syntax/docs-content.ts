import type { LocalizedText } from "./types";

export interface MathDocRow {
  write: string;
  avoid?: string;
  note: LocalizedText;
}

export interface MathDocSection {
  id: string;
  title: LocalizedText;
  intro: LocalizedText;
  rows: MathDocRow[];
}

export const MATH_DOC_SECTIONS: MathDocSection[] = [
  {
    id: "preview",
    title: {
      id: "Cara membaca pratinjau",
      en: "How to read the preview",
    },
    intro: {
      id: "Setiap kali kamu mengetik, pratinjau menampilkan rumus tepat seperti yang dipahami sistem. Selalu cocokkan pratinjau dengan rumus yang kamu maksud sebelum mengirim jawaban.",
      en: "As you type, the live preview renders the exact expression the grader understands. Always compare the preview against your intended formula before submitting.",
    },
    rows: [
      {
        write: "2*x + 3",
        note: {
          id: "Tanda * hilang di pratinjau dan tampil rapi sebagai 2x + 3 jika perkalian sudah terbaca benar.",
          en: "The * sign disappears in the preview and renders cleanly as 2x + 3 once multiplication is recognised.",
        },
      },
      {
        write: "(x + 1)/(x - 2)",
        avoid: "x + 1/x - 2",
        note: {
          id: "Periksa apakah garis pecahan membentang di bawah seluruh pembilang dan di atas seluruh penyebut.",
          en: "Check that the fraction bar spans the entire numerator and the entire denominator.",
        },
      },
      {
        write: "x^(1/2)",
        avoid: "x^1/2",
        note: {
          id: "Pastikan seluruh pecahan 1/2 tampil kecil di posisi pangkat, bukan turun menjadi dibagi 2.",
          en: "Confirm that the whole fraction 1/2 sits raised as an exponent rather than dividing by 2.",
        },
      },
      {
        write: "sin(x)^2",
        avoid: "sin^2(x)",
        note: {
          id: "Pratinjau menampilkan sin²(x) walaupun kamu mengetik sin(x)^2.",
          en: "The preview displays sin²(x) even though you type sin(x)^2.",
        },
      },
    ],
  },
  {
    id: "multiplication",
    title: {
      id: "Perkalian",
      en: "Multiplication",
    },
    intro: {
      id: "Perkalian tidak pernah tersirat. Selalu tulis tanda bintang * di antara angka, variabel, kurung, konstanta, dan fungsi.",
      en: "Multiplication is never implied. Always type an asterisk * between numbers, variables, brackets, constants and functions.",
    },
    rows: [
      {
        write: "2*x",
        avoid: "2x",
        note: {
          id: "Antara angka dan variabel wajib ada *.",
          en: "Put * between a number and a variable.",
        },
      },
      {
        write: "x*(x + 1)",
        avoid: "x(x + 1)",
        note: {
          id: "Tanpa *, x(...) terbaca seperti pemanggilan fungsi.",
          en: "Without *, x(...) looks like a function call.",
        },
      },
      {
        write: "(x + 1)*(x - 1)",
        avoid: "(x + 1)(x - 1)",
        note: {
          id: "Dua kurung yang bersebelahan tetap membutuhkan *.",
          en: "Adjacent bracketed groups still need *.",
        },
      },
      {
        write: "a*b*c",
        avoid: "abc",
        note: {
          id: "Variabel hanya satu huruf; huruf yang menempel dianggap nama tak dikenal.",
          en: "Variables are single letters; joined letters are read as an unknown name.",
        },
      },
      {
        write: "2*sin(x)",
        avoid: "2sin(x)",
        note: {
          id: "Sisipkan * di depan nama fungsi maupun konstanta seperti pi.",
          en: "Insert * before function names and constants such as pi.",
        },
      },
    ],
  },
  {
    id: "powers",
    title: {
      id: "Pangkat",
      en: "Powers",
    },
    intro: {
      id: "Gunakan tanda ^ untuk perpangkatan. Bungkus eksponen negatif, pecahan, atau yang memuat operasi dengan kurung biasa.",
      en: "Use ^ for powers. Wrap negative, fractional or compound exponents in round brackets.",
    },
    rows: [
      {
        write: "x^3",
        avoid: "x**3",
        note: {
          id: "Operator pangkat adalah ^, bukan **.",
          en: "The power operator is ^, not **.",
        },
      },
      {
        write: "x^(-2)",
        avoid: "x^-2",
        note: {
          id: "Eksponen bertanda negatif atau plus wajib dikurung.",
          en: "Signed exponents must always be bracketed.",
        },
      },
      {
        write: "x^(3/2)",
        avoid: "x^3/2",
        note: {
          id: "Tanpa kurung, x^3/2 dibaca sebagai (x^3)/2.",
          en: "Without brackets, x^3/2 means (x^3)/2.",
        },
      },
      {
        write: "2^(x + 1)",
        avoid: "2^x + 1",
        note: {
          id: "Kurung memastikan seluruh x + 1 berada di pangkat.",
          en: "Brackets keep the whole x + 1 inside the exponent.",
        },
      },
      {
        write: "(-x)^2",
        avoid: "-x^2",
        note: {
          id: "-x^2 berarti -(x^2); beri kurung jika tanda minus ikut dipangkatkan.",
          en: "-x^2 means -(x^2); add brackets when the minus sign is part of the base.",
        },
      },
    ],
  },
  {
    id: "fractions-brackets",
    title: {
      id: "Pecahan dan kurung",
      en: "Fractions and brackets",
    },
    intro: {
      id: "Hanya kurung biasa ( ) yang digunakan untuk mengelompokkan. Kurung pembilang atau penyebut kapan pun berisi lebih dari satu suku atau perkalian.",
      en: "Only round brackets ( ) are used for grouping. Bracket any numerator or denominator that contains more than one term or a product.",
    },
    rows: [
      {
        write: "(a + b)/(c + d)",
        avoid: "a + b/c + d",
        note: {
          id: "Pembagian didahulukan dari penjumlahan, jadi kurung pembilang dan penyebut.",
          en: "Division binds tighter than addition, so bracket both top and bottom.",
        },
      },
      {
        write: "1/(2*x)",
        avoid: "1/2*x",
        note: {
          id: "1/2*x dibaca (1/2)*x = x/2; kurung 2*x jika x ada di penyebut.",
          en: "1/2*x evaluates to (1/2)*x = x/2; bracket 2*x to keep x in the denominator.",
        },
      },
      {
        write: "3*(2*(x - 1) + 4)",
        avoid: "3*[2*(x - 1) + 4]",
        note: {
          id: "Jangan pakai [ ] atau { } untuk kurung bertingkat; pakai ( ) di semua tingkat.",
          en: "Never use [ ] or { } for nested grouping; use ( ) at every level.",
        },
      },
      {
        write: "(x^2 - 1)/(x + 2)^3",
        avoid: "x^2 - 1/(x + 2)^3",
        note: {
          id: "Pangkat pada penyebut mengikat (x + 2), sedangkan pembilang tetap perlu kurung.",
          en: "The power binds to (x + 2) in the denominator, while the numerator still needs brackets.",
        },
      },
    ],
  },
  {
    id: "roots-abs",
    title: {
      id: "Akar dan nilai mutlak",
      en: "Roots and absolute value",
    },
    intro: {
      id: "Gunakan nama fungsi dengan huruf biasa, bukan simbol √ atau garis tegak | |.",
      en: "Use plain ASCII function names instead of √ or vertical bars | |.",
    },
    rows: [
      {
        write: "sqrt(x)",
        avoid: "√x",
        note: {
          id: "Akar kuadrat ditulis sqrt(...) dengan argumen di dalam kurung.",
          en: "Square roots use sqrt(...) with the radicand inside brackets.",
        },
      },
      {
        write: "sqrt(x^2 + 1)",
        avoid: "sqrt x^2 + 1",
        note: {
          id: "Seluruh ekspresi di bawah tanda akar harus masuk ke dalam kurung.",
          en: "Put the entire expression under the radical inside the brackets.",
        },
      },
      {
        write: "root(x, 3)",
        avoid: "root(3, x)",
        note: {
          id: "Untuk akar pangkat n, tulis ekspresinya dulu lalu koma lalu derajat n.",
          en: "For an nth root, write the radicand first, then a comma, then the degree n.",
        },
      },
      {
        write: "root(2*x - 1, 4)",
        avoid: "cbrt(2*x - 1)",
        note: {
          id: "Tidak ada fungsi cbrt; semua akar selain akar kuadrat memakai root(x, n) atau pangkat pecahan.",
          en: "There is no cbrt function; use root(x, n) or a fractional exponent for higher roots.",
        },
      },
      {
        write: "abs(x - 3)",
        avoid: "|x - 3|",
        note: {
          id: "Nilai mutlak selalu ditulis abs(...), bukan dengan tanda | |.",
          en: "Absolute values are always written abs(...), never with | | bars.",
        },
      },
    ],
  },
  {
    id: "constants-exp",
    title: {
      id: "Konstanta dan eksponensial",
      en: "Constants and exponentials",
    },
    intro: {
      id: "Konstanta matematika ditulis dengan huruf kecil: pi untuk π dan e untuk bilangan Euler.",
      en: "Mathematical constants are lower case: pi for π and e for Euler's number.",
    },
    rows: [
      {
        write: "pi",
        avoid: "PI",
        note: {
          id: "Gunakan huruf kecil pi, bukan PI atau simbol π.",
          en: "Type lower-case pi, not PI or the π symbol.",
        },
      },
      {
        write: "2*pi*r",
        avoid: "2pir",
        note: {
          id: "Konstanta pi tetap membutuhkan tanda * di kiri dan kanannya.",
          en: "The constant pi still needs * on both sides.",
        },
      },
      {
        write: "e^x",
        avoid: "E^x",
        note: {
          id: "Huruf kecil e adalah bilangan Euler, sedangkan E kapital dianggap variabel biasa.",
          en: "Lower-case e is Euler's number; capital E is treated as an ordinary variable.",
        },
      },
      {
        write: "e^(-2*x)",
        avoid: "e^-2*x",
        note: {
          id: "Kurung seluruh eksponen negatif atau majemuk setelah e^.",
          en: "Bracket any negative or compound exponent after e^.",
        },
      },
      {
        write: "exp(x^2 - 1)",
        avoid: "e^x^2 - 1",
        note: {
          id: "exp(...) sama nilainya dengan e^(...) dan lebih aman untuk pangkat yang rumit.",
          en: "exp(...) equals e^(...) and avoids precedence slips on compound exponents.",
        },
      },
    ],
  },
  {
    id: "logarithms",
    title: {
      id: "Logaritma",
      en: "Logarithms",
    },
    intro: {
      id: "Hati-hati dengan basis logaritma: di STACK, ln(x) dan log(x) sama-sama berarti logaritma natural (basis e), bukan basis 10.",
      en: "Watch the logarithm base carefully: in STACK, both ln(x) and log(x) mean the natural log (base e), not base 10.",
    },
    rows: [
      {
        write: "ln(x)",
        avoid: "ln x",
        note: {
          id: "Logaritma natural basis e; argumennya selalu dikurung.",
          en: "Natural logarithm base e; always bracket the argument.",
        },
      },
      {
        write: "log(x)",
        note: {
          id: "Sama persis dengan ln(x) (basis e), bukan logaritma basis 10.",
          en: "Identical to ln(x) (base e), not base 10.",
        },
      },
      {
        write: "lg(x)",
        avoid: "log10(x)",
        note: {
          id: "Logaritma basis 10 ditulis lg(x).",
          en: "Write the base-10 logarithm as lg(x).",
        },
      },
      {
        write: "lg(x, 2)",
        avoid: "log_2(x)",
        note: {
          id: "Untuk basis lain, tulis nilainya dulu lalu koma lalu basisnya.",
          en: "For another base, write the value first, then a comma, then the base.",
        },
      },
      {
        write: "lg(x, a)",
        avoid: "log_a(x)",
        note: {
          id: "Bentuk umum logaritma x basis a adalah lg(x, a), tanpa garis bawah _.",
          en: "The general base-a log of x is lg(x, a), with no underscore _.",
        },
      },
    ],
  },
  {
    id: "trigonometry",
    title: {
      id: "Trigonometri",
      en: "Trigonometry",
    },
    intro: {
      id: "Semua sudut dihitung dalam radian. Argumen fungsi wajib dikurung, dan pangkat selalu ditulis sesudah kurung tutup.",
      en: "All angles are in radians. Function arguments are always bracketed, and exponents always go after the closing bracket.",
    },
    rows: [
      {
        write: "sin(2*x)",
        avoid: "sin 2x",
        note: {
          id: "Bungkus seluruh argumen di dalam kurung dan sisipkan * pada 2*x.",
          en: "Wrap the whole argument in brackets and include * in 2*x.",
        },
      },
      {
        write: "sin(x)^2",
        avoid: "sin^2(x)",
        note: {
          id: "Pangkat pada sin, cos, tan, sec, csc, dan cot selalu diletakkan di belakang kurung.",
          en: "Powers on sin, cos, tan, sec, csc and cot always go after the brackets.",
        },
      },
      {
        write: "sec(x)*tan(x)",
        avoid: "sec(x)tan(x)",
        note: {
          id: "Perkalian antarfungsi tetap membutuhkan *.",
          en: "Products of functions still need *.",
        },
      },
      {
        write: "csc(x) - cot(x)",
        avoid: "csc(x) - ctg(x)",
        note: {
          id: "Kotangen ditulis cot, bukan ctg.",
          en: "Cotangent is written cot, not ctg.",
        },
      },
      {
        write: "asin(x)",
        avoid: "arcsin(x)",
        note: {
          id: "Invers sinus ditulis asin(x), bukan arcsin(x) atau sin^(-1)(x).",
          en: "Inverse sine is typed asin(x), not arcsin(x) or sin^(-1)(x).",
        },
      },
      {
        write: "acos(x)",
        avoid: "cos^(-1)(x)",
        note: {
          id: "Invers kosinus ditulis acos(x).",
          en: "Inverse cosine is typed acos(x).",
        },
      },
      {
        write: "atan(2*x)",
        avoid: "arctan(2*x)",
        note: {
          id: "Invers tangen ditulis atan(...).",
          en: "Inverse tangent is typed atan(...).",
        },
      },
      {
        write: "sin(pi/6)",
        avoid: "sin(30)",
        note: {
          id: "Gunakan radian seperti pi/6, bukan derajat 30.",
          en: "Use radians such as pi/6, not 30 degrees.",
        },
      },
    ],
  },
  {
    id: "antiderivatives",
    title: {
      id: "Antiturunan dan + C",
      en: "Antiderivatives and + C",
    },
    intro: {
      id: "Untuk integral tak tentu, tambahkan konstanta integrasi + C dengan huruf kapital C tanpa pengali.",
      en: "For indefinite integrals, add the integration constant + C using a plain capital C.",
    },
    rows: [
      {
        write: "x^3/3 + C",
        avoid: "x^3/3",
        note: {
          id: "Menghilangkan + C membuat jawaban integral tak tentu dianggap belum lengkap.",
          en: "Omitting + C leaves an indefinite integral incomplete.",
        },
      },
      {
        write: "x^4 + C",
        avoid: "x^4 + c",
        note: {
          id: "Harus huruf kapital C; huruf kecil c dianggap variabel lain.",
          en: "Must be capital C; lower-case c is treated as a different variable.",
        },
      },
      {
        write: "ln(abs(x)) + C",
        avoid: "ln|x| + C",
        note: {
          id: "Untuk integral 1/x (x ≠ 0), tulis nilai mutlak dengan abs(x) di dalam ln.",
          en: "For the integral of 1/x (x ≠ 0), write the absolute value as abs(x) inside ln.",
        },
      },
      {
        write: "e^(2*x)/2 + C",
        avoid: "e^(2*x)/2 + 2*C",
        note: {
          id: "Cukup tulis + C tanpa koefisien atau tanda minus di depannya.",
          en: "Write just + C with no multiplier or minus sign in front of it.",
        },
      },
    ],
  },
  {
    id: "exact-answers",
    title: {
      id: "Jawaban eksak",
      en: "Exact answers",
    },
    intro: {
      id: "Ketika soal meminta nilai eksak, biarkan pecahan, akar, pi, e, dan logaritma dalam bentuk simbolik tanpa membulatkannya ke desimal.",
      en: "When an exercise asks for an exact value, leave fractions, roots, pi, e and logarithms symbolic rather than rounding to decimals.",
    },
    rows: [
      {
        write: "1/3",
        avoid: "0.333",
        note: {
          id: "Tulis pecahan eksak 1/3, bukan pendekatan desimal.",
          en: "Type the exact fraction 1/3 instead of a decimal approximation.",
        },
      },
      {
        write: "sqrt(2)/2",
        avoid: "0.707",
        note: {
          id: "Biarkan akar dalam bentuk sqrt(...).",
          en: "Keep radicals in sqrt(...) form.",
        },
      },
      {
        write: "pi/4",
        avoid: "0.785",
        note: {
          id: "Gunakan konstanta pi secara langsung.",
          en: "Use the constant pi directly.",
        },
      },
      {
        write: "ln(2)",
        avoid: "0.693",
        note: {
          id: "Pertahankan bentuk ln(...) untuk hasil logaritma eksak.",
          en: "Keep ln(...) for exact logarithmic answers.",
        },
      },
      {
        write: "(e^2 - 1)/2",
        avoid: "3.195",
        note: {
          id: "Gabungkan konstanta eksak e dengan pecahan menggunakan kurung yang tepat.",
          en: "Combine exact constants such as e in fractions with proper brackets.",
        },
      },
    ],
  },
  {
    id: "common-mistakes",
    title: {
      id: "Kesalahan umum",
      en: "Common mistakes",
    },
    intro: {
      id: "Kesalahan kecil berikut paling sering menyebabkan jawaban valid secara matematika tetap ditolak sistem.",
      en: "These small habits are the most common reason a mathematically right answer gets rejected.",
    },
    rows: [
      {
        write: "2.5*x",
        avoid: "2,5*x",
        note: {
          id: "Desimal memakai titik, bukan koma; koma hanya memisahkan argumen fungsi.",
          en: "Decimals use a dot, not a comma; commas only separate function arguments.",
        },
      },
      {
        write: "3*10^4",
        avoid: "3e4",
        note: {
          id: "Tulis notasi ilmiah secara lengkap sebagai perkalian dengan 10^n.",
          en: "Write scientific notation out in full as a multiple of 10^n.",
        },
      },
      {
        write: "A*x + a",
        avoid: "a*x + a",
        note: {
          id: "Variabel peka huruf besar-kecil: A dan a adalah dua variabel berbeda.",
          en: "Variables are case sensitive: A and a are two distinct variables.",
        },
      },
      {
        write: "x*(y + 1)",
        avoid: "x(y + 1)",
        note: {
          id: "Jangan lupakan * di depan tanda kurung.",
          en: "Do not drop * before an opening bracket.",
        },
      },
      {
        write: "lg(x)",
        avoid: "log(x)",
        note: {
          id: "Jika yang dimaksud adalah log basis 10, gunakan lg(x) karena log(x) berarti ln(x).",
          en: "When base 10 is intended, type lg(x) because log(x) means ln(x).",
        },
      },
      {
        write: "x^2 + 1",
        avoid: "y = x^2 + 1",
        note: {
          id: "Ketik ekspresinya saja tanpa tanda = atau nama fungsi di ruas kiri.",
          en: "Type only the expression itself, without an = sign or left-hand side.",
        },
      },
    ],
  },
  {
    id: "latex-vs-stack",
    title: {
      id: "LaTeX dibanding sintaks ini",
      en: "LaTeX versus this syntax",
    },
    intro: {
      id: "Sintaks STACK bukan LaTeX. Jangan gunakan perintah garis miring terbalik atau kurung kurawal { }.",
      en: "STACK syntax is not LaTeX. Do not type backslash commands or curly braces { }.",
    },
    rows: [
      {
        write: "(a + b)/(c + d)",
        avoid: "\\frac{a+b}{c+d}",
        note: {
          id: "Pecahan memakai tanda / dan kurung biasa.",
          en: "Fractions use / and round brackets.",
        },
      },
      {
        write: "sqrt(x + 1)",
        avoid: "\\sqrt{x+1}",
        note: {
          id: "Akar kuadrat memakai sqrt(...).",
          en: "Square roots use sqrt(...).",
        },
      },
      {
        write: "root(x, 3)",
        avoid: "\\sqrt[3]{x}",
        note: {
          id: "Akar pangkat n memakai root(x, n).",
          en: "Higher roots use root(x, n).",
        },
      },
      {
        write: "x^(-2)",
        avoid: "x^{-2}",
        note: {
          id: "Eksponen dikelompokkan dengan ( ), bukan { }.",
          en: "Exponents are grouped with ( ), not { }.",
        },
      },
      {
        write: "sin(x)^2",
        avoid: "\\sin^{2}(x)",
        note: {
          id: "Tanpa backslash, dan pangkat ditulis setelah kurung argumen.",
          en: "No backslash, and the power goes after the argument brackets.",
        },
      },
      {
        write: "abs(x)",
        avoid: "\\left|x\\right|",
        note: {
          id: "Nilai mutlak ditulis abs(x).",
          en: "Absolute value is written abs(x).",
        },
      },
      {
        write: "2*pi*r",
        avoid: "2\\pi r",
        note: {
          id: "Tulis pi tanpa backslash dan tambahkan * di setiap perkalian.",
          en: "Write pi with no backslash and put * for every multiplication.",
        },
      },
      {
        write: "ln(x)",
        avoid: "\\ln(x)",
        note: {
          id: "Nama fungsi diketik langsung tanpa backslash.",
          en: "Function names are typed directly with no backslash.",
        },
      },
      {
        write: "asin(x)",
        avoid: "\\arcsin(x)",
        note: {
          id: "Fungsi invers trigonometri memakai asin, acos, dan atan.",
          en: "Inverse trig functions use asin, acos and atan.",
        },
      },
      {
        write: "3*x",
        avoid: "3 \\cdot x",
        note: {
          id: "Perkalian selalu memakai tanda bintang *.",
          en: "Multiplication always uses an asterisk *.",
        },
      },
    ],
  },
];
