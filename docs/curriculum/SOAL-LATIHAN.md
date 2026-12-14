# Bank Soal Alpro 1 (CAK1BAB3) — Telkom University

Kumpulan soal latihan dari kurikulum **Algoritma & Pemrograman 1**, S1 Informatika, Universitas Telkom (slide Week 00–16 dan Modul Praktikum 2026/2027). Total **147 soal**. Dikelompokkan per topik, diurutkan dari **Mudah → Sedang → Sulit**, lengkap dengan contoh masukan/keluaran dan solusi dalam sintaks Pseudocode Compiler proyek ini.

Materi pendukung (teori, notasi, aturan) ada di file terpisah: [`MATERI.md`](MATERI.md).

## Cara membaca

- **ID**: `TOPIK-NN`, contoh `FOR-03`. Nomor naik sesuai tingkat kesulitan di dalam topik.
- **Tingkat kesulitan** (penilaian saya, bukan label resmi dosen):
  - **Mudah**: satu konsep, kira-kira 3–8 baris algoritma.
  - **Sedang**: dua konsep digabung, atau ada satu trik (digit, konversi satuan, kondisi bertingkat).
  - **Sulit**: komposisi struktur kontrol, loop bersarang, atau perlu merancang algoritma sendiri.
- **Sumber**: slide pekan / modul praktikum asal soal. Tanda `(contoh sendiri)` berarti slide asli hanya berisi gambar tabel contoh, jadi contoh masukan/keluaran saya buat sendiri dan dihitung ulang.
- **Blok `io`** dalam file Markdown ini: baris berawalan `< ` adalah masukan, baris lain adalah keluaran yang diharapkan.
- Soal yang di sumbernya ditulis dalam Go memakai `fmt.Printf("%.2f")` dan sejenisnya: di sini keluaran dibandingkan sebagai angka dengan toleransi (`tol=`), karena compiler belum punya format desimal tetap.

## Status verifikasi solusi

Setiap blok `pseudo` (semuanya, 143 soal) sudah dijalankan dengan `compiler/` (Python) terhadap semua contoh `io` soalnya, dengan pembandingan **per token**: spasi dan baris baru diabaikan, bilangan bulat dibandingkan persis, bilangan real dengan toleransi. Alasannya: `output(...)` di compiler selalu mengakhiri baris, sedangkan banyak soal sumber menampilkan barisan dalam satu baris (`1 2 3 4 5`) atau pola bentuk. Isinya sama, hanya tata letaknya berbeda. Total ada 399 pemeriksaan contoh, semuanya lulus. Empat soal `ALG-01`..`ALG-04` hanya berisi langkah dalam bahasa sehari-hari dan tidak punya kode.

Keterbatasan yang perlu diketahui: pemeriksaan hanya sebaik contoh yang tertulis di tiap soal (dua sampai lima kasus). Kasus batas yang tidak ada di contoh belum tentu teruji.

## Celah fitur compiler yang ditemukan dari soal-soal ini

| Kebutuhan soal | ID contoh | Status di compiler |
| :--- | :--- | :--- |
| Cetak tanpa pindah baris (`output(j, " ")`, lalu pindah baris sendiri) | `COMP-08`, `COMP-09`, `COMP-12`, `COMP-13` | Belum ada. `output` selalu menutup dengan newline. Pola tercetak satu sel per baris. |
| Format desimal tetap (`%.2f`) | `NUM-08`, `NUM-17`, `REC-05`, `REC-06`, `FOR-20` | Belum ada. Angka real tercetak apa adanya (mis. `22.857142857142858`). |
| Gabung angka ke string (`"Minggu ke-" + 2`) | `IF-24`, `LOOP-16` | Belum ada. `+` hanya untuk dua string, jadi angka dicetak terpisah. |
| `switch-case` / `depend on ... end` (Modul 11 praktikum) | `IF-18`, `IF-21`, `IF-22` | Belum ada. Solusi ditulis dengan `else if`. |
| `elseif` satu kata (dipakai di jawaban slide Week 10) | `IF-15` | Belum ada. Compiler hanya menerima `else if`. |
| Komentar `/* ... */` (disebut di slide Week 1) | semua | Belum ada. Komentar yang didukung: `//` dan `{ ... }`. |
| Operator XOR bit (`^` di Go) | `NUM-21` | `^` di compiler berarti pangkat, jadi XOR tidak tersedia. |
| Overflow 8-bit seperti slide W2 (`71 << 2 = 28`) | `NUM-21` | Compiler memakai integer 64-bit, hasilnya `284`. |
| Baca karakter rapat tanpa spasi (`%c`) | `SEQ-06` | `input` membaca per token (dipisah spasi), jadi masukan karakter harus dipisah spasi. |
| Bilangan acak (`rand.Float64`) | tidak dimasukkan | Belum ada. |
| Konversi `real → integer` (`int(x)`) dan fungsi `ceil`/`floor` | tidak dimasukkan | Belum ada. Pembulatan ke atas ditulis dengan `div`, `mod`, dan `if` (lihat `IF-08`). |

Satu hal yang **sudah sesuai** dengan slide: `-2 ^ 2` bernilai `-4` dan `not a == b` dibaca `not (a == b)`, sesuai tabel urutan operator Week 3.

--- | :--- | :--- |
| Cetak tanpa pindah baris (`output(j, " ")` lalu pindah baris sendiri) | `COMP-09` s.d. `COMP-12` | Belum ada. `output` selalu menutup dengan newline. |
| Format desimal tetap (`%.2f`) | `REC-03`, `REC-06` | Belum ada. |
| `switch-case` / `depend on ... end` (Modul 11 praktikum) | `IF-17`, `IF-18` | Belum ada. Solusi ditulis dengan `else if`. |
| Operator XOR bit (`^` di Go) | `NUM-21` | `^` di compiler berarti pangkat, jadi XOR tidak tersedia. |
| Baca string berisi spasi / baca per karakter (`%c`) | `SEQ-07` | `input` membaca per token (dipisah spasi). |
| Bilangan acak (`rand.Float64`) | `SEQ-10` | Belum ada. |
| Overflow 8-bit seperti di slide W2 (`71 << 2 = 28`) | `NUM-21` | Compiler memakai integer 64-bit, hasilnya `284`. |

---


## Daftar Topik

| Kode | Topik | Pekan | Jumlah soal |
| :--- | :--- | :---: | :---: |
| `ALG` | Dasar algoritma (tanpa kode) | 1 | 5 |
| `NUM` | Tipe data numerik, character, input/output | 2–4, 7 | 26 |
| `BOOL` | Boolean dan string | 3 | 11 |
| `REC` | Tipe bentukan (record) dan konstanta | 4 | 7 |
| `FOR` | Perulangan berdasarkan iterasi (for-loop) | 5–7 | 20 |
| `IF` | Percabangan (if-then, if-else, else-if, switch) | 9–11, 15 | 35 |
| `LOOP` | Perulangan berdasarkan kondisi (while, repeat-until) | 11–13 | 19 |
| `COMP` | Komposisi struktur kontrol | 14–15 | 15 |
| `SEQ` | Skema pemrosesan sekuensial (marker, pencarian) | modul 16 | 9 |

---

# 1. Dasar Algoritma (`ALG`) — Week 1

Soal-soal ini melatih berpikir algoritmik dengan bahasa sehari-hari. Hanya `ALG-05` yang bisa dijalankan sebagai program.

#### ALG-01 — Lemari Baju
**Tingkat:** Mudah · **Sumber:** Week 1, Soal 1

Tulis langkah-langkah untuk menghitung volume lemari baju (berbentuk balok). Alat yang ada: penggaris, pensil, kertas.

**Solusi (langkah):**
1. Ukur panjang lemari dengan penggaris, catat sebagai `p`.
2. Ukur lebar lemari, catat sebagai `l`.
3. Ukur tinggi lemari, catat sebagai `t`.
4. Hitung `volume = p * l * t` di kertas.
5. Tulis `volume` sebagai hasil.

#### ALG-02 — Membuat Kopi
**Tingkat:** Mudah · **Sumber:** Week 1, Soal 2

Ada dispenser air panas, sendok, wadah gula, wadah kopi, dan cangkir kertas. Tulis algoritma membuat kopi sampai ada bahan yang habis. Air panas dan cangkir selalu tersedia.

**Solusi (langkah):**
1. Selama gula tidak habis **dan** kopi tidak habis, ulangi:
   1. Ambil satu cangkir.
   2. Masukkan satu sendok kopi ke cangkir.
   3. Masukkan satu sendok gula ke cangkir.
   4. Isi cangkir dengan air panas dari dispenser.
   5. Aduk dengan sendok.
2. Selesai.

Poin penting: kondisi berhenti dicek **sebelum** membuat cangkir berikutnya (bentuk while).

#### ALG-03 — Bola Terurut
**Tingkat:** Sedang · **Sumber:** Week 1, Soal 3

Kotak hitam berisi 3 bola berlabel angka. Hanya bisa mengambil satu bola per pengambilan. Susun ketiganya terurut menaik di luar kotak.

**Solusi (langkah):**
1. Ambil bola, taruh di posisi 1. Ambil bola kedua, taruh di posisi 2. Ambil bola ketiga, taruh di posisi 3.
2. Jika label posisi 1 > label posisi 2, tukar posisi 1 dan 2.
3. Jika label posisi 2 > label posisi 3, tukar posisi 2 dan 3.
4. Jika label posisi 1 > label posisi 2, tukar posisi 1 dan 2 lagi.
5. Bola sudah terurut menaik.

Tukar dua bola memakai satu tempat sementara (lihat bagian *swap* di `MATERI.md`).

#### ALG-04 — Bola Terberat
**Tingkat:** Sedang · **Sumber:** Week 1, Soal 4

Ada 4 bola yang tampak sama dan sebuah timbangan dua piringan (tiap piringan muat satu bola). Cari bola terberat.

**Solusi (langkah):**
1. Letakkan bola 1 dan bola 2 di timbangan. Bola yang lebih berat disebut `kandidat`.
2. Untuk setiap bola sisa (bola 3, lalu bola 4):
   1. Letakkan `kandidat` dan bola tersebut di timbangan.
   2. Jika bola tersebut lebih berat, jadikan bola itu `kandidat`.
3. `kandidat` adalah bola terberat. Total 3 kali menimbang.

Ini bentuk awal pola pencarian maksimum (lihat `SEQ-01`).

#### ALG-05 — Koper
**Tingkat:** Sedang · **Sumber:** Week 1, Soal 5

Petugas bandara menghitung rata-rata berat koper dari `N` penumpang memakai kalkulator. Tulis algoritmanya.

**Masukan:** `N`, lalu `N` bilangan berat koper. **Keluaran:** rata-rata berat.

```io
< 3
< 20 25 15
20
```

```io
< 4
< 10 10 10 11
10.25
```

```pseudo
program Koper
kamus
    n, i : integer
    berat, total : real
algoritma
    input(n)
    total = 0
    for i = 1 to n do
        input(berat)
        total = total + berat
    endfor
    output(total / n)
endprogram
```

---

# 2. Tipe Data Numerik, Character, Input/Output (`NUM`) — Week 2–4, 7

Konsep: `input`/`output`, variabel dan kamus, `integer`/`real`/`char`, `div`, `mod`, operator bit, urutan operator.

#### NUM-01 — Mencari Posisi
**Tingkat:** Mudah · **Sumber:** Week 2, Contoh #1

Benda bergerak dengan kecepatan tetap. Diberikan posisi awal, kecepatan, dan waktu, hitung posisi akhir (`posisi = posisi awal + kecepatan × waktu`).

**Masukan:** tiga bilangan bulat: posisi awal, kecepatan, waktu. **Keluaran:** posisi akhir.

```io
< 3 4 5
23
```

```io
< 10 5 10
60
```

```io
< 100 1 1
101
```

```pseudo
program Jarak
kamus
    posisi, posisi0 : integer
    kecepatan, waktu : integer
algoritma
    input(posisi0, kecepatan, waktu)
    posisi = posisi0 + (kecepatan * waktu)
    output(posisi)
endprogram
```

#### NUM-02 — Persegi Panjang
**Tingkat:** Mudah · **Sumber:** Week 2, Latihan #1

**Masukan:** panjang dan lebar (bilangan bulat). **Keluaran:** keliling lalu luas.

```io
< 2 2
8 4
```

```io
< 70 20
180 1400
```

```io
< 5 46
102 230
```

```pseudo
program PersegiPanjang
kamus
    p, l, keliling, luas : integer
algoritma
    input(p, l)
    keliling = 2 * (p + l)
    luas = p * l
    output(keliling, luas)
endprogram
```

#### NUM-03 — Jumlah Lima Bilangan
**Tingkat:** Mudah · **Sumber:** Modul 2, Contoh #1

**Masukan:** lima bilangan bulat. **Keluaran:** jumlahnya.

```io
< 3 2 7 10 2
24
```

```io
< 11 22 33 44 55
165
```

```pseudo
program Jumlah5
kamus
    a, b, c, d, e, hasil : integer
algoritma
    input(a, b, c, d, e)
    hasil = a + b + c + d + e
    output(hasil)
endprogram
```

#### NUM-04 — Volume Kubus
**Tingkat:** Mudah · **Sumber:** Modul 3, Contoh #1

**Masukan:** panjang sisi (bilangan bulat positif). **Keluaran:** volume kubus.

```io
< 3
27
```

```io
< 4
64
```

```io
< 5
125
```

```pseudo
program VolumeKubus
kamus
    sisi, volume : integer
algoritma
    input(sisi)
    volume = sisi * sisi * sisi
    output(volume)
endprogram
```

#### NUM-05 — Luas Segitiga
**Tingkat:** Mudah · **Sumber:** Modul 3, Contoh #2

**Masukan:** alas dan tinggi (bilangan bulat positif). **Keluaran:** luas segitiga.

```io
< 8 5
20
```

```io
< 6 7
21
```

```io
< 12 15
90
```

```pseudo
program LuasSegitiga
kamus
    alas, tinggi : integer
    luas : real
algoritma
    input(alas, tinggi)
    luas = 0.5 * alas * tinggi
    output(luas)
endprogram
```

#### NUM-06 — Rupiah ke Dolar
**Tingkat:** Mudah · **Sumber:** Modul 3, Contoh #3

Kurs 15.000 IDR per USD. **Masukan:** uang dalam IDR (bilangan bulat). **Keluaran:** uang dalam USD (pembagian bilangan bulat).

```io
< 15000
1
```

```io
< 300000
20
```

```io
< 1
0
```

```pseudo
program Kurs
kamus
    rupiah, dolar : integer
algoritma
    input(rupiah)
    dolar = rupiah div 15000
    output(dolar)
endprogram
```

#### NUM-07 — Fahrenheit ke Celsius
**Tingkat:** Mudah · **Sumber:** Modul 2, Latihan #4

`C = (F − 32) × 5/9`. **Masukan:** suhu Fahrenheit (bilangan bulat). **Keluaran:** suhu Celsius.

```io
< 32
0
```

```io
< 77
25
```

```io
< 212
100
```

```pseudo
program FKeC
kamus
    f : integer
    c : real
algoritma
    input(f)
    c = (f - 32) * 5 / 9
    output(c)
endprogram
```

#### NUM-08 — Luas Lingkaran (π lengkap)
**Tingkat:** Mudah · **Sumber:** Modul 2, Latihan #3

**Masukan:** jari-jari (real). **Keluaran:** luas lingkaran dengan π ≈ 3.14159265. Contoh di sumber dibulatkan 1 desimal.

```io tol=0.1
< 7
153.9
```

```io tol=0.1
< 14
615.8
```

```io tol=0.1
< 20
1256.6
```

```pseudo
program LuasLingkaran
kamus
    constant PI : real = 3.14159265
    r, luas : real
algoritma
    input(r)
    luas = PI * r * r
    output(luas)
endprogram
```

#### NUM-09 — Nilai Fungsi f(x)
**Tingkat:** Mudah · **Sumber:** Modul 2, Contoh #2

Hitung `f(x) = 2 / (x + 5) + 5`. **Masukan:** bilangan bulat `x`. **Keluaran:** `f(x)`.

```io
< 5
5.2
```

```io tol=0.000001
< -23
4.888888888888889
```

Catatan: `2 / (x + 5)` di compiler ini selalu pembagian real, jadi tidak perlu konversi tipe seperti di Go (`2.0/...`).

```pseudo
program Fungsi
kamus
    x : integer
    fx : real
algoritma
    input(x)
    fx = 2 / (x + 5) + 5
    output(fx)
endprogram
```

#### NUM-10 — Lingkaran: Luas dan Keliling (π = 3.14)
**Tingkat:** Mudah · **Sumber:** Week 2, Latihan #2

Pakai konstanta `PI = 3.14`. **Masukan:** jari-jari (bilangan bulat). **Keluaran:** luas, lalu keliling.

```io tol=0.000001
< 1
3.14
6.28
```

```io tol=0.000001
< 5
78.5
31.4
```

```io tol=0.000001
< 10
314
62.8
```

```pseudo
program Lingkaran
kamus
    constant PI : real = 3.14
    r : integer
    luas, keliling : real
algoritma
    input(r)
    luas = PI * r * r
    keliling = 2 * PI * r
    output(luas)
    output(keliling)
endprogram
```

#### NUM-11 — Rotasi Tiga String
**Tingkat:** Mudah · **Sumber:** Modul 2, Latihan #1 (diubah jadi soal keluaran)

Baca tiga string `satu dua tiga`. Geser isinya: `satu` diisi `dua`, `dua` diisi `tiga`, `tiga` diisi `satu` lama. Tampilkan ketiganya.

```io
< a b c
b c a
```

```io
< merah kuning hijau
kuning hijau merah
```

Kunci: perlu **satu variabel sementara** (`temp`) agar nilai lama tidak hilang.

```pseudo
program Rotasi
kamus
    satu, dua, tiga, temp : string
algoritma
    input(satu, dua, tiga)
    temp = satu
    satu = dua
    dua = tiga
    tiga = temp
    output(satu, dua, tiga)
endprogram
```

#### NUM-12 — Biodata Singkat
**Tingkat:** Mudah · **Sumber:** Modul 2, Latihan #2

**Masukan:** nama, NIM, kelas (tiga kata tanpa spasi). **Keluaran:** satu kalimat perkenalan.

```io
< Bima 1124431414 IF-48-GAB
Perkenalkan saya adalah Bima, salah satu mahasiswa Prodi S1-IF dari kelas IF-48-GAB dengan NIM 1124431414.
```

```pseudo
program Biodata
kamus
    nama, nim, kelas : string
algoritma
    input(nama, nim, kelas)
    output("Perkenalkan saya adalah", nama + ",", "salah satu mahasiswa Prodi S1-IF dari kelas", kelas, "dengan NIM", nim + ".")
endprogram
```

#### NUM-13 — Suhu Empat Skala
**Tingkat:** Sedang · **Sumber:** Week 2, Contoh #2 dan Modul 3, Latihan #4

Konversi Celsius ke Reamur (`C × 4/5`), Fahrenheit (`C × 9/5 + 32`), Kelvin (`C + 273.15`). **Masukan:** suhu Celsius (real). **Keluaran:** Reamur, Fahrenheit, Kelvin.

```io tol=0.001
< 50.2
40.16 122.36 323.35
```

```io tol=0.001
< 50
40 122 323.15
```

```pseudo
program Suhu
kamus
    celcius, reamur, fahrenheit, kelvin : real
algoritma
    input(celcius)
    reamur = celcius * 4 / 5
    fahrenheit = celcius * 9 / 5 + 32
    kelvin = celcius + 273.15
    output(reamur, fahrenheit, kelvin)
endprogram
```

#### NUM-14 — Tiga Digit
**Tingkat:** Sedang · **Sumber:** Week 2, Latihan #4

**Masukan:** bilangan bulat positif `x ≤ 999`. **Keluaran:** tiga digit `d1 d2 d3` (digit tak ada diisi 0).

```io
< 444
4 4 4
```

```io
< 1
0 0 1
```

```io
< 546
5 4 6
```

Petunjuk: `x mod 10` memberi satuan, `x div 10` membuang satuan.

```pseudo
program TigaDigit
kamus
    x, d1, d2, d3 : integer
algoritma
    input(x)
    d3 = x mod 10
    d2 = (x div 10) mod 10
    d1 = x div 100
    output(d1, d2, d3)
endprogram
```

#### NUM-15 — Harga Jual dengan Untung 5%
**Tingkat:** Sedang · **Sumber:** Week 2, Latihan #5

**Masukan:** tiga harga beli. **Keluaran:** tiga harga jual dengan keuntungan 5% dari modal.

```io tol=0.000001
< 1000 2000 3000
1050 2100 3150
```

```io tol=0.000001
< 123 456 135
129.15 478.8 141.75
```

```io tol=0.000001
< 5 7 2
5.25 7.35 2.1
```

```pseudo
program Toko
kamus
    a, b, c : integer
algoritma
    input(a, b, c)
    output(a * 1.05, b * 1.05, c * 1.05)
endprogram
```

#### NUM-16 — Total Harga Setelah Diskon Persen
**Tingkat:** Sedang · **Sumber:** Modul 4, Latihan #1

**Masukan:** total belanja (bilangan bulat), lalu diskon dalam persen. **Keluaran:** total setelah diskon.

```io
< 100000
< 10
90000
```

```io
< 200000
< 20
160000
```

```io
< 150000
< 15
127500
```

```pseudo
program DiskonPersen
kamus
    belanja, persen : integer
    akhir : real
algoritma
    input(belanja, persen)
    akhir = belanja - belanja * persen / 100
    output(akhir)
endprogram
```

#### NUM-17 — Berat Badan dari BMI
**Tingkat:** Sedang · **Sumber:** Modul 4, Latihan #2

`BMI = berat / tinggi²`. Balik rumusnya. **Masukan:** BMI dan tinggi (m). **Keluaran:** berat (kg). Sumber membulatkan keluaran, jadi dibandingkan dengan toleransi.

```io tol=0.1
< 22.85 1.75
70
```

```io tol=0.1
< 23.43 1.6
60
```

```io tol=0.1
< 24.69 1.8
80
```

```pseudo
program BeratDariBMI
kamus
    bmi, tinggi, berat : real
algoritma
    input(bmi, tinggi)
    berat = bmi * tinggi * tinggi
    output(berat)
endprogram
```

#### NUM-18 — Detik ke Jam, Menit, Detik
**Tingkat:** Sedang · **Sumber:** Week 7 Soal #2, Modul 4 Contoh #1

1 jam = 3600 detik, 1 menit = 60 detik. **Masukan:** total detik. **Keluaran:** `J jam M menit dan D detik`.

```io
< 3661
1 jam 1 menit dan 1 detik
```

```io
< 7322
2 jam 2 menit dan 2 detik
```

```io
< 3600
1 jam 0 menit dan 0 detik
```

```pseudo
program KonversiWaktu
kamus
    total, jam, menit, detik : integer
algoritma
    input(total)
    jam = total div 3600
    menit = (total mod 3600) div 60
    detik = total mod 60
    output(jam, "jam", menit, "menit dan", detik, "detik")
endprogram
```

#### NUM-19 — Tukar Mata Uang Kekhalifahan
**Tingkat:** Sedang · **Sumber:** Modul 7 (asesmen 1), Contoh #3

1 dinar = 10 dirham, 1 dirham = 10 fals, 1 fals = 6 qirat. **Masukan:** uang dalam qirat. **Keluaran:** jumlah dinar, dirham, fals, qirat (sisa) yang setara, memakai satuan terbesar dulu.

```io
< 1000
1 6 6 4
```

```io
< 679
1 1 3 1
```

```io
< 100
0 1 6 4
```

```pseudo
program TukarUang
kamus
    qirat, sisa, dinar, dirham, fals : integer
algoritma
    input(qirat)
    dinar = qirat div 600
    sisa = qirat mod 600
    dirham = sisa div 60
    sisa = sisa mod 60
    fals = sisa div 6
    qirat = sisa mod 6
    output(dinar, dirham, fals, qirat)
endprogram
```

#### NUM-20 — Prisma Segiempat
**Tingkat:** Sedang · **Sumber:** Week 7, Soal #1 (contoh sendiri)

Prisma segiempat (balok) dengan panjang, lebar alas, dan tinggi. Volume = luas alas × tinggi. Luas permukaan = jumlah luas semua sisi. **Masukan:** tiga bilangan real. **Keluaran:** volume dan luas permukaan.

```io
< 2 3 4
24 52
```

```io
< 1.5 2 3
9 27
```

```pseudo
program Prisma
kamus
    p, l, t, volume, permukaan : real
algoritma
    input(p, l, t)
    volume = p * l * t
    permukaan = 2 * (p * l + p * t + l * t)
    output(volume, permukaan)
endprogram
```

#### NUM-21 — Operasi Bit
**Tingkat:** Sedang · **Sumber:** Week 2, bagian Integer (contoh `71` dan `21`)

**Masukan:** dua bilangan bulat `a` dan `b`. **Keluaran:** `a & b`, `a | b`, `a >> 2`, `a << 2`.

```io
< 71 21
5 87 17 284
```

Catatan: slide W2 menunjukkan `71 << 2 = 28` karena contohnya memakai integer 8-bit (bit lebih diambil sebanyak yang tersedia). Compiler ini memakai integer 64-bit, jadi hasilnya `284`. XOR (`^` di Go, `82` untuk `71 ^ 21`) belum tersedia karena `^` di compiler berarti pangkat.

```pseudo
program OperasiBit
kamus
    a, b : integer
algoritma
    input(a, b)
    output(a & b, a | b, a >> 2, a << 2)
endprogram
```

#### NUM-22 — Rata-rata Tiga Vektor
**Tingkat:** Sedang · **Sumber:** Week 7, Soal #3 (contoh sendiri; tafsir dari teks soal)

Tiga vektor 3D, masing-masing `(X, Y, Z)`. Hitung vektor rata-ratanya (rata-rata `X`, rata-rata `Y`, rata-rata `Z`). Teks sumber kurang jelas, jadi ini tafsiran saya. **Masukan:** sembilan bilangan real: `x1 y1 z1 x2 y2 z2 x3 y3 z3`. **Keluaran:** tiga rata-rata.

```io tol=0.000001
< 1 2 3 4 5 6 7 8 9
4 5 6
```

```io tol=0.000001
< 0 0 0 3 3 3 6 6 6
3 3 3
```

```pseudo
program RataVektor
kamus
    x1, y1, z1, x2, y2, z2, x3, y3, z3 : real
algoritma
    input(x1, y1, z1, x2, y2, z2, x3, y3, z3)
    output((x1 + x2 + x3) / 3, (y1 + y2 + y3) / 3, (z1 + z2 + z3) / 3)
endprogram
```

#### NUM-23 — Luas Kulit dan Volume Bola
**Tingkat:** Sedang · **Sumber:** Modul 3, Latihan #2

`V = 4/3 π r³`, `L = 4 π r²`, dengan π = 3.1415926535. **Masukan:** jari-jari (bilangan bulat). **Keluaran:** volume, lalu luas kulit.

```io tol=0.001
< 5
523.5988 314.1593
```

```pseudo
program Bola
kamus
    constant PI : real = 3.1415926535
    r : integer
    volume, luas : real
algoritma
    input(r)
    volume = 4 * PI * r * r * r / 3
    luas = 4 * PI * r * r
    output(volume, luas)
endprogram
```

#### NUM-24 — ASCII: Karakter dari Kode dan Karakter Berikutnya
**Tingkat:** Sedang · **Sumber:** Modul 2, Contoh #3 (disesuaikan agar karakter dipisah spasi)

**Masukan:** lima bilangan bulat (kode ASCII 32..127), lalu tiga karakter (dipisah spasi). **Keluaran:** lima karakter dari kode itu, lalu tiga karakter yang satu tingkat setelah karakter masukan di tabel ASCII.

```io
< 66 97 103 117 115 S N O
B a g u s T O P
```

Di compiler, `char + 1` berhasil berupa integer. Tugaskan hasilnya ke variabel `char` agar tampil sebagai karakter (kode disimpan sebagai integer).

```pseudo
program Ascii
kamus
    k1, k2, k3, k4, k5 : integer
    c1, c2, c3, c4, c5, d1, d2, d3, e1, e2, e3 : char
algoritma
    input(k1, k2, k3, k4, k5, d1, d2, d3)
    c1 = k1
    c2 = k2
    c3 = k3
    c4 = k4
    c5 = k5
    output(c1, c2, c3, c4, c5)
    e1 = d1 + 1
    e2 = d2 + 1
    e3 = d3 + 1
    output(e1, e2, e3)
endprogram
```

#### NUM-25 — Sisi Terpanjang Segitiga dari Tiga Titik
**Tingkat:** Sulit · **Sumber:** Modul 4, Latihan #3 (contoh pertama sumber tidak konsisten dengan datanya, saya ganti)

Tiga titik A, B, C di bidang kartesius. Hitung panjang ketiga sisi, tampilkan yang terpanjang. Jarak dua titik: `√((x₂−x₁)² + (y₂−y₁)²)`. Di compiler, akar kuadrat ditulis `nilai ^ 0.5`.

**Masukan:** tiga baris `x y` (real). **Keluaran:** panjang sisi terpanjang.

```io tol=0.01
< 0.0 0.0
< 3.0 0.0
< 3.0 4.0
5
```

```io tol=0.01
< 0 0
< 6 0
< 0 8
10
```

Idenya: hitung tiga jarak, lalu cari maksimum dengan dua perbandingan (pola dari `IF-12`).

```pseudo
program SisiTerpanjang
kamus
    ax, ay, bx, by, cx, cy : real
    ab, bc, ca, terpanjang : real
algoritma
    input(ax, ay, bx, by, cx, cy)
    ab = ((bx - ax) ^ 2 + (by - ay) ^ 2) ^ 0.5
    bc = ((cx - bx) ^ 2 + (cy - by) ^ 2) ^ 0.5
    ca = ((ax - cx) ^ 2 + (ay - cy) ^ 2) ^ 0.5
    terpanjang = ab
    if bc > terpanjang then
        terpanjang = bc
    endif
    if ca > terpanjang then
        terpanjang = ca
    endif
    output(terpanjang)
endprogram
```

#### NUM-26 — Pesan Rahasia
**Tingkat:** Sulit · **Sumber:** Week 2, Contoh #3

Diberi lima bilangan bulat `x1..x5`. Untuk setiap pasangan bersebelahan `(xi, xi+1)`: hitung `((xi + xi+1) mod 4096) >> 6 + 64`, lalu tampilkan sebagai karakter ASCII. **Keluaran:** empat karakter.

Perhatikan urutan operator: `>>` setingkat dengan `*` dan `/`, sehingga lebih dulu dari `+`. Jadi `a >> 6 + 64` berarti `(a >> 6) + 64`.

```io
< -981 21623 983 22152 1127
B a i k
```

```pseudo
program Rahasia
kamus
    x1, x2, x3, x4, x5 : integer
    y1, y2, y3, y4 : char
algoritma
    input(x1, x2, x3, x4, x5)
    y1 = ((x1 + x2) mod 4096) >> 6 + 64
    y2 = ((x2 + x3) mod 4096) >> 6 + 64
    y3 = ((x3 + x4) mod 4096) >> 6 + 64
    y4 = ((x4 + x5) mod 4096) >> 6 + 64
    output(y1, y2, y3, y4)
endprogram
```

---


# 3. Boolean dan String (`BOOL`) — Week 3

Konsep: `true`/`false`, operasi perbandingan (`==`, `!=`, `<`, ...), operasi logika (`and`, `or`, `not`), urutan operator, string (`+` untuk gabung, `len`). Banyak soal di sini **tidak butuh `if`**: hasil perbandingan sudah berupa boolean.

#### BOOL-01 — Bilangan Positif atau Negatif
**Tingkat:** Mudah · **Sumber:** Week 3, Contoh #1

**Masukan:** satu bilangan bulat. **Keluaran:** `true` jika positif, `false` jika negatif. Nol dianggap positif.

```io
< 65
true
```

```io
< -85
false
```

```io
< 0
true
```

```pseudo
program Bilangan
kamus
    bilangan : integer
    status : boolean
algoritma
    input(bilangan)
    status = bilangan >= 0
    output(status)
endprogram
```

#### BOOL-02 — Ganjil
**Tingkat:** Mudah · **Sumber:** Week 3, Latihan #1

**Masukan:** bilangan bulat positif. **Keluaran:** `true` jika ganjil, `false` jika genap.

```io
< 7
true
```

```io
< 10
false
```

```pseudo
program Ganjil
kamus
    n : integer
algoritma
    input(n)
    output(n mod 2 == 1)
endprogram
```

#### BOOL-03 — Genap Negatif
**Tingkat:** Mudah · **Sumber:** Modul 9, Contoh #3

**Masukan:** bilangan bulat. **Keluaran:** `true` jika bilangan genap **dan** negatif.

```io
< -4
true
```

```io
< -3
false
```

```io
< 0
false
```

```io
< 10
false
```

Nilai `true`/`false` bisa langsung dari operasi logika; tidak perlu `if`.

```pseudo
program GenapNegatif
kamus
    n : integer
algoritma
    input(n)
    output(n mod 2 == 0 and n < 0)
endprogram
```

#### BOOL-04 — Cumlaude
**Tingkat:** Mudah · **Sumber:** Week 3, Latihan #2

Mahasiswa cumlaude jika lulus maksimal 8 semester **dan** skor EPrT tidak kurang dari 500. **Masukan:** jumlah semester, skor EPrT. **Keluaran:** boolean.

```io
< 7 520
true
```

```io
< 10 573
false
```

```io
< 8 499
false
```

```pseudo
program Cumlaude
kamus
    semester, eprt : integer
algoritma
    input(semester, eprt)
    output(semester <= 8 and eprt >= 500)
endprogram
```

#### BOOL-05 — Hipotenusa
**Tingkat:** Mudah · **Sumber:** Modul 2, contoh program `hipotenusa`

**Masukan:** tiga bilangan bulat `a b c`. **Keluaran:** `true` jika `c` adalah sisi miring segitiga siku-siku dengan sisi `a`, `b` (yaitu `c² = a² + b²`).

```io
< 3 4 5
true
```

```io
< 5 12 13
true
```

```io
< 2 3 4
false
```

```pseudo
program Hipotenusa
kamus
    a, b, c : integer
algoritma
    input(a, b, c)
    output(c * c == a * a + b * b)
endprogram
```

#### BOOL-06 — Tahun Kabisat
**Tingkat:** Sedang · **Sumber:** Modul 3, Latihan #3

Tahun kabisat: habis dibagi 400, **atau** habis dibagi 4 tetapi tidak habis dibagi 100. **Masukan:** tahun. **Keluaran:** boolean.

```io
< 2016
true
```

```io
< 2000
true
```

```io
< 2018
false
```

```io
< 1900
false
```

Kurung penting: `and` lebih tinggi dari `or`, jadi `a or b and c` dibaca `a or (b and c)`.

```pseudo
program Kabisat
kamus
    tahun : integer
algoritma
    input(tahun)
    output(tahun mod 400 == 0 or (tahun mod 4 == 0 and tahun mod 100 != 0))
endprogram
```

#### BOOL-07 — Digit Terurut Mengecil
**Tingkat:** Sedang · **Sumber:** Week 3, Latihan #3

Bilangan tiga digit terurut mengecil jika digit pertama > kedua > ketiga. **Masukan:** bilangan bulat tiga digit. **Keluaran:** boolean.

```io
< 530
true
```

```io
< 555
false
```

```io
< 123
false
```

```pseudo
program Mengecil
kamus
    n, d1, d2, d3 : integer
algoritma
    input(n)
    d1 = n div 100
    d2 = (n div 10) mod 10
    d3 = n mod 10
    output(d1 > d2 and d2 > d3)
endprogram
```

#### BOOL-08 — Digit Tidak Mengecil
**Tingkat:** Sedang · **Sumber:** Modul 4, Contoh #2

Berbeda dari `BOOL-07`: terurut membesar **boleh sama** (`d1 ≤ d2 ≤ d3`). **Masukan:** bilangan tiga digit. **Keluaran:** boolean.

```io
< 362
false
```

```io
< 256
true
```

```io
< 189
true
```

```io
< 555
true
```

```pseudo
program TidakMengecil
kamus
    n, d1, d2, d3 : integer
algoritma
    input(n)
    d1 = n div 100
    d2 = (n div 10) mod 10
    d3 = n mod 10
    output(d1 <= d2 and d2 <= d3)
endprogram
```

#### BOOL-09 — Faktor Satu Sama Lain
**Tingkat:** Sedang · **Sumber:** Modul 9, Latihan #3

`a` faktor `b` jika `a` habis membagi `b`. **Masukan:** bilangan bulat positif `x` dan `y`. **Keluaran:** dua baris boolean: apakah `x` faktor `y`, lalu apakah `y` faktor `x`.

```io
< 10 5
false
true
```

```io
< 3 21
true
false
```

```io
< 4 4
true
true
```

```pseudo
program FaktorSilang
kamus
    x, y : integer
algoritma
    input(x, y)
    output(y mod x == 0)
    output(x mod y == 0)
endprogram
```

#### BOOL-10 — Digit Terurut (Naik atau Turun)
**Tingkat:** Sedang · **Sumber:** Week 3, Latihan #4

Tiga digit disebut terurut jika terurut membesar **atau** mengecil (ketat). **Masukan:** bilangan tiga digit. **Keluaran:** boolean.

```io
< 149
true
```

```io
< 555
false
```

```io
< 961
true
```

```io
< 183
false
```

```pseudo
program Terurut2
kamus
    n, d1, d2, d3 : integer
algoritma
    input(n)
    d1 = n div 100
    d2 = (n div 10) mod 10
    d3 = n mod 10
    output((d1 < d2 and d2 < d3) or (d1 > d2 and d2 > d3))
endprogram
```

#### BOOL-11 — Gabung dan Panjang String
**Tingkat:** Mudah · **Sumber:** Week 3, bagian String (`"hello" + "world"`, `len`)

**Masukan:** dua string tanpa spasi. **Keluaran:** gabungan keduanya, lalu panjang gabungan.

```io
< hello world
helloworld 10
```

```io
< a bcd
abcd 4
```

```pseudo
program GabungString
kamus
    a, b, gabung : string
algoritma
    input(a, b)
    gabung = a + b
    output(gabung, len(gabung))
endprogram
```

---

# 4. Tipe Bentukan dan Konstanta (`REC`) — Week 4

Konsep: `type nama : tipe` (alias), `type nama < field... >` (record), akses `variabel.field`, `constant`. Soal sumber meminta keluaran berformat (mis. `Rp 40000.00`). Di sini hanya angka hasil yang diperiksa.

#### REC-01 — Persegi Panjang (Record)
**Tingkat:** Mudah · **Sumber:** Week 4, Latihan #2

Simpan panjang, lebar, luas, keliling dalam satu record. **Masukan:** panjang dan lebar (real). **Keluaran:** luas, lalu keliling.

```io
< 10.0 5.0
50 30
```

```pseudo
program PersegiPanjangRec
kamus
    type PersegiPanjang <
        panjang, lebar, luas, keliling : real
    >
    pp : PersegiPanjang
algoritma
    input(pp.panjang, pp.lebar)
    pp.luas = pp.panjang * pp.lebar
    pp.keliling = 2 * (pp.panjang + pp.lebar)
    output(pp.luas, pp.keliling)
endprogram
```

#### REC-02 — Transaksi Penjualan
**Tingkat:** Mudah · **Sumber:** Week 4, Latihan #1

Record: nama barang, jumlah, harga satuan, total. **Masukan:** nama (string), jumlah (bulat), harga satuan (real). **Keluaran:** total harga.

```io
< Pensil 20 2000
40000
```

```pseudo
program Transaksi
kamus
    type Transaksi <
        nama : string
        jumlah : integer
        harga, total : real
    >
    t : Transaksi
algoritma
    input(t.nama, t.jumlah, t.harga)
    t.total = t.jumlah * t.harga
    output(t.total)
endprogram
```

#### REC-03 — Gaji Karyawan
**Tingkat:** Mudah · **Sumber:** Week 4, Latihan #4

Total gaji = gaji pokok + tunjangan − potongan. **Masukan:** nama, gaji pokok, tunjangan, potongan. **Keluaran:** total gaji.

```io
< Budi 5000000 1000000 500000
5500000
```

```pseudo
program GajiKaryawan
kamus
    type Karyawan <
        nama : string
        pokok, tunjangan, potongan, total : real
    >
    k : Karyawan
algoritma
    input(k.nama, k.pokok, k.tunjangan, k.potongan)
    k.total = k.pokok + k.tunjangan - k.potongan
    output(k.total)
endprogram
```

#### REC-04 — Tanggal dengan Alias Tipe
**Tingkat:** Mudah · **Sumber:** Week 4, bagian alias dan contoh tipe `date` (contoh sendiri)

Pakai alias `type tahun : integer` dan record `date` dengan field `tanggal` (integer), `bulan` (string), `tahun`. **Masukan:** tanggal, bulan, tahun. **Keluaran:** tahun berikutnya dan tanggal yang sama pada tahun itu (`tanggal bulan tahun+1`).

```io
< 17 Agustus 2026
17 Agustus 2027
```

```pseudo
program Tanggal
kamus
    type tahunT : integer
    type date <
        tanggal : integer
        bulan : string
        tahun : tahunT
    >
    tgl : date
algoritma
    input(tgl.tanggal, tgl.bulan, tgl.tahun)
    tgl.tahun = tgl.tahun + 1
    output(tgl.tanggal, tgl.bulan, tgl.tahun)
endprogram
```

#### REC-05 — BMI
**Tingkat:** Sedang · **Sumber:** Week 4, Latihan #3

`BMI = berat / tinggi²`. **Masukan:** nama, berat (kg), tinggi (m). **Keluaran:** BMI. Sumber menampilkan 2 desimal (`22.86`).

```io tol=0.01
< Andi 70.0 1.75
22.86
```

```pseudo
program BMI
kamus
    type Orang <
        nama : string
        berat, tinggi, bmi : real
    >
    o : Orang
algoritma
    input(o.nama, o.berat, o.tinggi)
    o.bmi = o.berat / (o.tinggi * o.tinggi)
    output(o.bmi)
endprogram
```

#### REC-06 — Tabung
**Tingkat:** Sedang · **Sumber:** Week 4, Contoh #1

Record tabung dengan konstanta `PI`. **Masukan:** jari-jari dan tinggi (bilangan bulat). **Keluaran:** luas selimut (`2πrt`), lalu volume (`πr²t`).

Catatan: kunci jawaban di slide menyimpan *luas permukaan total* di field `luas` lalu menampilkannya, padahal contoh keluaran soal adalah luas selimut. Solusi di bawah mengikuti **contoh keluaran**.

```io tol=0.01
< 7 10
439.82 1539.38
```

```io tol=0.01
< 4 15
376.99 753.98
```

```pseudo
program TabungProperti
kamus
    constant PI : real = 3.14159265
    type Tabung <
        tinggi, jari2 : integer
        selimut, volume : real
    >
    t : Tabung
algoritma
    input(t.jari2, t.tinggi)
    t.selimut = 2 * PI * t.jari2 * t.tinggi
    t.volume = PI * t.jari2 * t.jari2 * t.tinggi
    output(t.selimut, t.volume)
endprogram
```

#### REC-07 — Investasi Saham
**Tingkat:** Sulit · **Sumber:** Week 4, Latihan #5

Record: harga beli, harga jual, jumlah, total investasi, total penjualan, untung kotor, biaya transaksi (0.2% dari total penjualan), pajak (10% dari untung kotor, **hanya jika untung kotor positif**), untung bersih = kotor − biaya − pajak.

**Masukan:** harga beli, harga jual, jumlah saham (real). **Keluaran:** keuntungan bersih.

```io
< 10000 12000 100
177600
```

```io
< 20000 18000 150
-305400
```

Contoh kedua rugi: pajak 0, biaya transaksi tetap 0.2% dari penjualan (`5400`).

```pseudo
program Saham
kamus
    type Investasi <
        beli, jual, jumlah : real
        investasi, penjualan, kotor : real
        biaya, pajak, bersih : real
    >
    s : Investasi
algoritma
    input(s.beli, s.jual, s.jumlah)
    s.investasi = s.beli * s.jumlah
    s.penjualan = s.jual * s.jumlah
    s.kotor = s.penjualan - s.investasi
    s.biaya = 0.002 * s.penjualan
    if s.kotor > 0 then
        s.pajak = 0.1 * s.kotor
    else
        s.pajak = 0
    endif
    s.bersih = s.kotor - s.biaya - s.pajak
    output(s.bersih)
endprogram
```

---


# 5. Perulangan Berdasarkan Iterasi (`FOR`) — Week 5–7, Modul 5–7

Konsep: `for i = a to b do ... endfor` (jumlah iterasi diketahui), `downto`, `step`. Pola umum: akumulator (`total = total + x`), membaca `n` data dalam loop, loop yang membaca masukan berulang.

#### FOR-01 — Cetak Barisan dari n sampai m
**Tingkat:** Mudah · **Sumber:** Week 5–6, Contoh #1 dan Modul 5, Contoh #1

**Masukan:** dua bilangan bulat `n ≤ m`. **Keluaran:** semua bilangan dari `n` sampai `m`.

```io
< 4 8
4 5 6 7 8
```

```io
< 1 10
1 2 3 4 5 6 7 8 9 10
```

```io
< -5 7
-5 -4 -3 -2 -1 0 1 2 3 4 5 6 7
```

```pseudo
program Cetak_Barisan
kamus
    n, m, i : integer
algoritma
    input(n, m)
    for i = n to m do
        output(i)
    endfor
endprogram
```

#### FOR-02 — Cetak Teks n Kali
**Tingkat:** Mudah · **Sumber:** Week 5–6, Latihan #1

**Masukan:** `n ≥ 0`, lalu sebuah string. **Keluaran:** string itu sebanyak `n` baris (tidak ada keluaran jika `n = 0`).

```io
< 3
< HEI
HEI HEI HEI
```

```io
< 0
< haha
```

Jika batas atas lebih kecil dari batas bawah (`1 to 0`), badan loop tidak dijalankan sama sekali.

```pseudo
program CetakTeks
kamus
    n, i : integer
    teks : string
algoritma
    input(n, teks)
    for i = 1 to n do
        output(teks)
    endfor
endprogram
```

#### FOR-03 — Hitung Mundur
**Tingkat:** Mudah · **Sumber:** contoh sendiri, memakai `downto`

**Masukan:** bilangan bulat positif `n`. **Keluaran:** `n`, `n−1`, ..., `1`.

```io
< 5
5 4 3 2 1
```

```io
< 1
1
```

```pseudo
program HitungMundur
kamus
    n, i : integer
algoritma
    input(n)
    for i = n downto 1 do
        output(i)
    endfor
endprogram
```

#### FOR-04 — Jumlah 1 sampai n
**Tingkat:** Mudah · **Sumber:** Modul 5, Latihan #1

**Masukan:** bilangan bulat positif `n`. **Keluaran:** `1 + 2 + ... + n`.

```io
< 3
6
```

```io
< 1
1
```

```io
< 5
15
```

```pseudo
program Jumlah1N
kamus
    n, i, jumlah : integer
algoritma
    input(n)
    jumlah = 0
    for i = 1 to n do
        jumlah = jumlah + i
    endfor
    output(jumlah)
endprogram
```

#### FOR-05 — Jumlah x sampai y
**Tingkat:** Mudah · **Sumber:** Modul 7, Contoh #1 (asesmen praktikum 1)

**Masukan:** `x ≤ y`. **Keluaran:** jumlah semua bilangan dari `x` sampai `y` (inklusif).

```io
< 4 5
9
```

```io
< 2 100
5049
```

Dua solusi: dengan loop, dan dengan rumus deret aritmatika `S = n × (x + y) / 2`, `n = y − x + 1`.

```pseudo
program JumlahXY
kamus
    x, y, i, jumlah : integer
algoritma
    input(x, y)
    jumlah = 0
    for i = x to y do
        jumlah = jumlah + i
    endfor
    output(jumlah)
endprogram
```

```pseudo
program JumlahXYRumus
kamus
    x, y, n : integer
algoritma
    input(x, y)
    n = y - x + 1
    output(n * (x + y) / 2)
endprogram
```

#### FOR-06 — Kuadrat 1 sampai N
**Tingkat:** Mudah · **Sumber:** Modul 7, Contoh #2

**Masukan:** `N`. **Keluaran:** kuadrat dari `1`, `2`, ..., `N`.

```io
< 4
1 4 9 16
```

```io
< 10
1 4 9 16 25 36 49 64 81 100
```

```pseudo
program Kuadrat
kamus
    n, i : integer
algoritma
    input(n)
    for i = 1 to n do
        output(i * i)
    endfor
endprogram
```

#### FOR-07 — Tepung untuk 10 Kue
**Tingkat:** Sedang · **Sumber:** Week 5–6, Latihan #2

**Masukan:** `n` jenis kue, lalu `n` bilangan: gram tepung per satu kue untuk jenis itu. **Keluaran:** untuk tiap jenis, total tepung untuk membuat 10 kue.

```io
< 2
< 100
< 150
1000 1500
```

```pseudo
program Kue
kamus
    n, i, x : integer
algoritma
    input(n)
    for i = 1 to n do
        input(x)
        output(x * 10)
    endfor
endprogram
```

#### FOR-08 — Jarak Renang
**Tingkat:** Sedang · **Sumber:** Week 5–6, Contoh #2

Tiap perenang berenang `x` meter per putaran selama 5 putaran. **Masukan:** `n` perenang, lalu `n` nilai `x`. **Keluaran:** total jarak tiap perenang.

```io
< 3
< 50
< 60
< 55
250 300 275
```

```pseudo
program Renang
kamus
    n, j, x, totalJarak : integer
algoritma
    input(n)
    for j = 1 to n do
        input(x)
        totalJarak = x * 5
        output(totalJarak)
    endfor
endprogram
```

#### FOR-09 — Kalikan dengan Indeks
**Tingkat:** Sedang · **Sumber:** Week 5–6, Latihan #3

**Masukan:** `n`, lalu `n` bilangan. **Keluaran:** setiap bilangan dikalikan dengan nomor urutnya (mulai dari 1).

```io
< 5
< 3 7 1 4 2
3 14 3 16 10
```

Variabel penghitung loop (`i`) sekaligus indeksnya.

```pseudo
program KaliIndeks
kamus
    n, i, x : integer
algoritma
    input(n)
    for i = 1 to n do
        input(x)
        output(x * i)
    endfor
endprogram
```

#### FOR-10 — Luas n Segitiga
**Tingkat:** Sedang · **Sumber:** Modul 5, Contoh #2

**Masukan:** `n`, lalu `n` baris `alas tinggi`. **Keluaran:** luas tiap segitiga.

```io
< 5
< 11 2
< 32 14
< 6 2
< 15 15
< 20 35
11 224 6 112.5 350
```

```pseudo
program LuasSegitigaN
kamus
    n, j, alas, tinggi : integer
    luas : real
algoritma
    input(n)
    for j = 1 to n do
        input(alas, tinggi)
        luas = 0.5 * alas * tinggi
        output(luas)
    endfor
endprogram
```

#### FOR-11 — Luas dan Keliling n Persegi
**Tingkat:** Sedang · **Sumber:** Week 5–6, Latihan #6

**Masukan:** `n`, lalu `n` panjang sisi. **Keluaran:** untuk tiap persegi, luas lalu keliling.

```io
< 3
< 5
< 4
< 7
25 20 16 16 49 28
```

```io
< 2
< 10
< 20
100 40 400 80
```

```pseudo
program Persegi
kamus
    n, j, sisi : integer
algoritma
    input(n)
    for j = 1 to n do
        input(sisi)
        output(sisi * sisi, 4 * sisi)
    endfor
endprogram
```

#### FOR-12 — Volume n Kerucut
**Tingkat:** Sedang · **Sumber:** Modul 5, Latihan #2

`V = ⅓ π r² t`. **Masukan:** `n`, lalu `n` baris `r t`. **Keluaran:** volume tiap kerucut.

```io tol=0.00001
< 1
< 3 4
37.69911184307752
```

```io tol=0.00001
< 3
< 1 1
< 2 2
< 3 3
1.0471975511965976 8.377580409572781 28.274333882308138
```

```pseudo
program Kerucut
kamus
    constant PI : real = 3.141592653589793
    n, j, r, t : integer
algoritma
    input(n)
    for j = 1 to n do
        input(r, t)
        output(PI * r * r * t / 3)
    endfor
endprogram
```

#### FOR-13 — Rata-rata Waktu Ngoding
**Tingkat:** Sedang · **Sumber:** Week 5–6, Latihan #7

**Masukan:** `n` hari, lalu `n` bilangan bulat jam per hari. **Keluaran:** rata-rata jam per hari.

```io tol=0.001
< 7
< 8 5 6 5 4 5 6
5.571
```

```pseudo
program RataKoding
kamus
    n, i, jam, total : integer
algoritma
    input(n)
    total = 0
    for i = 1 to n do
        input(jam)
        total = total + jam
    endfor
    output(total / n)
endprogram
```

#### FOR-14 — Perkalian Tanpa Operator `*`
**Tingkat:** Sedang · **Sumber:** Modul 5, Contoh #3

**Masukan:** dua bilangan bulat positif `a b`. **Keluaran:** `a × b` tanpa memakai `*` (penjumlahan berulang sebanyak `b` kali).

```io
< 2 100
200
```

```io
< 7 6
42
```

```pseudo
program KaliTanpaBintang
kamus
    a, b, j, hasil : integer
algoritma
    input(a, b)
    hasil = 0
    for j = 1 to b do
        hasil = hasil + a
    endfor
    output(hasil)
endprogram
```

#### FOR-15 — Pangkat dengan Perulangan
**Tingkat:** Sedang · **Sumber:** Modul 5, Latihan #3

**Masukan:** basis `a` dan eksponen `b` (bilangan bulat positif). **Keluaran:** `aᵇ`, dihitung dengan perkalian berulang (jangan pakai `^`).

```io
< 4 2
16
```

```io
< 2 10
1024
```

```io
< 10 3
1000
```

```pseudo
program PangkatLoop
kamus
    a, b, j, hasil : integer
algoritma
    input(a, b)
    hasil = 1
    for j = 1 to b do
        hasil = hasil * a
    endfor
    output(hasil)
endprogram
```

#### FOR-16 — Faktorial
**Tingkat:** Sedang · **Sumber:** Week 5–6, Latihan #8 dan Modul 5, Latihan #4

**Masukan:** bilangan bulat `n ≥ 0`. **Keluaran:** `n!` (`0! = 1`).

```io
< 5
120
```

```io
< 1
1
```

```io
< 0
1
```

```io
< 10
3628800
```

```pseudo
program Faktorial
kamus
    n, i, hasil : integer
algoritma
    input(n)
    hasil = 1
    for i = 2 to n do
        hasil = hasil * i
    endfor
    output(hasil)
endprogram
```

#### FOR-17 — Daftar Faktor dengan Status
**Tingkat:** Sedang · **Sumber:** Week 5–6, Latihan #9

**Masukan:** bilangan bulat positif `N`. **Keluaran:** untuk setiap `d` dari 1 sampai `N`: pasangan `d` dan boolean apakah `d` faktor dari `N`.

```io
< 5
1 true
2 false
3 false
4 false
5 true
```

```pseudo
program FaktorBool
kamus
    n, d : integer
algoritma
    input(n)
    for d = 1 to n do
        output(d, n mod d == 0)
    endfor
endprogram
```

#### FOR-18 — Langkah Seminggu (Loop Bersarang)
**Tingkat:** Sulit · **Sumber:** Week 5–6, Latihan #4

**Masukan:** `n` orang; tiap orang satu baris berisi 7 bilangan (langkah per hari). **Keluaran:** total langkah 7 hari tiap orang.

```io
< 2
< 1000 1500 2000 1200 1300 1700 1800
< 900 1100 1300 1400 1500 1600 1700
10500 9500
```

Loop luar per orang, loop dalam per hari. `total` harus di-reset ke 0 untuk setiap orang.

```pseudo
program Langkah
kamus
    n, orang, hari, langkah, total : integer
algoritma
    input(n)
    for orang = 1 to n do
        total = 0
        for hari = 1 to 7 do
            input(langkah)
            total = total + langkah
        endfor
        output(total)
    endfor
endprogram
```

#### FOR-19 — Sandi: Digit Pertama + Terakhir
**Tingkat:** Sulit · **Sumber:** Week 5–6, Latihan #5

Untuk bilangan 4 digit, jumlahkan digit pertama dan digit terakhir. **Masukan:** `n`, lalu `n` bilangan 4 digit. **Keluaran:** **total** dari semua jumlah itu (contoh sumber: `2022, 4321, 5578` → `(2+2) + (4+1) + (5+8) = 22`).

```io
< 3
< 2022
< 4321
< 5578
22
```

```io
< 3
< 1111
< 2222
< 3333
12
```

```pseudo
program Sandi
kamus
    n, i, x, total : integer
algoritma
    input(n)
    total = 0
    for i = 1 to n do
        input(x)
        total = total + (x div 1000) + (x mod 10)
    endfor
    output(total)
endprogram
```

#### FOR-20 — Hampiran Akar 2 (Perkalian Deret)
**Tingkat:** Sulit · **Sumber:** Modul 14, Latihan #6

`√2 ≈ ∏ᵢ₌₀ᴷ (4i+2)² / ((4i+1)(4i+3))`. Semakin besar `K`, semakin dekat. **Masukan:** `K`. **Keluaran:** hampiran (sumber menampilkan 10 desimal).

```io tol=0.000000001
< 10
1.4062058441
```

```io tol=0.000000001
< 100
1.4133387072
```

```io tol=0.000000001
< 1000
1.4141252651
```

```pseudo
program HampiranAkar2
kamus
    k, i : integer
    hasil : real
algoritma
    input(k)
    hasil = 1
    for i = 0 to k do
        hasil = hasil * ((4 * i + 2) * (4 * i + 2)) / ((4 * i + 1) * (4 * i + 3))
    endfor
    output(hasil)
endprogram
```

---


# 6. Percabangan (`IF`) — Week 9–10, 15; Modul 9–11, 15

Konsep: `if ... then ... endif`, `if ... else ... endif`, `else if` (bertingkat), pemilihan berdasarkan nilai (`switch-case` di praktikum, ditulis dengan `else if` di sini). Aturan: kondisi dicek dari atas ke bawah, hanya blok pertama yang bernilai `true` yang dijalankan. Urutkan kondisi dari yang paling spesifik atau paling sempit.

Soal yang menghasilkan boolean tidak perlu `if`: lihat topik `BOOL`.

#### IF-01 — Nilai Mutlak
**Tingkat:** Mudah · **Sumber:** Week 9, Contoh #1 dan Modul 9, Contoh #1

**Masukan:** bilangan bulat. **Keluaran:** nilai mutlaknya.

```io
< -6
6
```

```io
< 10
10
```

```io
< -880
880
```

```io
< 0
0
```

```pseudo
program NilaiMutlak
kamus
    bilangan : integer
algoritma
    input(bilangan)
    if bilangan < 0 then
        bilangan = -bilangan
    endif
    output(bilangan)
endprogram
```

#### IF-02 — Positif atau Bukan Positif
**Tingkat:** Mudah · **Sumber:** Modul 9, Contoh #2

**Masukan:** bilangan bulat. **Keluaran:** teks `positif` atau `bukan positif` (nol bukan positif).

```io
< 10
positif
```

```io
< -3
bukan positif
```

```io
< 0
bukan positif
```

```pseudo
program Positif
kamus
    bilangan : integer
algoritma
    input(bilangan)
    if bilangan > 0 then
        output("positif")
    else
        output("bukan positif")
    endif
endprogram
```

#### IF-03 — Genap Negatif (Teks)
**Tingkat:** Mudah · **Sumber:** Modul 9, Latihan #2

**Masukan:** bilangan bulat. **Keluaran:** `genap negatif` atau `bukan`.

```io
< 10
bukan
```

```io
< -4
genap negatif
```

```io
< 0
bukan
```

```io
< -2
genap negatif
```

```pseudo
program GenapNegatifTeks
kamus
    n : integer
algoritma
    input(n)
    if n < 0 and n mod 2 == 0 then
        output("genap negatif")
    else
        output("bukan")
    endif
endprogram
```

#### IF-04 — Alphabet atau Bukan
**Tingkat:** Mudah · **Sumber:** Week 9, Contoh #2

Karakter adalah integer (kode ASCII) dengan urutan tetap: `'a'..'z'` berurutan, `'A'..'Z'` berurutan. **Masukan:** satu karakter. **Keluaran:** `Alphabet` atau `Bukan Alphabet`.

```io
< B
Alphabet
```

```io
< e
Alphabet
```

```io
< 8
Bukan Alphabet
```

```pseudo
program Alphabet
kamus
    kar : char
algoritma
    input(kar)
    if ('a' <= kar and kar <= 'z') or ('A' <= kar and kar <= 'Z') then
        output("Alphabet")
    else
        output("Bukan Alphabet")
    endif
endprogram
```

#### IF-05 — Konsonan
**Tingkat:** Mudah · **Sumber:** Week 9, Latihan #3

**Masukan:** satu karakter huruf. **Keluaran:** `konsonan` jika konsonan, selain itu `bukan konsonan`.

```io
< A
bukan konsonan
```

```io
< H
konsonan
```

```io
< o
bukan konsonan
```

```pseudo
program Konsonan
kamus
    c : char
    huruf, vokal : boolean
algoritma
    input(c)
    huruf = ('a' <= c and c <= 'z') or ('A' <= c and c <= 'Z')
    vokal = c == 'a' or c == 'i' or c == 'u' or c == 'e' or c == 'o' or c == 'A' or c == 'I' or c == 'U' or c == 'E' or c == 'O'
    if huruf and not vokal then
        output("konsonan")
    else
        output("bukan konsonan")
    endif
endprogram
```

#### IF-06 — Shimmer & Shine
**Tingkat:** Mudah · **Sumber:** Week 15, Soal #1

Bola salju terbentuk jika intensitas dua tongkat **satu ganjil dan satu genap**. **Masukan:** dua bilangan bulat. **Keluaran:** `berhasil` jika terbentuk, selain itu tidak ada keluaran.

```io
< 100 509
berhasil
```

```io
< 235 49
```

```io
< 28 846
```

```io
< 43 423452
berhasil
```

Dua ganjil dijumlahkan hasilnya genap, dua genap juga genap. Jadi jumlah ganjil berarti satu ganjil satu genap.

```pseudo
program ShimmerShine
kamus
    a, b : integer
algoritma
    input(a, b)
    if (a + b) mod 2 == 1 then
        output("berhasil")
    endif
endprogram
```

#### IF-07 — Motor untuk Touring
**Tingkat:** Mudah · **Sumber:** Modul 9, Latihan #1

Satu motor memuat dua orang. **Masukan:** jumlah peserta. **Keluaran:** jumlah motor minimum.

```io
< 10
5
```

```io
< 1
1
```

```io
< 25
13
```

```io
< 9
5
```

```pseudo
program Touring
kamus
    orang, motor : integer
algoritma
    input(orang)
    motor = orang div 2
    if orang mod 2 != 0 then
        motor = motor + 1
    endif
    output(motor)
endprogram
```

#### IF-08 — Mobil untuk Tamasya
**Tingkat:** Mudah · **Sumber:** Week 9, Latihan #1

Satu mobil memuat 7 orang. **Masukan:** `N` mahasiswa. **Keluaran:** jumlah mobil minimum (pembagian ke atas).

```io
< 6
1
```

```io
< 10
2
```

```io
< 880
126
```

```io
< 14
2
```

```pseudo
program Tamasya
kamus
    n, mobil : integer
algoritma
    input(n)
    mobil = n div 7
    if n mod 7 != 0 then
        mobil = mobil + 1
    endif
    output(mobil)
endprogram
```

#### IF-09 — Kelipatan Tiga dan Lima
**Tingkat:** Mudah · **Sumber:** Week 9, Latihan #4

**Masukan:** bilangan bulat positif. **Keluaran:** `Kelipatan 3` jika habis dibagi 3 dan/atau `Kelipatan 5` jika habis dibagi 5 (keduanya, urut 3 lalu 5, bila kedua benar). Tidak ada keluaran jika bukan keduanya.

```io
< 10
Kelipatan 5
```

```io
< 9
Kelipatan 3
```

```io
< 15
Kelipatan 3
Kelipatan 5
```

```io
< 8
```

Dua `if` terpisah, bukan `else if`: untuk 15 kedua kondisi harus dijalankan.

```pseudo
program TigaLima
kamus
    n : integer
algoritma
    input(n)
    if n mod 3 == 0 then
        output("Kelipatan 3")
    endif
    if n mod 5 == 0 then
        output("Kelipatan 5")
    endif
endprogram
```

#### IF-10 — Gol Terbanyak dan Tersedikit
**Tingkat:** Mudah · **Sumber:** Week 9, Latihan #5

**Masukan:** empat bilangan (gol empat tim). **Keluaran:** gol terbanyak lalu tersedikit. Tanpa perulangan: bandingkan satu per satu dengan kandidat saat ini.

```io
< 5 3 8 1
8 1
```

```io
< 7 7 7 7
7 7
```

```io
< 2 1 3 4
4 1
```

```pseudo
program LigaBola
kamus
    a, b, c, d, terbanyak, tersedikit : integer
algoritma
    input(a, b, c, d)
    terbanyak = a
    tersedikit = a
    if b > terbanyak then
        terbanyak = b
    endif
    if b < tersedikit then
        tersedikit = b
    endif
    if c > terbanyak then
        terbanyak = c
    endif
    if c < tersedikit then
        tersedikit = c
    endif
    if d > terbanyak then
        terbanyak = d
    endif
    if d < tersedikit then
        tersedikit = d
    endif
    output(terbanyak, tersedikit)
endprogram
```

#### IF-11 — Terbesar dan Terkecil dari Tiga Bilangan
**Tingkat:** Mudah · **Sumber:** Modul 14, Contoh #2

**Masukan:** tiga bilangan bulat. **Keluaran:** dua baris: `Terbesar x`, `Terkecil y`.

```io
< 1 2 3
Terbesar 3
Terkecil 1
```

```io
< 5 5 5
Terbesar 5
Terkecil 5
```

```io
< 12 31 -43
Terbesar 31
Terkecil -43
```

```pseudo
program MaksMin3
kamus
    a, b, c, mx, mn : integer
algoritma
    input(a, b, c)
    if a > b then
        mx = a
        mn = b
    else
        mx = b
        mn = a
    endif
    if c > mx then
        mx = c
    endif
    if c < mn then
        mn = c
    endif
    output("Terbesar", mx)
    output("Terkecil", mn)
endprogram
```

#### IF-12 — Syarat Membuat KTP
**Tingkat:** Mudah · **Sumber:** Modul 10, Contoh #1

KTP bisa dibuat jika usia minimal 17 tahun **dan** punya kartu keluarga. **Masukan:** usia (bulat), lalu boolean punya kartu keluarga. **Keluaran:** `bisa membuat KTP` atau `belum bisa membuat KTP`.

```io
< 17
< true
bisa membuat KTP
```

```io
< 20
< false
belum bisa membuat KTP
```

```io
< 15
< true
belum bisa membuat KTP
```

```pseudo
program KTP
kamus
    usia : integer
    punyaKK : boolean
algoritma
    input(usia, punyaKK)
    if usia >= 17 and punyaKK then
        output("bisa membuat KTP")
    else
        output("belum bisa membuat KTP")
    endif
endprogram
```

#### IF-13 — Diskon Saat Asesmen CLO
**Tingkat:** Sedang · **Sumber:** Week 9, Latihan #2

Diskon 35% bagi mahasiswa yang sedang asesmen CLO. **Masukan:** total belanja (real), boolean sedang asesmen. **Keluaran:** total yang dibayar.

```io tol=0.0001
< 10000 true
6500
```

```io tol=0.0001
< 10000 false
10000
```

```io tol=0.0001
< 25100 true
16315
```

```pseudo
program DiskonCLO
kamus
    belanja : real
    asesmen : boolean
algoritma
    input(belanja, asesmen)
    if asesmen then
        belanja = belanja - 0.35 * belanja
    endif
    output(belanja)
endprogram
```

#### IF-14 — Vokal, Konsonan, atau Bukan Huruf
**Tingkat:** Sedang · **Sumber:** Modul 10, Contoh #2

**Masukan:** satu karakter. **Keluaran:** `vokal`, `konsonan`, atau `bukan huruf`.

```io
< A
vokal
```

```io
< f
konsonan
```

```io
< 1
bukan huruf
```

```io
< $
bukan huruf
```

Cek "bukan huruf" lebih dulu atau terakhir, jangan di tengah: urutan `else if` menentukan hasil.

```pseudo
program VokalKonsonan
kamus
    c : char
    huruf, vokal : boolean
algoritma
    input(c)
    huruf = ('a' <= c and c <= 'z') or ('A' <= c and c <= 'Z')
    vokal = c == 'a' or c == 'i' or c == 'u' or c == 'e' or c == 'o' or c == 'A' or c == 'I' or c == 'U' or c == 'E' or c == 'O'
    if huruf and vokal then
        output("vokal")
    else if huruf then
        output("konsonan")
    else
        output("bukan huruf")
    endif
endprogram
```

#### IF-15 — Predikat TAK
**Tingkat:** Sedang · **Sumber:** Week 10, Contoh #1

Transkrip Aktivitas Kemahasiswaan. Indeks (0–4) menentukan predikat: `< 2.00` Poor; `2.00–2.75` Fair; `2.76–3.00` Sastifactory (ejaan di slide); `3.01–3.50` Very Good; `> 3.50` Excellent. **Masukan:** satu bilangan real. **Keluaran:** predikat.

```io
< 1.5
Poor
```

```io
< 2.5
Fair
```

```io
< 2.9
Sastifactory
```

```io
< 3.09
Very Good
```

```io
< 3.9
Excellent
```

Pakai batas atas saja (`<=`) pada rantai `else if`. Batas bawah sudah dijamin oleh kondisi sebelumnya, dan nilai di celah (mis. 2.755) tidak lagi bocor.

```pseudo
program TAK
kamus
    ikk : real
algoritma
    input(ikk)
    if ikk < 2.00 then
        output("Poor")
    else if ikk <= 2.75 then
        output("Fair")
    else if ikk <= 3.00 then
        output("Sastifactory")
    else if ikk <= 3.50 then
        output("Very Good")
    else
        output("Excellent")
    endif
endprogram
```

#### IF-16 — Jenis Segitiga (Sederhana)
**Tingkat:** Sedang · **Sumber:** Week 10, Latihan #1

**Masukan:** tiga bilangan bulat positif (sisi). **Keluaran:** `Segitiga Sama Sisi`, `Segitiga Sama Kaki`, atau `Segitiga Sembarang`. Soal ini tidak memeriksa apakah ketiga sisi benar-benar membentuk segitiga (lihat `IF-34` untuk versi lengkap).

```io
< 1 5 6
Segitiga Sembarang
```

```io
< 4 4 4
Segitiga Sama Sisi
```

```io
< 5 6 5
Segitiga Sama Kaki
```

```pseudo
program JenisSegitiga
kamus
    a, b, c : integer
algoritma
    input(a, b, c)
    if a == b and b == c then
        output("Segitiga Sama Sisi")
    else if a == b or b == c or a == c then
        output("Segitiga Sama Kaki")
    else
        output("Segitiga Sembarang")
    endif
endprogram
```

#### IF-17 — Perubahan Keuntungan
**Tingkat:** Sedang · **Sumber:** Week 10, Latihan #3

**Masukan:** keuntungan bulan **sebelumnya**, lalu bulan **ini** (real). **Keluaran:** `Peningkatan sebesar x`, `Penurunan sebesar x`, atau `Tetap`.

```io tol=0.000001
< 1000 1230
Peningkatan sebesar 230
```

```io tol=0.000001
< 234.5 100.5
Penurunan sebesar 134
```

```io
< 475.32 475.32
Tetap
```

```pseudo
program Profit
kamus
    lalu, kini : real
algoritma
    input(lalu, kini)
    if kini > lalu then
        output("Peningkatan sebesar", kini - lalu)
    else if kini < lalu then
        output("Penurunan sebesar", lalu - kini)
    else
        output("Tetap")
    endif
endprogram
```

#### IF-18 — Jam 24 ke 12
**Tingkat:** Sedang · **Sumber:** Week 15 Soal #3, Modul 11 Contoh #1 (di modul memakai switch-case)

**Masukan:** jam 0–23. **Keluaran:** jam format 12 dengan `AM` atau `PM`. Jam 0 menjadi `12 AM`, jam 12 menjadi `12 PM`.

```io
< 13
1 PM
```

```io
< 0
12 AM
```

```io
< 12
12 PM
```

```io
< 5
5 AM
```

```io
< 23
11 PM
```

```pseudo
program AmPm
kamus
    jam24, jam12 : integer
    label : string
algoritma
    input(jam24)
    if jam24 == 0 then
        jam12 = 12
        label = "AM"
    else if jam24 < 12 then
        jam12 = jam24
        label = "AM"
    else if jam24 == 12 then
        jam12 = 12
        label = "PM"
    else
        jam12 = jam24 - 12
        label = "PM"
    endif
    output(jam12, label)
endprogram
```

#### IF-19 — Nilai Mata Kuliah (NAM ke NMK)
**Tingkat:** Sedang · **Sumber:** Modul 10, Latihan #2

`NAM > 80` A; `> 72.5` AB; `> 65` B; `> 57.5` BC; `> 50` C; `> 40` D; selain itu E. **Masukan:** NAM (real). **Keluaran:** NMK.

```io
< 93.5
A
```

```io
< 70.6
B
```

```io
< 49.5
D
```

```io
< 80
AB
```

```io
< 40
E
```

Program contoh di modul (untuk dicari kesalahannya) memakai **`if` terpisah**, bukan `else if`, sehingga `80.1` memenuhi banyak kondisi dan hasil akhirnya ditimpa oleh blok terakhir yang benar. Ia juga mengisi variabel yang salah (`nam`, bukan `nmk`). Solusi benar memakai satu rantai `else if` agar hanya satu blok berjalan.

```pseudo
program NMK
kamus
    nam : real
    nmk : string
algoritma
    input(nam)
    if nam > 80 then
        nmk = "A"
    else if nam > 72.5 then
        nmk = "AB"
    else if nam > 65 then
        nmk = "B"
    else if nam > 57.5 then
        nmk = "BC"
    else if nam > 50 then
        nmk = "C"
    else if nam > 40 then
        nmk = "D"
    else
        nmk = "E"
    endif
    output(nmk)
endprogram
```

#### IF-20 — Kelayakan Air Minum (pH)
**Tingkat:** Sedang · **Sumber:** Modul 11, Latihan #1

Air layak minum jika pH antara 6.5 dan 8.6 (inklusif). pH harus di rentang 0–14. **Masukan:** satu bilangan real. **Keluaran:** `Air layak minum`, `Air tidak layak minum`, atau `Nilai pH tidak valid. Nilai pH harus antara 0 dan 14.`

```io
< 8.6
Air layak minum
```

```io
< 9
Air tidak layak minum
```

```io
< 16
Nilai pH tidak valid. Nilai pH harus antara 0 dan 14.
```

Cek validitas lebih dulu, baru kelayakan.

```pseudo
program PH
kamus
    ph : real
algoritma
    input(ph)
    if ph < 0 or ph > 14 then
        output("Nilai pH tidak valid. Nilai pH harus antara 0 dan 14.")
    else if ph >= 6.5 and ph <= 8.6 then
        output("Air layak minum")
    else
        output("Air tidak layak minum")
    endif
endprogram
```

#### IF-21 — Tanaman Karnivora
**Tingkat:** Sedang · **Sumber:** Modul 11, Contoh #2 (di modul memakai switch-case)

Karnivora asli Indonesia: `nepenthes`, `drosera`. Karnivora bukan asli: `venus`, `sarracenia`. **Masukan:** nama tanaman (huruf kecil). **Keluaran:** `Termasuk Tanaman Karnivora` lalu `Asli Indonesia` atau `Bukan Asli Indonesia`; atau `Tidak termasuk Tanaman Karnivora`.

```io
< nepenthes
Termasuk Tanaman Karnivora
Asli Indonesia
```

```io
< venus
Termasuk Tanaman Karnivora
Bukan Asli Indonesia
```

```io
< karedok
Tidak termasuk Tanaman Karnivora
```

```pseudo
program Karnivora
kamus
    nama : string
algoritma
    input(nama)
    if nama == "nepenthes" or nama == "drosera" then
        output("Termasuk Tanaman Karnivora")
        output("Asli Indonesia")
    else if nama == "venus" or nama == "sarracenia" then
        output("Termasuk Tanaman Karnivora")
        output("Bukan Asli Indonesia")
    else
        output("Tidak termasuk Tanaman Karnivora")
    endif
endprogram
```

#### IF-22 — Tarif Parkir Berdasarkan Jenis dan Durasi
**Tingkat:** Sedang · **Sumber:** Modul 11, Contoh #3

Tarif untuk 1–2 jam / lebih dari 2 jam: Motor 7000 / 9000; Mobil 15000 / 20000; Truk 25000 / 35000. **Masukan:** jenis (`Motor`, `Mobil`, `Truk`), durasi jam (bulat). **Keluaran:** `Tarif Parkir: Rp x`. Jika jenis tidak dikenal atau durasi < 1, tampilkan `Jenis kendaraan atau durasi parkir tidak valid` lalu `Tarif Parkir: Rp 0`.

```io
< Motor
< 2
Tarif Parkir: Rp 7000
```

```io
< Mobil
< 4
Tarif Parkir: Rp 20000
```

```io
< Truk
< 1
Tarif Parkir: Rp 25000
```

```io
< Sepeda
< 2
Jenis kendaraan atau durasi parkir tidak valid
Tarif Parkir: Rp 0
```

```pseudo
program Parkir
kamus
    jenis : string
    durasi, tarif : integer
algoritma
    input(jenis, durasi)
    tarif = 0
    if jenis == "Motor" and durasi >= 1 and durasi <= 2 then
        tarif = 7000
    else if jenis == "Motor" and durasi > 2 then
        tarif = 9000
    else if jenis == "Mobil" and durasi >= 1 and durasi <= 2 then
        tarif = 15000
    else if jenis == "Mobil" and durasi > 2 then
        tarif = 20000
    else if jenis == "Truk" and durasi >= 1 and durasi <= 2 then
        tarif = 25000
    else if jenis == "Truk" and durasi > 2 then
        tarif = 35000
    else
        output("Jenis kendaraan atau durasi parkir tidak valid")
    endif
    output("Tarif Parkir: Rp", tarif)
endprogram
```

#### IF-23 — Tarif Parkir per Jam
**Tingkat:** Sedang · **Sumber:** Modul 11, Latihan #2

Tarif per jam: motor 2000, mobil 5000, truk 8000. Durasi di bawah 1 jam dihitung 1 jam. **Masukan:** jenis (huruf kecil), durasi (bulat). **Keluaran:** `Rp total`.

```io
< motor 3
Rp 6000
```

```io
< mobil 1
Rp 5000
```

```io
< truk 5
Rp 40000
```

```io
< motor 0
Rp 2000
```

```pseudo
program ParkirPerJam
kamus
    jenis : string
    durasi, tarif : integer
algoritma
    input(jenis, durasi)
    if durasi < 1 then
        durasi = 1
    endif
    if jenis == "motor" then
        tarif = 2000
    else if jenis == "mobil" then
        tarif = 5000
    else
        tarif = 8000
    endif
    output("Rp", tarif * durasi)
endprogram
```

#### IF-24 — Sport Club (Minggu ke-berapa)
**Tingkat:** Sedang · **Sumber:** Week 15, Soal #8

Jatah renang `S` kali, satu kali per hari, 7 hari per minggu. **Masukan:** `S ≥ 0`. **Keluaran:** minggu ke berapa jatah habis paling cepat. Compiler tidak bisa menyambung angka ke string, jadi `Minggu ke-` dan angkanya terpisah spasi (sumber: `Minggu ke-2`).

```io
< 8
Minggu ke- 2
```

```io
< 0
Minggu ke- 0
```

```io
< 21
Minggu ke- 3
```

```io
< 2
Minggu ke- 1
```

```pseudo
program SportClub
kamus
    s, minggu : integer
algoritma
    input(s)
    minggu = s div 7
    if s mod 7 != 0 then
        minggu = minggu + 1
    endif
    output("Minggu ke-", minggu)
endprogram
```

#### IF-25 — Novel
**Tingkat:** Sedang · **Sumber:** Week 15, Soal #9

Pola sama dengan `IF-24`: halaman `P`, maksimum `R` halaman per hari. **Masukan:** `P R`. **Keluaran:** `N hari` (hari minimum).

```io
< 25 10
3 hari
```

```io
< 1000 50
20 hari
```

```io
< 100 3
34 hari
```

```io
< 1234 1234
1 hari
```

```pseudo
program Novel
kamus
    p, r, hari : integer
algoritma
    input(p, r)
    hari = p div r
    if p mod r != 0 then
        hari = hari + 1
    endif
    output(hari, "hari")
endprogram
```

#### IF-26 — Diskon dengan Batas Maksimum
**Tingkat:** Sedang · **Sumber:** Week 15, Soal #4

Diskon `x%` dengan batas maksimum `y` rupiah. **Masukan:** `x y z` (`z` total belanja). **Keluaran:** `N rupiah` yang harus dibayar.

```io
< 90 1000 5000
4000 rupiah
```

```io
< 90 5000 5000
500 rupiah
```

```io
< 10 100 10000
9900 rupiah
```

```pseudo
program MarketDay
kamus
    x, y, z : integer
    diskon : real
algoritma
    input(x, y, z)
    diskon = z * x / 100
    if diskon > y then
        diskon = y
    endif
    output(z - diskon, "rupiah")
endprogram
```

#### IF-27 — Ice Cream
**Tingkat:** Sedang · **Sumber:** Week 15, Soal #5

Hadiah ice cream jika memenuhi salah satu: (a) kamar tidur ≥ 60%, tempat bermain ≥ 75%, kebun ≥ 60%; (b) kamar tidur ≥ 80% dan kebun ≥ 80%; (c) kamar tidur = 100%. **Masukan:** persentase kamar tidur, tempat bermain, kebun. **Keluaran:** `Ice Cream` atau `Tidak`.

```io
< 80 0 80
Ice Cream
```

```io
< 80 0 79
Tidak
```

```io
< 100 30 25
Ice Cream
```

```io
< 99 75 50
Tidak
```

```pseudo
program IceCream
kamus
    kamar, main, kebun : integer
algoritma
    input(kamar, main, kebun)
    if (kamar >= 60 and main >= 75 and kebun >= 60) or (kamar >= 80 and kebun >= 80) or kamar == 100 then
        output("Ice Cream")
    else
        output("Tidak")
    endif
endprogram
```

#### IF-28 — Tarif Playground
**Tingkat:** Sedang · **Sumber:** Week 15, Soal #6

Tarif 65.000/jam untuk 2 jam pertama, lalu 20.000/jam untuk jam berikutnya. Member `Gold` diskon 50%, `Silver` 25%, `None` tidak diskon. **Masukan:** member, durasi (bulat positif). **Keluaran:** `IDR total`.

```io
< None 2
IDR 130000
```

```io
< Gold 1
IDR 32500
```

```io
< None 5
IDR 190000
```

```io
< Silver 5
IDR 142500
```

```pseudo
program Playground
kamus
    member : string
    durasi : integer
    tarif, diskon : real
algoritma
    input(member, durasi)
    if durasi <= 2 then
        tarif = 65000 * durasi
    else
        tarif = 130000 + 20000 * (durasi - 2)
    endif
    if member == "Gold" then
        diskon = 0.5
    else if member == "Silver" then
        diskon = 0.25
    else
        diskon = 0
    endif
    output("IDR", tarif - tarif * diskon)
endprogram
```

#### IF-29 — Dua Karakter Sama (Tanpa Peduli Kapital)
**Tingkat:** Sedang · **Sumber:** Modul 15, Contoh #2

Dua karakter dianggap sama jika keduanya huruf dan sama (huruf besar dan kecil dianggap sama). Selisih kode huruf besar dan kecil adalah 32. **Masukan:** dua karakter dipisah spasi. **Keluaran:** `Ya` atau `Tidak`.

```io
< A b
Tidak
```

```io
< V v
Ya
```

```io
< B b
Ya
```

```io
< ( ]
Tidak
```

```pseudo
program SamaKarakter
kamus
    a, b : char
    hurufA, hurufB : boolean
algoritma
    input(a, b)
    hurufA = ('a' <= a and a <= 'z') or ('A' <= a and a <= 'Z')
    hurufB = ('a' <= b and b <= 'z') or ('A' <= b and b <= 'Z')
    if hurufA and hurufB and (a == b or a - b == 32 or b - a == 32) then
        output("Ya")
    else
        output("Tidak")
    endif
endprogram
```

#### IF-30 — Temperatur Stabil
**Tingkat:** Sedang · **Sumber:** Week 10, Latihan #2

**Masukan:** lima bilangan real (temperatur berturut-turut). **Keluaran:** `Stabil naik/turun` jika terus naik **atau** terus turun, selain itu `Tidak stabil`.

```io
< -5.5 -3 1.3 10.1 23.7
Stabil naik/turun
```

```io
< 80 78 50.4 45.1 43
Stabil naik/turun
```

```io
< 100 -30 50 46 38
Tidak stabil
```

```pseudo
program TemperaturStabil
kamus
    t1, t2, t3, t4, t5 : real
algoritma
    input(t1, t2, t3, t4, t5)
    if (t1 < t2 and t2 < t3 and t3 < t4 and t4 < t5) or (t1 > t2 and t2 > t3 and t3 > t4 and t4 > t5) then
        output("Stabil naik/turun")
    else
        output("Tidak stabil")
    endif
endprogram
```

#### IF-31 — Service Mobil
**Tingkat:** Sedang · **Sumber:** Week 15, Soal #2

Bengkel buka pukul 08.00–20.00. **Masukan:** jam datang, menit datang, durasi service (menit). **Keluaran:** jam dan menit selesai, atau `Silakan datang kembali besok` jika selesai lewat pukul 20.00.

```io
< 13 50 20
14 10
```

```io
< 19 30 50
Silakan datang kembali besok
```

```io
< 19 0 60
20 0
```

Ubah semua ke menit, jumlahkan, bandingkan, baru ubah kembali ke jam dan menit.

```pseudo
program ServiceMobil
kamus
    jam, menit, durasi, selesai : integer
algoritma
    input(jam, menit, durasi)
    selesai = jam * 60 + menit + durasi
    if selesai > 20 * 60 then
        output("Silakan datang kembali besok")
    else
        output(selesai div 60, selesai mod 60)
    endif
endprogram
```

#### IF-32 — Durasi Parkir Tempat Wisata (Jam 12)
**Tingkat:** Sulit · **Sumber:** Week 10, Latihan #4

Tempat wisata buka 07.00–17.00, jam ditulis format 12 (jadi `1`–`6` berarti siang/sore). **Masukan:** `h1 m1 h2 m2` (mulai dan selesai). **Keluaran:** `hh jam mm menit`.

```io
< 8 00 8 30
0 jam 30 menit
```

```io
< 7 00 5 00
10 jam 0 menit
```

```io
< 11 15 1 30
2 jam 15 menit
```

Jam `1`–`6` dikonversi ke 24 jam dengan menambah 12. Jam `7`–`12` sudah benar.

```pseudo
program ParkirWisata
kamus
    h1, m1, h2, m2, selisih : integer
algoritma
    input(h1, m1, h2, m2)
    if h1 < 7 then
        h1 = h1 + 12
    endif
    if h2 < 7 then
        h2 = h2 + 12
    endif
    selisih = (h2 * 60 + m2) - (h1 * 60 + m1)
    output(selisih div 60, "jam", selisih mod 60, "menit")
endprogram
```

#### IF-33 — Promo Akhir Tahun
**Tingkat:** Sulit · **Sumber:** Week 10, Latihan #5

Aturan: **kartu** diperoleh jika pembeli bersedia dibuatkan. **Diskon** 10% jika belanja ≥ 100.000. **Cashback** 75.000 jika belanja ≥ 200.000 **dan** punya kartu; cashback dihitung setelah diskon. **Masukan:** total belanja (bulat), boolean bersedia kartu. **Keluaran:** empat baris: `Kartu? x`, `Diskon? x`, `Cashback? x`, `Rp. total`. (Syarat dicek pada belanja awal; sumber tidak menjelaskan lebih lanjut.)

```io
< 1230000 false
Kartu? false
Diskon? true
Cashback? false
Rp. 1107000
```

```io
< 630000 true
Kartu? true
Diskon? true
Cashback? true
Rp. 492000
```

```io
< 50000 true
Kartu? true
Diskon? false
Cashback? false
Rp. 50000
```

```pseudo
program AkhirTahun
kamus
    belanja, bayar : real
    bersedia, kartu, diskon, cashback : boolean
algoritma
    input(belanja, bersedia)
    kartu = bersedia
    diskon = belanja >= 100000
    cashback = belanja >= 200000 and kartu
    bayar = belanja
    if diskon then
        bayar = bayar - 0.1 * bayar
    endif
    if cashback then
        bayar = bayar - 75000
    endif
    output("Kartu?", kartu)
    output("Diskon?", diskon)
    output("Cashback?", cashback)
    output("Rp.", bayar)
endprogram
```

#### IF-34 — Biaya Pos
**Tingkat:** Sulit · **Sumber:** Modul 10, Latihan #1

Berat parsel dalam gram. Pecah menjadi `kg` dan `sisa` gram. Biaya per kg: 10.000. Biaya sisa: Rp 5 per gram jika sisa ≥ 500, Rp 15 per gram jika sisa < 500. Sisa **digratiskan** jika total berat lebih dari 10 kg (10.000 gram). **Masukan:** berat (gram). **Keluaran:** `kg`, `sisa`, biaya kg, biaya sisa yang ditagih, total biaya.

```io
< 8500
8 500 80000 2500 82500
```

```io
< 9250
9 250 90000 3750 93750
```

```io
< 11750
11 750 110000 0 110000
```

```io
< 10100
10 100 100000 0 100000
```

```pseudo
program BiayaPos
kamus
    berat, kg, sisa, biayaKg, biayaSisa : integer
algoritma
    input(berat)
    kg = berat div 1000
    sisa = berat mod 1000
    biayaKg = kg * 10000
    if berat > 10000 then
        biayaSisa = 0
    else if sisa >= 500 then
        biayaSisa = sisa * 5
    else
        biayaSisa = sisa * 15
    endif
    output(kg, sisa, biayaKg, biayaSisa, biayaKg + biayaSisa)
endprogram
```

#### IF-35 — Jenis Segitiga (Lengkap)
**Tingkat:** Sulit · **Sumber:** Modul 15, Contoh #1 (asesmen praktikum 2)

Tiga sisi membentuk segitiga jika jumlah dua sisi terpendek > sisi terpanjang. **Masukan:** tiga bilangan bulat positif. **Keluaran:** `Segitiga sama sisi`, `Segitiga sama kaki`, `Segitiga siku-siku` (Pythagoras), `Segitiga sembarang`, atau `Bukan segitiga`.

```io
< 3 3 3
Segitiga sama sisi
```

```io
< 5 5 8
Segitiga sama kaki
```

```io
< 3 4 5
Segitiga siku-siku
```

```io
< 4 5 6
Segitiga sembarang
```

```io
< 1 2 3
Bukan segitiga
```

```io
< 13 5 12
Segitiga siku-siku
```

Urutkan dulu supaya `c` terbesar (tiga `if` + variabel sementara), lalu cek validitas, lalu jenis.

```pseudo
program Segitiga
kamus
    a, b, c, t : integer
algoritma
    input(a, b, c)
    if a > b then
        t = a
        a = b
        b = t
    endif
    if b > c then
        t = b
        b = c
        c = t
    endif
    if a > b then
        t = a
        a = b
        b = t
    endif
    if a + b <= c then
        output("Bukan segitiga")
    else if a == b and b == c then
        output("Segitiga sama sisi")
    else if a == b or b == c then
        output("Segitiga sama kaki")
    else if a * a + b * b == c * c then
        output("Segitiga siku-siku")
    else
        output("Segitiga sembarang")
    endif
endprogram
```

---


# 7. Perulangan Berdasarkan Kondisi (`LOOP`) — Week 11–13, Modul 12–13

Konsep: `while kondisi do ... endwhile` (kondisi diperiksa **sebelum** badan loop; bisa nol kali) dan `repeat ... until kondisi` (kondisi diperiksa **sesudah** badan loop; minimal satu kali). Kondisi `while` adalah *kondisi ulang*, kondisi `until` adalah *kondisi berhenti*, dan keduanya saling komplemen: `until k` setara `while not k`.

Pola penting: **baca pertama di luar loop, baca berikutnya di akhir badan loop** (`input(x)` / `while syarat do ... input(x) endwhile`). Pastikan sesuatu di badan loop akhirnya membuat kondisi berhenti.

#### LOOP-01 — Jumlah Bilangan Genap Sampai Muncul Ganjil
**Tingkat:** Mudah · **Sumber:** Week 11–12, Contoh #1

**Masukan:** bilangan bulat positif berurutan; berhenti saat bilangan ganjil muncul (bilangan ganjil itu tidak dijumlahkan). **Keluaran:** jumlah bilangan genap sebelum itu.

```io
< 12 8 30 5
50
```

```io
< 1
0
```

```pseudo
program Genap
kamus
    xi, total : integer
algoritma
    total = 0
    input(xi)
    while xi mod 2 == 0 do
        total = total + xi
        input(xi)
    endwhile
    output(total)
endprogram
```

#### LOOP-02 — Barisan 1 sampai N (While dan Repeat-Until)
**Tingkat:** Mudah · **Sumber:** Week 11–12, Contoh #2

**Masukan:** `N` positif. **Keluaran:** `1 2 ... N`. Dua solusi: kondisi ulang `iterasi != N` (while) dan kondisi berhenti `iterasi == N` (repeat-until). Keduanya benar untuk `N ≥ 1`.

```io
< 12
1 2 3 4 5 6 7 8 9 10 11 12
```

```io
< 1
1
```

```pseudo
program BarisanWhile
kamus
    n, iterasi : integer
algoritma
    input(n)
    iterasi = 0
    while iterasi != n do
        iterasi = iterasi + 1
        output(iterasi)
    endwhile
endprogram
```

```pseudo
program BarisanRepeat
kamus
    n, iterasi : integer
algoritma
    input(n)
    iterasi = 0
    repeat
        iterasi = iterasi + 1
        output(iterasi)
    until iterasi == n
endprogram
```

#### LOOP-03 — Login dengan Token
**Tingkat:** Mudah · **Sumber:** Modul 12, Contoh #2

Token valid adalah `12345abcde`. **Masukan:** token berulang sampai benar. **Keluaran:** `Selamat Anda berhasil login`.

```io
< Qwe12312
< 231234
< 13213
< 123lijwe
< 12345abcde
Selamat Anda berhasil login
```

```io
< 12345abcde
Selamat Anda berhasil login
```

```pseudo
program LoginToken
kamus
    token : string
algoritma
    input(token)
    while token != "12345abcde" do
        input(token)
    endwhile
    output("Selamat Anda berhasil login")
endprogram
```

#### LOOP-04 — Cetak Kata Berulang (Repeat-Until)
**Tingkat:** Mudah · **Sumber:** Modul 13, Contoh #1

**Masukan:** sebuah kata, jumlah pengulangan `n ≥ 1`. **Keluaran:** kata itu sebanyak `n` baris. Dengan `repeat`, badan loop selalu jalan minimal sekali, jadi `n = 0` tetap mencetak satu baris. Soal menjamin `n ≥ 1`.

```io
< pagi 3
pagi pagi pagi
```

```io
< kursi 5
kursi kursi kursi kursi kursi
```

```pseudo
program KataBerulang
kamus
    kata : string
    n, hitung : integer
algoritma
    input(kata, n)
    hitung = 0
    repeat
        output(kata)
        hitung = hitung + 1
    until hitung >= n
endprogram
```

#### LOOP-05 — Minta Sampai Bilangan Positif
**Tingkat:** Mudah · **Sumber:** Modul 13, Contoh #2

**Masukan:** bilangan bulat berulang sampai ada yang positif. **Keluaran:** `N adalah bilangan bulat positif` untuk bilangan positif pertama.

```io
< -5
< -2
< -1
< 0
< 5
5 adalah bilangan bulat positif
```

```io
< 17
17 adalah bilangan bulat positif
```

```pseudo
program MintaPositif
kamus
    n : integer
algoritma
    repeat
        input(n)
    until n > 0
    output(n, "adalah bilangan bulat positif")
endprogram
```

#### LOOP-06 — Deret Faktorial
**Tingkat:** Mudah · **Sumber:** Modul 12, Contoh #1

**Masukan:** `n ≥ 0`. **Keluaran:** `n x (n-1) x ... x 1` (untuk 0 dan 1: `1`).

```io
< 5
5 x 4 x 3 x 2 x 1
```

```io
< 1
1
```

```io
< 0
1
```

Semua suku kecuali yang terakhir dicetak dengan " x" di belakangnya, suku terakhir `1` dicetak terpisah.

```pseudo
program DeretFaktorial
kamus
    n, j : integer
algoritma
    input(n)
    j = n
    while j > 1 do
        output(j, "x")
        j = j - 1
    endwhile
    output(1)
endprogram
```

#### LOOP-07 — Saldo Dompet
**Tingkat:** Mudah · **Sumber:** Week 11–12, Latihan #2

**Masukan:** transaksi (bilangan bulat; positif masuk, negatif keluar), berakhir dengan `0`. **Keluaran:** saldo akhir.

```io
< 500000
< -150000
< -45000
< -10000
< -100000
< 0
195000
```

```pseudo
program Dompet
kamus
    x, saldo : integer
algoritma
    saldo = 0
    input(x)
    while x != 0 do
        saldo = saldo + x
        input(x)
    endwhile
    output(saldo)
endprogram
```

#### LOOP-08 — Banyak Digit
**Tingkat:** Sedang · **Sumber:** Modul 13, Latihan #1

**Masukan:** bilangan bulat positif. **Keluaran:** banyaknya digit.

```io
< 5
1
```

```io
< 234
3
```

```io
< 78787
5
```

```io
< 1894256
7
```

```pseudo
program BanyakDigit
kamus
    n, cacah : integer
algoritma
    input(n)
    cacah = 0
    while n > 0 do
        cacah = cacah + 1
        n = n div 10
    endwhile
    output(cacah)
endprogram
```

#### LOOP-09 — Cacah Digit dari Kanan
**Tingkat:** Sedang · **Sumber:** Week 11–12, Latihan #3

**Masukan:** bilangan bulat positif `X`. **Keluaran:** tiap digit dari yang paling kanan, lalu jumlah semua digit.

```io
< 1234
4 3 2 1
10
```

```io
< 135798642
2 4 6 8 9 7 5 3 1
45
```

```io
< 20
0 2
2
```

```pseudo
program CacahDigit
kamus
    x, d, jumlah : integer
algoritma
    input(x)
    jumlah = 0
    while x > 0 do
        d = x mod 10
        output(d)
        jumlah = jumlah + d
        x = x div 10
    endwhile
    output(jumlah)
endprogram
```

#### LOOP-10 — Div dan Mod dengan Pengurangan
**Tingkat:** Sedang · **Sumber:** Week 11–12, Contoh #3 dan Modul 12, Latihan #3

Hitung `x mod y` dan `x div y` **tanpa** operator `mod`, `div`, `/`. **Masukan:** bilangan bulat `x ≥ 0`, `y > 0`. **Keluaran:** dua baris: `x mod y = hasil` lalu `x div y = hasil`.

```io
< 12 3
12 mod 3 = 0
12 div 3 = 4
```

```io
< 1 7
1 mod 7 = 1
1 div 7 = 0
```

```io
< 0 4
0 mod 4 = 0
0 div 4 = 0
```

Kurangi `y` dari sisa sampai sisa < `y`; banyaknya pengurangan adalah hasil `div`, sisa akhir adalah `mod`.

```pseudo
program IntDiv
kamus
    x, xi, y, i : integer
algoritma
    input(x, y)
    i = 0
    xi = x
    while xi >= y do
        xi = xi - y
        i = i + 1
    endwhile
    output(x, "mod", y, "=", xi)
    output(x, "div", y, "=", i)
endprogram
```

#### LOOP-11 — Kelipatan dengan Pengurangan Berulang
**Tingkat:** Sedang · **Sumber:** Modul 13, Contoh #3

**Masukan:** `X Y` (positif). Kurangi `Y` dari `X` berulang sampai hasilnya ≤ 0, cetak setiap hasil. **Keluaran:** setiap hasil pengurangan, lalu `true` jika `X` kelipatan `Y` (hasil akhir `0`).

```io
< 5 2
3 1 -1 false
```

```io
< 15 3
12 9 6 3 0 true
```

```io
< 25 5
20 15 10 5 0 true
```

Cocok untuk `repeat-until`: pengurangan pertama pasti dilakukan, kondisi berhenti dicek sesudahnya.

```pseudo
program Kelipatan
kamus
    x, y : integer
algoritma
    input(x, y)
    repeat
        x = x - y
        output(x)
    until x <= 0
    output(x == 0)
endprogram
```

#### LOOP-12 — Hitung Gagal Login
**Tingkat:** Sedang · **Sumber:** Week 11–12, Latihan #1; Modul 12, Latihan #1

Username dan password benar: `admin` dan `admin` (huruf kecil, sensitif kapital). **Masukan:** pasangan `username password` berulang sampai benar. **Keluaran:** banyaknya percobaan gagal, lalu `Login berhasil`.

```io
< User 123
< user 123
< user user
< admin 5678
< admin admin!
< admin admin
5
Login berhasil
```

```io
< admin admin
0
Login berhasil
```

```io
< admin Admin
< admin123 admin123
< admin admin
2
Login berhasil
```

```pseudo
program LoginGagal
kamus
    user, pass : string
    gagal : integer
algoritma
    gagal = 0
    input(user, pass)
    while not (user == "admin" and pass == "admin") do
        gagal = gagal + 1
        input(user, pass)
    endwhile
    output(gagal)
    output("Login berhasil")
endprogram
```

#### LOOP-13 — Cangkir Kopi
**Tingkat:** Sedang · **Sumber:** Week 11–12, Latihan #4

Tersedia `n` gula dan `m` kopi; satu cangkir butuh `x` gula dan `y` kopi. **Masukan:** `n m x y`. **Keluaran:** banyak cangkir maksimum. Gunakan perulangan.

```io
< 5 9 1 3
3
```

```io
< 10 12 10 12
1
```

```io
< 20 25 4 2
5
```

```pseudo
program CangkirKopi
kamus
    n, m, x, y, cangkir : integer
algoritma
    input(n, m, x, y)
    cangkir = 0
    while n >= x and m >= y do
        n = n - x
        m = m - y
        cangkir = cangkir + 1
    endwhile
    output(cangkir)
endprogram
```

#### LOOP-14 — Mengisi Tangki
**Tingkat:** Sedang · **Sumber:** Week 11–12, Latihan #6

**Masukan:** kapasitas tangki `T`, lalu volume ember satu per satu (bilangan bulat positif). **Keluaran:** setelah setiap ember dituang, boolean `true` jika tangki sudah penuh (total ≥ `T`). Berhenti begitu penuh.

```io
< 30
< 5
< 10
< 5
< 5
< 10
false false false false true
```

```io
< 45
< 20
< 10
< 15
false false true
```

```pseudo
program TangkiAir
kamus
    t, v, total : integer
algoritma
    input(t)
    total = 0
    repeat
        input(v)
        total = total + v
        output(total >= t)
    until total >= t
endprogram
```

#### LOOP-15 — Deret Fibonacci
**Tingkat:** Sedang · **Sumber:** Modul 12, Contoh #3 dan Modul 13 (tabel Fibonacci)

**Masukan:** `N ≥ 2`. **Keluaran:** `N` bilangan Fibonacci pertama: `0 1 1 2 3 ...`.

```io
< 5
0 1 1 2 3
```

```io
< 2
0 1
```

```io
< 10
0 1 1 2 3 5 8 13 21 34
```

```pseudo
program Fibonacci
kamus
    n, s1, s2, temp, j : integer
algoritma
    input(n)
    s1 = 0
    s2 = 1
    j = 0
    while j < n do
        output(s1)
        temp = s1 + s2
        s1 = s2
        s2 = temp
        j = j + 1
    endwhile
endprogram
```

#### LOOP-16 — Donasi sampai Target
**Tingkat:** Sedang · **Sumber:** Modul 13, Latihan #3 (format keluaran disederhanakan)

**Masukan:** target donasi, lalu donasi tiap donatur sampai total ≥ target. **Keluaran:** untuk tiap donatur satu baris `nomor sumbangan total-terkumpul`; terakhir `total jumlah-donatur`. (Sumber memakai kalimat seperti `Donatur 1: Menyumbang 100. Total terkumpul: 100`, yang tidak bisa dibuat karena angka tidak bisa disambung ke string.)

```io
< 300
< 100
< 50
< 200
1 100 100
2 50 150
3 200 350
350 3
```

```io
< 200
< 300
1 300 300
300 1
```

```pseudo
program Donasi
kamus
    target, donasi, total, donatur : integer
algoritma
    input(target)
    total = 0
    donatur = 0
    repeat
        input(donasi)
        donatur = donatur + 1
        total = total + donasi
        output(donatur, donasi, total)
    until total >= target
    output(total, donatur)
endprogram
```

#### LOOP-17 — Bilangan Konsekutif
**Tingkat:** Sulit · **Sumber:** Week 11–12, Latihan #5

Bilangan konsekutif: selisih setiap dua digit bersebelahan tepat 1. **Masukan:** bilangan bulat positif. **Keluaran:** boolean.

```io
< 101010101
true
```

```io
< 1234321
true
```

```io
< 888888
false
```

```io
< 1234567890
false
```

Simpan digit sebelumnya (`sebelum`), bandingkan dengan digit sekarang. Selisih diterima jika `1` atau `-1`.

```pseudo
program Konsekutif
kamus
    x, sebelum, sekarang, selisih : integer
    ok : boolean
algoritma
    input(x)
    ok = true
    sebelum = x mod 10
    x = x div 10
    while x > 0 do
        sekarang = x mod 10
        selisih = sebelum - sekarang
        if selisih != 1 and selisih != -1 then
            ok = false
        endif
        sebelum = sekarang
        x = x div 10
    endwhile
    output(ok)
endprogram
```

#### LOOP-18 — Akar Kuadrat dengan Iterasi Newton
**Tingkat:** Sulit · **Sumber:** Modul 12, Tabel 12-2

Hampiri `√x` dengan `y₁ = ½·y + ½·(x / y)`, ulangi sampai `|y₁ − y| ≤ ε` dengan `ε = 0.0000001`. **Masukan:** `x > 0` (real). **Keluaran:** hampiran `√x`.

```io tol=0.000001
< 2
1.4142135623
```

```io tol=0.000001
< 9
3
```

```io tol=0.000001
< 16
4
```

```pseudo
program AkarNewton
kamus
    e, x, y, y1 : real
algoritma
    e = 0.0000001
    input(x)
    y = 0
    y1 = x
    while y1 - y > e or y1 - y < -e do
        y = y1
        y1 = 0.5 * y + 0.5 * (x / y)
    endwhile
    output(y1)
endprogram
```

#### LOOP-19 — Hampiran π (Deret Leibniz)
**Tingkat:** Sulit · **Sumber:** Modul 16, Latihan #4 (bagian pertama)

`π/4 = 1 − 1/3 + 1/5 − 1/7 + ...`. Suku ke-`i` (mulai 0) adalah `(−1)ⁱ / (2i + 1)`. **Masukan:** banyak suku `N`. **Keluaran:** hampiran `π`. (Di sumber, `N = 1.000.000` memberi `3.1415951`.)

```io tol=0.0000001
< 10
3.0418396189
```

```io tol=0.0000001
< 1000
3.1405926538
```

```pseudo
program Leibniz
kamus
    n, i : integer
    tanda, jumlah : real
algoritma
    input(n)
    jumlah = 0
    tanda = 1
    for i = 0 to n - 1 do
        jumlah = jumlah + tanda / (2 * i + 1)
        tanda = -tanda
    endfor
    output(4 * jumlah)
endprogram
```

---

# 8. Komposisi Struktur Kontrol (`COMP`) — Week 13–15, Modul 14

Perulangan di dalam perulangan, percabangan di dalam perulangan, dan sebaliknya. Soal pola (cetak bentuk) di sumber menampilkan satu baris per iterasi luar; `output` compiler selalu pindah baris, jadi **satu sel tercetak per baris**. Karena pemeriksaan membandingkan token, contoh `io` di bawah memakai tata letak asli dari sumber dan tetap lulus. Untuk tata letak yang sama persis di terminal, compiler perlu fitur cetak tanpa newline.

#### COMP-01 — Bilangan Ganjil sampai n
**Tingkat:** Mudah · **Sumber:** Modul 14, Contoh #1

**Masukan:** bilangan bulat `n`. **Keluaran:** semua bilangan ganjil dari 1 sampai `n`.

```io
< 3
1 3
```

```io
< 2
1
```

```io
< 10
1 3 5 7 9
```

```pseudo
program Ganjil1N
kamus
    n, j : integer
algoritma
    input(n)
    for j = 1 to n do
        if j mod 2 != 0 then
            output(j)
        endif
    endfor
endprogram
```

#### COMP-02 — Hitung Bilangan Ganjil
**Tingkat:** Mudah · **Sumber:** Modul 14, Latihan #1

**Masukan:** bilangan bulat positif `n`. **Keluaran:** `Terdapat k bilangan ganjil`, `k` banyaknya ganjil dari 1 sampai `n`. Pakai perulangan, bukan rumus.

```io
< 3
Terdapat 2 bilangan ganjil
```

```io
< 2
Terdapat 1 bilangan ganjil
```

```io
< 10
Terdapat 5 bilangan ganjil
```

```pseudo
program HitungGanjil
kamus
    n, j, k : integer
algoritma
    input(n)
    k = 0
    for j = 1 to n do
        if j mod 2 != 0 then
            k = k + 1
        endif
    endfor
    output("Terdapat", k, "bilangan ganjil")
endprogram
```

#### COMP-03 — Faktor Bilangan
**Tingkat:** Mudah · **Sumber:** Week 13–14, Contoh #1; Modul 14, Contoh #3

**Masukan:** bilangan bulat positif `x`. **Keluaran:** semua faktor `x` (bilangan yang habis membagi `x`), menaik.

```io
< 5
1 5
```

```io
< 24
1 2 3 4 6 8 12 24
```

```io
< 72
1 2 3 4 6 8 9 12 18 24 36 72
```

```pseudo
program Faktor
kamus
    x, j : integer
algoritma
    input(x)
    for j = 1 to x do
        if x mod j == 0 then
            output(j)
        endif
    endfor
endprogram
```

#### COMP-04 — Digit Terbesar
**Tingkat:** Sedang · **Sumber:** Week 13–14, Latihan #4

**Masukan:** bilangan bulat positif. **Keluaran:** digit terbesarnya.

```io
< 123
3
```

```io
< 32121123
3
```

```io
< 15978
9
```

```io
< 1000000
1
```

```pseudo
program DigitTerbesar
kamus
    n, d, terbesar : integer
algoritma
    input(n)
    terbesar = 0
    while n > 0 do
        d = n mod 10
        if d > terbesar then
            terbesar = d
        endif
        n = n div 10
    endwhile
    output(terbesar)
endprogram
```

#### COMP-05 — Cari Digit
**Tingkat:** Sedang · **Sumber:** Week 13–14, Latihan #5

**Masukan:** digit `x` dan bilangan bulat positif `n`. **Keluaran:** `true` jika `x` muncul sebagai salah satu digit `n`.

```io
< 2 123
true
```

```io
< 8 321478
true
```

```io
< 4 159
false
```

```io
< 5 1000000
false
```

```pseudo
program CariDigit
kamus
    x, n : integer
    ketemu : boolean
algoritma
    input(x, n)
    ketemu = false
    while n > 0 do
        if n mod 10 == x then
            ketemu = true
        endif
        n = n div 10
    endwhile
    output(ketemu)
endprogram
```

#### COMP-06 — Banyak Digit Genap
**Tingkat:** Sedang · **Sumber:** Week 13–14, Contoh #2

Hitung digit genap tidak nol (contoh `1000000` hasilnya `0`, jadi digit `0` tidak dihitung). **Masukan:** bilangan bulat positif. **Keluaran:** banyaknya digit genap bukan nol.

```io
< 123
1
```

```io
< 32121
2
```

```io
< 81347232
4
```

```io
< 1000000
0
```

```pseudo
program DigitGenap
kamus
    num, d, counter : integer
algoritma
    input(num)
    counter = 0
    while num > 0 do
        d = num mod 10
        if d mod 2 == 0 and d != 0 then
            counter = counter + 1
        endif
        num = num div 10
    endwhile
    output(counter)
endprogram
```

#### COMP-07 — Bilangan Prima
**Tingkat:** Sedang · **Sumber:** Week 13–14, Latihan #1; Modul 14, Latihan #2

Prima: tepat dua faktor (1 dan dirinya). `1` bukan prima. **Masukan:** bilangan bulat positif. **Keluaran:** boolean (sumber modul memakai teks `prima` / `bukan prima`).

```io
< 1
false
```

```io
< 7
true
```

```io
< 24
false
```

```io
< 2
true
```

```io
< 19
true
```

```pseudo
program Prima
kamus
    x, j, faktor : integer
algoritma
    input(x)
    faktor = 0
    for j = 1 to x do
        if x mod j == 0 then
            faktor = faktor + 1
        endif
    endfor
    output(faktor == 2)
endprogram
```

#### COMP-08 — Pola Angka (Baris Sama)
**Tingkat:** Sedang · **Sumber:** Week 13–14, Contoh #3

**Masukan:** bilangan bulat positif `n`. **Keluaran:** `n` baris; baris ke-`j` berisi angka `j` sebanyak `n` kali. Loop dalam mencetak satu baris, loop luar mengulang baris.

```io
< 1
1
```

```io
< 4
1 1 1 1
2 2 2 2
3 3 3 3
4 4 4 4
```

```pseudo
program PolaAngka
kamus
    n, j, k : integer
algoritma
    input(n)
    for j = 1 to n do
        for k = 1 to n do
            output(j, " ")
        endfor
        { pindah baris di sini pada compiler yang punya cetak tanpa newline }
    endfor
endprogram
```

#### COMP-09 — Pola Bilangan A (Baris 1..n)
**Tingkat:** Sedang · **Sumber:** Week 13–14, Latihan #8

**Masukan:** `n`. **Keluaran:** `n` baris, tiap baris `1 2 ... n`.

```io
< 1
1
```

```io
< 3
1 2 3
1 2 3
1 2 3
```

```pseudo
program PolaA
kamus
    n, baris, kolom : integer
algoritma
    input(n)
    for baris = 1 to n do
        for kolom = 1 to n do
            output(kolom, " ")
        endfor
        { pindah baris }
    endfor
endprogram
```

#### COMP-10 — Modus dari Nol dan x
**Tingkat:** Sedang · **Sumber:** Week 15, Soal #7

**Masukan:** sepuluh bilangan bulat. Yang pertama adalah `x`; sembilan berikutnya masing-masing `0` atau `x`. **Keluaran:** `Modus = 0` atau `Modus = x` (nilai yang paling sering muncul).

```io
< 1 1 1 1 1 1 1 1 0 0
Modus = 1
```

```io
< 5 0 5 5 0 0 0 5 0 5
Modus = 0
```

```pseudo
program Modus
kamus
    x, bil, i, cacahX, cacahNol : integer
algoritma
    input(x)
    cacahX = 0
    cacahNol = 0
    for i = 1 to 9 do
        input(bil)
        if bil == x then
            cacahX = cacahX + 1
        else
            cacahNol = cacahNol + 1
        endif
    endfor
    if cacahX > cacahNol then
        output("Modus =", x)
    else
        output("Modus =", 0)
    endif
endprogram
```

#### COMP-11 — Median dari Nol dan y
**Tingkat:** Sedang · **Sumber:** Week 15, Soal #10 (contoh sebagian sendiri)

Sembilan bilangan, masing-masing `0` atau `y`, belum terurut. Setelah diurutkan, median adalah bilangan ke-5. **Masukan:** `y`, lalu sembilan bilangan. **Keluaran:** `Median bernilai 0` atau `Median bernilai y`.

Median = `y` bila jumlah `y` paling sedikit 5; selain itu `0`. Jadi cukup hitung jumlah total dan bandingkan dengan `5 × y`.

```io
< 5
< 0 5 0 5 0 5 0 5 0
Median bernilai 0
```

```io
< 10
< 10 10 10 10 10 10 10 10 10
Median bernilai 10
```

```io
< 2
< 0 2 2 0 2 2 0 2 2
Median bernilai 2
```

```pseudo
program Median
kamus
    y, bil, i, total : integer
algoritma
    input(y)
    total = 0
    for i = 1 to 9 do
        input(bil)
        total = total + bil
    endfor
    if total >= 5 * y then
        output("Median bernilai", y)
    else
        output("Median bernilai", 0)
    endif
endprogram
```

#### COMP-12 — Pola Bilangan B (Persegi Berongga)
**Tingkat:** Sulit · **Sumber:** Week 13–14, Latihan #9

**Masukan:** `n`. **Keluaran:** persegi `n × n`. Baris pertama berisi `1` sebanyak `n`; baris terakhir berisi `n` sebanyak `n`; baris tengah ke-`j` berisi `j` di kolom pertama dan terakhir, sisanya kosong. Satu sel dicetak jika baris pertama atau terakhir, atau kolom pertama atau terakhir.

```io
< 1
1
```

```io
< 4
1 1 1 1
2     2
3     3
4 4 4 4
```

```pseudo
program PolaB
kamus
    n, baris, kolom : integer
algoritma
    input(n)
    for baris = 1 to n do
        for kolom = 1 to n do
            if baris == 1 or baris == n or kolom == 1 or kolom == n then
                output(baris, " ")
            else
                output(" ", " ")
            endif
        endfor
        { pindah baris }
    endfor
endprogram
```

#### COMP-13 — Pola Bilangan X
**Tingkat:** Sulit · **Sumber:** Week 13–14, Latihan #10 dan Modul 15, Contoh #5

**Masukan:** bilangan bulat ganjil `n`. **Keluaran:** huruf `X` dari angka: baris `j` mencetak `j` di kolom `j` dan kolom `n + 1 − j`, sisanya kosong. Sel tengah (`j = n + 1 − j`) hanya sekali.

```io
< 1
1
```

```io
< 5
1       1
  2   2
    3
  4   4
5       5
```

```pseudo
program PolaX
kamus
    n, baris, kolom : integer
algoritma
    input(n)
    for baris = 1 to n do
        for kolom = 1 to n do
            if kolom == baris or kolom + baris == n + 1 then
                output(baris, " ")
            else
                output(" ", " ")
            endif
        endfor
        { pindah baris }
    endfor
endprogram
```

#### COMP-14 — Desimal ke Biner
**Tingkat:** Sulit · **Sumber:** Week 13–14, Latihan #2

**Masukan:** bilangan bulat positif. **Keluaran:** representasi biner, bit paling kiri (paling berarti) lebih dulu. Contoh `159 → 10011111`, `1000000 → 11110100001001000000` (20 bit, lebih dari batas integer 64-bit jika disimpan sebagai angka desimal, jadi cetak bit satu per satu). Compiler mencetak satu bit per baris, sumber mencetaknya berurutan di satu baris.

Peringatan: slide menulis `159 → 10011100`, tetapi itu nilai `156`. Yang benar `159 = 128 + 16 + 8 + 4 + 2 + 1 = 10011111`.

Idenya: cari pangkat 2 terbesar `p ≤ n`, lalu untuk tiap `p` dari besar ke kecil cetak `n div p`, ganti `n` dengan `n mod p`, bagi `p` dengan 2.

```io
< 1
1
```

```io
< 7
1 1 1
```

```io
< 159
1 0 0 1 1 1 1 1
```

```io
< 1000000
1 1 1 1 0 1 0 0 0 0 1 0 0 1 0 0 0 0 0 0
```

```pseudo
program Biner
kamus
    n, p : integer
algoritma
    input(n)
    p = 1
    while p * 2 <= n do
        p = p * 2
    endwhile
    while p >= 1 do
        output(n div p)
        n = n mod p
        p = p div 2
    endwhile
endprogram
```

#### COMP-15 — Pita Bunga
**Tingkat:** Sedang · **Sumber:** Modul 14, Latihan #4 (bagian pertama)

Sebuah "pita" adalah string berisi nama bunga dipisahkan ` - `. **Masukan:** `N`, lalu `N` nama bunga (satu kata). **Keluaran:** `Pita:` dan isi pita (tiap nama diikuti ` - `). Untuk `N = 0` pita kosong. Versi dengan penanda `SELESAI` ada di `SEQ-09`.

```io
< 3
< Kertas
< Mawar
< Tulip
Pita: Kertas - Mawar - Tulip -
```

```io
< 0
Pita:
```

```pseudo
program PitaBunga
kamus
    n, i : integer
    nama, pita : string
algoritma
    input(n)
    pita = ""
    for i = 1 to n do
        input(nama)
        pita = pita + nama + " - "
    endfor
    output("Pita:", pita)
endprogram
```

---

# 9. Skema Pemrosesan Sekuensial (`SEQ`) — Week 13–14 dan Modul 16

Data diproses satu per satu dari masukan. Empat pola dari modul 16:

1. **Tanpa marker**: banyak data diketahui lebih dulu (`n`), baca dan proses `n` kali.
2. **Dengan marker**: data berakhir pada nilai khusus (marker). `input` pertama sebelum loop, `input` berikutnya di akhir badan loop, marker tidak diproses.
3. **Kasus kosong**: data pertama langsung marker. Tangani dengan `if` sebelum loop.
4. **Elemen pertama diproses khusus**: untuk maksimum/minimum, inisialisasi dengan data pertama, bukan dengan "bilangan sangat kecil", sehingga benar untuk semua rentang nilai (termasuk semuanya negatif).

#### SEQ-01 — Daun Terlebar
**Tingkat:** Mudah · **Sumber:** Week 13–14, Latihan #3

**Masukan:** `n` daun (n ≥ 1), lalu `n` lebar. **Keluaran:** lebar terbesar. Inisialisasi maksimum dengan data pertama.

```io
< 3 2 5 2
5
```

```io
< 1 10
10
```

```io
< 5 9 5 8 30 1
30
```

```io
< 10 11 32 53 64 85 96 57 38 29 80
96
```

```pseudo
program DaunTerlebar
kamus
    n, i, lebar, terlebar : integer
algoritma
    input(n)
    input(terlebar)
    for i = 2 to n do
        input(lebar)
        if lebar > terlebar then
            terlebar = lebar
        endif
    endfor
    output(terlebar)
endprogram
```

#### SEQ-02 — Rerata dengan Marker 9999
**Tingkat:** Mudah · **Sumber:** Modul 16, Latihan #1

**Masukan:** bilangan real berakhir `9999` (marker, tidak ikut dihitung). **Keluaran:** rerata, atau `tidak ada data` jika langsung marker.

```io tol=0.000001
< 10 20 30 9999
20
```

```io
< 9999
tidak ada data
```

```io tol=0.000001
< 1.5 2.5 9999
2
```

```pseudo
program Rerata
kamus
    x, total : real
    cacah : integer
algoritma
    input(x)
    total = 0
    cacah = 0
    while x != 9999 do
        total = total + x
        cacah = cacah + 1
        input(x)
    endwhile
    if cacah == 0 then
        output("tidak ada data")
    else
        output(total / cacah)
    endif
endprogram
```

#### SEQ-03 — Gerbang Tol Buahbatu
**Tingkat:** Sedang · **Sumber:** Week 13–14, Latihan #6

Kendaraan tipe `A`, `B`, `C`. **Masukan:** karakter dipisah spasi; berakhir pada karakter selain `A`, `B`, `C`. **Keluaran:** tiga baris `Tipe A = n`, `Tipe B = n`, `Tipe C = n`.

```io
< A A A C A B B A B C A A E
Tipe A = 7
Tipe B = 3
Tipe C = 2
```

```io
< E
Tipe A = 0
Tipe B = 0
Tipe C = 0
```

```pseudo
program GerbangTol
kamus
    c : char
    a, b, d : integer
algoritma
    a = 0
    b = 0
    d = 0
    input(c)
    while c == 'A' or c == 'B' or c == 'C' do
        if c == 'A' then
            a = a + 1
        else if c == 'B' then
            b = b + 1
        else
            d = d + 1
        endif
        input(c)
    endwhile
    output("Tipe A =", a)
    output("Tipe B =", b)
    output("Tipe C =", d)
endprogram
```

#### SEQ-04 — Sensor Temperatur
**Tingkat:** Sulit · **Sumber:** Week 13–14, Latihan #7

**Masukan:** temperatur bulat; berakhir saat muncul `0` **dua kali berturut-turut**. **Keluaran:** tertinggi, terendah, rata-rata. Nol terakhir (yang kedua dari pasangan penutup) tidak ikut dihitung, nol pertama dari pasangan tetap ikut.

```io tol=0.000001
< 2 5 9 0 3 -2 4 0 0
9 -2 2.625
```

```io tol=0.000001
< 5 0 0
5 0 2.5
```

Simpan nilai sebelumnya (`sebelum`) dan mulai dengan nilai bukan nol agar nol pertama tidak dianggap penutup. Elemen pertama menentukan maksimum dan minimum awal.

```pseudo
program Sensor
kamus
    x, sebelum, cacah, total, tertinggi, terendah : integer
algoritma
    input(x)
    sebelum = 1
    cacah = 0
    total = 0
    tertinggi = 0
    terendah = 0
    while not (x == 0 and sebelum == 0) do
        if cacah == 0 then
            tertinggi = x
            terendah = x
        else
            if x > tertinggi then
                tertinggi = x
            endif
            if x < terendah then
                terendah = x
            endif
        endif
        cacah = cacah + 1
        total = total + x
        sebelum = x
        input(x)
    endwhile
    output(tertinggi, terendah, total / cacah)
endprogram
```

#### SEQ-05 — Maksimum dengan Marker dan Kasus Kosong
**Tingkat:** Sedang · **Sumber:** Modul 16, bagian 16.4–16.5

**Masukan:** bilangan bulat berakhir `9999`. **Keluaran:** nilai terbesar, atau `tidak ada data` jika tidak ada data. Memakai "elemen pertama diproses khusus", jadi benar juga untuk data yang semuanya negatif.

```io
< 3 -5 12 7 9999
12
```

```io
< 9999
tidak ada data
```

```io
< -4 -9 -1 9999
-1
```

```pseudo
program MaksMarker
kamus
    x, maks : integer
algoritma
    input(x)
    if x == 9999 then
        output("tidak ada data")
    else
        maks = x
        input(x)
        while x != 9999 do
            if x > maks then
                maks = x
            endif
            input(x)
        endwhile
        output(maks)
    endif
endprogram
```

#### SEQ-06 — Hitung Kemunculan "go"
**Tingkat:** Sedang · **Sumber:** Modul 15, Contoh #3

Hitung berapa kali `go` (huruf kecil) muncul berurutan. **Masukan:** karakter dipisah spasi, berakhir `.` (di sumber karakter ditulis rapat; compiler membaca per token, jadi dipisah spasi). **Keluaran:** jumlah kemunculan.

```io
< I n i g o l a n g .
1
```

```io
< G i l i n g g i l i n g .
0
```

```io
< I n i g o l a n g g o l a n g g o .
3
```

Penanda `lihatG` menyimpan apakah karakter sebelumnya adalah `g`.

```pseudo
program HitungGo
kamus
    c : char
    lihatG : boolean
    cacah : integer
algoritma
    cacah = 0
    lihatG = false
    input(c)
    while c != '.' do
        if lihatG and c == 'o' then
            cacah = cacah + 1
        endif
        lihatG = c == 'g'
        input(c)
    endwhile
    output(cacah)
endprogram
```

#### SEQ-07 — Deret Aritmatika
**Tingkat:** Sulit · **Sumber:** Modul 15, Contoh #4 (contoh disesuaikan)

**Masukan:** `n`, lalu `n` bilangan bulat. **Keluaran:** `Deret tidak valid` jika `n < 3`; `Jumlah total: S` jika selisih antar suku tetap; selain itu `Bukan deret aritmatika`. Semua `n` bilangan harus dibaca.

Catatan: kode jawaban di modul tidak pernah mengisi `selisih` dan tidak menambah `total` dalam loop (bug). Solusi di bawah sudah diperbaiki.

```io
< 2
< 7 14
Deret tidak valid
```

```io
< 5
< 2 4 6 8 10
Jumlah total: 30
```

```io
< 4
< 1 3 5 8
Bukan deret aritmatika
```

```io
< 3
< 9 6 3
Jumlah total: 18
```

```pseudo
program DeretAritmatika
kamus
    n, i, x, sebelum, selisih, total : integer
    sama : boolean
algoritma
    input(n)
    total = 0
    sama = true
    selisih = 0
    sebelum = 0
    for i = 1 to n do
        input(x)
        total = total + x
        if i == 2 then
            selisih = x - sebelum
        else if i > 2 and x - sebelum != selisih then
            sama = false
        endif
        sebelum = x
    endfor
    if n < 3 then
        output("Deret tidak valid")
    else if sama then
        output("Jumlah total:", total)
    else
        output("Bukan deret aritmatika")
    endif
endprogram
```

#### SEQ-08 — Pencarian String dalam Kumpulan
**Tingkat:** Sulit · **Sumber:** Modul 16, Latihan #2

**Masukan:** string `x`, bilangan `n`, lalu `n` string. **Keluaran:** empat nilai berurutan: (a) apakah `x` ada (boolean), (b) posisi pertama ditemukan (0 jika tidak ada), (c) berapa kali `x` muncul, (d) apakah ada sedikitnya dua `x` (boolean).

```io
< go 5
< java go c go py
true 2 2 true
```

```io
< x 3
< a b c
false 0 0 false
```

```io
< a 4
< a b c d
true 1 1 false
```

```pseudo
program CariString
kamus
    x, s : string
    n, i, posisi, cacah : integer
algoritma
    input(x, n)
    posisi = 0
    cacah = 0
    for i = 1 to n do
        input(s)
        if s == x then
            cacah = cacah + 1
            if posisi == 0 then
                posisi = i
            endif
        endif
    endfor
    output(cacah > 0, posisi, cacah, cacah >= 2)
endprogram
```

#### SEQ-09 — Pita Bunga dengan Penanda SELESAI
**Tingkat:** Sedang · **Sumber:** Modul 14, Latihan #4 (bagian kedua)

**Masukan:** nama bunga berulang, berakhir `SELESAI`. **Keluaran:** `Pita:` dan isinya, lalu `Bunga: k`.

```io
< Kertas
< Mawar
< Tulip
< SELESAI
Pita: Kertas - Mawar - Tulip -
Bunga: 3
```

```io
< SELESAI
Pita:
Bunga: 0
```

```pseudo
program PitaSelesai
kamus
    nama, pita : string
    cacah : integer
algoritma
    pita = ""
    cacah = 0
    input(nama)
    while nama != "SELESAI" do
        pita = pita + nama + " - "
        cacah = cacah + 1
        input(nama)
    endwhile
    output("Pita:", pita)
    output("Bunga:", cacah)
endprogram
```

---

## Soal yang tidak dimasukkan

| Soal | Sumber | Alasan |
| :--- | :--- | :--- |
| Fungsi F(x, y) | Week 2, Latihan #3 | Rumus ada di gambar slide, tidak ada di teks. Contoh: `2 2 → 27.045454545454547`. |
| Determinan, Bola, AND, Sum Ganjil | Week 7, Soal #4–#7 | Slide hanya berisi judul dan gambar contoh, teks soal tidak ada. |
| Pola aritmatika (ganjil/genap/kelipatan 5/10) | Modul 11, Latihan #3 | Aturan prioritas tidak konsisten di contoh (`5` dikategorikan Ganjil padahal kelipatan 5, tetapi `25` dikategorikan Kelipatan 5). |
| Pembulatan ke atas dengan penjumlahan 0.1 | Modul 13, Latihan #2 | Deskripsi ambigu, dan compiler belum punya konversi `real → integer`. |
| Pak Andi (motor oleng) | Modul 14, Latihan #5 | Ketentuan berhenti bertabrakan antara bagian 1 dan 2; tidak bisa dibuat contoh yang pasti. |
| Curah hujan dan topping pizza (Monte Carlo) | Modul 16, Latihan #3 dan #5 | Butuh `rand.Float64()` yang belum ada di compiler. Hasilnya acak, tidak ada keluaran tetap. |
| Selisih dua suku Leibniz sampai ≤ 0.00001 | Modul 16, Latihan #4 (bagian kedua) | Sumber tidak menjelaskan suku mana yang dibandingkan secara jelas. |
| Nilai tukar tampilan interaktif dengan prompt | Modul 10, 11 | Sesi bergaya `Bilangan: 12` dengan teks prompt; di sini diubah ke masukan/keluaran polos. |
