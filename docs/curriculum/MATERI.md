# Materi Alpro 1 (CAK1BAB3) — Telkom University

Ringkasan pelajaran dari slide Week 00–16 dan Modul Praktikum 2026/2027. Soal latihan per topik ada di [`SOAL-LATIHAN.md`](SOAL-LATIHAN.md); kode topik (`NUM`, `FOR`, `IF`, ...) merujuk ke sana.

Dokumen ini meringkas dan menata ulang isi slide, bukan menyalinnya kata demi kata. Bagian bertanda **Catatan compiler** menunjukkan apakah Pseudocode Compiler proyek ini sudah mendukung notasi tersebut (diperiksa dengan menjalankan program).

## Daftar isi

1. [Tentang mata kuliah](#1-tentang-mata-kuliah)
2. [Komputer, pemrograman, algoritma (Week 1)](#2-komputer-pemrograman-algoritma-week-1)
3. [Notasi pseudocode, variabel, tipe data, I/O (Week 1)](#3-notasi-pseudocode-variabel-tipe-data-io-week-1)
4. [Tipe data numerik dan character (Week 2)](#4-tipe-data-numerik-dan-character-week-2)
5. [Boolean dan string (Week 3)](#5-boolean-dan-string-week-3)
6. [Tipe bentukan dan konstanta (Week 4)](#6-tipe-bentukan-dan-konstanta-week-4)
7. [Perulangan dan for-loop (Week 5–6)](#7-perulangan-dan-for-loop-week-56)
8. [Percabangan (Week 9–10, Modul 11)](#8-percabangan-week-910-modul-11)
9. [Perulangan berdasarkan kondisi (Week 11–12)](#9-perulangan-berdasarkan-kondisi-week-1112)
10. [Komposisi struktur kontrol (Week 13–14)](#10-komposisi-struktur-kontrol-week-1314)
11. [Skema pemrosesan sekuensial (Modul 16)](#11-skema-pemrosesan-sekuensial-modul-16)
12. [Aturan penulisan program](#12-aturan-penulisan-program)
13. [Pemetaan notasi: pseudocode, Go, compiler proyek](#13-pemetaan-notasi-pseudocode-go-compiler-proyek)
14. [Peta pekan ke topik soal](#14-peta-pekan-ke-topik-soal)
15. [Kesalahan umum](#15-kesalahan-umum)

---

## 1. Tentang mata kuliah

| Item | Isi |
| :--- | :--- |
| Kode dan nama | CAK1BAB3 Algoritma dan Pemrograman 1 |
| Beban | 3 SKS: 2 SKS teori + 1 SKS praktikum |
| Tingkat | 1, kelompok keahlian Software Engineering and Algorithm (SEAL) |
| Batas lulus | D (sebaiknya tidak kurang dari C) |
| Cakupan | tipe data dan operasinya, proses sekuensial, perulangan, percabangan, dan komposisinya untuk menyelesaikan masalah komputasi |
| Kelas teori | notasi **pseudocode**; 100 menit per pekan; kuis, tugas, ujian tulis |
| Praktikum | bahasa **Go**; 3 jam (tugas pendahuluan, tugas terbimbing, tugas mandiri); ujian praktikum |
| Buku utama | *Pengenalan Algoritma Pemrograman dalam Bahasa Go dan Python* (Yunanto, Bunyamin, Al Faraby; Tel-U Press, 2023) |
| Buku pendukung | Diktat Algoritma Pemrograman Prosedural (Inggriani Liem, ITB, 1999); *Algoritma dan Pemrograman* (Munir dan Lidya, 2016); *Learning Go Programming* (Agarwal, 2021) |

Ujian tulis pertama (Week 8) mencakup Week 1–7. Ujian tulis kedua (Week 16) mencakup Week 9–15.

Praktikum mengikuti urutan modul: 1 Running Modul, 2–4 I/O tipe data dan variabel, 5–6 for-loop, 7 asesmen praktikum 1, 9 if-then, 10 else-if, 11 switch-case, 12 while-loop, 13 repeat-until, 14 komposisi, 15 asesmen praktikum 2, 16 skema pemrosesan sekuensial (pengayaan).

## 2. Komputer, pemrograman, algoritma (Week 1)

**Model komputer** terdiri dari piranti input (menerima data), memori/RAM (menyimpan data dan hasil proses), prosesor (mengeksekusi instruksi), piranti output (menampilkan hasil). **Program** adalah kumpulan instruksi yang memakai sumber daya komputer untuk tugas tertentu.

**Pemrograman** adalah proses membangun program. **Bahasa pemrograman** adalah media berkomunikasi dengan komputer: *lexis* (kosakata) + *syntax* (aturan) untuk membentuk *instruction* yang valid.

> Belajar pemrograman ≠ belajar bahasa pemrograman. Belajar memprogram berarti belajar strategi pemecahan masalah dan menuangkannya dalam notasi yang disepakati (pemahaman, analisis, sintesis). Belajar bahasa pemrograman berarti belajar memakai tata bahasa dan instruksi sebuah bahasa (keterampilan).

**Algoritma**: urutan instruksi yang jika diikuti mencapai tujuan tertentu atau menyelesaikan masalah. Sifat:

- Punya nama yang sesuai.
- Setiap instruksi berupa instruksi dasar yang langsung dipahami pelaksana, atau algoritma bernama yang sudah didefinisikan.
- Selalu menghasilkan **efek neto**: beda antara status akhir dan status awal.
- Dieksekusi **sekuensial** dari instruksi pertama sampai terakhir.

Contoh dari slide, semuanya memakai bola dalam kotak:

- *Tukar isi dua kotak* memerlukan kotak ketiga sebagai tempat sementara.
- *Pindahkan 100 bola*: "Ulangi 100 kali: ambil bola dari kotak hitam, masukkan ke kotak oranye" jauh lebih baik daripada menulis 100 instruksi. Ini **perulangan** (jumlah iterasi diketahui).
- "Ulangi sampai kotak hitam kosong ..." adalah **perulangan berdasarkan kondisi**.
- "Bergantung warna bola: jika kuning ..., jika merah ..., jika biru ..." adalah **percabangan**.

Soal latihan: `ALG-01` s.d. `ALG-05`.

## 3. Notasi pseudocode, variabel, tipe data, I/O (Week 1)

**Algoritma ≠ kode program.** *Pseudocode* adalah notasi yang disepakati untuk menulis algoritma agar mudah dibaca, dipahami, dan diimplementasikan menjadi kode program. Tiga bagian tulisan algoritma:

1. **Judul** (nama program)
2. **Kamus** (deklarasi variabel, konstanta, tipe)
3. **Algoritma** (instruksi)

```text
program Nama
kamus
    a, b : integer
algoritma
    input(a, b)
    output(a + b)
endprogram
```

**Komentar** tidak dianggap instruksi: `{ ... }` atau `/* ... */` di slide.

> **Catatan compiler:** komentar `//` dan `{ ... }` didukung. `/* ... */` **belum** didukung (menghasilkan kesalahan sintaks).

**Aturan nama**: harus interpretatif dan tidak menimbulkan kerancuan (`x-y` bisa dibaca "x minus y"). Nama adalah satu kesatuan leksikal: tidak boleh dipisah spasi. Nama variabel diawali huruf, boleh diikuti huruf, angka, atau garis bawah: `ketemu`, `found`, `rerata`, `mhs1`, `data_2`.

**Tipe data dasar**

| Tipe | Isi | Contoh |
| :--- | :--- | :--- |
| `integer` | bilangan bulat | `1`, `1234`, `-45` |
| `real` | bilangan berkoma | `3.14` |
| `boolean` | logika | `true`, `false` |
| `character` | satu simbol, dikodekan sebagai bilangan (ASCII) | `'a'` = 97 |
| `string` | teks | `"CII-1A3"` |

**Variabel** adalah lokasi di memori yang diberi nama. Aturan:

- Wajib **dideklarasikan** di kamus sebelum dipakai.
- Wajib **diinisialisasi** (diberi nilai) sebelum dibaca agar eksekusi dapat diprediksi. (Di Go, variabel tanpa nilai awal otomatis berisi nilai nol: `0`, `0.0`, `false`, `""`, karakter NUL.)
- Menyebut nama variabel mengambil **nilainya**. Awalan `&` mengambil **alamat** memorinya (dipakai oleh `Scan` di Go).

**Assignment** menyalin nilai ke variabel: `variabel = nilai` atau `variabel <- nilai`. Contoh: `data = 43`, `total = total + 37`.

**Swap** (tukar isi dua variabel) memakai satu variabel sementara:

```text
temp = a
a = b
b = temp
```

**Input/output**: `input(daftar variabel)` mengambil data dari piranti masukan ke memori. `output(daftar data)` mengirim data ke keluaran. Variasi kata kunci: `read`/`scan`, `print`/`write`.

```text
input(var_a, var_b, var_c)
output("Selamat Datang", var_a, "S1-IF", var_b, 3.14)
```

**Tracing** adalah menelusuri program baris demi baris sambil mencatat isi variabel (dan keluaran) di setiap langkah. Kemampuan tracing dipakai terus di ujian tulis.

Soal latihan: `NUM-01`, `NUM-11`, `NUM-12`.

## 4. Tipe data numerik dan character (Week 2)

### Integer

Representasi internal: bilangan bulat. Operasi: aritmatika, perbandingan, logika tingkat bit.

- Operator: `+ - * /` dan `mod`. Pembagian integer `div` mengabaikan pecahan: `71 div 21 = 3`. `71 mod 21 = 71 − 3×21 = 8`.
- Hubungan: `dividend = quotient × divisor + remainder`.
- **Overflow**: jika hasil melebihi bit yang tersedia, hanya sejumlah bit rendah yang diambil. Contoh slide (integer 8-bit): `71 × 21 = 1491 → 211`.
- **Basis bilangan**: `0100 0111₂ = 64 + 4 + 2 + 1 = 71`.
- **Geser bit**: `x << n` = `x × 2ⁿ`, `x >> n` = `x div 2ⁿ`. Contoh: `71 >> 2 = 17`. Dengan 8 bit, `71 << 2 = 284 → 28`.
- **Logika bit**: `&` (AND), `|` (OR), `^` (XOR). Contoh: `71 & 21 = 5`, `71 | 21 = 87`, `71 ^ 21 = 82`.

**Ekstraksi digit** (sangat sering muncul):

| Tujuan | Rumus | Contoh `X = 2357` |
| :--- | :--- | :--- |
| digit satuan | `X mod 10` | 7 |
| buang digit satuan | `X div 10` | 235 |
| digit ke-i dari kiri (4 digit) | `(X div 10^(4−i)) mod 10` | `(X div 100) mod 10 = 3` |

> **Catatan compiler:** `div`, `mod`, `<<`, `>>`, `&`, `|` didukung dan memakai integer 64-bit (jadi `71 << 2 = 284`). `^` berarti **pangkat**, bukan XOR. `div`/`mod` memotong ke arah nol seperti Go (`-7 div 2 = -3`, `-7 mod 2 = -1`).

### Real

Bilangan riil menyimpan pecahan. Representasi internal mengikuti standar IEEE-754: 1 bit tanda, bit eksponen (11 bit), mantisa (52 bit) untuk 64-bit. Setiap bilangan `x = ± a × 10ᵇ` dengan `a` pecahan, `b` bulat (mis. `365.26 = 0.36526 × 10³`). Operasi: `+ - * /`.

**Peringatan**: di banyak bahasa (termasuk Go), `/` pada dua integer menghasilkan integer. Untuk pembagian biasa, ubah salah satu operan menjadi real (`celcius * 9.0 / 5.0`). Di pseudocode slide, `/` berarti pembagian biasa.

> **Catatan compiler:** `/` **selalu** menghasilkan `real`; `div` dan `mod` hanya untuk `integer`. Integer boleh ditugaskan ke `real`, tetapi tidak sebaliknya.

### Character

Representasi internal: bilangan bulat, yaitu nomor urut karakter di tabel karakter (ASCII; UTF-16 sebagai penyempurnaan). Tidak ada operasi khusus karakter: ia diperlakukan sebagai integer. Saat input, karakter dibaca menjadi nilai integernya; saat output, integer ditampilkan sebagai karakternya.

Titik acuan ASCII yang berguna: `'0'..'9'` = 48..57, `'A'..'Z'` = 65..90, `'a'..'z'` = 97..122. Selisih huruf besar dan kecil = 32. Karena itu `'a' <= c and c <= 'z'` menguji huruf kecil.

> **Catatan compiler:** `char + 1` menghasilkan integer; tugaskan ke variabel `char` untuk menampilkannya sebagai karakter. Integer ditugaskan ke `char` menjadi karakter berkode itu.

Soal latihan: `NUM-02`..`NUM-26`.

## 5. Boolean dan string (Week 3)

### Boolean

Nilainya hanya `true` atau `false`. Dapat dibaca, ditulis, dan diproses. Operasi logika:

| Operasi | Notasi pseudocode | Notasi Go | Hasil `true` jika |
| :--- | :--- | :--- | :--- |
| a and b | `and` | `&&` | a dan b sama-sama `true` |
| a or b | `or` | `\|\|` | salah satu `true` |
| not a | `not` | `!` | a `false` |

Operasi perbandingan menghasilkan boolean: `==`, `!=` (atau `<>`), `>`, `<`, `>=`, `<=`. Kedua operan harus bertipe sama dan bukan boolean.

**Urutan operator** (tinggi ke rendah):

| No | Operator | Keterangan |
| :-: | :--- | :--- |
| 1 | `( )` | kurung |
| 2 | `^` | pangkat |
| 3 | `+`, `-` unary | tanda |
| 4 | `*`, `/`, `mod`, `div` | aritmatika biner |
| 5 | `+`, `-` | aritmatika biner |
| 6 | `<`, `<=`, `>`, `>=`, `==`, `!=` | perbandingan |
| 7 | `not` | |
| 8 | `and` | logika |
| 9 | `or` | |

Konsekuensi: `a or b and c` dibaca `a or (b and c)`. `-2 ^ 2` bernilai `-4`. `not a == b` dibaca `not (a == b)`.

**Hasil perbandingan dan logika sudah berupa boolean**: `status = bilangan >= 0` tidak perlu `if`. Soal cumlaude, kabisat, genap negatif, dan sejenisnya cukup satu ekspresi.

> **Catatan compiler:** urutan di atas sudah diuji dan sesuai (`-2 ^ 2 = -4`, `not 3 == 4` bernilai `true`). Compiler memisah tingkat relasional (`<`, `<=`, ...) dan kesamaan (`==`, `!=`, `<>`) seperti Go; perbedaan ini tidak berpengaruh pada soal-soal kurikulum.

### String

Untaian karakter diawali dan diakhiri `"` (petik dua). Karakter memakai petik tunggal: `'k'` karakter, `"k"` string.

- Konkatenasi: `"hello" + "world"` = `"helloworld"`
- Panjang: `len("hello")` = 5

> **Catatan compiler:** `+` hanya menggabungkan dua `string` (tidak bisa string + angka). `len(s)` didukung. `input` untuk `string` membaca satu token (berhenti di spasi).

Soal latihan: `BOOL-01`..`BOOL-11`.

## 6. Tipe bentukan dan konstanta (Week 4)

**Tipe bentukan** adalah tipe yang didefinisikan sendiri oleh pemrogram. Wajib mendeklarasikan variabel bertipe itu di kamus. Dua jenis:

**Alias**: memberi nama baru untuk tipe yang sudah ada agar lebih mudah dikenali.

```text
type bilangan : integer
type desimal : real
```

**Struktur / record**: mengelompokkan beberapa variabel (*field*) yang berelasi menjadi satu kesatuan. Tipe field boleh tipe dasar atau tipe bentukan lain. Contoh: tipe Waktu (jam, menit, detik), Orang (nama, gender, alamat), Buku (judul, penulis, tahun terbit, penerbit).

```text
type date <
    tanggal : integer
    bulan : string
    tahun : integer
>
tgl : date
```

- `date` adalah **tipe**, bukan variabel. `tgl` adalah **variabel** bertipe `date`.
- Akses field dengan titik: `tgl.tanggal` (integer), `tgl.bulan` (string), `tgl.tahun` (integer).
- Operasi pada field mengikuti tipe field-nya.

**Konstanta** adalah nama untuk nilai yang **tidak bisa diubah** selama program berjalan, berbeda dengan variabel. Dipakai seperti variabel, tetapi tidak boleh di-assign ulang.

```text
constant PI : real = 3.14
```

Dalam contoh slide, mencoba mengubah `PI` menjadi 1000 tidak berpengaruh pada keluaran (`314 3.14`).

> **Catatan compiler:** alias (`type nama : tipe`), record (`type nama < ... >`), dan `constant nama : tipe = nilai` didukung. Mengubah konstanta ditolak oleh pemeriksa semantik sebelum program berjalan (lebih ketat dari slide).

Soal latihan: `REC-01`..`REC-07`.

## 7. Perulangan dan for-loop (Week 5–6)

Tugas utama komputer adalah mengulang instruksi tanpa jenuh dan tanpa salah. Satu atau lebih instruksi dieksekusi berulang kali.

**Syarat perulangan**:

- Harus **berhenti**. Perulangan yang tidak pernah berhenti adalah algoritma yang salah. (Proses yang lama berbeda dari proses yang tidak pernah berhenti.)
- Pemrogram harus tahu perulangan akan berhenti **sebelum** program dijalankan.

**Dua jenis perulangan**: berdasarkan **jumlah iterasi** (bagian ini) dan berdasarkan **kondisi** (bagian 9).

### For-loop

Dipakai bila jumlah iterasi diketahui di awal.

```text
for i = n to m do
    { aksi }
endfor
```

Padanan di Go:

```text
for i = n; i <= m; i++ {
    // aksi
}
```

Tiga komponen: **inisialisasi** (nilai awal variabel iterasi, integer), **kondisi** (selama apa loop jalan: `i <= m`), **update** (`i = i + 1`). Jika `n > m`, badan loop tidak dijalankan.

Pola yang sering dipakai:

- **Akumulator**: `total = 0` sebelum loop, `total = total + x` di dalam.
- **Baca `n` data**: `input(n)`, lalu `for i = 1 to n do input(x) ... endfor`.
- **Reset di loop bersarang**: variabel yang dihitung per baris harus dikembalikan ke nilai awal setiap iterasi luar.

> **Catatan compiler:** `for i = a to b do ... endfor`, juga `downto` dan `step k`. Slide hanya menunjukkan bentuk `to` dengan langkah +1; `downto`/`step` adalah tambahan compiler (lihat `FOR-03`).

Soal latihan: `FOR-01`..`FOR-20`.

## 8. Percabangan (Week 9–10, Modul 11)

Instruksi bersyarat: aksi dieksekusi hanya bila **kondisi** (ekspresi boolean) terpenuhi. Antara kondisi dan aksi ada hubungan berpasangan.

### If-then

```text
if kondisi then
    { aksi }
endif
```

### If-else

```text
if kondisi then
    { aksi 1 }
else
    { aksi 2 }
endif
```

Hanya salah satu aksi yang dieksekusi.

### Else-if (bertingkat)

```text
if kondisi1 then
    { aksi 1 }
else if kondisi2 then
    { aksi 2 }
else if kondisi3 then
    { aksi 3 }
else
    { aksi lain }
endif
```

- Pengecekan dari **atas ke bawah** sampai ada kondisi bernilai `true`; blok sesudahnya dilewati.
- Aksi pada `else` adalah *default*: dijalankan bila semua kondisi `false`.
- Bentuk ini sama dengan if-else yang bersarang di dalam `else`.

**Tracing contoh slide Week 10** (nomor baris di bawah):

```text
1  input(val)
2  if val >= 0 then
3      output("Positive")
4      if val mod 2 == 0 then
5          output("Even")
6      else
7          output("Odd")
8      endif
9  else
10     output("Number is")
11     output("Negative")
12 endif
13 output("Finish")
```

| `val` | Baris yang dieksekusi |
| :--- | :--- |
| 0 | 1-2-3-4-5-8-12-13 |
| 11 | 1-2-3-4-6-7-8-12-13 |
| -11 | 1-2-9-10-11-12-13 |

**Bukan `if` terpisah**: serangkaian `if` yang berdiri sendiri akan mengevaluasi semuanya, bukan berhenti di yang pertama benar. Contoh kesalahan yang diminta dicari di modul (Modul 10, Latihan #2) persis ini (`IF-19`).

### Switch-case (praktikum, Modul 11)

Alternatif `else-if` ketika pilihan ditentukan oleh **nilai** sebuah ekspresi (bukan boolean). Notasi:

```text
depend on ekspresi
    nilai_1:
        { aksi 1 }
    nilai_2:
        { aksi 2 }
    ...
end
```

Go: `switch ekspresi { case nilai_1: ... case nilai_2: ... default: ... }`. Di Go juga ada `switch { case kondisi_1: ... }` tanpa ekspresi sebagai pengganti `if-else if`. `default` mewakili aksi lain.

> **Catatan compiler:** `if / else if / else / endif` didukung. `elseif` (satu kata, dipakai di slide Week 10) **tidak** didukung: tulis `else if`. `depend on ... end` / `switch-case` **belum** didukung.

Soal latihan: `IF-01`..`IF-35`.

## 9. Perulangan berdasarkan kondisi (Week 11–12)

Dipakai bila jumlah iterasi **tidak diketahui** di awal dan bergantung pada perubahan nilai kondisi.

### While-loop

```text
while kondisi do
    { aksi }
endwhile
```

Aksi dieksekusi berulang **selama** kondisi `true`. Kondisi diperiksa **di awal**, jadi aksi bisa tidak dieksekusi sama sekali. Salah satu instruksi di aksi harus bisa membuat kondisi menjadi `false`. Di Go kata kunci `while` ditulis `for kondisi { ... }`.

### Repeat-until

```text
repeat
    { aksi }
until kondisi
```

Aksi dieksekusi berulang **sampai** kondisi `true`. Kondisi diperiksa **di akhir**, jadi aksi dieksekusi **minimal sekali**. Go tidak punya bentuk khusus; ditiru dengan `for` + variabel boolean.

### Kesimpulan slide

- Keduanya bisa dipakai untuk perulangan berdasarkan kondisi maupun iterasi.
- Kondisi `while` adalah **kondisi ulang**; kondisi `until` adalah **kondisi berhenti**.
- **Kondisi berhenti adalah negasi kondisi ulang**, jadi `while k` setara `repeat ... until not k` (kecuali perbedaan minimal-satu-kali).
- `while` bisa 0 kali; `repeat-until` minimal 1 kali.

Contoh perbandingan (cetak `1..N`):

| While-loop | Repeat-until |
| :--- | :--- |
| `iterasi = 0` | `iterasi = 0` |
| `while iterasi != N do` | `repeat` |
| `    iterasi = iterasi + 1` | `    iterasi = iterasi + 1` |
| `    output(iterasi)` | `    output(iterasi)` |
| `endwhile` | `until iterasi == N` |

**Pola membaca masukan di while-loop** (dengan marker atau syarat berhenti):

```text
input(x)
while syarat_lanjut(x) do
    { proses x }
    input(x)
endwhile
```

`input` pertama dilakukan di luar loop, `input` berikutnya di **akhir** badan loop, sehingga nilai yang menghentikan loop tidak ikut diproses.

> **Catatan compiler:** `while ... do ... endwhile` dan `repeat ... until kondisi` didukung.

Soal latihan: `LOOP-01`..`LOOP-19`.

## 10. Komposisi struktur kontrol (Week 13–14)

Aksi di dalam perulangan atau percabangan boleh berupa perulangan atau percabangan lain.

- **Percabangan di dalam perulangan**: mis. mencari faktor (`for j = 1 to x do if x mod j == 0 then ...`), mencari nilai terbesar.
- **Perulangan di dalam perulangan** (*nested loop*): perulangan dalam melengkapi satu "baris", perulangan luar mengulang baris. Dipakai untuk pola bentuk (`COMP-08`, `COMP-09`, `COMP-12`, `COMP-13`).
- **Digit loop**: `while x > 0 do d = x mod 10 ... x = x div 10 endwhile` untuk memproses digit dari kanan ke kiri (mencacah, menjumlahkan, mencari terbesar, mencari digit).

Cara merancang: tulis dulu **input, proses, output** dalam bahasa biasa (contoh slide: "kandidat faktor j dari 1 hingga x; jika j habis membagi x maka tampilkan j"), lalu tentukan struktur kontrol luar, baru isi dalamnya.

Soal latihan: `COMP-01`..`COMP-15`.

## 11. Skema pemrosesan sekuensial (Modul 16)

Pola umum membaca dan memproses rangkaian data satu per satu.

**1. Tanpa marker** (banyak data diketahui `n`):

```text
input(n)
i = 1
while i <= n do
    input(dat)
    { proses dat }
    i = i + 1
endwhile
```

**2. Dengan marker** (data terakhir adalah penanda, tidak diproses):

```text
input(dat)
while dat != MARKER do
    { proses dat }
    input(dat)
endwhile
```

**3. Kemungkinan data kosong** (data pertama langsung marker):

```text
input(dat)
if dat == MARKER then
    { kasus kosong }
else
    while dat != MARKER do
        { proses dat }
        input(dat)
    endwhile
endif
```

**4. Elemen pertama diproses khusus**: untuk maksimum/minimum jangan memulai dari "bilangan sangat kecil" karena sulit menentukan batasnya (temperatur bisa negatif). Mulai dari data pertama:

```text
input(dat)
if dat == MARKER then
    output("tidak ada data")
else
    max = dat
    input(dat)
    while dat != MARKER do
        if dat > max then
            max = dat
        endif
        input(dat)
    endwhile
    output("Data terbesar", max)
endif
```

Marker bisa nilai apa pun yang tidak mungkin menjadi data valid; biasanya diberikan di soal.

Soal latihan: `SEQ-01`..`SEQ-09`.

## 12. Aturan penulisan program

Aturan dari modul praktikum (bagian 1.4), berlaku juga untuk pseudocode:

1. **Rapi dan terstruktur.** Instruksi satu blok sejajar. Isi blok (while, if, for) masuk 4 spasi. Satu baris satu instruksi.
2. **Nama variabel bermakna**: `jumlah`, `rerata`, `terbesar`, `ketemu`, `mhs`. Nama satu huruf hanya untuk peran umum: `i, j, k` indeks/iterator; `t, temp` sementara; `n, m` jumlah data/ukuran; `u, v, w, x, y, z` nilai suatu data.
3. **Gaya penamaan konsisten**: `camelCase` (`nilaiTerkecil`), atau `snake_case` (`nilai_terkecil`). Konstanta `HURUF_BESAR` (`MAX_MHS`). Jangan diawali garis bawah.
4. **Satu pintu masuk, satu pintu keluar.** Loop keluar hanya dari kondisinya (while: dari `while`, repeat-until: dari `until`). Tidak ada `break` di tengah, tidak ada `continue`. Percabangan berakhir di `endif`/`endcase`. Tidak ada `fallthrough`.
5. **Tidak ada instruksi paralel/konkuren**, termasuk assignment paralel (`a, b = b, a`). Tukar nilai dengan variabel sementara.
6. **Tipe data tepat guna**: jangan pakai `integer` 0/1 sebagai status (pakai `boolean`); jangan pakai `real` bila tidak pernah ada pecahan (pakai `integer`).
7. **Hindari ekspresi berlebihan**:

| Kurang tepat | Lebih tepat |
| :--- | :--- |
| `if found == true then` | `if found then` |
| `if found != false then` | `if found then` |
| `if found == false then` | `if not found then` |
| `if k then abc = true else abc = false endif` | `abc = k` |
| `abc = def * 1`, `abc = def - 0`, `abc = def * -1` | `abc = def`, `abc = def`, `abc = -def` |

8. **Debugging**: boleh menambah `output` untuk memeriksa isi variabel, tetapi hapus semuanya sebelum submisi. Pastikan format keluaran sesuai soal dan `input` membaca tepat sebanyak yang diminta.
9. **Etika**: kerja mandiri tidak boleh menyalin hasil orang lain, sebagian atau seluruhnya, apa adanya atau dimodifikasi.

## 13. Pemetaan notasi: pseudocode, Go, compiler proyek

| Konsep | Pseudocode slide | Go | Compiler proyek |
| :--- | :--- | :--- | :--- |
| Kerangka | `program` / `kamus` / `algoritma` / `endprogram` | `package main`, `import "fmt"`, `func main()` | sama dengan slide (kata kunci huruf kecil) |
| Deklarasi | `a : integer` | `var a int` | `a : integer` |
| Assignment | `a = 5` atau `a <- 5` | `a = 5` | `a = 5`, `a <- 5` (dan `←`) |
| Input | `input(a, b)` | `fmt.Scan(&a, &b)` | `input(a, b)` (per token, dipisah spasi) |
| Output | `output(a, "x")` | `fmt.Println(a, "x")` | `output(a, "x")` (spasi antar argumen, selalu newline) |
| Komentar | `{ ... }`, `/* ... */` | `//`, `/* */` | `//`, `{ ... }` (tanpa `/* */`) |
| Konstanta | `constant PI : real = 3.14` | `const PI = 3.14` | sama dengan slide |
| Record | `type t < a : integer ... >` | `type t struct { ... }` | sama dengan slide |
| Alias | `type bilangan : integer` | `type bilangan int` | sama dengan slide |
| Pembagian bulat / sisa | `div`, `mod` | `/` (pada integer), `%` | `div`, `mod` |
| Pembagian biasa | `/` | `/` pada float | `/` (selalu real) |
| Logika | `and`, `or`, `not` | `&&`, `\|\|`, `!` | `and`, `or`, `not` |
| Pembanding | `==`, `!=` atau `<>`, `<`, `<=`, `>`, `>=` | sama | sama |
| For | `for i = a to b do ... endfor` | `for i = a; i <= b; i++ { }` | sama; ada juga `downto`, `step` |
| While | `while k do ... endwhile` | `for k { }` | sama dengan slide |
| Repeat-until | `repeat ... until k` | `for sel := false; !sel; { ... }` | sama dengan slide |
| If | `if ... then ... else ... endif` | `if ... { } else { }` | sama dengan slide |
| Else-if | `elseif` (slide W10) atau `else if` | `else if` | **hanya** `else if` |
| Switch | `depend on ... end` | `switch ... { case ... }` | belum ada |
| Gabung string | `+` | `+` | `+` (hanya string + string) |
| Panjang string | `len(s)` | `len(s)` | `len(s)` |
| Bit | `<<`, `>>`, `&`, `\|`, `^` (XOR) | sama | `<<`, `>>`, `&`, `\|` (`^` = pangkat) |
| Pangkat | `^` (tabel precedence) | `math.Pow` | `^` |

### Ringkas Go untuk praktikum

- `fmt.Print(a, b)` tanpa spasi tambahan dan tanpa newline, `fmt.Println(a, b)` dengan spasi dan newline, `fmt.Printf("%v %d %c %.2f\n", ...)` berformat.
- `fmt.Scan(&a, &b)` membaca token (spasi/newline sama saja). `fmt.Scanln` berhenti di akhir baris. `fmt.Scanf("%c", &c)` membaca satu karakter.
- Casting: `int(3.9)` = 3, `float64(n)`. Antar string dan integer: paket `strconv` (`Atoi`, `Itoa`).
- Tipe: `int`, `float64`, `bool`, `string`, `byte`/`rune` (karakter).
- Operator `%` untuk sisa pembagian; `/` pada dua `int` adalah pembagian bulat.
- Perintah: `go build file.go`, `go fmt`, `go clean`.

## 14. Peta pekan ke topik soal

| Pekan | Materi | Topik soal |
| :---: | :--- | :--- |
| 0 | Pengenalan mata kuliah | — |
| 1 | Komputer, algoritma, notasi, variabel, I/O | `ALG`, `NUM-01`, `NUM-11` |
| 2 | Integer, real, character | `NUM` |
| 3 | Boolean, string | `BOOL` |
| 4 | Tipe bentukan, konstanta | `REC` |
| 5–6 | Perulangan (for-loop) | `FOR` |
| 7 | Latihan soal sub-CLO-03-2-1 | `NUM-18`..`NUM-22`, `FOR` |
| 8 | Ujian tulis (Week 1–7) | semua di atas |
| 9 | If-then, if-else | `IF-01`..`IF-14` |
| 10 | Else-if | `IF-15`..`IF-17`, `IF-30`..`IF-34` |
| 11–12 | While-loop, repeat-until | `LOOP` |
| 13–14 | Komposisi | `COMP`, `SEQ-01`, `SEQ-03`, `SEQ-04` |
| 15 | Latihan soal sub-CLO-03-4-2 | `IF-06`, `IF-18`, `IF-24`..`IF-28`, `IF-31`, `COMP-10`, `COMP-11` |
| 16 | Ujian tulis (Week 9–15) | semua `IF`, `LOOP`, `COMP`, `SEQ` |

Praktikum: modul 7 (asesmen praktikum 1) → `NUM`, `FOR`; modul 15 (asesmen praktikum 2) → `IF`, `LOOP`, `COMP`, `SEQ`.

## 15. Kesalahan umum

| Gejala | Penyebab | Perbaikan |
| :--- | :--- | :--- |
| Hasil pembagian terpotong (`2/5 = 0`) | pembagian dua integer di Go | ubah salah satu operan menjadi real; di compiler proyek `/` sudah real |
| `if` terpisah menimpa hasil | beberapa `if` berdiri sendiri, semua dievaluasi | pakai satu rantai `else if` |
| Loop tidak pernah berhenti | tidak ada instruksi yang mengubah kondisi | pastikan variabel kondisi berubah di badan loop |
| Loop salah satu iterasi | batas `<` vs `<=`, atau mulai dari 0 vs 1 | uji dengan `n = 0`, `n = 1` |
| Nilai lama ikut terhitung di loop luar | variabel akumulator tidak di-reset | `total = 0` di dalam loop luar |
| Data penghenti ikut diproses | `input` di tempat yang salah | `input` pertama sebelum loop, berikutnya di akhir loop |
| Maksimum salah untuk data negatif | inisialisasi `max = 0` | inisialisasi dengan data pertama |
| `x mod 10` untuk digit pertama | `mod 10` memberi digit **terakhir** | digit pertama dengan `div` pangkat 10 |
| `a == b` pada real | galat pembulatan | bandingkan `|a - b|` dengan batas kecil |
| Variabel dipakai sebelum diisi | tidak diinisialisasi | beri nilai awal di kamus/di awal algoritma |
| Salah tipe di kondisi | kondisi bukan boolean (`if x then` dengan `x` integer) | tulis perbandingan eksplisit (`x != 0`) |
