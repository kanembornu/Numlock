# FINAL-INDEPENDENT-REVIEW — P6 R2.4 setelah remediasi C.2

**Tanggal:** 2026-12-16
**Ruang lingkup:** review independen akhir atas paket R2.4 + remediasi C.2 (G1–G5, D6, E1–E5).
**Mode:** read-only lokal, offline. Tidak ada akses produksi/staging, tidak ada deploy/migrasi/tulis data.
**Executor:** `numlock` (single executor, tanpa subagent). **Klasifikasi:** CURRENT TASK · L3 · R2.

---

## 1. Metodologi dan batas bukti

1. Hash ulang seluruh file yang diklaim (9 anggota R2.4, 13 file R2.1, generator, sidecar).
2. Hitung ulang agregat dengan dua algoritma (sort-by-path vs literal-line-sort) dan bandingkan dengan
   nilai historis.
3. Derivasi ulang seluruh angka dari raw snapshot memakai kode sendiri (bukan generator R2.4): census,
   atribusi 13 order, saldo ledger, 1:1 recognition, resolusi ExpenseID, 22 item standard cost, header-only
   sheet.
4. Inspeksi baris per baris 8 diskrepansi F3 beserta UOM conversion dan batch timestamp.
5. Verifikasi E1/E2 langsung ke snapshot (status `TransactionOperations`, jumlah `NormalBalance` kosong).
6. Jalankan checker batas paket + 8 kontrol positif/negatif.

Label: `TERUKUR` (diukur ulang sesi ini) · `DUKUNGAN_LOG` (hanya artefak log sebelumnya) ·
`INFERENSI` (turunan artefak) · `BELUM_TERVERIFIKASI`.

---

## 2. Status remediasi G1–G5 dan D6

| Gap | Objek | Hasil | Sisa ketidakpastian |
|---|---|---|---|
| G1 | Penjelasan 8 diskrepansi F3 + koreksi hitung "5 vs 6" | **SELESAI.** Salah hitung dikoreksi: 6 ID tanpa penjelasan (bukan 5). Kini 8/8 punya klasifikasi bukti: 1 `TERBUKTI-NUMERIK` (ING-018), 6 `INFERENSI` beridentitas aritmetika persis, 1 `UNPROVEN`/ambigu (ING-034) | Sumber historis pasangan harga/qty tidak ada di snapshot → akar masalah 7 item tetap tidak dapat dibuktikan dari sumber |
| G2 | Metode agregat kanonik | **SELESAI.** A (sort-by-path) ditetapkan kanonik = `ea84c0a3…`; B (literal-line-sort) = `1e4f31d0…` didokumentasikan sebagai pembanding. Tidak ada bukti historis yang ditulis ulang | — |
| G3 | Stage `final_check_after_manifest` | **SELESAI sebagian:** penyebab teridentifikasi di kode (`TERUKUR`), bukti historis dinyatakan tidak dapat dipulihkan. Eksekusi baru dicatat terpisah di `VERIFICATION-C2.json` | Output historis 02:12:37Z hilang permanen → `BELUM_TERVERIFIKASI`, tidak direkonstruksi |
| G4 | `.DS_Store` + `artifacts_validated: 9` vs 8 | **SELESAI.** Inventaris nyata: 12 substantif + 1 metadata = 13 file, 76719 byte. `9` adalah kesalahan hitung; artefak sebenarnya 8 | Penyebab persis angka 9 `UNPROVEN` (generator R2.1 tidak ada) |
| G5 | Dua klaim F5 | **SELESAI.** Dipisah menjadi F5a (integritas snapshot) dan F5b (identitas generator rekonstruksi), masing-masing dengan cakupan + limitasi | F5a tidak membuktikan kesetiaan snapshot ke produksi |
| D6 | Batas paket + checker | **SELESAI.** `PACKAGE-BOUNDARY.json` + `scripts/p6/check_p6_r2.4_boundary.py`; 8/8 kontrol OK; file tak dikenal tetap ditolak | Checker lama tetap exit 1 (disengaja, terdokumentasi) |

---

## 3. Fakta yang diverifikasi ulang (TERUKUR)

| # | Fakta | Nilai |
|---|---|---|
| 1 | 9 anggota tersertifikasi tidak berubah | 32153 byte; 9/9 sha256 cocok dengan `MANIFEST.json` |
| 2 | Signature manifest | `aded6e3e…683e9498e`; sidecar = `sha256(MANIFEST.json)` |
| 3 | Agregat kanonik (sort-by-path) | `ea84c0a3404a3abddc5e397622d3388a4624dd555cc8f3b39ef8322e2ea72495` |
| 4 | Agregat alternatif (literal-line-sort) | `1e4f31d02418d6937ed24a3b0c4313e30b984f2ecd80cc792b3e038c29a9be9f` |
| 5 | Generator tidak berubah | `38c13687acecf6c3317cba07453aa6ae28fbb0aa7742ddefc8f324c0b409a46b` |
| 6 | R2.1 byte-identik | 13 file, 76719 byte, agregat `0c78c47d…1026a` |
| 7 | Checker batas paket | exit `0`, `PASS` |
| 8 | Kontrol batas paket | 8/8 `OK`, `allControlsAsExpected: true` |
| 9 | Checker lama | exit `1` — `FAIL unexpected:` untuk setiap companion yang ada (`INDEPENDENT-REVIEW.md`, `PACKAGE-BOUNDARY.json`, `REMEDIATION-C2.md`, `FINAL-INDEPENDENT-REVIEW.md`, `VERIFICATION-C2.json`); perilaku disengaja |
| 10 | Derivasi ulang F3 | 22 item = 14 match / 8 diskrepansi / 0 tak-repro; seluruh delta identik |
| 11 | Derivasi ulang F2 | 79 order, 82 link, 13 unlinked (10 `dekker.log@gmail.com` + 3 `USER_13C…9075`) |
| 12 | Ledger | 358 posting, debit = kredit = 5.003.131,58 |
| 13 | Recognition | 79 event = 79 audit |
| 14 | Purchase | 16 event, 16/16 `ExpenseID` resolve |
| 15 | Header-only sheet | 11 |
| 16 | Census 19 sheet | 19/19 cocok dengan `VERIFICATION.json` |
| 17 | ProductVariants | 4 file, 9 kemunculan, 0 token tulis pada baris referensi; 7 sheet lain tetap `METHODOLOGY_UNRESOLVED` |
| 18 | E1 | 3 order, recognition 12.000 + 6.000 + 12.000 = 30.000; 2 operation `DONE`, 1 tanpa baris `TransactionOperations` |
| 19 | E2 | tepat 8 akun `NormalBalance` kosong: 4000, 5000, 6100, 6200, 6300, 6310, 6400, 6500 |
| 20 | Simulasi tampering | file tak dikenal, lookalike, file tersertifikasi hilang, file tersertifikasi berubah, signature rusak → semuanya `FAIL` |

---

## 4. Penilaian per item G1 (8 diskrepansi F3)

| ID | Semestinya | Aktual | Delta | Akar masalah | Kelas |
|---|---|---|---|---|---|
| ING-009 | 19,167 | 20,000 | −0,833 | Tidak ada rujukan sumber; std 20,000 = 20.000/1.000 (identitas persis) | `UNPROVEN` |
| ING-010 | 28,571 | 28,333 | +0,238 | std dari pasangan 340.000/12.000 | `INFERENSI` |
| ING-011 | 0,211 | 0,421 | −0,210 | std dari 8.000/19.000 (2× harga) | `INFERENSI` |
| ING-018 | 2.857,143 | 2.500,000 | +357,143 | std memakai numerator UOM 24, bukan `UsableQty` 21 (konflik E3) | `TERBUKTI-NUMERIK` |
| ING-020 | 20,000 | 19,000 | +1,000 | std dari 19.000/1.000 | `INFERENSI` |
| ING-021 | 1,300 | 1,500 | −0,200 | std dari 15.000/10.000 | `INFERENSI` |
| ING-031 | 950,000 | 1.000,000 | −50,000 | std dari 40.000/40 | `INFERENSI` |
| ING-034 | 100,000 | 10,000 | +90,000 | Dua identitas bersaing (500/50 vs 5.000/500) | `UNPROVEN` |

Tidak ada angka yang diubah. Tidak ada akar masalah yang dikarang: setiap baris menyebut kelas bukti dan
apa yang tidak dapat dibuktikan.

**Koreksi laporan sebelumnya:** `INDEPENDENT-REVIEW.md` §11 menyebut "5 dari 8" dengan 6 ID. Jumlah yang
benar adalah 6. Kesalahan aritmetika internal laporan, bukan cacat paket.

---

## 5. Penilaian F1–F6 (dengan F5 dipisah)

| ID | Status | Dasar | Label |
|---|---|---|---|
| **F1** | `UNPROVEN` dipertahankan untuk A1/A2/A10 | Acceptance matrix R2.1: 10 item, tiap item punya `evidence_ref`; A1/A2/A10 = UNPROVEN. Tidak ada bukti baru yang membenarkan promosi | `TERUKUR` |
| **F2** | `CLOSED_LOCAL` (data terverifikasi, akar masalah `artefak-inferensi`) | 3/10/13 terderivasi ulang; predikat fail-closed; 1 positif + 4 negatif bekerja | `TERUKUR` / `INFERENSI` |
| **F3** | `CLOSED_LOCAL` (terderivasi ulang) dengan 8 diskrepansi berklasifikasi | 14/8/0 identik; penjelasan per item kini lengkap sesuai kelas bukti | `TERUKUR` |
| **F4** | `CLOSED_LOCAL` | ProductVariants 4 file / 9 kemunculan / 0 token tulis; 7 perbedaan metode tetap `METHODOLOGY_UNRESOLVED` dan tidak dinaikkan | `TERUKUR` |
| **F5a** | `CLOSED_LOCAL` (integritas snapshot) | `90ecdcc0…99e96` cocok pada snapshot, manifest R2.4, dan execution log | `TERUKUR` |
| **F5b** | `CLOSED_LOCAL` (identitas generator rekonstruksi) | `38c13687…46b` cocok di disk, manifest, `GENERATOR-SHA256.txt`, boundary | `TERUKUR`; **bukan** replay R2.1 |
| **F6** | `UNPROVEN_BLOCKED_AUTH` | Tidak ada rute live; `invalid_grant` diwarisi; tidak ada upaya bypass pada sesi ini | `DUKUNGAN_LOG` |

Catatan lintas: klaim jendela ±20 baris tetap heuristik statis dan tidak boleh dibaca sebagai bukti
perilaku runtime.

---

## 6. Review exception E1–E5

| ID | Kondisi asli | Bukti (diverifikasi sesi ini) | Disposisi saat ini | Risiko residu | Acceptance owner | Blokir closure formal |
|---|---|---|---|---|---|---|
| **E1** | 3 order dengan event RECOGNITION tertaut ke `TransactionOperations` non-`COMMITTED` (2 DONE, 1 MISSING); revenue 30.000 | `TERUKUR`: ketiga order ada; 1 baris `OrderLines` masing-masing 12.000/6.000/12.000; event `RECOGNITION` dengan jumlah sama; 2 operation `State=DONE`, 1 order tanpa baris operation | `documented_for_preservation` | Keputusan akuntansi belum diambil; status `COMMITTED` di produksi beku tidak dapat dipastikan | Ya | Tidak memblokir review; memblokir penutupan bersyarat |
| **E2** | 8 akun tanpa `NormalBalance`; E5 digabung ke E2 | `TERUKUR`: tepat 8 (4000, 5000, 6100, 6200, 6300, 6310, 6400, 6500); 23 akun total | `documented_for_preservation` | Nilai `NormalBalance` pasca-migrasi UNPROVEN | Ya | Tidak |
| **E3** | 3 konflik UOM (ING-009, ING-018, ING-032) + 8 mismatch standard cost | `TERUKUR`: 14/8/0; ING-032 std 900 = derivasi 900 (konflik UOM ≠ mismatch biaya); ING-018 terjelaskan oleh numerator 24 | `documented_for_preservation` | Teks E3 R2.1 memuat kontradiksi "19 of 22" vs "8 mismatch"; sebab 19 tidak dapat direkonstruksi | Ya | Tidak |
| **E4** | 13 order tanpa `PrimaryTransactionLinks`, 3 × `USER_13C…` + 10 × `dekker.log@gmail.com` | `TERUKUR`: 79 order, 82 link, 13 unlinked, 3/10; E1 ⊂ E4 | `documented_for_preservation` | Klaim "di luar scope migrasi V816" adalah inferensi | Ya | Tidak |
| **E5** | Tidak independen; digabung ke E2 | `TERUKUR`: tidak ada baris E5 terpisah di register; catatan penggabungan eksplisit | `merged_into_E2` | Tidak ada | Ya (sebagai bagian E2) | Tidak |

Tidak ada exception yang dihapus, diturunkan, atau dilewati. Kelima butir tetap memerlukan acceptance owner
sebelum penutupan formal P6.

---

## 7. Batas paket (D6) — hasil uji

| Kategori | Anggota | Perlakuan checker | Hasil uji |
|---|---|---|---|
| Tersertifikasi | 9 file `MANIFEST.json` | wajib ada + hash cocok | hilang → FAIL; berubah → FAIL (`TERUKUR`) |
| Self-identity | `MANIFEST.json`, `MANIFEST.sha256` | wajib; signature diverifikasi | signature rusak → FAIL (`TERUKUR`) |
| Generator eksternal | `scripts/p6/generate_p6_r2.4.py` | sha harus = `MANIFEST.generatorSha256` | cocok (`TERUKUR`) |
| Companion | `PACKAGE-BOUNDARY.json`, `INDEPENDENT-REVIEW.md`, `REMEDIATION-C2.md`, `FINAL-INDEPENDENT-REVIEW.md`, `VERIFICATION-C2.json` | boleh ada/absen/berubah; tidak disertifikasi | absen → PASS; diubah → PASS (`TERUKUR`) |
| Tak dikenal | selain di atas | ditolak | `EXTRA.json` → FAIL; `FINAL-INDEPENDENT-REVIEW.md.bak` → FAIL (`TERUKUR`) |

Prinsip: companion tidak pernah menjadi bukti; hanya dokumen audit yang boleh berubah. Karena itu
mengedit companion tidak boleh memvalidasi atau membatalkan apa pun.

---

## 8. Klasifikasi temuan akhir

### PASS (`TERUKUR`)

P1 integritas 9 anggota · P2 signature manifest · P3 agregat kanonik · P4 imutabilitas R2.1 (13 file,
76719 byte) · P5 determinisme 4 artefak (2 run independen, byte-identik) · P6 F2 fail-closed · P7 F3 14/8/0
· P8 F4 ProductVariants · P9 F5a snapshot · P10 F5b generator rekonstruksi · P11 batas paket + 8 kontrol ·
P12 koreksi hitung G1 · P13 pemisahan G5 · P14 language policy utuh (1 blok, agent tunggal, model/permission
tidak berubah).

### UNPROVEN (dipertahankan, bukan kegagalan)

U1 A1/A2/A10 acceptance · U2 7 perbedaan metode dependency matrix · U3 klaim "di luar scope V816" (E4) ·
U4 akar masalah 6 diskrepansi F3 (identitas aritmetika saja) · U5 penyebab pasti angka `9` di R2.1 ·
U6 output historis stage `final_check_after_manifest` (hilang permanen).

### BLOCKED

B1 `BLOCKED_AUTH` — sertifikasi produksi sel-level (F6), diwarisi; tidak ada upaya bypass.

### FAIL

Tidak ada. Seluruh hash, ukuran, angka derivasi, dan kontrol negatif sesuai harapan. `check` batas paket
exit `0`.

---

## 9. Risiko tersisa

1. **F6 `BLOCKED_AUTH`.** Tidak ada bukti sel-level produksi pasca-migrasi. Tidak ada jalur sah lain dalam
   batas tugas.
2. **Standard cost tidak sepenuhnya terjelaskan.** Meski 8/8 berklasifikasi, hanya ING-018 yang akar
   masalahnya terbukti numerik; ING-034 paling material (delta +90, potensi overstated ×10) dan ambigu.
3. **Paket tidak self-contained** (generator di luar direktori). Pengarsipan tanpa repo memutus reproduksi.
4. **Baseline R2.1 rapuh** terhadap `.DS_Store`; sentuhan Finder memicu fail-closed.
5. **Envelope R2.1 tetap stale** (3 artefak pasca-manifest) dan tidak akan diperbaiki — disengaja, tercatat.
6. **Dua checker hidup berdampingan.** Yang lama akan terus melaporkan `unexpected` untuk companion;
   tanpa membaca dokumen batas, verifikator berikutnya bisa menyimpulkan FAIL.
7. **Kontradiksi teks E3** ("19 of 22") masih ada di artefak R2.1 dan tidak boleh diubah tanpa otorisasi.

---

## 10. Keputusan yang diperlukan owner

| # | Keputusan | Konsekuensi bila tidak diambil |
|---|---|---|
| D1 | Terima penutupan P6 dengan A1/A2/A10 + F6 tetap UNPROVEN | P6 tidak dapat ditutup formal |
| D2 | Tetapkan disposisi akuntansi E1/E2/E3 (jendela P5) atau terima preservasi permanen | Exception terbuka tanpa dasar keputusan |
| D3 | Konfirmasi 13 unlinked order (E4) sebagai artefak era aplikasi di luar scope V816 | Dasar inferensial tetap menggantung |
| D4 | Terima kebijakan batas paket (companion tidak disertifikasi) + checker baru sebagai otoritas batas | Dua checker terus berbeda hasil |
| D5 | Tetapkan apakah `.DS_Store` dikecualikan dari definisi baseline untuk arsip berikutnya | Arti "13 file" tetap ambigu |
| D6 | Prioritaskan review standard cost ING-034, ING-011, ING-009 (dampak HPP terbesar) | Potensi salah HPP berlanjut |
| D7 | Putuskan apakah pemilihan source baseline dan tata kelola test boleh dimulai | Di luar wewenang review ini |

---

## 11. Kesimpulan

Seluruh gap G1–G5 dan D6 telah ditangani dengan bukti terukur; tidak ada bukti historis yang ditulis ulang,
tidak ada exception yang dilewati, dan tidak ada file tak dikenal yang diterima diam-diam. Yang tersisa
bukan cacat teknis, melainkan **keputusan owner** (D1–D7) dan satu blokir autentikasi (F6).

**FINAL_REVIEW_CONDITIONAL — OWNER_DECISIONS_REQUIRED**

Review ini tidak memberi otorisasi penutupan formal P6, tidak memilih source baseline, dan tidak memulai
tata kelola test. Berhenti di sini.
