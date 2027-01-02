import type { MathSet } from "../types";

export const trigonometrySet: MathSet = {
  id: "trigonometry",
  order: 5,
  title: {
    id: "Trigonometri & Inversnya",
    en: "Trigonometry & Inverse Trig",
  },
  description: {
    id: "Fungsi trigonometri dasar dan kebalikannya, pangkat setelah kurung, fungsi invers asin/acos/atan, serta sudut dalam radian.",
    en: "Standard and reciprocal trig functions, powers after brackets, inverse functions asin/acos/atan, and angles in radians.",
  },
  syntax: ["sin(x)^2", "sec(x), csc(x), cot(x)", "asin(x), acos(x), atan(x)", "pi/4"],
  exercises: [
    {
      id: "ms-trigonometry-01",
      setId: "trigonometry",
      kind: "type",
      difficulty: "easy",
      prompt: {
        id: "Ketik ekspresi trigonometri berikut.",
        en: "Type this trigonometric expression.",
      },
      display: "sin(2*x) + cos(x)",
      answer: "sin(2*x) + cos(x)",
      hints: [
        {
          id: "Argumen fungsi trigonometri selalu dikurung, dan 2x tetap memerlukan *.",
          en: "Trigonometric arguments are always bracketed, and 2x still needs *.",
        },
        {
          id: "Tulis sin(2*x) lalu tambah cos(x).",
          en: "Write sin(2*x) plus cos(x).",
        },
      ],
      explanation: {
        id: "Argumen setiap fungsi trigonometri wajib berada di dalam kurung, seperti sin(2*x) dan cos(x).",
        en: "Every trig function argument must sit inside brackets, as in sin(2*x) and cos(x).",
      },
    },
    {
      id: "ms-trigonometry-02",
      setId: "trigonometry",
      kind: "type",
      difficulty: "easy",
      prompt: {
        id: "Ketik bentuk trigonometri berpangkat ini.",
        en: "Type this expression containing a squared sine.",
      },
      display: "sin(x)^2 + 2*cos(x)",
      answer: "sin(x)^2 + 2*cos(x)",
      hints: [
        {
          id: "Pangkat pada fungsi trigonometri diletakkan sesudah kurung tutup argumennya.",
          en: "A power on a trig function goes after the closing bracket of its argument.",
        },
        {
          id: "Tulis suku pertama sebagai sin(x)^2, bukan sin^2(x), dan sisipkan * pada suku kedua.",
          en: "Write the first term as sin(x)^2, not sin^2(x), and put * in the second term.",
        },
      ],
      explanation: {
        id: "Meskipun tampilannya sin²(x), di STACK pangkat selalu ditulis setelah kurung fungsi: sin(x)^2.",
        en: "Even when displayed as sin²(x), STACK always puts the exponent after the function brackets: sin(x)^2.",
      },
    },
    {
      id: "ms-trigonometry-03",
      setId: "trigonometry",
      kind: "fix",
      difficulty: "easy",
      prompt: {
        id: "Posisi pangkat pada cos ini ditolak parser. Perbaiki penulisannya.",
        en: "The parser rejects the power position on cos. Fix the syntax.",
      },
      display: "cos(3*x)^2",
      broken: "cos^2(3*x)",
      answer: "cos(3*x)^2",
      hints: [
        {
          id: "Tanda ^ tidak boleh diletakkan langsung di belakang nama fungsi.",
          en: "The ^ operator cannot come straight after the function name.",
        },
        {
          id: "Pindahkan ^2 ke sebelah kanan kurung tutup (3*x).",
          en: "Move ^2 to the right of the closing bracket of (3*x).",
        },
      ],
      explanation: {
        id: "Pindahkan ^2 ke belakang kurung argumen sehingga menjadi cos(3*x)^2.",
        en: "Move ^2 after the argument brackets to get cos(3*x)^2.",
      },
    },
    {
      id: "ms-trigonometry-04",
      setId: "trigonometry",
      kind: "type",
      difficulty: "easy",
      prompt: {
        id: "Ketik hasil kali dua fungsi trigonometri berikut.",
        en: "Type this product of two trigonometric functions.",
      },
      display: "sec(x)*tan(x)",
      answer: "sec(x)*tan(x)",
      hints: [
        {
          id: "Dua fungsi yang dikalikan tetap memerlukan tanda * di antaranya.",
          en: "Two functions multiplied together still need * between them.",
        },
        {
          id: "Gunakan sec(x) dikali tan(x).",
          en: "Write sec(x) multiplied by tan(x).",
        },
      ],
      explanation: {
        id: "Sisipkan * di antara kedua fungsi: sec(x)*tan(x).",
        en: "Put * between the two function calls: sec(x)*tan(x).",
      },
    },
    {
      id: "ms-trigonometry-05",
      setId: "trigonometry",
      kind: "fix",
      difficulty: "medium",
      prompt: {
        id: "Nama fungsi kotangen di bawah ini tidak dikenali. Ganti dengan nama baku STACK.",
        en: "The cotangent function name below is unrecognised. Replace it with the standard STACK name.",
      },
      display: "csc(x) - cot(x)",
      broken: "csc(x) - ctg(x)",
      answer: "csc(x) - cot(x)",
      hints: [
        {
          id: "STACK memakai singkatan tiga huruf bahasa Inggris untuk kotangen.",
          en: "STACK uses the three-letter English abbreviation for cotangent.",
        },
        {
          id: "Ganti ctg dengan cot.",
          en: "Replace ctg with cot.",
        },
      ],
      explanation: {
        id: "Kotangen ditulis cot(x), bukan ctg(x), sehingga bentuk bakunya adalah csc(x) - cot(x).",
        en: "Cotangent is written cot(x), not ctg(x), giving csc(x) - cot(x).",
      },
    },
    {
      id: "ms-trigonometry-06",
      setId: "trigonometry",
      kind: "type",
      difficulty: "medium",
      prompt: {
        id: "Ketik ekspresi yang memuat fungsi invers trigonometri berikut.",
        en: "Type this expression containing inverse trigonometric functions.",
      },
      display: "asin(x) + 2*atan(x)",
      answer: "asin(x) + 2*atan(x)",
      hints: [
        {
          id: "Fungsi invers trigonometri diawali huruf a, bukan arc.",
          en: "Inverse trig functions start with a single a, not arc.",
        },
        {
          id: "Gunakan asin(x) untuk arcsin dan atan(x) untuk arctan, dengan * setelah 2.",
          en: "Use asin(x) for arcsin and atan(x) for arctan, with * after 2.",
        },
      ],
      explanation: {
        id: "Di STACK, arcsin, arccos, dan arctan ditulis asin(x), acos(x), dan atan(x).",
        en: "In STACK, arcsin, arccos and arctan are typed asin(x), acos(x) and atan(x).",
      },
    },
    {
      id: "ms-trigonometry-07",
      setId: "trigonometry",
      kind: "fix",
      difficulty: "medium",
      prompt: {
        id: "Perbaiki penulisan invers kosinus berikut agar diterima parser.",
        en: "Fix this inverse cosine notation so the parser accepts it.",
      },
      display: "acos(x/2)",
      broken: "cos^(-1)(x/2)",
      answer: "acos(x/2)",
      hints: [
        {
          id: "Notasi pangkat -1 di belakang cos tidak dipakai untuk fungsi invers.",
          en: "A -1 power after cos is not used for the inverse function.",
        },
        {
          id: "Ganti cos^(-1) dengan nama fungsi invers kosinus yang diawali huruf a.",
          en: "Replace cos^(-1) with the inverse cosine function name starting with a.",
        },
      ],
      explanation: {
        id: "Invers kosinus ditulis acos(x/2); notasi cos^(-1) ditolak agar tidak tertukar dengan 1/cos(x).",
        en: "The inverse cosine is written acos(x/2); cos^(-1) is rejected to avoid confusion with 1/cos(x).",
      },
    },
    {
      id: "ms-trigonometry-08",
      setId: "trigonometry",
      kind: "type",
      difficulty: "hard",
      prompt: {
        id: "Ketik fungsi tangen berpangkat dengan sudut dalam radian berikut.",
        en: "Type this cubed tangent expression with an angle in radians.",
      },
      display: "tan(x + pi/4)^3",
      answer: "tan(x + pi/4)^3",
      hints: [
        {
          id: "Sudut di STACK selalu dalam radian, jadi tulis π/4 dengan pi/4 di dalam kurung tan.",
          en: "Angles in STACK are always in radians, so write π/4 as pi/4 inside the tan brackets.",
        },
        {
          id: "Letakkan ^3 tepat setelah kurung tutup argumen tan.",
          en: "Place ^3 right after the closing bracket of tan.",
        },
      ],
      explanation: {
        id: "Gabungkan argumen radian di dalam kurung dengan pangkat di luar kurung: tan(x + pi/4)^3.",
        en: "Keep the radian angle inside the brackets and the exponent outside: tan(x + pi/4)^3.",
      },
    },
  ],
};
