import type { MathSet } from "../types";

export const examMixSet: MathSet = {
  id: "exam-mix",
  order: 8,
  title: {
    id: "Latihan Campuran Berwaktu",
    en: "Timed Mixed Practice",
  },
  description: {
    id: "Campuran seluruh topik sintaks STACK dan kalkulus: turunan, integral, limit, bentuk eksak, serta perbaikan sintaks.",
    en: "A timed mix across all STACK syntax and calculus topics: derivatives, integrals, limits, exact values and syntax fixes.",
  },
  syntax: ["*", "^", "sqrt / abs", "ln / e", "trig", "+ C", "exact"],
  timedMinutes: 20,
  exercises: [
    {
      id: "ms-exam-mix-01",
      setId: "exam-mix",
      kind: "solve",
      difficulty: "easy",
      prompt: {
        id: "Tentukan turunan berikut untuk x > 0 dalam bentuk eksak.",
        en: "Find this derivative for x > 0 in exact form.",
      },
      display: "diff(2*x^(3/2) - 4/x, x)",
      answer: "3*sqrt(x) + 4/x^2",
      exact: true,
      hints: [
        {
          id: "Tulis -4/x sebagai -4x⁻¹ lalu turunkan kedua suku dengan aturan pangkat.",
          en: "Rewrite -4/x as -4x⁻¹ and differentiate both terms using the power rule.",
        },
        {
          id: "Turunan 2x^(3/2) adalah 3x^(1/2) dan turunan -4x⁻¹ adalah 4x⁻².",
          en: "The derivative of 2x^(3/2) is 3x^(1/2) and that of -4x⁻¹ is 4x⁻².",
        },
      ],
      explanation: {
        id: "Aturan pangkat memberi 3*sqrt(x) + 4/x^2 (atau setara dengan 3*x^(1/2) + 4*x^(-2)).",
        en: "The power rule gives 3*sqrt(x) + 4/x^2 (equivalently 3*x^(1/2) + 4*x^(-2)).",
      },
    },
    {
      id: "ms-exam-mix-02",
      setId: "exam-mix",
      kind: "fix",
      difficulty: "easy",
      prompt: {
        id: "Jawaban di bawah ini ditulis dalam LaTeX. Ubah ke sintaks STACK yang benar.",
        en: "The answer below is written in LaTeX. Rewrite it in valid STACK syntax.",
      },
      display: "(sqrt(x + 1) + sin(x)^2)/(x^2 + 3)",
      broken: "\\frac{\\sqrt{x+1} + \\sin^2(x)}{x^2 + 3}",
      answer: "(sqrt(x + 1) + sin(x)^2)/(x^2 + 3)",
      hints: [
        {
          id: "Hapus semua garis miring terbalik dan kurung kurawal; pecahan ditulis (pembilang)/(penyebut).",
          en: "Remove all backslashes and braces; write fractions as (numerator)/(denominator).",
        },
        {
          id: "Ganti \\sqrt{...} dengan sqrt(...) dan letakkan ^2 di belakang sin(x).",
          en: "Replace \\sqrt{...} with sqrt(...) and put ^2 after sin(x).",
        },
      ],
      explanation: {
        id: "Dalam sintaks STACK, bentuknya menjadi (sqrt(x + 1) + sin(x)^2)/(x^2 + 3).",
        en: "In STACK syntax this becomes (sqrt(x + 1) + sin(x)^2)/(x^2 + 3).",
      },
    },
    {
      id: "ms-exam-mix-03",
      setId: "exam-mix",
      kind: "solve",
      difficulty: "medium",
      prompt: {
        id: "Hitung nilai eksak integral tentu eksponensial berikut.",
        en: "Compute the exact value of this exponential definite integral.",
      },
      display: "int(e^(2*x), x, 0, 1)",
      answer: "(e^2 - 1)/2",
      exact: true,
      hints: [
        {
          id: "Antiturunan e^(2x) adalah e^(2x)/2.",
          en: "An antiderivative of e^(2x) is e^(2x)/2.",
        },
        {
          id: "Evaluasi di x = 1 dan x = 0, ingat bahwa e⁰ = 1, dan kurung pembilangnya.",
          en: "Evaluate at x = 1 and x = 0, remember e⁰ = 1, and bracket the numerator.",
        },
      ],
      explanation: {
        id: "Evaluasi [e^(2x)/2] dari 0 sampai 1 menghasilkan (e^2 - 1)/2.",
        en: "Evaluating [e^(2x)/2] from 0 to 1 gives (e^2 - 1)/2.",
      },
    },
    {
      id: "ms-exam-mix-04",
      setId: "exam-mix",
      kind: "solve",
      difficulty: "medium",
      prompt: {
        id: "Tentukan integral tak tentu berikut menggunakan integrasi parsial.",
        en: "Evaluate this indefinite integral using integration by parts.",
      },
      display: "int(x*e^x, x)",
      answer: "(x - 1)*e^x + C",
      constant: true,
      hints: [
        {
          id: "Pilih u = x dan dv = e^x dx sehingga du = dx dan v = e^x.",
          en: "Choose u = x and dv = e^x dx, giving du = dx and v = e^x.",
        },
        {
          id: "Terapkan ∫u dv = u·v - ∫v du, lalu tambahkan + C.",
          en: "Apply ∫u dv = u·v - ∫v du, then add + C.",
        },
      ],
      explanation: {
        id: "Integrasi parsial memberi x*e^x - e^x + C = (x - 1)*e^x + C.",
        en: "Integration by parts gives x*e^x - e^x + C = (x - 1)*e^x + C.",
      },
    },
    {
      id: "ms-exam-mix-05",
      setId: "exam-mix",
      kind: "solve",
      difficulty: "medium",
      prompt: {
        id: "Tentukan nilai eksak integral tentu berikut.",
        en: "Find the exact value of this definite integral.",
      },
      display: "int(1/(1 + x^2), x, 0, 1)",
      answer: "pi/4",
      exact: true,
      hints: [
        {
          id: "Antiturunan 1/(1 + x²) adalah fungsi invers tangen.",
          en: "The antiderivative of 1/(1 + x²) is the inverse tangent function.",
        },
        {
          id: "Evaluasi arctan(1) - arctan(0) dalam radian.",
          en: "Evaluate arctan(1) - arctan(0) in radians.",
        },
      ],
      explanation: {
        id: "Karena arctan(1) = π/4 dan arctan(0) = 0, nilai eksak integralnya adalah pi/4.",
        en: "Since arctan(1) = π/4 and arctan(0) = 0, the exact value of the integral is pi/4.",
      },
    },
    {
      id: "ms-exam-mix-06",
      setId: "exam-mix",
      kind: "fix",
      difficulty: "medium",
      prompt: {
        id: "Perbaiki hasil antiturunan ini (untuk x ≠ 1/2) agar sintaks dan konstantanya benar.",
        en: "Fix this antiderivative (for x ≠ 1/2) so its syntax and constant are valid.",
      },
      display: "int(1/(2*x - 1), x)",
      broken: "1/2 ln|2x - 1|",
      answer: "ln(abs(2*x - 1))/2 + C",
      constant: true,
      hints: [
        {
          id: "Periksa tanda kali *, kurung argumen ln, penulisan nilai mutlak abs(...), dan + C.",
          en: "Check the * multiplication signs, the ln argument brackets, abs(...), and + C.",
        },
        {
          id: "Tulis 1/2*ln(abs(2*x - 1)) atau ln(abs(2*x - 1))/2, lalu akhiri dengan + C.",
          en: "Write 1/2*ln(abs(2*x - 1)) or ln(abs(2*x - 1))/2, then finish with + C.",
        },
      ],
      explanation: {
        id: "Ganti |...| dengan abs(...), lengkapi tanda *, dan tambahkan + C: ln(abs(2*x - 1))/2 + C.",
        en: "Replace |...| with abs(...), add the missing * signs, and include + C: ln(abs(2*x - 1))/2 + C.",
      },
    },
    {
      id: "ms-exam-mix-07",
      setId: "exam-mix",
      kind: "solve",
      difficulty: "hard",
      prompt: {
        id: "Hitung nilai eksak limit berikut.",
        en: "Compute the exact value of this limit.",
      },
      display: "lim((e^(2*x) - 1)/(3*x), x, 0)",
      answer: "2/3",
      exact: true,
      hints: [
        {
          id: "Substitusi langsung memberi bentuk tak tentu 0/0; gunakan aturan L'Hôpital atau limit baku (e^u - 1)/u.",
          en: "Direct substitution gives 0/0; apply L'Hôpital's rule or the standard limit (e^u - 1)/u.",
        },
        {
          id: "Turunan pembilang adalah 2e^(2x) dan turunan penyebut adalah 3.",
          en: "The numerator differentiates to 2e^(2x) and the denominator to 3.",
        },
      ],
      explanation: {
        id: "Dengan aturan L'Hôpital, limitnya menjadi lim (2e^(2x)/3) saat x → 0, yaitu 2/3.",
        en: "By L'Hôpital's rule, the limit becomes lim (2e^(2x)/3) as x → 0, which equals 2/3.",
      },
    },
    {
      id: "ms-exam-mix-08",
      setId: "exam-mix",
      kind: "solve",
      difficulty: "hard",
      prompt: {
        id: "Tentukan turunan integral dengan batas fungsi trigonometri berikut.",
        en: "Find the derivative of this integral with a trigonometric upper limit.",
      },
      display: "diff(int(e^(-t^2), t, 0, sin(x)), x)",
      answer: "cos(x)*e^(-sin(x)^2)",
      exact: true,
      hints: [
        {
          id: "Gunakan Teorema Dasar Kalkulus bersama aturan rantai untuk batas atas sin(x).",
          en: "Combine the Fundamental Theorem of Calculus with the chain rule for the upper limit sin(x).",
        },
        {
          id: "Substitusi t = sin(x) ke e^(-t²) lalu kalikan dengan turunan sin(x).",
          en: "Substitute t = sin(x) into e^(-t²) and multiply by the derivative of sin(x).",
        },
        {
          id: "Kalikan cos(x) dengan e^(...), dan ingat pangkat sin ditulis setelah kurung: -sin(x)^2.",
          en: "Multiply cos(x) by e^(...), and put the power after sin(x): -sin(x)^2.",
        },
      ],
      explanation: {
        id: "Teorema Dasar Kalkulus dan aturan rantai memberi cos(x)*e^(-sin(x)^2).",
        en: "The Fundamental Theorem of Calculus and the chain rule give cos(x)*e^(-sin(x)^2).",
      },
    },
  ],
};
