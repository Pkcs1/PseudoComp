import type { CourseTrack, FlashQuizQuestion } from "./types";

export const COURSE_TRACKS: CourseTrack[] = [
  {
    slug: "dasar-alpro-1",
    title: "Algoritma & Pseudocode untuk Pemula",
    level: "Pemula",
    accent: "emerald",
    weeksLabel: "Minggu 1–5",
    hoursLabel: "6 Jam",
    description:
      "Struktur program-kamus-algoritma, latihan berpikir algoritmik (ALG-01..04), tipe primitif integer/real/boolean/char/string, assignment <-, div/mod vs /, serta input/output dasar.",
    lessons: [
      {
        slug: "anatomi-program-kamus",
        chapterTitle: "Bab 1 · Struktur & Kamus",
        code: "1.1",
        title: "Berpikir Algoritmik (ALG-01..04) & Anatomi Program",
        durationMin: 10,
        weekLabel: "Minggu 1",
        specBadge: "docs/SPEC.md · Kerangka Wajib",
        summary:
          "Membedakan belajar pemrograman vs bahasa pemrograman, menyelesaikan 4 latihan algoritma sehari-hari (ALG-01..04), dan memahami tiga bagian wajib pseudocode Alpro 1.",
        sections: [
          {
            heading: "Model Komputer & Hakikat Algoritma",
            bodyMd:
              "Model komputer terdiri dari piranti **input**, **memori/RAM**, **prosesor**, dan piranti **output**. **Algoritma** adalah urutan instruksi sekuensial yang mempunyai nama jelas, terdiri atas aksi dasar yang dipahami pelaksana, dan menghasilkan **efek neto** (perbedaan status akhir terhadap status awal). Belajar memprogram berarti melatih strategi pemecahan masalah — bukan sekadar menghafal sintaks bahasa.",
          },
          {
            heading: "Latihan Berpikir Algoritmik Tanpa Kode (ALG-01 s.d. ALG-04)",
            bodyMd: [
              "Empat soal pengantar Week 1 melatih logika sebelum menyentuh kode:",
              "- **ALG-01 — Lemari Baju (Sekuensial):** Ukur panjang (`p`), lebar (`l`), tinggi (`t`), hitung `volume = p * l * t`, lalu catat hasilnya.",
              "- **ALG-02 — Membuat Kopi (Perulangan Kondisi / While):** *Selama gula tidak habis **dan** kopi tidak habis*: ambil cangkir, masukkan 1 sendok kopi, 1 sendok gula, tuang air panas, lalu aduk. Kondisi berhenti dicek **sebelum** membuat cangkir berikutnya.",
              "- **ALG-03 — Bola Terurut (Pertukaran / Swap):** Ambil 3 bola ke posisi 1, 2, 3. Bandingkan & tukar (1,2), lalu (2,3), lalu (1,2) lagi memakai satu tempat sementara (`temp`) agar terurut menaik.",
              "- **ALG-04 — Bola Terberat (Pola Maksimum):** Timbang bola 1 vs 2 dan simpan yang lebih berat sebagai `kandidat`. Bandingkan `kandidat` dengan bola 3 lalu bola 4 (total 3 kali menimbang).",
            ].join("\n"),
          },
          {
            heading: "Tiga Bagian Wajib Notasi Pseudocode Alpro 1",
            bodyMd:
              "Setiap program Alpro 1 wajib memiliki **Judul** (`program Nama`), **Kamus** (`kamus` — deklarasi seluruh variabel, konstanta, dan tipe), dan **Algoritma** (`algoritma` ... `endprogram`). Semua kata kunci wajib huruf kecil (*lowercase*). Komentar memakai `//` atau `{ ... }` (catatan compiler: `/* ... */` belum didukung).",
          },
        ],
        exampleFile: "anatomi_jarak.pseudo",
        exampleCode: [
          "program JarakTempuh",
          "kamus",
          "    posisi0, kecepatan, waktu, posisi : integer",
          "algoritma",
          "    posisi0 <- 3",
          "    kecepatan <- 4",
          "    waktu <- 5",
          "    posisi <- posisi0 + kecepatan * waktu",
          "    output(posisi)",
          "endprogram",
          "",
        ].join("\n"),
        exampleOutput: "23",
        goNote:
          "Di Go, blok `program`/`kamus`/`algoritma` dipetakan ke `package main`, `func main()`, dan deklarasi `var`.",
        kamusNote:
          "Semua nama variabel wajib dideklarasikan di `kamus`, diawali huruf, dan tanpa spasi (mis. `posisi0`, `rerata_nilai`).",
        quiz: {
          id: "q-dasar-1-1",
          prompt:
            "Pada ALG-02 (Membuat Kopi sampai gula atau kopi habis), kapan kondisi ketersediaan bahan paling tepat diperiksa?",
          options: [
            "Setelah selesai menuang air panas ke cangkir",
            "Sebelum mengambil cangkir dan membuat kopi berikutnya (pola while)",
            "Hanya sekali di akhir setelah 10 cangkir dibuat",
            "Tidak perlu diperiksa karena air panas selalu tersedia",
          ],
          correctIndex: 1,
          explanation:
            "Jika sejak awal gula atau kopi sudah habis, tidak ada cangkir yang boleh dibuat. Pemeriksaan kondisi di awal adalah hakikat perulangan while.",
        },
      },
      {
        slug: "tipe-primitif-assignment",
        chapterTitle: "Bab 1 · Struktur & Kamus",
        code: "1.2",
        title: "Tipe Primitif, UNINITIALIZED & Pola Swap",
        durationMin: 10,
        weekLabel: "Minggu 1–2",
        specBadge: "docs/SPEC.md · 5 Tipe Dasar",
        summary:
          "Mengenal 5 tipe data primitif Alpro 1, aturan ketat UNINITIALIZED saat runtime, operator assignment `<-` / `=`, dan teknik menukar isi variabel dengan variabel sementara.",
        sections: [
          {
            heading: "Lima Tipe Data Primitif Alpro 1",
            bodyMd: [
              "- `integer`: bilangan bulat 64-bit (`-45`, `0`, `1234`).",
              "- `real`: bilangan pecahan IEEE-754 64-bit (`3.14`, `0.5`). Integer boleh di-assign ke `real`, tetapi `real` **tidak boleh** di-assign ke `integer`.",
              "- `boolean`: nilai logika murni (`true` atau `false`), bukan angka 0/1.",
              "- `char` / `character`: satu simbol bertanda petik tunggal (`'A'` = ASCII 65, `'a'` = 97; selisih kapital dan kecil = 32).",
              "- `string`: untaian karakter bertanda petik ganda (`\"IF-48\"`).",
            ].join("\n"),
          },
          {
            heading: "Aturan UNINITIALIZED & Pola Swap",
            bodyMd:
              "Berbeda dari Go yang otomatis memberi *zero-value* (`0`, `false`, `\"\"`), variabel yang dideklarasikan di `kamus` Alpro 1 berstatus **UNINITIALIZED** sampai diisi lewat `input(...)` atau assignment (`<-` / `=`). Membaca variabel sebelum diisi memicu error runtime. Untuk menukar isi `a` dan `b`, wajib memakai variabel sementara `temp` karena assignment paralel (`a, b = b, a`) dilarang.",
          },
        ],
        visualCards: [
          {
            badge: "integer -> real",
            tone: "emerald",
            expression: "r <- 5",
            result: "5.0 (valid)",
            caption: "Widening otomatis dari integer ke real diperbolehkan.",
          },
          {
            badge: "real -> integer",
            warningBadge: "Error Tipe",
            tone: "amber",
            expression: "n <- 3.5",
            result: "CompileError",
            caption: "Compiler menolak penyempitan implisit dari real ke integer.",
          },
          {
            badge: "Belum Diisi",
            warningBadge: "Runtime Error",
            tone: "sky",
            expression: "output(x)",
            result: "UNINITIALIZED",
            caption: "Wajib isi variabel di algoritma sebelum dibaca.",
          },
        ],
        exampleFile: "swap_variabel.pseudo",
        exampleCode: [
          "program TukarNilai",
          "kamus",
          "    a, b, temp : integer",
          "algoritma",
          "    a <- 10",
          "    b <- 25",
          "    temp <- a",
          "    a <- b",
          "    b <- temp",
          "    output(a, b)",
          "endprogram",
          "",
        ].join("\n"),
        exampleOutput: "25 10",
        goNote:
          "Go mendukung `a, b = b, a`, tetapi aturan praktikum Alpro 1 (Modul 1.4) melarang assignment paralel dan mewajibkan variabel `temp`.",
        kamusNote:
          "Variabel `temp` harus memiliki tipe data yang sama persis dengan dua variabel yang ditukar.",
        quiz: {
          id: "q-dasar-1-2",
          prompt:
            "Apa yang terjadi jika variabel `x : integer` dideklarasikan di `kamus` lalu langsung dicetak `output(x)` tanpa pernah diisi nilai?",
          options: [
            "Mencetak angka 0 secara otomatis seperti di bahasa Go",
            "Memicu error runtime UNINITIALIZED karena variabel belum diinisialisasi",
            "Mencetak teks 'null'",
            "Program berhenti tanpa keluaran dan tanpa error",
          ],
          correctIndex: 1,
          explanation:
            "Sesuai docs/SPEC.md dan prinsip Alpro 1, setiap variabel wajib diisi sebelum dibaca; membaca variabel kosong memicu error UNINITIALIZED.",
        },
      },
      {
        slug: "konstanta-dan-io",
        chapterTitle: "Bab 1 · Struktur & Kamus",
        code: "1.3",
        title: "Deklarasi constant, Input Token & Output",
        durationMin: 9,
        weekLabel: "Minggu 2 & 4",
        specBadge: "docs/SPEC.md · I/O & Constant",
        summary:
          "Memakai konstanta tetap (`constant`), membaca beberapa nilai sekaligus via `input(...)`, dan memformat kalimat keluaran dengan `output(...)` serta konkatenasi string `+`.",
        sections: [
          {
            heading: "Konstanta di Kamus",
            bodyMd:
              "Gunakan `constant NAMA : tipe = nilai` untuk nilai tetap seperti `constant PI : real = 3.14`. Konvensi Alpro 1 memakai `HURUF_BESAR`. Mencoba mengubah konstanta di blok `algoritma` ditolak langsung oleh semantic checker sebelum program berjalan.",
          },
          {
            heading: "Perilaku input(...) dan output(...)",
            bodyMd:
              "`input(a, b, c)` membaca masukan per **token** (dipisah spasi atau baris baru). Untuk `string`, satu panggilan `input(nama)` membaca satu kata tanpa spasi. `output(e1, e2, ...)` mencetak argumen dipisah satu spasi dan **selalu mengakhiri dengan baris baru**. Operator `+` pada string hanya menerima `string + string` (tidak bisa langsung menggabung string dengan angka).",
          },
        ],
        exampleFile: "lingkaran_konstanta.pseudo",
        exampleCode: [
          "program LingkaranKonstanta",
          "kamus",
          "    constant PI : real = 3.14",
          "    r : integer",
          "    luas, keliling : real",
          "algoritma",
          "    input(r)",
          "    luas <- PI * r * r",
          "    keliling <- 2 * PI * r",
          "    output(luas, keliling)",
          "endprogram",
          "",
        ].join("\n"),
        exampleInput: "1",
        exampleOutput: "3.14 6.28",
        goNote:
          "`input(a, b)` setara `fmt.Scan(&a, &b)` dan `output(a, b)` setara `fmt.Println(a, b)`. Konstanta dipetakan ke `const PI float64 = 3.14`.",
        kamusNote:
          "Urutan deklarasi `constant`, `type`, dan variabel di dalam `kamus` bebas, asalkan semua didefinisikan sebelum `algoritma`.",
        quiz: {
          id: "q-dasar-1-3",
          prompt:
            "Bagaimana cara yang valid untuk mencetak label teks diikuti variabel angka `nilai : integer` di Pseudocode Compiler?",
          options: [
            'output("Nilai: " + nilai)',
            'output("Nilai:", nilai)',
            'output("Nilai: %d", nilai)',
            "print(Nilai: nilai)",
          ],
          correctIndex: 1,
          explanation:
            "Operator `+` hanya menggabungkan dua `string`. Untuk mencampur teks dan angka, pisahkan sebagai argumen `output(\"Nilai:\", nilai)`.",
        },
      },
      {
        slug: "pembagian-div-mod-vs-real",
        chapterTitle: "Bab 2 · Operator & Ekspresi",
        code: "2.1",
        title: "Pembagian Bulat div & mod vs Pembagian Real /",
        durationMin: 11,
        weekLabel: "Minggu 2",
        specBadge: "docs/DECISIONS.md · Go int64 Parity",
        summary:
          "Memahami perbedaan krusial antara pembagian integer (`div`), sisa bagi (`mod`) yang memotong menuju nol seperti Go, serta pembagian pecahan `/` yang selalu menghasilkan `real`.",
        sections: [
          {
            heading: "Truncate Menuju Nol (Identik dengan int64 Go)",
            bodyMd:
              "Operator `div` dan `mod` hanya berlaku untuk dua operan `integer`. Hasil `a div b` dipotong (**truncate**) menuju nol — bukan dibulatkan ke bawah (*floor*) seperti Python `//`. Akibatnya, `-7 div 2` bernilai `-3` (bukan `-4`), dan sisa baginya mengikuti tanda dividen: `-7 mod 2 = -1`, memenuhi identitas `dividend = (dividend div divisor) * divisor + (dividend mod divisor)`.",
          },
          {
            heading: "Operator / Selalu Menghasilkan real",
            bodyMd:
              "Di pseudocode Alpro 1 (dan compiler proyek ini), `a / b` **selalu** menghasilkan `real` (IEEE-754 float64) meskipun kedua operannya `integer` (`7 / 2 = 3.5`). Ini berbeda dengan Go di mana `7 / 2` pada dua `int` menghasilkan `3`! Pola klasik ekstraksi digit selalu memakai `x mod 10` (satuan) dan `x div 10` (buang satuan).",
          },
        ],
        visualCards: [
          {
            badge: "integer (int64)",
            tone: "emerald",
            expression: "7 div 2",
            result: "3",
            caption: "Hasil bagi bulat positif — sisa bagi 1 diperoleh lewat 7 mod 2 = 1.",
          },
          {
            badge: "integer (trunc -> 0)",
            warningBadge: "Jebakan Umum",
            tone: "amber",
            expression: "-7 div 2",
            result: "-3",
            caption: "Truncate menuju nol (bukan -4), cocok dengan pembagian int64 Go.",
          },
          {
            badge: "real (float64)",
            tone: "sky",
            expression: "7 / 2",
            result: "3.5",
            caption: "Operator / selalu menghasilkan real pecahan meski kedua operan integer.",
          },
        ],
        exampleFile: "uji_pembagian.pseudo",
        exampleCode: [
          "program UjiPembagian",
          "kamus",
          "    a, b, qPos, qNeg : integer",
          "    r : real",
          "algoritma",
          "    a <- 7",
          "    b <- 2",
          "    qPos <- a div b",
          "    qNeg <- (-a) div b",
          "    r <- a / b",
          "    output(qPos, qNeg, r)",
          "endprogram",
          "",
        ].join("\n"),
        exampleOutput: "3 -3 3.5",
        goNote: "Go: `int64(-7) / int64(2) == -3` dan `float64(7) / float64(2) == 3.5`.",
        kamusNote:
          "Variabel hasil operator `/` wajib bertipe `real`. Jika hasil `7 / 2` disimpan ke `integer`, compiler menolak dengan error tipe Kamus.",
        quiz: {
          id: "q-dasar-2-1",
          prompt:
            "Apa hasil nilai dan tipe data dari ekspresi `-9 div 4` pada Pseudocode Alpro 1?",
          options: [
            "-3 (integer, pembulatan floor ke bawah)",
            "-2 (integer, truncate menuju nol)",
            "-2.25 (real, hasil pembagian pecahan)",
            "Error kompilasi (div hanya untuk bilangan positif)",
          ],
          correctIndex: 1,
          explanation:
            "Sesuai docs/DECISIONS.md, -9 / 4 = -2.25 lalu dipotong ke nol menjadi -2 bertipe integer. Sisa baginya mengikuti tanda dividen: -9 mod 4 = -1.",
        },
      },
      {
        slug: "presedensi-operator-boolean",
        chapterTitle: "Bab 2 · Operator & Ekspresi",
        code: "2.2",
        title: "Presedensi 9 Tingkat, Logika Boolean & String",
        durationMin: 11,
        weekLabel: "Minggu 3",
        specBadge: "docs/SPEC.md · 9-Level Precedence",
        summary:
          "Menguasai urutan evaluasi 9 tingkat operator (`-2 ^ 2 = -4`, `not 3 == 4 = true`), penulisan ekspresi boolean langsung tanpa `if`, serta operasi string `+` dan `len(s)`.",
        sections: [
          {
            heading: "Tabel Presedensi 9 Tingkat (Tertinggi ke Terendah)",
            bodyMd: [
              "1. `( )`, `len(s)`, akses field `.`",
              "2. `^` (pangkat, asosiatif kanan: `2 ^ 3 ^ 2 = 512`)",
              "3. `+`, `-` unary (sehingga `-2 ^ 2 = -(2 ^ 2) = -4`!)",
              "4. `*`, `/`, `div`, `mod`, `<<`, `>>`, `&`",
              "5. `+`, `-`, `|`",
              "6. `<`, `<=`, `>`, `>=`, `==`, `!=`, `<>` (perbandingan non-asosiatif)",
              "7. `not` (lebih rendah dari perbandingan, sehingga `not a == b` berarti `not (a == b)`)",
              "8. `and` (short-circuit)",
              "9. `or` (short-circuit)",
            ].join("\n"),
          },
          {
            heading: "Ekspresi Boolean Langsung & String",
            bodyMd:
              "Hasil perbandingan dan logika sudah bertipe `boolean`, jadi tuliskan `status <- bilangan >= 0` secara langsung tanpa `if ... then status <- true else status <- false endif`. Untuk string, `s1 + s2` menggabungkan teks dan `len(s)` mengembalikan jumlah karakternya bertipe `integer`.",
          },
        ],
        visualCards: [
          {
            badge: "Pangkat > Unary",
            warningBadge: "Sering Salah",
            tone: "amber",
            expression: "-2 ^ 2",
            result: "-4",
            caption: "Pangkat tingkat 2 dievaluasi sebelum tanda minus unary tingkat 3.",
          },
          {
            badge: "Perbandingan > not",
            tone: "emerald",
            expression: "not 3 == 4",
            result: "true",
            caption: "Dibaca not (3 == 4) sesuai tabel presedensi Week 3.",
          },
          {
            badge: "and > or",
            tone: "sky",
            expression: "true or false and false",
            result: "true",
            caption: "and (tingkat 8) mengikat lebih kuat daripada or (tingkat 9).",
          },
        ],
        exampleFile: "uji_boolean_string.pseudo",
        exampleCode: [
          "program UjiBooleanString",
          "kamus",
          "    tahun : integer",
          "    kabisat : boolean",
          "    kata : string",
          "algoritma",
          "    tahun <- 2024",
          "    kabisat <- (tahun mod 400 == 0) or (tahun mod 4 == 0 and tahun mod 100 != 0)",
          '    kata <- "Alpro" + "1"',
          "    output(kabisat, kata, len(kata))",
          "endprogram",
          "",
        ].join("\n"),
        exampleOutput: "true Alpro1 6",
        goNote:
          "Operator logika Go: `&&` (`and`), `||` (`or`), `!` (`not`). Hati-hati: di Go `^` adalah bitwise XOR, sedangkan di pseudocode `^` adalah pangkat!",
        kamusNote:
          "Kondisi pada `if`, `while`, dan `until` wajib bertipe `boolean` murni — integer tidak otomatis dianggap boolean.",
        quiz: {
          id: "q-dasar-2-2",
          prompt:
            "Sesuai tabel presedensi 9 tingkat Alpro 1 (Week 3), berapakah nilai dari ekspresi `-2 ^ 2` dan `not 3 == 4`?",
          options: [
            "4 dan false",
            "-4 dan true",
            "-4 dan error tipe",
            "4 dan true",
          ],
          correctIndex: 1,
          explanation:
            "Pangkat `^` (tingkat 2) dievaluasi lebih dulu dari unary `-` (tingkat 3) -> `-(2^2) = -4`. Perbandingan `==` (tingkat 6) lebih tinggi dari `not` (tingkat 7) -> `not (3 == 4) = true`.",
        },
      },
    ],
  },
  {
    slug: "percabangan-perulangan",
    title: "Logika Percabangan & Perulangan Terstruktur",
    level: "Menengah",
    accent: "cobalt",
    weeksLabel: "Minggu 5–15",
    hoursLabel: "9 Jam",
    description:
      "Percabangan if/else if/nested, validasi rentang bertingkat, perulangan for to/downto/step, while sentinel, repeat-until, serta komposisi kontrol & pemrosesan sekuensial.",
    lessons: [
      {
        slug: "percabangan-if-else-if",
        chapterTitle: "Bab 1 · Percabangan",
        code: "1.1",
        title: "Percabangan if / else if / else & Jebakan If Terpisah",
        durationMin: 10,
        weekLabel: "Minggu 9–10",
        specBadge: "docs/SPEC.md · If-Else If",
        summary:
          "Memilih tepat satu cabang eksekusi dengan rantai `if / else if / else / endif` dan menghindari bug klasik penimpaan nilai dari beberapa `if` terpisah.",
        sections: [
          {
            heading: "Satu Rantai Eksklusif vs Beberapa If Terpisah",
            bodyMd:
              "Pada rantai `if ... then ... else if ... then ... else ... endif`, kondisi dievaluasi dari **atas ke bawah** dan berhenti pada cabang pertama yang bernilai `true`. Sebaliknya, serangkaian `if` berdiri sendiri akan mengevaluasi **semuanya** sehingga nilai akhir bisa tertimpa (lihat soal `IF-19` NAM ke NMK).",
          },
          {
            heading: "Aturan Penulisan di Compiler",
            bodyMd:
              "Gunakan **dua kata** `else if` (bukan satu kata `elseif` seperti pada beberapa slide cetak). Blok selalu ditutup dengan `endif`. Untuk soal praktikum Modul 11 yang memakai `switch-case` / `depend on`, padanan resminya di compiler ini adalah rantai `else if`.",
          },
        ],
        exampleFile: "predikat_tak.pseudo",
        exampleCode: [
          "program PredikatTAK",
          "kamus",
          "    tak : real",
          "    predikat : string",
          "algoritma",
          "    input(tak)",
          "    if tak >= 3.5 then",
          '        predikat <- "Sangat Memuaskan"',
          "    else if tak >= 2.5 then",
          '        predikat <- "Memuaskan"',
          "    else",
          '        predikat <- "Cukup"',
          "    endif",
          "    output(predikat)",
          "endprogram",
          "",
        ].join("\n"),
        exampleInput: "3.75",
        exampleOutput: "Sangat Memuaskan",
        goNote:
          "Struktur `if / else if / else` langsung dipetakan 1-ke-1 ke Go `if ... { } else if ... { } else { }`.",
        kamusNote:
          "Jika `predikat` hanya diisi di dalam cabang `if`, pastikan selalu ada cabang `else` agar tidak berisiko `UNINITIALIZED` saat `output(predikat)`.",
        quiz: {
          id: "q-ctrl-1-1",
          prompt:
            "Mengapa menulis tiga `if` terpisah (`if nilai >= 80 ... endif`, `if nilai >= 60 ... endif`) salah untuk konversi nilai huruf?",
          options: [
            "Karena compiler hanya mengizinkan satu blok `if` per program",
            "Karena semua kondisi yang benar akan dieksekusi berurutan sehingga nilai 85 tertimpa huruf B/C",
            "Karena `if` terpisah tidak boleh memakai operator `>=`",
            "Karena `endif` hanya boleh dipakai bersama `else`",
          ],
          correctIndex: 1,
          explanation:
            "Dengan `if` terpisah, nilai 85 memenuhi `>= 80` lalu juga memenuhi `>= 60`, sehingga variabel huruf tertimpa. Gunakan `else if`.",
        },
      },
      {
        slug: "validasi-rentang-nested-if",
        chapterTitle: "Bab 1 · Percabangan",
        code: "1.2",
        title: "Nested If, Validasi Rentang & Analisis Kasus",
        durationMin: 12,
        weekLabel: "Minggu 10–11 & 15",
        specBadge: "CAK1BAB3 · Modul 10–11",
        summary:
          "Menyusun percabangan bersarang (*nested if*) dan pengecekan batas atas-bawah secara aman untuk kasus segitiga, tarif bertingkat, dan validasi jam.",
        sections: [
          {
            heading: "Urutan Validasi: Cek Kasus Tidak Valid Lebih Dulu",
            bodyMd:
              "Pada masalah seperti klasifikasi segitiga (`IF-35`) atau kelayakan pH air (`IF-20`), selalu periksa syarat ketidakabsahan terlebih dahulu (mis. `a <= 0 or b <= 0 or c <= 0` atau ketaksamaan segitiga `a + b <= c`). Setelah lolos penjaga awal (*guard*), cabang berikutnya menjadi jauh lebih ringkas dan bebas kondisi tumpang tindih.",
          },
          {
            heading: "Tracing Percabangan Bersarang",
            bodyMd:
              "Saat menelusuri *nested if* (seperti contoh slide Week 10: cek positif/negatif di luar, lalu genap/ganjil di dalam), pastikan setiap `if` berpasangan tepat dengan `endif` miliknya dan gunakan indentasi 4 spasi agar alur eksekusi mudah di-trace di ujian tulis.",
          },
        ],
        exampleFile: "nested_positif_genap.pseudo",
        exampleCode: [
          "program CekPositifGenap",
          "kamus",
          "    val : integer",
          "algoritma",
          "    input(val)",
          "    if val >= 0 then",
          '        output("Positive")',
          "        if val mod 2 == 0 then",
          '            output("Even")',
          "        else",
          '            output("Odd")',
          "        endif",
          "    else",
          '        output("Negative")',
          "    endif",
          "endprogram",
          "",
        ].join("\n"),
        exampleInput: "11",
        exampleOutput: "Positive\nOdd",
        goNote:
          "Aturan praktikum melarang *fallthrough*; setiap cabang harus selesai jelas di akhir bloknya.",
        kamusNote:
          "Hindari ekspresi berlebih seperti `if valid == true then`; cukup tulis `if valid then` atau `if not valid then`.",
        quiz: {
          id: "q-ctrl-1-2",
          prompt:
            "Pada program `CekPositifGenap` di atas, keluaran apa yang dihasilkan jika `val = 0`?",
          options: [
            "Negative",
            "Positive lalu Odd",
            "Positive lalu Even",
            "Tidak ada keluaran",
          ],
          correctIndex: 2,
          explanation:
            "Karena `0 >= 0` bernilai `true` dan `0 mod 2 == 0` bernilai `true`, program mencetak `Positive` lalu `Even`.",
        },
      },
      {
        slug: "for-loop-akumulator",
        chapterTitle: "Bab 2 · Perulangan Iterasi",
        code: "2.1",
        title: "For-Loop (to, downto, step) & Pola Akumulator",
        durationMin: 11,
        weekLabel: "Minggu 5–6",
        specBadge: "docs/SPEC.md · For Loop",
        summary:
          "Menggunakan perulangan terhitung ketika banyak iterasi diketahui di awal, lengkap dengan pola akumulator, `downto`/`step`, dan reset variabel di loop bersarang.",
        sections: [
          {
            heading: "Tiga Komponen For-Loop",
            bodyMd:
              "Bentuk standar `for i <- a to b do ... endfor` menjalankan badan loop dari `a` hingga `b` inklusif (`i <= b`). Jika sejak awal `a > b`, badan loop berjalan **0 kali**. Compiler juga mendukung `downto` (menghitung mundur) serta `step k` (loncatan positif `k > 0`).",
          },
          {
            heading: "Pola Akumulator & Reset Loop Bersarang",
            bodyMd:
              "Pola paling sering muncul: inisialisasi `total <- 0` (untuk penjumlahan) atau `hasil <- 1` (untuk faktorial/perkalian) **sebelum** loop dimulai. Di dalam loop bersarang (mis. menghitung total langkah per hari selama 7 hari), variabel penampung per baris wajib di-**reset** di awal setiap iterasi luar.",
          },
        ],
        exampleFile: "for_akumulator.pseudo",
        exampleCode: [
          "program JumlahGenapStep",
          "kamus",
          "    n, i, total : integer",
          "algoritma",
          "    input(n)",
          "    total <- 0",
          "    for i <- 2 to n step 2 do",
          "        total <- total + i",
          "    endfor",
          "    output(total)",
          "endprogram",
          "",
        ].join("\n"),
        exampleInput: "10",
        exampleOutput: "30",
        goNote:
          "`for i <- a to b do` dipetakan ke `for i = a; i <= b; i++ { }`; `downto` ke `i >= b; i--`.",
        kamusNote:
          "Variabel iterator `i` wajib dideklarasikan bertipe `integer` di `kamus` — berbeda dari `for i := 1; ...` di Go.",
        quiz: {
          id: "q-ctrl-2-1",
          prompt:
            "Berapa kali badan perulangan `for i <- 5 to 1 do output(i) endfor` dijalankan?",
          options: [
            "5 kali (dari 5 turun ke 1)",
            "1 kali (hanya i = 5)",
            "0 kali (karena batas awal 5 > batas akhir 1 pada mode `to`)",
            "Tak hingga (infinite loop)",
          ],
          correctIndex: 2,
          explanation:
            "Mode `to` selalu menaik (`i <= b`). Karena `5 <= 1` langsung `false`, badan loop tidak dijalankan. Untuk menghitung mundur gunakan `downto`.",
        },
      },
      {
        slug: "while-sentinel-loop",
        chapterTitle: "Bab 3 · Perulangan Kondisi",
        code: "3.1",
        title: "While-Loop, Pola Sentinel/Marker & Digit Loop",
        durationMin: 12,
        weekLabel: "Minggu 11–12 & 16",
        specBadge: "MATERI.md · Bab 9 & 11",
        summary:
          "Menangani jumlah iterasi tak tentu dengan `while ... do ... endwhile`, membaca deret data hingga penanda (marker) tanpa ikut memproses marker, serta skema digit loop.",
        sections: [
          {
            heading: "Pola Membaca Masukan dengan Sentinel / Marker",
            bodyMd:
              "Kesalahan nomor satu di ujian: meletakkan `input(x)` hanya di awal badan `while`, sehingga angka penanda (mis. `9999` atau bilangan ganjil) ikut dijumlahkan! Pola yang benar: lakukan `input(x)` **pertama di luar loop**, proses `x` di dalam loop, lalu lakukan `input(x)` **berikutnya di akhir badan loop**.",
          },
          {
            heading: "Kasus Data Kosong & Inisialisasi Maksimum",
            bodyMd:
              "Jika data pertama bisa langsung berupa `MARKER`, bungkus dengan `if dat == MARKER then ... else ... endif`. Untuk mencari nilai maksimum/minimum, jangan mulai dari `max <- 0` (akan salah untuk suhu negatif!); inisialisasi `max <- dat` dari elemen valid pertama.",
          },
        ],
        exampleFile: "while_sentinel_rata.pseudo",
        exampleCode: [
          "program RerataMarker",
          "kamus",
          "    constant MARKER : integer = 9999",
          "    x, total, cacah : integer",
          "algoritma",
          "    total <- 0",
          "    cacah <- 0",
          "    input(x)",
          "    while x != MARKER do",
          "        total <- total + x",
          "        cacah <- cacah + 1",
          "        input(x)",
          "    endwhile",
          "    if cacah > 0 then",
          "        output(total / cacah)",
          "    else",
          '        output("kosong")',
          "    endif",
          "endprogram",
          "",
        ].join("\n"),
        exampleInput: "10 20 30 9999",
        exampleOutput: "20",
        goNote:
          "Go tidak punya keyword `while`; `while x != MARKER do` ditulis langsung sebagai `for x != MARKER { }`.",
        kamusNote:
          "Patuhi aturan satu pintu masuk & satu pintu keluar: jangan memakai `break`/`continue`; kendalikan berhenti hanya lewat syarat `while`.",
        quiz: {
          id: "q-ctrl-3-1",
          prompt:
            "Di manakah posisi `input(x)` yang benar pada pola `while x != MARKER do` agar nilai `MARKER` tidak ikut dihitung?",
          options: [
            "Hanya satu kali di baris pertama dalam badan while",
            "Satu kali sebelum `while`, dan satu kali lagi di akhir badan `while`",
            "Dua kali berturut-turut sebelum `while`",
            "Setelah `endwhile`",
          ],
          correctIndex: 1,
          explanation:
            "Priming read sebelum `while` memastikan kondisi langsung mengecek elemen pertama, dan `input(x)` di akhir badan menghentikan loop sebelum `MARKER` diproses.",
        },
      },
      {
        slug: "repeat-until-komposisi",
        chapterTitle: "Bab 3 · Perulangan Kondisi",
        code: "3.2",
        title: "Repeat-Until vs While & Komposisi Struktur Kontrol",
        durationMin: 12,
        weekLabel: "Minggu 12–14",
        specBadge: "MATERI.md · Bab 9–10",
        summary:
          "Membedakan kondisi ulang (`while`) vs kondisi berhenti (`repeat ... until`), serta merancang komposisi `if` di dalam loop dan *nested loop*.",
        sections: [
          {
            heading: "Kondisi Berhenti = Negasi Kondisi Ulang",
            bodyMd:
              "`while kondisi do` berjalan **0..N kali** selama `kondisi` bernilai `true`. Sebaliknya, `repeat ... until kondisi` berjalan **minimal 1 kali (1..N)** dan berhenti ketika `kondisi` menjadi `true`. Jadi `while k` setara `repeat ... until not k` (kecuali jaminan minimal 1 iterasi).",
          },
          {
            heading: "Komposisi Struktur Kontrol",
            bodyMd:
              "Masalah nyata menggabungkan kontrol: `if` di dalam `for` (mencari faktor/prima), `while` digit loop (`d <- x mod 10`, `x <- x div 10`), hingga *nested for-loop* untuk pola matriks. Tentukan dulu struktur kontrol luar (baris), lalu rancang isi dalamnya (kolom).",
          },
        ],
        visualCards: [
          {
            badge: "while (0..N)",
            tone: "sky",
            expression: "while x <= 0 do",
            result: "Kondisi Ulang",
            caption: "Dicek di awal; bisa 0 kali jika kondisi awal sudah false.",
          },
          {
            badge: "repeat-until (1..N)",
            tone: "emerald",
            expression: "repeat ... until x > 0",
            result: "Kondisi Berhenti",
            caption: "Dicek di akhir; badan loop pasti dieksekusi minimal sekali.",
          },
          {
            badge: "Relasi Logika",
            warningBadge: "Negasi",
            tone: "amber",
            expression: "while k  <=>  until not k",
            result: "Berkebalikan",
            caption: "Kesalahan umum: menulis kondisi while mentah-mentah ke until.",
          },
        ],
        exampleFile: "repeat_validasi_positif.pseudo",
        exampleCode: [
          "program MintaPositif",
          "kamus",
          "    x, percobaan : integer",
          "algoritma",
          "    percobaan <- 0",
          "    repeat",
          "        input(x)",
          "        percobaan <- percobaan + 1",
          "    until x > 0",
          "    output(x, percobaan)",
          "endprogram",
          "",
        ].join("\n"),
        exampleInput: "-3 0 7",
        exampleOutput: "7 3",
        goNote:
          "Di Go, `repeat ... until cond` ditiru dengan `for selesai := false; !selesai; { ...; selesai = cond }`.",
        kamusNote:
          "Pastikan setiap iterasi mengubah variabel yang diuji di `until` agar loop pasti berhenti (syarat terminasi algoritma).",
        quiz: {
          id: "q-ctrl-3-2",
          prompt:
            "Perulangan `while iterasi != n do ... endwhile` ingin diubah ke `repeat ... until ...` (untuk `n >= 1`). Kondisi `until` manakah yang tepat?",
          options: [
            "until iterasi != n",
            "until iterasi == n",
            "until iterasi < n",
            "until n == 0",
          ],
          correctIndex: 1,
          explanation:
            "`until` membutuhkan kondisi berhenti, yaitu negasi dari kondisi ulang `iterasi != n`, sehingga menjadi `until iterasi == n`.",
        },
      },
    ],
  },
  {
    slug: "struct-tipe-data",
    title: "Tipe Bentukan Struct, Alias & Desain Data",
    level: "Lanjutan",
    accent: "amber",
    weeksLabel: "Minggu 4 & 12–15",
    hoursLabel: "7 Jam",
    description:
      "Deklarasi constant, type alias, tipe bentukan type Nama < field : tipe >, akses field titik (mhs.ipk), struct bersarang, serta semantik deep-copy.",
    lessons: [
      {
        slug: "alias-tipe-konstanta",
        chapterTitle: "Bab 1 · Alias & Konstanta",
        code: "1.1",
        title: "Type Alias & Pengelolaan Konstanta di Kamus",
        durationMin: 9,
        weekLabel: "Minggu 4",
        specBadge: "docs/SPEC.md · Type Alias",
        summary:
          "Memberi nama domain yang bermakna bagi tipe dasar menggunakan `type alias` dan mengunci parameter tetap lewat `constant`.",
        sections: [
          {
            heading: "Mengapa Memakai Type Alias?",
            bodyMd:
              "Deklarasi `type bilangan : integer` atau `type rupiah : integer` membuat kamus lebih ekspresif tanpa mengubah representasi dasarnya. Variabel bertipe alias tetap mendukung seluruh operasi tipe aslinya (`+`, `-`, `div`, `mod`, perbandingan).",
          },
          {
            heading: "Disiplin Konstanta",
            bodyMd:
              "Gunakan `constant` untuk faktor konversi atau tarif baku (`constant PAJAK : real = 0.11`). Semantic checker Alpro 1 memverifikasi bahwa konstanta tidak pernah muncul di sisi kiri `<-` atau di dalam `input(...)`.",
          },
        ],
        exampleFile: "alias_harga.pseudo",
        exampleCode: [
          "program HitungPajak",
          "kamus",
          "    type rupiah : integer",
          "    constant PAJAK : real = 0.1",
          "    harga : rupiah",
          "    total : real",
          "algoritma",
          "    input(harga)",
          "    total <- harga + harga * PAJAK",
          "    output(total)",
          "endprogram",
          "",
        ].join("\n"),
        exampleInput: "50000",
        exampleOutput: "55000",
        goNote:
          "Pseudocode `type bilangan : integer` dipetakan ke Go `type bilangan = int64` (alias) atau `type bilangan int64`.",
        kamusNote:
          "Ingat bedanya: `rupiah` adalah **nama tipe**, bukan variabel! Anda tetap harus mendeklarasikan `harga : rupiah`.",
        quiz: {
          id: "q-struct-1-1",
          prompt:
            "Manakah deklarasi `type alias` yang sah di dalam blok `kamus` Alpro 1?",
          options: [
            "alias bilangan = integer",
            "type bilangan : integer",
            "var bilangan as integer",
            "typedef integer bilangan",
          ],
          correctIndex: 1,
          explanation:
            "Sintaks resmi Alpro 1 (Week 4 & docs/SPEC.md) untuk alias tipe adalah `type <nama_baru> : <tipe_asal>`.",
        },
      },
      {
        slug: "record-struct-field",
        chapterTitle: "Bab 2 · Tipe Bentukan Record",
        code: "2.1",
        title: "Tipe Bentukan Struct < ... > & Akses Field Titik",
        durationMin: 12,
        weekLabel: "Minggu 4",
        specBadge: "docs/SPEC.md · Struct Record",
        summary:
          "Mengelompokkan beberapa field berelasi ke dalam satu tipe record `type Nama < ... >`, membaca input langsung ke field, dan membangun struct bersarang.",
        sections: [
          {
            heading: "Sintaks Record / Struct Alpro 1",
            bodyMd:
              "Record mengelompokkan data yang saling terkait (mis. `Tabung`, `Date`, `PersegiPanjang`). Definisi memakai kurung sudut `< ... >`, dan akses tiap field memakai operator titik `.` (mis. `tbg.r`, `tgl.tahun`). Field di dalam struct boleh bertipe dasar maupun bertipe struct lain (nested struct).",
          },
          {
            heading: "Tipe Bukan Variabel",
            bodyMd:
              "Kesalahan pemula yang paling umum adalah langsung menulis `input(Tabung.r)`. `Tabung` hanyalah cetakan (*tipe*); Anda wajib mendeklarasikan variabelnya dulu di kamus (`tbg : Tabung`) lalu mengakses `tbg.r`.",
          },
        ],
        exampleFile: "struct_tabung.pseudo",
        exampleCode: [
          "program VolumeTabung",
          "kamus",
          "    constant PI : real = 3.14",
          "    type Tabung <",
          "        r, tinggi, volume : real",
          "    >",
          "    t : Tabung",
          "algoritma",
          "    input(t.r, t.tinggi)",
          "    t.volume <- PI * t.r * t.r * t.tinggi",
          "    output(t.volume)",
          "endprogram",
          "",
        ].join("\n"),
        exampleInput: "10 5",
        exampleOutput: "1570",
        goNote:
          "Pseudocode `type Tabung < r, tinggi, volume : real >` dipetakan 1-ke-1 ke Go `type Tabung struct { r, tinggi, volume float64 }`.",
        kamusNote:
          "Setiap field struct diawali status `UNINITIALIZED` secara terpisah — mengisi `t.r` belum otomatis mengisi `t.tinggi`.",
        quiz: {
          id: "q-struct-2-1",
          prompt:
            "Setelah menulis `type Titik < x, y : real >` di kamus, apa yang masih wajib ditulis sebelum bisa memakai `p.x` di algoritma?",
          options: [
            "Tidak ada, `Titik.x` bisa langsung dipakai",
            "Deklarasi variabel bertipe struct, misalnya `p : Titik`",
            "Menulis `new Titik()` di algoritma",
            "Menambahkan `constant p : Titik`",
          ],
          correctIndex: 1,
          explanation:
            "`Titik` adalah definisi tipe, bukan variabel. Variabel `p : Titik` harus dideklarasikan di `kamus` agar memiliki lokasi memori.",
        },
      },
      {
        slug: "deep-copy-komposisi-struct",
        chapterTitle: "Bab 3 · Semantik Nilai & Studi Kasus",
        code: "3.1",
        title: "Semantik Deep-Copy Struct & Komposisi Data",
        durationMin: 11,
        weekLabel: "Minggu 12–15",
        specBadge: "docs/DECISIONS.md · Value Copy",
        summary:
          "Memahami bahwa assignment antar variabel struct (`p2 <- p1`) menyalin seluruh isi field secara terpisah (deep-copy) identik dengan semantik nilai struct di Go.",
        sections: [
          {
            heading: "Salinan Nilai (Deep-Copy), Bukan Referensi",
            bodyMd:
              "Ketika menuliskan `p2 <- p1`, compiler menyalin setiap field dari `p1` (termasuk field struct bersarang di dalamnya) ke `p2`. Mengubah `p2.x <- 99` sesudahnya **tidak akan** mengubah `p1.x`. Perilaku ini konsisten 100% dengan *value semantics* struct pada bahasa Go.",
          },
          {
            heading: "Perbandingan Field vs Struct",
            bodyMd:
              "Gunakan akses field titik pada operasi aritmatika dan perbandingan, misalnya menghitung perubahan harga saham (`REC-07`) atau jarak antar dua `Titik` (`p2.x - p1.x`).",
          },
        ],
        visualCards: [
          {
            badge: "Sebelum Salin",
            tone: "sky",
            expression: "p1.x <- 10; p2 <- p1",
            result: "p1.x=10, p2.x=10",
            caption: "Seluruh field p1 disalin nilainya ke p2.",
          },
          {
            badge: "Mutasi p2",
            tone: "emerald",
            expression: "p2.x <- 99",
            result: "p1.x=10, p2.x=99",
            caption: "p1 tetap aman (deep-copy, bukan pointer bersama).",
          },
          {
            badge: "Paritas Go",
            tone: "amber",
            expression: "p2 = p1 // Go struct",
            result: "Value Copy",
            caption: "Identik 100% dengan assignment struct non-pointer di Go.",
          },
        ],
        exampleFile: "struct_deep_copy.pseudo",
        exampleCode: [
          "program SalinStruct",
          "kamus",
          "    type Titik <",
          "        x, y : integer",
          "    >",
          "    p1, p2 : Titik",
          "algoritma",
          "    p1.x <- 10",
          "    p1.y <- 20",
          "    p2 <- p1",
          "    p2.x <- 99",
          "    output(p1.x, p2.x)",
          "endprogram",
          "",
        ].join("\n"),
        exampleOutput: "10 99",
        goNote:
          "Di Go, `p2 = p1` pada struct juga menyalin semua field secara nilai (bukan referensi).",
        kamusNote:
          "Assignment `p2 <- p1` hanya sah jika kedua variabel bertipe struct yang sama dan field sumber sudah terinisialisasi.",
        quiz: {
          id: "q-struct-3-1",
          prompt:
            "Jika `p1.x <- 5`, lalu `p2 <- p1`, lalu `p2.x <- 42`, apa keluaran dari `output(p1.x, p2.x)`?",
          options: [
            "42 42",
            "5 42",
            "5 5",
            "Error kompilasi karena struct tidak bisa di-assign",
          ],
          correctIndex: 1,
          explanation:
            "Assignment struct di Alpro 1 dan Go bersifat salinan nilai (*deep-copy*), sehingga mengubah `p2.x` tidak memengaruhi `p1.x`.",
        },
      },
    ],
  },
  {
    slug: "transpilasi-go",
    title: "Jembatan Pseudocode ke Go (int64, float64 & Struct Parity)",
    level: "Menengah",
    accent: "cyan",
    weeksLabel: "Pengayaan Praktikum",
    hoursLabel: "4 Jam",
    description:
      "Pemetaan 1-ke-1 ke package main Go: integer -> int64, real -> float64, div truncate-toward-zero, struct literal, dan fmt.Scan/Println untuk kelas praktikum.",
    lessons: [
      {
        slug: "pemetaan-kamus-ke-go",
        chapterTitle: "Bab 1 · Struktur & Tipe Go",
        code: "1.1",
        title: "Pemetaan Kamus, Tipe Data & fmt.Scan/Println",
        durationMin: 9,
        weekLabel: "Praktikum Modul 1–4",
        specBadge: "MATERI.md · Bab 13",
        summary:
          "Menerjemahkan kerangka pseudocode kelas teori menjadi kode Go siap kompilasi (`go build`) lengkap dengan perbedaan zero-value dan awalan `&` pada `fmt.Scan`.",
        sections: [
          {
            heading: "Tabel Padanan Tipe Data",
            bodyMd: [
              "- `integer` ↔ `int64` (atau `int` di praktikum)",
              "- `real` ↔ `float64`",
              "- `boolean` ↔ `bool`",
              "- `char` / `character` ↔ `byte` / `rune`",
              "- `string` ↔ `string`",
              "- `constant PI : real = 3.14` ↔ `const PI float64 = 3.14`",
            ].join("\n"),
          },
          {
            heading: "Alamat Memori `&` pada fmt.Scan",
            bodyMd:
              "Di pseudocode, cukup tulis `input(a, b)`. Di Go, `fmt.Scan(&a, &b)` membutuhkan awalan `&` untuk mengirim **alamat memori** variabel agar `Scan` dapat mengisi nilainya. Untuk keluaran, `output(a, b)` setara `fmt.Println(a, b)` (otomatis spasi antar argumen dan newline).",
          },
        ],
        visualCards: [
          {
            badge: "Pseudocode",
            tone: "emerald",
            expression: "input(a, b)",
            result: "output(a + b)",
            caption: "Sintaks ringkas kelas teori CAK1BAB3.",
          },
          {
            badge: "Go Praktikum",
            tone: "sky",
            expression: "fmt.Scan(&a, &b)",
            result: "fmt.Println(a + b)",
            caption: "Wajib awalan & pada fmt.Scan agar nilai tersimpan.",
          },
          {
            badge: "Nilai Awal",
            warningBadge: "Beda Perilaku",
            tone: "amber",
            expression: "var x int64",
            result: "Go: 0 | Pseudo: UNINIT",
            caption: "Go memberi zero-value 0; Pseudocode melarang baca sebelum isi.",
          },
        ],
        exampleFile: "go_parity_dasar.pseudo",
        exampleCode: [
          "program GoParityDasar",
          "kamus",
          "    a, b : integer",
          "algoritma",
          "    input(a, b)",
          "    output(a + b, a * b)",
          "endprogram",
          "",
        ].join("\n"),
        exampleInput: "6 7",
        exampleOutput: "13 42",
        goNote:
          "Transpilasi langsung: `var a, b int64; fmt.Scan(&a, &b); fmt.Println(a+b, a*b)`.",
        kamusNote:
          "Gunakan tab Transpilasi Go di Sandbox IDE untuk melihat padanan `package main` secara langsung saat menulis pseudocode.",
        quiz: {
          id: "q-go-1-1",
          prompt:
            "Mengapa `fmt.Scan(&x)` di bahasa Go memerlukan tanda `&` di depan nama variabel `x`?",
          options: [
            "Untuk melakukan operasi bitwise AND",
            "Untuk mengirim alamat memori `x` agar `fmt.Scan` dapat mengubah isi variabel aslinya",
            "Agar `x` otomatis dikonversi ke float64",
            "Tanda `&` bersifat opsional di Go",
          ],
          correctIndex: 1,
          explanation:
            "Go melewatkan argumen secara *pass-by-value*; awalan `&` memberikan pointer/alamat memori `x` supaya `fmt.Scan` dapat menulis hasil bacaan ke `x`.",
        },
      },
      {
        slug: "pembagian-kontrol-go",
        chapterTitle: "Bab 2 · Operator & Kontrol Go",
        code: "2.1",
        title: "Jebakan Pembagian Go vs Pseudocode & Loop Go",
        durationMin: 10,
        weekLabel: "Praktikum Modul 5–13",
        specBadge: "Go int64 / float64 Parity",
        summary:
          "Menghindari jebakan terbesar saat pindah dari pseudocode ke Go: `2 / 5` di Go menghasilkan `0` (bukan `0.4`), serta menerjemahkan `while` dan `repeat-until` ke kata kunci `for` tunggal milik Go.",
        sections: [
          {
            heading: "Jebakan Terbesar: Pembagian / di Go",
            bodyMd:
              "Di pseudocode, `c <- (f - 32) * 5 / 9` aman karena `/` selalu menghasilkan `real`. Di Go, jika `f` bertipe `int`, maka `(f - 32) * 5 / 9` memakai **pembagian bulat** sehingga pecahannya terpotong! Solusi di Go: cast eksplisit `float64(f - 32) * 5.0 / 9.0`.",
          },
          {
            heading: "Semua Loop di Go Memakai Keyword for",
            bodyMd: [
              "- `for i <- 1 to n do` → `for i = 1; i <= n; i++ { }`",
              "- `while cond do` → `for cond { }`",
              "- `repeat ... until stop` → `for done := false; !done; { ...; done = stop }`",
            ].join("\n"),
          },
        ],
        exampleFile: "go_konversi_suhu.pseudo",
        exampleCode: [
          "program KonversiSuhu",
          "kamus",
          "    f : integer",
          "    c : real",
          "algoritma",
          "    input(f)",
          "    c <- (f - 32) * 5 / 9",
          "    output(c)",
          "endprogram",
          "",
        ].join("\n"),
        exampleInput: "77",
        exampleOutput: "25",
        goNote:
          "Di Go, tulis `c = float64(f-32) * 5.0 / 9.0` agar hasil tidak terpotong oleh integer division.",
        kamusNote:
          "Perhatikan bahwa `c` bertipe `real` karena menerima hasil operator `/`.",
        quiz: {
          id: "q-go-2-1",
          prompt:
            "Di bahasa Go, jika `a` dan `b` bertipe `int` dengan `a = 5` dan `b = 2`, apa hasil dari `a / b`?",
          options: [
            "2.5 (float64)",
            "2 (int, pembagian bulat setara `5 div 2` di pseudocode)",
            "3 (pembulatan ke atas)",
            "Error kompilasi di Go",
          ],
          correctIndex: 1,
          explanation:
            "Di Go, `/` pada dua integer melakukan pembagian bulat (truncate toward zero), setara `div` di pseudocode. Untuk hasil `2.5`, tulis `float64(a) / float64(b)`.",
        },
      },
      {
        slug: "struct-praktikum-go",
        chapterTitle: "Bab 3 · Struct & Praktikum",
        code: "3.1",
        title: "Struct Go, Formatting %.2f & Aturan Praktikum",
        durationMin: 10,
        weekLabel: "Praktikum Modul 14–16",
        specBadge: "MATERI.md · Bab 12–13",
        summary:
          "Memetakan struct Alpro 1 ke Go `struct`, memahami format presisi `fmt.Printf(\"%.2f\")` vs toleransi auto-grader, dan menerapkan 9 aturan kode bersih praktikum.",
        sections: [
          {
            heading: "Struct & Pemformatan Desimal di Praktikum",
            bodyMd:
              "Pada soal praktikum Go, keluaran pecahan sering diformat memakai `fmt.Printf(\"%.2f\\n\", x)`. Karena pseudocode Alpro 1 belum memiliki format presisi tetap pada `output(...)`, auto-grader PseudoComp membandingkan angka real menggunakan toleransi (`tol=`) per token.",
          },
          {
            heading: "Ringkas Etika & Kode Bersih Praktikum (Modul 1.4)",
            bodyMd:
              "Gunakan nama variabel bermakna (`rerata`, `ketemu`, `terbesar`), indentasi rapi 4 spasi, **satu pintu masuk & satu pintu keluar** (tanpa `break`/`continue`), tipe data tepat guna (pakai `boolean`, bukan 0/1), dan hapus seluruh `output` debugging sebelum submisi.",
          },
        ],
        exampleFile: "go_struct_transaksi.pseudo",
        exampleCode: [
          "program TransaksiGo",
          "kamus",
          "    type Barang <",
          "        nama : string",
          "        harga, qty : integer",
          "    >",
          "    b : Barang",
          "    subtotal : integer",
          "algoritma",
          "    input(b.nama, b.harga, b.qty)",
          "    subtotal <- b.harga * b.qty",
          "    output(b.nama, subtotal)",
          "endprogram",
          "",
        ].join("\n"),
        exampleInput: "Buku 25000 3",
        exampleOutput: "Buku 75000",
        goNote:
          "Perintah CLI praktikum Go: `go build file.go`, `go fmt file.go`, dan `go run file.go`.",
        kamusNote:
          "Hindari deklarasi field atau variabel yang tidak terpakai — di Go, variabel lokal tak terpakai langsung menyebabkan compile error!",
        quiz: {
          id: "q-go-3-1",
          prompt:
            "Manakah aturan penulisan kode yang WAJIB dipatuhi baik di teori maupun praktikum Alpro 1 (Modul 1.4)?",
          options: [
            "Boleh memakai `break` di tengah `while` agar lebih singkat",
            "Gunakan `integer` 0/1 sebagai pengganti `boolean`",
            "Satu pintu masuk & satu pintu keluar: loop berhenti hanya melalui kondisinya, tanpa `break`/`continue`",
            "Biarkan semua `output` debugging saat mengumpulkan tugas",
          ],
          correctIndex: 2,
          explanation:
            "Aturan 4 di Modul 1.4 (MATERI.md Bab 12) menegaskan prinsip *single entry, single exit*: tidak memakai `break` atau `continue` di dalam loop.",
        },
      },
    ],
  },
];

export const FLASH_QUIZ_QUESTIONS: FlashQuizQuestion[] = [
  {
    id: "fq-01",
    category: "Kerangka & Kamus",
    prompt: "Manakah urutan dan huruf kata kunci kerangka program yang VALID di Pseudocode Compiler Alpro 1?",
    codeSnippet: "program Uji\nkamus\n    x : integer\nalgoritma\n    x <- 1\n    output(x)\nendprogram",
    options: [
      "PROGRAM / KAMUS / ALGORITMA / ENDPROGRAM (huruf kapital semua)",
      "program / kamus / algoritma / endprogram (wajib huruf kecil)",
      "begin / var / main / end",
      "program / algoritma / kamus / endprogram (kamus di akhir)",
    ],
    correctIndex: 1,
    explanation:
      "Sesuai docs/SPEC.md, seluruh kata kunci (`program`, `kamus`, `algoritma`, `endprogram`) wajib huruf kecil dan berurutan judul -> kamus -> algoritma.",
  },
  {
    id: "fq-02",
    category: "Runtime UNINITIALIZED",
    prompt: "Apa yang terjadi saat menjalankan kode berikut?",
    codeSnippet: "program Cek\nkamus\n    x : integer\nalgoritma\n    output(x + 1)\nendprogram",
    options: [
      "Mencetak 1 karena x default 0",
      "Memicu error runtime UNINITIALIZED karena x dibaca sebelum diisi",
      "Mencetak 0",
      "Diterima jika memakai operator `=` bukan `<-`",
    ],
    correctIndex: 1,
    explanation:
      "Variabel yang baru dideklarasikan di `kamus` belum memiliki nilai (UNINITIALIZED). Membacanya sebelum diisi melalui `input` atau assignment memicu runtime error.",
  },
  {
    id: "fq-03",
    category: "Pembagian div & mod",
    prompt: "Berapakah hasil dari `-7 div 2` pada Pseudocode Alpro 1 (Go int64 parity)?",
    codeSnippet: "output(-7 div 2)",
    options: ["-4", "-3", "-3.5", "3"],
    correctIndex: 1,
    explanation:
      "`div` memotong pecahan menuju nol (truncate toward zero), identik dengan pembagian `int64` di Go: `-7 / 2 = -3.5 -> -3`.",
  },
  {
    id: "fq-04",
    category: "Pembagian div & mod",
    prompt: "Berapakah hasil dari `-7 mod 2` pada Pseudocode Alpro 1?",
    codeSnippet: "output(-7 mod 2)",
    options: ["1", "-1", "0", "-3"],
    correctIndex: 1,
    explanation:
      "Sisa bagi `mod` mengikuti tanda dividen sehingga memenuhi `a = (a div b) * b + (a mod b)`: `-7 = (-3) * 2 + (-1)`.",
  },
  {
    id: "fq-05",
    category: "Tipe Data & /",
    prompt: "Mengapa potongan kode berikut ditolak pada tahap pemeriksaan semantik (Kamus)?",
    codeSnippet: "kamus\n    hasil : integer\nalgoritma\n    hasil <- 10 / 2",
    options: [
      "Karena angka 10 tidak bisa dibagi 2",
      "Karena operator `/` selalu menghasilkan tipe `real`, tidak boleh disimpan ke `integer`",
      "Karena tidak ada tanda kurung di sekitar `10 / 2`",
      "Karena operator `<-` hanya untuk tipe `string`",
    ],
    correctIndex: 1,
    explanation:
      "Di Alpro 1, `/` selalu menghasilkan `real` (float64) meski hasilnya bulat seperti `5.0`. Gunakan `10 div 2` untuk hasil `integer`.",
  },
  {
    id: "fq-06",
    category: "Presedensi 9 Tingkat",
    prompt: "Berapakah nilai dari `-2 ^ 2` dan `2 ^ 3 ^ 2` sesuai presedensi 9 tingkat Alpro 1?",
    codeSnippet: "output(-2 ^ 2, 2 ^ 3 ^ 2)",
    options: [
      "4 dan 64",
      "-4 dan 512",
      "-4 dan 64",
      "4 dan 512",
    ],
    correctIndex: 1,
    explanation:
      "Pangkat `^` (tingkat 2, asosiatif kanan) lebih tinggi dari unary `-` (tingkat 3): `-2 ^ 2 = -(2^2) = -4`, dan `2 ^ (3 ^ 2) = 2 ^ 9 = 512`.",
  },
  {
    id: "fq-07",
    category: "Presedensi 9 Tingkat",
    prompt: "Bagaimana compiler memparsing ekspresi `not 3 == 4`?",
    codeSnippet: "output(not 3 == 4)",
    options: [
      "Error tipe karena `(not 3) == 4`",
      "`not (3 == 4)` yang bernilai `true`",
      "`not (3 == 4)` yang bernilai `false`",
      "Operator `not` tidak boleh dipakai bersama `==`",
    ],
    correctIndex: 1,
    explanation:
      "Operator perbandingan `==` (tingkat 6) lebih tinggi dari `not` (tingkat 7), sehingga dibaca `not (3 == 4)` -> `not false` -> `true`.",
  },
  {
    id: "fq-08",
    category: "Percabangan",
    prompt: "Manakah penulisan cabang lanjutan yang VALID pada Pseudocode Compiler?",
    options: [
      "elseif x > 0 then",
      "elif x > 0:",
      "else if x > 0 then",
      "otherwise if x > 0 then",
    ],
    correctIndex: 2,
    explanation:
      "Compiler hanya menerima dua kata terpisah `else if <kondisi> then`, ditutup dengan satu `endif` di akhir rantai.",
  },
  {
    id: "fq-09",
    category: "Logika Boolean",
    prompt: "Apa sifat evaluasi `and` / `or` jika kondisi kiri sudah menentukan hasil (mis. `b != 0 and (a div b > 2)`)?",
    options: [
      "Kedua sisi selalu dievaluasi sehingga tetap division-by-zero saat b = 0",
      "Short-circuit: jika `b != 0` bernilai `false`, sisi kanan tidak dievaluasi",
      "Hanya `or` yang short-circuit, `and` tidak",
      "Short-circuit hanya aktif di bahasa Go, bukan di compiler",
    ],
    correctIndex: 1,
    explanation:
      "Baik compiler Python maupun engine TypeScript menerapkan evaluasi *short-circuit* untuk `and` dan `or`, selaras dengan Go (`&&` / `||`).",
  },
  {
    id: "fq-10",
    category: "Perulangan For",
    prompt: "Keluaran apa yang dihasilkan oleh loop berikut?",
    codeSnippet: "for i <- 9 downto 3 step 3 do\n    output(i)\nendfor",
    options: [
      "9 6 3",
      "9 6",
      "3 6 9",
      "Tidak ada keluaran",
    ],
    correctIndex: 0,
    explanation:
      "Pada mode `downto` dengan `step 3`, nilai `i` berkurang 3 tiap iterasi selama `i >= 3`: 9, lalu 6, lalu 3.",
  },
  {
    id: "fq-11",
    category: "While vs Repeat-Until",
    prompt: "Apa perbedaan utama antara `while k do ... endwhile` dan `repeat ... until k`?",
    options: [
      "`while` berjalan minimal 1 kali, `repeat-until` bisa 0 kali",
      "`while` mengulang saat `k` true (0..N kali); `repeat-until` berhenti saat `k` true (minimal 1 kali)",
      "Keduanya selalu berjalan minimal 1 kali",
      "`repeat-until` hanya boleh untuk variabel `integer`",
    ],
    correctIndex: 1,
    explanation:
      "`while` mengecek kondisi ulang di awal (bisa 0 kali), sedangkan `repeat-until` mengecek kondisi berhenti di akhir (minimal 1 kali).",
  },
  {
    id: "fq-12",
    category: "Skema Sekuensial",
    prompt: "Mengapa mencari nilai maksimum dari data suhu tidak boleh dimulai dengan `max <- 0`?",
    options: [
      "Karena `0` bukan bilangan real",
      "Karena jika semua suhu masukan negatif (mis. -10, -5, -8), hasilnya salah menjadi 0",
      "Karena `max` adalah kata kunci cadangan",
      "Karena `max` harus dimulai dari `9999`",
    ],
    correctIndex: 1,
    explanation:
      "Sesuai MATERI.md Bab 11 (pola elemen pertama), inisialisasi `max` dari elemen valid pertama agar tetap benar untuk bilangan negatif.",
  },
  {
    id: "fq-13",
    category: "Ekstraksi Digit",
    prompt: "Untuk bilangan 3 digit `x = 546`, ekspresi manakah yang mengambil digit tengah (`4`)?",
    options: [
      "x mod 10",
      "x div 100",
      "(x div 10) mod 10",
      "(x mod 10) div 10",
    ],
    correctIndex: 2,
    explanation:
      "`546 div 10 = 54` (membuang digit satuan), lalu `54 mod 10 = 4` (mengambil digit satuan baru).",
  },
  {
    id: "fq-14",
    category: "Constant & Struct",
    prompt: "Manakah pernyataan yang BENAR mengenai `constant` dan `struct` di Alpro 1?",
    options: [
      "Konstanta boleh diubah sekali di dalam algoritma",
      "Assignment struct `b <- a` membuat referensi bersama sehingga mengubah `b.x` mengubah `a.x`",
      "Konstanta tidak boleh di-assign ulang, dan assignment struct `b <- a` menyalin nilai (deep-copy)",
      "Field struct tidak boleh dibaca langsung dengan `input(s.x)`",
    ],
    correctIndex: 2,
    explanation:
      "Semantic checker menolak mutasi konstanta, `input(s.x)` didukung penuh, dan `b <- a` menyalin seluruh field struct secara deep-copy.",
  },
  {
    id: "fq-15",
    category: "String & Paritas Go",
    prompt: "Apa hasil ekspresi `len(\"Alpro\" + \" 1\")` dan aturan komentar yang valid di compiler?",
    options: [
      "7, dan komentar memakai `//` atau `{ ... }` (tanpa `/* ... */`)",
      "6, dan komentar memakai `/* ... */` saja",
      "Error karena `+` tidak bisa dipakai pada string",
      "7, dan spasi di dalam tanda kutip tidak dihitung oleh `len`",
    ],
    correctIndex: 0,
    explanation:
      "`\"Alpro\" + \" 1\"` menghasilkan `\"Alpro 1\"` sepanjang 7 karakter (spasi ikut dihitung). Compiler mendukung komentar `//` dan `{ ... }`.",
  },
];
