import type { MathSet } from "../types";

export const fractionsPowersSet: MathSet = {
  id: "fractions-powers",
  order: 2,
  title: {
    id: "Pecahan & Pangkat",
    en: "Fractions & Powers",
  },
  description: {
    id: "Kurung pembilang dan penyebut pecahan, serta pangkat negatif, pecahan, dan majemuk.",
    en: "Bracketing numerators and denominators, plus negative, fractional and compound exponents.",
  },
  syntax: ["(a+b)/(c+d)", "x^(-n)", "x^(p/q)", "2^(x+1)"],
  exercises: [
    {
      id: "ms-fractions-powers-01",
      setId: "fractions-powers",
      kind: "type",
      difficulty: "easy",
      prompt: {
        id: "Ketik pecahan aljabar berikut.",
        en: "Type this algebraic fraction.",
      },
      display: "(x + 1)/(x - 2)",
      answer: "(x + 1)/(x - 2)",
      hints: [
        {
          id: "Pembilang dan penyebut yang terdiri dari lebih dari satu suku perlu dikurung.",
          en: "Any numerator or denominator with more than one term needs brackets.",
        },
        {
          id: "Bungkus x + 1 dan x - 2 masing-masing dengan kurung biasa di kiri dan kanan /.",
          en: "Wrap x + 1 and x - 2 in round brackets on each side of /.",
        },
      ],
      explanation: {
        id: "Kurung pada (x + 1)/(x - 2) memastikan seluruh pembilang dibagi oleh seluruh penyebut.",
        en: "Brackets in (x + 1)/(x - 2) ensure the whole numerator is divided by the whole denominator.",
      },
    },
    {
      id: "ms-fractions-powers-02",
      setId: "fractions-powers",
      kind: "type",
      difficulty: "easy",
      prompt: {
        id: "Ketik suku berpangkat negatif berikut.",
        en: "Type this term with a negative exponent.",
      },
      display: "3*x^(-2)",
      answer: "3*x^(-2)",
      hints: [
        {
          id: "Pangkat negatif wajib diberi kurung setelah tanda ^.",
          en: "A negative exponent must be placed inside brackets after ^.",
        },
        {
          id: "Tulis koefisien 3 dikali x dengan eksponen (-2).",
          en: "Write coefficient 3 times x raised to (-2).",
        },
      ],
      explanation: {
        id: "Eksponen bertanda negatif selalu dikurung, seperti x^(-2), agar tidak ditolak parser.",
        en: "Signed exponents must always be bracketed, as in x^(-2), so the parser accepts them.",
      },
    },
    {
      id: "ms-fractions-powers-03",
      setId: "fractions-powers",
      kind: "fix",
      difficulty: "easy",
      prompt: {
        id: "Ekspresi ini bisa dibaca sistem, tetapi nilainya salah. Perbaiki kurungnya.",
        en: "This parses, but its value is wrong. Fix the brackets.",
      },
      display: "(2*x + 5)/(3*x - 1)",
      broken: "2*x + 5/3*x - 1",
      answer: "(2*x + 5)/(3*x - 1)",
      hints: [
        {
          id: "Tanpa kurung, tanda / hanya membagi 5 dengan 3.",
          en: "Without brackets, / only divides 5 by 3.",
        },
        {
          id: "Tambahkan kurung mengelilingi seluruh pembilang dan seluruh penyebut.",
          en: "Add brackets around the entire numerator and the entire denominator.",
        },
      ],
      explanation: {
        id: "Pembagian lebih kuat daripada penjumlahan, sehingga pembilang dan penyebut harus dibungkus kurung: (2*x + 5)/(3*x - 1).",
        en: "Division binds tighter than addition, so both numerator and denominator need brackets: (2*x + 5)/(3*x - 1).",
      },
    },
    {
      id: "ms-fractions-powers-04",
      setId: "fractions-powers",
      kind: "type",
      difficulty: "easy",
      prompt: {
        id: "Ketik bentuk pangkat pecahan berikut.",
        en: "Type this fractional power.",
      },
      display: "x^(3/2)",
      answer: "x^(3/2)",
      hints: [
        {
          id: "Pangkat berupa pecahan harus dibungkus kurung agar tidak terbaca sebagai pangkat 3 lalu dibagi 2.",
          en: "A fractional exponent must be bracketed so it is not read as power 3 divided by 2.",
        },
        {
          id: "Tulis x diikuti ^ lalu (3/2).",
          en: "Write x followed by ^ and (3/2).",
        },
      ],
      explanation: {
        id: "Karena ^ lebih tinggi prioritasnya daripada /, x^3/2 berarti (x^3)/2; gunakan x^(3/2) untuk pangkat tiga per dua.",
        en: "Because ^ binds tighter than /, x^3/2 means (x^3)/2; use x^(3/2) for the power three halves.",
      },
    },
    {
      id: "ms-fractions-powers-05",
      setId: "fractions-powers",
      kind: "fix",
      difficulty: "medium",
      prompt: {
        id: "Perbaiki penulisan kedua pangkat pada ekspresi ini.",
        en: "Fix both exponents in this expression.",
      },
      display: "5*x^(-3) + x^(1/2)",
      broken: "5*x^-3 + x^1/2",
      answer: "5*x^(-3) + x^(1/2)",
      hints: [
        {
          id: "Ada dua masalah: eksponen negatif tanpa kurung dan eksponen pecahan yang terpecah.",
          en: "There are two issues: an unbracketed negative exponent and a split fractional exponent.",
        },
        {
          id: "Beri kurung pada -3 dan pada 1/2 setelah masing-masing tanda ^.",
          en: "Put brackets round -3 and round 1/2 after each ^ sign.",
        },
      ],
      explanation: {
        id: "Kedua pangkat memerlukan kurung: x^(-3) agar tanda minus valid, dan x^(1/2) agar tidak dibaca sebagai x/2.",
        en: "Both exponents need brackets: x^(-3) for a valid negative power, and x^(1/2) so it is not read as x/2.",
      },
    },
    {
      id: "ms-fractions-powers-06",
      setId: "fractions-powers",
      kind: "type",
      difficulty: "medium",
      prompt: {
        id: "Ketik pecahan dengan penyebut berupa hasil kali berikut.",
        en: "Type this fraction whose denominator is a product.",
      },
      display: "1/(2*x*(x + 1))",
      answer: "1/(2*x*(x + 1))",
      hints: [
        {
          id: "Jika penyebut berisi perkalian, seluruh penyebut harus berada di dalam satu pasang kurung.",
          en: "When a denominator is a product, the whole denominator must sit inside one pair of brackets.",
        },
        {
          id: "Tanpa kurung luar di penyebut, faktor setelah 2 akan naik ke pembilang.",
          en: "Without outer brackets on the denominator, factors after 2 move into the numerator.",
        },
        {
          id: "Tulis 1/ diikuti kurung yang membungkus 2*x*(x + 1).",
          en: "Write 1/ followed by brackets wrapping 2*x*(x + 1).",
        },
      ],
      explanation: {
        id: "Karena * dan / dikerjakan dari kiri ke kanan, 1/2*x berarti x/2; bungkus seluruh penyebut menjadi 1/(2*x*(x + 1)).",
        en: "Because * and / evaluate left to right, 1/2*x means x/2; wrap the entire denominator as 1/(2*x*(x + 1)).",
      },
    },
    {
      id: "ms-fractions-powers-07",
      setId: "fractions-powers",
      kind: "fix",
      difficulty: "medium",
      prompt: {
        id: "Perbaiki jawaban ini agar seluruh ekspresi berada di posisi pangkat.",
        en: "Fix this answer so the whole expression sits in the exponent.",
      },
      display: "2^(3*x - 1)",
      broken: "2^3*x - 1",
      answer: "2^(3*x - 1)",
      hints: [
        {
          id: "Saat ini hanya angka 3 yang menjadi pangkat dari 2.",
          en: "Right now only the 3 is in the exponent of 2.",
        },
        {
          id: "Bungkus seluruh 3*x - 1 dengan kurung tepat setelah ^.",
          en: "Wrap the entire 3*x - 1 in brackets right after ^.",
        },
      ],
      explanation: {
        id: "Tanpa kurung, 2^3*x - 1 bernilai 8x - 1; gunakan 2^(3*x - 1) agar seluruh suku menjadi eksponen.",
        en: "Without brackets, 2^3*x - 1 evaluates to 8x - 1; use 2^(3*x - 1) so the whole expression is the exponent.",
      },
    },
    {
      id: "ms-fractions-powers-08",
      setId: "fractions-powers",
      kind: "type",
      difficulty: "hard",
      prompt: {
        id: "Ketik pecahan rasional berikut dengan penyebut berpangkat.",
        en: "Type this rational expression with a raised denominator.",
      },
      display: "(x^2 - 1)/(x + 2)^3",
      answer: "(x^2 - 1)/(x + 2)^3",
      hints: [
        {
          id: "Kurung pembilang agar pengurangan tidak terpisah dari pembagian.",
          en: "Bracket the numerator so the subtraction stays inside the fraction.",
        },
        {
          id: "Di penyebut, pangkat 3 mengikat (x + 2) lebih erat daripada tanda /.",
          en: "In the denominator, the power 3 binds to (x + 2) tighter than /.",
        },
      ],
      explanation: {
        id: "Pembilang dibungkus menjadi (x^2 - 1), sedangkan penyebut (x + 2)^3 langsung dihitung pangkatnya sebelum pembagian.",
        en: "The numerator is wrapped as (x^2 - 1), while (x + 2)^3 in the denominator raises to the third power before dividing.",
      },
    },
  ],
};
