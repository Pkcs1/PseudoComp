import type { MathSet } from "../types";

export const antiderivativesSet: MathSet = {
  id: "antiderivatives",
  order: 6,
  title: {
    id: "Antiturunan & Konstanta + C",
    en: "Antiderivatives & + C",
  },
  description: {
    id: "Menghitung integral tak tentu dan menuliskan hasil akhirnya dengan konstanta integrasi + C kapital.",
    en: "Finding indefinite integrals and typing the result with a capital integration constant + C.",
  },
  syntax: ["+ C", "x^n/n", "ln(abs(x))", "atan(a*x)"],
  exercises: [
    {
      id: "ms-antiderivatives-01",
      setId: "antiderivatives",
      kind: "solve",
      difficulty: "easy",
      prompt: {
        id: "Tentukan integral tak tentu berikut.",
        en: "Evaluate this indefinite integral.",
      },
      display: "int(3*x^2 - 4*x + 5, x)",
      answer: "x^3 - 2*x^2 + 5*x + C",
      constant: true,
      hints: [
        {
          id: "Gunakan aturan pangkat suku demi suku dan jangan lupa konstanta integrasi.",
          en: "Apply the power rule term by term and remember the integration constant.",
        },
        {
          id: "Antiturunan dari 3x² adalah x³, dari -4x adalah -2x², dan dari 5 adalah 5x.",
          en: "The antiderivatives are x³ for 3x², -2x² for -4x, and 5x for 5.",
        },
        {
          id: "Akhiri jawaban dengan + C menggunakan huruf kapital C.",
          en: "Finish the expression with + C using a capital C.",
        },
      ],
      explanation: {
        id: "Integralkan setiap suku dengan aturan pangkat untuk mendapat x^3 - 2*x^2 + 5*x + C.",
        en: "Integrating term by term with the power rule gives x^3 - 2*x^2 + 5*x + C.",
      },
    },
    {
      id: "ms-antiderivatives-02",
      setId: "antiderivatives",
      kind: "solve",
      difficulty: "easy",
      prompt: {
        id: "Hitung antiturunan berikut (untuk x > 0).",
        en: "Find this antiderivative (for x > 0).",
      },
      display: "int(x^(1/2) + 2/x^3, x)",
      answer: "(2/3)*x^(3/2) - x^(-2) + C",
      constant: true,
      hints: [
        {
          id: "Tulis 2/x³ sebagai 2x⁻³ lalu terapkan aturan pangkat pada kedua suku.",
          en: "Rewrite 2/x³ as 2x⁻³ and apply the power rule to both terms.",
        },
        {
          id: "Pangkat 1/2 naik menjadi 3/2 dengan pengali 2/3, sedangkan pangkat -3 naik menjadi -2.",
          en: "Power 1/2 rises to 3/2 with factor 2/3, and power -3 rises to -2.",
        },
        {
          id: "Beri kurung pada pangkat pecahan dan pangkat negatif, lalu tambahkan + C.",
          en: "Bracket both the fractional and negative exponents, then add + C.",
        },
      ],
      explanation: {
        id: "Aturan pangkat menghasilkan (2/3)*x^(3/2) - x^(-2) + C, atau setara dengan (2/3)*x^(3/2) - 1/x^2 + C.",
        en: "The power rule gives (2/3)*x^(3/2) - x^(-2) + C, equivalently (2/3)*x^(3/2) - 1/x^2 + C.",
      },
    },
    {
      id: "ms-antiderivatives-03",
      setId: "antiderivatives",
      kind: "fix",
      difficulty: "easy",
      prompt: {
        id: "Perbaiki jawaban integral tak tentu ini agar konstanta integrasinya diterima.",
        en: "Fix this indefinite integral answer so its integration constant is accepted.",
      },
      display: "int(4*x^3 + 1, x)",
      broken: "x^4 + x + c",
      answer: "x^4 + x + C",
      constant: true,
      hints: [
        {
          id: "Aljabarnya sudah tepat, tetapi periksa huruf yang dipakai untuk konstanta integrasi.",
          en: "The algebra is already right, but check the letter used for the integration constant.",
        },
        {
          id: "Ganti c kecil menjadi C kapital.",
          en: "Change lower-case c to capital C.",
        },
      ],
      explanation: {
        id: "Konstanta integrasi wajib ditulis huruf kapital C karena c kecil dianggap variabel lain.",
        en: "The integration constant must be capital C, as lower-case c is treated as a different variable.",
      },
    },
    {
      id: "ms-antiderivatives-04",
      setId: "antiderivatives",
      kind: "solve",
      difficulty: "medium",
      prompt: {
        id: "Tentukan integral tak tentu berikut untuk x ≠ 0.",
        en: "Evaluate this indefinite integral for x ≠ 0.",
      },
      display: "int(e^(3*x) + 1/x, x)",
      answer: "e^(3*x)/3 + ln(abs(x)) + C",
      constant: true,
      hints: [
        {
          id: "Antiturunan 1/x untuk x ≠ 0 memakai nilai mutlak di dalam logaritma natural.",
          en: "The antiderivative of 1/x for x ≠ 0 uses an absolute value inside the natural log.",
        },
        {
          id: "Integral e^(3x) adalah e^(3x)/3, dan integral 1/x adalah ln(abs(x)).",
          en: "The integral of e^(3x) is e^(3x)/3, and the integral of 1/x is ln(abs(x)).",
        },
      ],
      explanation: {
        id: "Karena turunan e^(3x)/3 adalah e^(3x) dan turunan ln|x| adalah 1/x, hasilnya e^(3*x)/3 + ln(abs(x)) + C.",
        en: "Since e^(3x)/3 differentiates to e^(3x) and ln|x| to 1/x, the result is e^(3*x)/3 + ln(abs(x)) + C.",
      },
    },
    {
      id: "ms-antiderivatives-05",
      setId: "antiderivatives",
      kind: "solve",
      difficulty: "medium",
      prompt: {
        id: "Hitung integral tak tentu fungsi trigonometri berikut.",
        en: "Evaluate this trigonometric indefinite integral.",
      },
      display: "int(cos(2*x) - sec(x)^2, x)",
      answer: "sin(2*x)/2 - tan(x) + C",
      constant: true,
      hints: [
        {
          id: "Ingat turunan tan(x) adalah sec²(x), dan perhatikan faktor 1/2 dari 2x.",
          en: "Recall that the derivative of tan(x) is sec²(x), and account for the factor 1/2 from 2x.",
        },
        {
          id: "Gabungkan sin(2*x)/2 dikurangi tan(x), lalu tambahkan + C.",
          en: "Combine sin(2*x)/2 minus tan(x), then add + C.",
        },
      ],
      explanation: {
        id: "Antiturunan cos(2x) adalah sin(2x)/2 dan antiturunan sec²(x) adalah tan(x), menghasilkan sin(2*x)/2 - tan(x) + C.",
        en: "The antiderivative of cos(2x) is sin(2x)/2 and that of sec²(x) is tan(x), giving sin(2*x)/2 - tan(x) + C.",
      },
    },
    {
      id: "ms-antiderivatives-06",
      setId: "antiderivatives",
      kind: "fix",
      difficulty: "medium",
      prompt: {
        id: "Perbaiki sintaks dan konstanta pada hasil antiturunan ini.",
        en: "Fix the syntax and missing constant in this antiderivative.",
      },
      display: "int((2*x)/(x^2 + 1), x)",
      broken: "ln x^2 + 1",
      answer: "ln(x^2 + 1) + C",
      constant: true,
      hints: [
        {
          id: "Argumen fungsi ln harus dikurung, dan integral tak tentu selalu perlu konstanta.",
          en: "The argument of ln must be bracketed, and an indefinite integral always needs its constant.",
        },
        {
          id: "Masukkan x^2 + 1 ke dalam ln(...) lalu tambahkan + C.",
          en: "Put x^2 + 1 inside ln(...) and append + C.",
        },
      ],
      explanation: {
        id: "Dengan substitusi u = x² + 1 (selalu positif), hasilnya ln(x^2 + 1) + C.",
        en: "With substitution u = x² + 1 (always positive), the antiderivative is ln(x^2 + 1) + C.",
      },
    },
    {
      id: "ms-antiderivatives-07",
      setId: "antiderivatives",
      kind: "solve",
      difficulty: "medium",
      prompt: {
        id: "Tentukan antiturunan berikut menggunakan substitusi.",
        en: "Find this antiderivative using substitution.",
      },
      display: "int(2*x*e^(x^2), x)",
      answer: "e^(x^2) + C",
      constant: true,
      hints: [
        {
          id: "Misalkan u = x² sehingga du = 2x dx.",
          en: "Let u = x² so that du = 2x dx.",
        },
        {
          id: "Integral berubah menjadi integral e^u du.",
          en: "The integral simplifies to the integral of e^u du.",
        },
      ],
      explanation: {
        id: "Substitusi u = x² memberi antiturunan e^(x^2) + C; turunkan dengan aturan rantai untuk memverifikasinya.",
        en: "Substituting u = x² yields e^(x^2) + C, which differentiates back to 2x·e^(x²) by the chain rule.",
      },
    },
    {
      id: "ms-antiderivatives-08",
      setId: "antiderivatives",
      kind: "solve",
      difficulty: "hard",
      prompt: {
        id: "Hitung integral tak tentu berikut.",
        en: "Evaluate this indefinite integral.",
      },
      display: "int(1/(1 + 4*x^2), x)",
      answer: "atan(2*x)/2 + C",
      constant: true,
      hints: [
        {
          id: "Tulis 4x² sebagai (2x)² lalu substitusi u = 2x.",
          en: "Write 4x² as (2x)² and substitute u = 2x.",
        },
        {
          id: "Ingat antiturunan 1/(1 + u²) adalah arctan(u), yang di STACK ditulis atan(u).",
          en: "Recall that the antiderivative of 1/(1 + u²) is arctan(u), typed atan(u) in STACK.",
        },
        {
          id: "Jangan lupa faktor 1/2 dari du = 2 dx dan konstanta + C.",
          en: "Include the factor 1/2 from du = 2 dx and the constant + C.",
        },
      ],
      explanation: {
        id: "Substitusi u = 2x memberi (1/2)∫du/(1 + u²) = atan(2*x)/2 + C.",
        en: "Substituting u = 2x gives (1/2)∫du/(1 + u²) = atan(2*x)/2 + C.",
      },
    },
  ],
};
