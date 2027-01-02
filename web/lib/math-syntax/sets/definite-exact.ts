import type { MathSet } from "../types";

export const definiteExactSet: MathSet = {
  id: "definite-exact",
  order: 7,
  title: {
    id: "Integral Tentu, Turunan & Bentuk Eksak",
    en: "Definite Integrals, Derivatives & Exact Forms",
  },
  description: {
    id: "Integral tentu, turunan, limit, dan Teorema Dasar Kalkulus dalam bentuk eksak tanpa desimal.",
    en: "Definite integrals, derivatives, limits and the Fundamental Theorem of Calculus in exact form with no decimals.",
  },
  syntax: ["14/3", "sqrt(3)/2", "ln(3)", "e^(3*x)", "sin(x)*cos(x)"],
  exercises: [
    {
      id: "ms-definite-exact-01",
      setId: "definite-exact",
      kind: "solve",
      difficulty: "easy",
      prompt: {
        id: "Hitung nilai eksak integral tentu berikut (tanpa pembulatan desimal).",
        en: "Compute the exact value of this definite integral (no decimal rounding).",
      },
      display: "int(x^2 + 1, x, 0, 2)",
      answer: "14/3",
      exact: true,
      hints: [
        {
          id: "Cari antiturunan x² + 1 terlebih dahulu, lalu evaluasi di x = 2 dan x = 0.",
          en: "Find an antiderivative of x² + 1 first, then evaluate at x = 2 and x = 0.",
        },
        {
          id: "Antiturunannya adalah x³/3 + x; masukkan x = 2 untuk memperoleh 8/3 + 2.",
          en: "An antiderivative is x³/3 + x; plugging in x = 2 gives 8/3 + 2.",
        },
      ],
      explanation: {
        id: "Evaluasi [x³/3 + x] dari 0 sampai 2 menghasilkan 8/3 + 2 = 14/3.",
        en: "Evaluating [x³/3 + x] from 0 to 2 gives 8/3 + 2 = 14/3.",
      },
    },
    {
      id: "ms-definite-exact-02",
      setId: "definite-exact",
      kind: "solve",
      difficulty: "easy",
      prompt: {
        id: "Tentukan nilai eksak integral tentu ini.",
        en: "Find the exact value of this definite integral.",
      },
      display: "int(cos(x), x, 0, pi/3)",
      answer: "sqrt(3)/2",
      exact: true,
      hints: [
        {
          id: "Antiturunan cos(x) adalah sin(x), dan sudut berada dalam radian.",
          en: "An antiderivative of cos(x) is sin(x), and the angle is in radians.",
        },
        {
          id: "Tulis nilai eksak sin(π/3) dengan sqrt(...), bukan desimal.",
          en: "Write the exact value of sin(π/3) using sqrt(...), not a decimal.",
        },
      ],
      explanation: {
        id: "Integralnya adalah sin(π/3) - sin(0) = sqrt(3)/2.",
        en: "The integral equals sin(π/3) - sin(0) = sqrt(3)/2.",
      },
    },
    {
      id: "ms-definite-exact-03",
      setId: "definite-exact",
      kind: "fix",
      difficulty: "easy",
      prompt: {
        id: "Jawaban desimal ini ditolak karena soal meminta bentuk eksak. Ganti dengan bentuk eksaknya.",
        en: "This decimal approximation is rejected because an exact form is required. Replace it with the exact answer.",
      },
      display: "int(1/x, x, 1, 3)",
      broken: "1.099",
      answer: "ln(3)",
      exact: true,
      hints: [
        {
          id: "Antiturunan 1/x pada [1, 3] adalah logaritma natural.",
          en: "The antiderivative of 1/x on [1, 3] is the natural logarithm.",
        },
        {
          id: "Karena ln(1) = 0, hasil akhirnya cukup satu fungsi logaritma.",
          en: "Since ln(1) = 0, the exact result is a single logarithm.",
        },
      ],
      explanation: {
        id: "Integral ∫₁³ (1/x) dx = ln(3) - ln(1) = ln(3); jangan ganti dengan 1.099.",
        en: "The integral ∫₁³ (1/x) dx equals ln(3) - ln(1) = ln(3); never replace it with 1.099.",
      },
    },
    {
      id: "ms-definite-exact-04",
      setId: "definite-exact",
      kind: "solve",
      difficulty: "medium",
      prompt: {
        id: "Tentukan turunan pertama berikut.",
        en: "Find this derivative.",
      },
      display: "diff(x^2*e^(3*x), x)",
      answer: "2*x*e^(3*x) + 3*x^2*e^(3*x)",
      exact: true,
      hints: [
        {
          id: "Gunakan aturan perkalian pada x² dan e^(3x), serta aturan rantai untuk e^(3x).",
          en: "Use the product rule on x² and e^(3x), plus the chain rule for e^(3x).",
        },
        {
          id: "Turunan x² adalah 2x dan turunan e^(3x) adalah 3e^(3x).",
          en: "The derivative of x² is 2x and the derivative of e^(3x) is 3e^(3x).",
        },
      ],
      explanation: {
        id: "Aturan perkalian memberi 2*x*e^(3*x) + 3*x^2*e^(3*x) (atau bentuk faktornya x*(2 + 3*x)*e^(3*x)).",
        en: "The product rule gives 2*x*e^(3*x) + 3*x^2*e^(3*x) (or factored as x*(2 + 3*x)*e^(3*x)).",
      },
    },
    {
      id: "ms-definite-exact-05",
      setId: "definite-exact",
      kind: "solve",
      difficulty: "medium",
      prompt: {
        id: "Hitung turunan berikut dalam bentuk eksak.",
        en: "Compute this derivative in exact form.",
      },
      display: "diff(ln(x^2 + 1) + sin(x)^2, x)",
      answer: "2*x/(x^2 + 1) + 2*sin(x)*cos(x)",
      exact: true,
      hints: [
        {
          id: "Terapkan aturan rantai pada masing-masing suku.",
          en: "Apply the chain rule to each term separately.",
        },
        {
          id: "Turunan ln(u) adalah u'/u, dan turunan sin²(x) adalah 2 sin(x) cos(x).",
          en: "The derivative of ln(u) is u'/u, and the derivative of sin²(x) is 2 sin(x) cos(x).",
        },
      ],
      explanation: {
        id: "Aturan rantai menghasilkan 2*x/(x^2 + 1) + 2*sin(x)*cos(x), yang juga setara dengan 2*x/(x^2 + 1) + sin(2*x).",
        en: "The chain rule yields 2*x/(x^2 + 1) + 2*sin(x)*cos(x), equivalently 2*x/(x^2 + 1) + sin(2*x).",
      },
    },
    {
      id: "ms-definite-exact-06",
      setId: "definite-exact",
      kind: "solve",
      difficulty: "medium",
      prompt: {
        id: "Hitung nilai eksak limit berikut.",
        en: "Evaluate this limit in exact form.",
      },
      display: "lim((sqrt(x + 4) - 2)/x, x, 0)",
      answer: "1/4",
      exact: true,
      hints: [
        {
          id: "Kalikan pembilang dan penyebut dengan sekawan √(x + 4) + 2, atau gunakan aturan L'Hôpital.",
          en: "Multiply top and bottom by the conjugate √(x + 4) + 2, or use L'Hôpital's rule.",
        },
        {
          id: "Setelah menyederhanakan faktor x, tersisa 1/(√(x + 4) + 2) saat x menuju 0.",
          en: "After cancelling x, you are left with 1/(√(x + 4) + 2) as x approaches 0.",
        },
      ],
      explanation: {
        id: "Merasionalkan pembilang menghasilkan 1/(√(x + 4) + 2), yang menuju 1/4 saat x → 0 (tulis 1/4, bukan 0.25).",
        en: "Rationalising the numerator gives 1/(√(x + 4) + 2), which approaches 1/4 as x → 0 (write 1/4, not 0.25).",
      },
    },
    {
      id: "ms-definite-exact-07",
      setId: "definite-exact",
      kind: "fix",
      difficulty: "medium",
      prompt: {
        id: "Ganti pendekatan desimal limit tak hingga ini dengan pecahan eksaknya.",
        en: "Replace this decimal approximation of the limit at infinity with its exact fraction.",
      },
      display: "lim((5*x^2 - 2*x)/(3*x^2 + 1), x, inf)",
      broken: "1.67",
      answer: "5/3",
      exact: true,
      hints: [
        {
          id: "Bagi pembilang dan penyebut dengan pangkat tertinggi x².",
          en: "Divide both numerator and denominator by the highest power x².",
        },
        {
          id: "Limitnya sama dengan rasio koefisien suku x² pembilang dan penyebut.",
          en: "The limit equals the ratio of the leading x² coefficients.",
        },
      ],
      explanation: {
        id: "Saat x → ∞, suku berderajat lebih rendah menuju nol sehingga limitnya tepat 5/3.",
        en: "As x → ∞, lower-degree terms vanish and the limit is exactly 5/3.",
      },
    },
    {
      id: "ms-definite-exact-08",
      setId: "definite-exact",
      kind: "solve",
      difficulty: "hard",
      prompt: {
        id: "Gunakan Teorema Dasar Kalkulus untuk menentukan turunan berikut.",
        en: "Use the Fundamental Theorem of Calculus to find this derivative.",
      },
      display: "diff(int(sqrt(t^3 + 1), t, 1, x^2), x)",
      answer: "2*x*sqrt(x^6 + 1)",
      exact: true,
      hints: [
        {
          id: "Ganti t dengan batas atas x², lalu kalikan dengan turunan batas atas tersebut.",
          en: "Substitute the upper limit x² for t, then multiply by the derivative of that upper limit.",
        },
        {
          id: "Perhatikan bahwa (x²)³ = x⁶ dan turunan x² adalah 2x.",
          en: "Note that (x²)³ = x⁶ and the derivative of x² is 2x.",
        },
      ],
      explanation: {
        id: "Dengan Teorema Dasar Kalkulus dan aturan rantai, turunannya adalah 2*x*sqrt((x^2)^3 + 1) = 2*x*sqrt(x^6 + 1).",
        en: "By the Fundamental Theorem of Calculus and the chain rule, the derivative is 2*x*sqrt((x^2)^3 + 1) = 2*x*sqrt(x^6 + 1).",
      },
    },
  ],
};
