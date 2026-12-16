# REMEDIATION-C2 — penutupan gap G1–G5 dan batas paket D6

**Tanggal:** 2026-12-16
**Mode:** read-only lokal. Tidak ada akses produksi/staging, tidak ada perubahan artefak R2.1, tidak ada
perubahan 9 file tersertifikasi R2.4, tidak ada perubahan source candidate, tidak ada operasi Git.
**Executor:** `numlock` (single executor, tanpa subagent).
**Klasifikasi:** CURRENT TASK (lanjutan Phase C.1) · reasoning L3 · risiko R2.

Dokumen ini adalah catatan remediasi. Otoritas bukti tetap pada `MANIFEST.json` + `MANIFEST.sha256`
(identitas paket) dan `PACKAGE-BOUNDARY.json` (batas paket).

---

## 0. Invarian yang dipertahankan

| Invarian | Nilai | Cara diperiksa | Label |
|---|---|---|---|
| 9 file tersertifikasi R2.4 byte-identik | 32153 byte, aggregate `ea84c0a3404a3abddc5e397622d3388a4624dd555cc8f3b39ef8322e2ea72495` | hash 9/9 dicocokkan ke `MANIFEST.json` | `TERUKUR` |
| Signature manifest | `aded6e3ec8d3add05e65ed444dfb432e647a4ae1c7140eee2554c32783e9498e` | `sha256(MANIFEST.json)` = isi `MANIFEST.sha256` | `TERUKUR` |
| R2.1 byte-identik | 13 file, 76719 byte, aggregate `0c78c47d67ebcc7aa2bfdafa68a20ee5192dcde1fb1e627f01013a672751026a` | hash 13/13 + aggregate | `TERUKUR` |
| Generator R2.4 tidak diubah | `38c13687acecf6c3317cba07453aa6ae28fbb0aa7742ddefc8f324c0b409a46b` | `sha256` file + `MANIFEST.json#generatorSha256` | `TERUKUR` |
| Tidak ada manifest R2.4 yang ditulis ulang | — | hanya baca; tidak ada penulisan ke `MANIFEST.json`/`MANIFEST.sha256` | `TERUKUR` |

---

## 1. G1 — Rekonsiliasi 8 diskrepansi F3

### 1.1 Koreksi kesalahan hitung laporan sebelumnya

`INDEPENDENT-REVIEW.md` §11 (G1) menyebut "5 dari 8" tetapi mendaftar enam ID
(ING-010, ING-011, ING-020, ING-021, ING-031, ING-034). Jumlah yang benar adalah **6**, karena
ING-009 dan ING-018 sudah memiliki penjelasan (inferensial) lewat register E3. Kesalahan bersifat
aritmetika internal laporan, bukan pada artefak R2.4. Diselesaikan di sini: **6 dari 8 tanpa penjelasan
spesifik**, 2 dari 8 berpenjelasan inferensial. Total tetap 8.

### 1.2 Data mentah (derivasi ulang, snapshot read-only)

Semua 22 baris `RecipeStandardCost` memiliki `EffectiveFrom` 2026-10-06 dan `UpdatedAt` identik
(2026-10-06T11:18:33.019000) → seluruh standard cost di-key dalam satu batch, sehingga diskrepansi
bukan akibat perubahan bertahap. `TERUKUR`.

UOM (`InventoryUOMConversions`, semua `ApprovalStatus = SINGLE_OPERATOR_APPROVED`):

| Item | FromUOM → ToUOM | Numerator | Denominator | UsableQty | Catatan |
|---|---|---|---|---|---|
| ING-009 | carton → ml | 12000 | 1 | 1000 | konflik UOM (E3) |
| ING-010 | carton → gr | 11760 | 1 | 11760 | konsisten |
| ING-011 | gallon → ml | 19000 | 1 | 19000 | konsisten |
| ING-018 | gr → slice | 24 | 1000 | 21 | konflik UOM (E3) |
| ING-020 | bag → gr | 1000 | 1 | 1000 | konsisten |
| ING-021 | pack → gr | 10000 | 1 | 10000 | konsisten |
| ING-031 | box → pcs | 40 | 1 | 40 | konsisten |
| ING-034 | bag → pcs | 50 | 1 | 50 | konsisten |

### 1.3 Tabel rekonsiliasi 8 item

`derived` = `PurchaseCost / UsableQty` (semestinya). `standard` = nilai aktual di `RecipeStandardCost`.
`delta` = `derived − standard`, dibulatkan 3 desimal. Kelas bukti: `TERBUKTI-NUMERIK` (identitas aritmetika
persis + register pendukung), `INFERENSI` (identitas aritmetika persis tetapi tanpa rujukan sumber),
`UNPROVEN` (tidak ada identitas tunggal yang menjelaskan).

| ID | Semestinya (`derived`) | Aktual (`standard`) | Delta | Bukti | Akar masalah | Dampak | Disposisi |
|---|---|---|---|---|---|---|---|
| ING-009 | 19,167 (19.166,6667 / 1.000) | 20,000 | −0,833 | std 20,000 = 20.000/1.000 (persis); `PurchaseCost` snapshot 19.166,6667 = 20.000 × 23/24 (persis); UOM numerator 12.000 tidak menjelaskan std (19.166,6667/12.000 = 1,597 ≠ 20) | **UNPROVEN**. Tidak ada rujukan sumber untuk harga lot 20.000; angka 23/24 adalah pola, bukan bukti. | Standard cost 4,2% lebih tinggi dari derivasi; COGS/HPP per unit ml berpotensi overstated | Dipertahankan sebagai diskrepansi terdokumentasi; masuk review standard cost owner (E3) |
| ING-010 | 28,571 (336.000 / 11.760) | 28,333 | +0,238 | std 28,333 = 340.000/12.000 (28,33333; persis pada 3 desimal); UOM konsisten | **INFERENSI.** std di-key dari pasangan harga/qty berbeda (340.000 per 12.000 gr), bukan dari baris `COGSIngredients` saat ini. Sumber pasangan itu tidak ada di snapshot. | Penyimpangan 1,2 per kg gr; dampak COGS kecil | Diskrepansi terdokumentasi + hipotesis bertanda INFERENSI |
| ING-011 | 0,211 (4.000 / 19.000) | 0,421 | −0,210 | std 0,421 = 8.000/19.000 (0,42105; persis pada 3 desimal) | **INFERENSI.** Basis biaya 8.000 (2× `PurchaseCost` 4.000) dengan denominator sama. | Standard cost ≈ 2× derivasi → HPP per ml berpotensi overstated besar secara relatif (×2) | Diskrepansi terdokumentasi; prioritas review owner |
| ING-018 | 2.857,143 (60.000 / 21) | 2.500,000 | +357,143 | std 2.500 = 60.000/24 (persis); 24 = numerator UOM gr→slice; E3 mendokumentasikan konflik 21 vs 24 | **TERBUKTI-NUMERIK.** std memakai numerator UOM (24), derivasi memakai `UsableQty` (21). | Standard cost 12,5% lebih rendah; potensi understated HPP per slice | Dipertahankan; bagian konflik UOM E3 (owner) |
| ING-020 | 20,000 (20.000 / 1.000) | 19,000 | +1,000 | std 19,000 = 19.000/1.000 (persis) | **INFERENSI.** Basis harga 19.000 vs `PurchaseCost` 20.000; tidak ada rujukan sumber. | 5% overstated HPP per gr | Diskrepansi terdokumentasi + hipotesis INFERENSI |
| ING-021 | 1,300 (13.000 / 10.000) | 1,500 | −0,200 | std 1,500 = 15.000/10.000 (persis) | **INFERENSI.** Basis harga 15.000 vs 13.000; tidak ada rujukan sumber. | 15,4% understated HPP per gr | Diskrepansi terdokumentasi + hipotesis INFERENSI |
| ING-031 | 950,000 (38.000 / 40) | 1.000,000 | −50,000 | std 1.000 = 40.000/40 (persis) | **INFERENSI.** Basis harga 40.000 vs 38.000; tidak ada rujukan sumber. | 5,3% understated HPP per pcs | Diskrepansi terdokumentasi + hipotesis INFERENSI |
| ING-034 | 100,000 (5.000 / 50) | 10,000 | +90,000 | dua identitas persis bersaing: 500/50 = 10 dan 5.000/500 = 10 | **UNPROVEN.** Tidak dapat diputuskan apakah basisnya `PurchaseCost` 500 atau `UsableQty` 500. | Potensi overstated HPP ×10 (paling material dari 8 item) | Diskrepansi terdokumentasi; kandidat prioritas #1 review owner |

Ringkasan kelas: **1 TERBUKTI-NUMERIK** (ING-018), **6 INFERENSI beridentitas persis**
(ING-009, ING-010, ING-011, ING-020, ING-021, ING-031), **1 UNPROVEN/ambigu** (ING-034).

### 1.4 Yang tidak diklaim

- Tidak ada penjelasan baru yang dikarang: seluruh hipotesis adalah hasil back-solve aritmetika terhadap
  angka snapshot, dan diberi label `INFERENSI`/`UNPROVEN` sesuai kekuatan buktinya.
- Akar masalah historis `19/22` vs `14/22` tetap `INFERENSI` (generator R2.1 tidak ada di disk; tidak ada
  bukti sumber).
- Tidak ada perbaikan data. Semua item tetap `documented_for_preservation` untuk review owner.

### 1.5 Verifikasi angka F3

Derivasi ulang independen: 22 item = **14 MATCH / 8 DISCREPANCY / 0 NOT_REPRODUCIBLE**, seluruh nilai
`derived`, `standard`, dan `delta` identik dengan `F3-STANDARD-COST-RECONCILIATION.json` `TERUKUR`.

---

## 2. G2 — Metode aggregate kanonik

### 2.1 Dua algoritma, dinyatakan tepat

Diberikan daftar entri `E = {(path_i, sha256_i)}` dan baris `L_i = "<sha256_i>  <path_i>\n"`
(dua spasi, `\n` di akhir setiap baris, path relatif terhadap root paket, pemisah `/`).

| Algoritma | Definisi | Nilai terukur |
|---|---|---|
| **A — sort-by-path (KANONIK)** | `sha256(concat(L_i))` dengan `E` diurutkan berdasarkan `path` dalam urutan byte | `ea84c0a3404a3abddc5e397622d3388a4624dd555cc8f3b39ef8322e2ea72495` |
| **B — literal line sort (alternatif)** | `sha256(concat(L_i))` dengan `L_i` diurutkan sebagai string gabungan (efektif: urut berdasarkan digest) | `1e4f31d02418d6937ed24a3b0c4313e30b984f2ecd80cc792b3e038c29a9be9f` |

### 2.2 Mengapa berbeda

A mengurutkan berdasarkan **identitas file** (path); B mengurutkan berdasarkan **isi digest**. Urutan
keduanya hanya kebetulan sama bila urutan hash bertepatan dengan urutan path — pada paket ini tidak.
Tidak ada perbedaan isi, ukuran, atau hash per file: keduanya memakai himpunan entri yang sama.

### 2.3 Metode kanonik yang ditetapkan

**A (sort-by-path) adalah kanonik**, dengan alasan:

1. Stabil terhadap collision/prefix digest bersama — urutan tidak berubah karena kebetulan hash.
2. Keyed pada identitas file, sehingga dapat direproduksi dari daftar file saja.
3. Merupakan nilai yang secara historis tercatat di `MANIFEST.json#aggregateSha256`; memilih B akan
   memaksa penulisan ulang bukti historis.

Kontrak baru: setiap agregat wajib menyebut secara eksplisit `"sorted by relative path (byte order)"`,
bukan hanya `"sorted lines"`. Nilai B tetap didokumentasikan sebagai pembanding agar verifikator
independen tidak menyimpulkan FAIL palsu.

### 2.4 Preservasi historis

`MANIFEST.json` **tidak** disentuh; `aggregateMethod` yang ada tetap berbunyi
`"sha256 over sorted '<sha256>  <relpath>\n' lines"`. Ambiguitasnya diselesaikan di lapisan dokumentasi
(`PACKAGE-BOUNDARY.json#aggregate`), bukan dengan menulis ulang bukti. Tidak ada nilai hash historis yang
diubah atau dihapus.

---

## 3. G3 — Stage `final_check_after_manifest`

### 3.1 Investigasi kode (sebelum eksekusi)

Pada `scripts/p6/generate_p6_r2.4.py`:

- baris 790 menulis `EXECUTION-LOG.json` (`stage_execution_log`),
- baris 791 menulis ulang manifest,
- baris 792 menjalankan `final_check_after_manifest` **setelah** log sudah ditulis.

Akibatnya stage ke-6 dieksekusi tetapi tidak pernah masuk ke `stages` di log; hasilnya hanya ke stdout.
`TERUKUR` (inspeksi sumber).

`EXECUTION-LOG.json` yang ada memuat 5 stage: `baseline`, `generate`, `verify`,
`manifest_negative_controls`, `pre_manifest_check` — konsisten dengan pembacaan kode.

### 3.2 Bukti eksekusi historis

Stdout eksekusi asli (2026-12-16T02:12:37Z–02:12:38Z) **tidak tersimpan di artefak mana pun**. Tidak ada
file log mentah, tidak ada transcript. Karena itu stage tersebut berstatus **tidak dapat dipulihkan**
(`DUKUNGAN_LOG` tidak tersedia). Tidak ada rekonstruksi timestamp atau output historis yang dibuat.

### 3.3 Eksekusi baru (bukan pengganti historis)

Pemeriksaan dijalankan ulang pada sesi ini dan dicatat sebagai eksekusi baru dengan timestamp sendiri di
`VERIFICATION-C2.json`. Perintah dan hasil terukur ada di §7. Eksekusi baru ini membuktikan kondisi paket
**sekarang**, bukan kondisi pada 02:12:37Z.

---

## 4. G4 — Baseline R2.1: `.DS_Store` dan `artifacts_validated: 9`

### 4.1 Inventaris nyata R2.1

| # | Path | Ukuran | Klasifikasi |
|---|---|---|---|
| 1 | `.DS_Store` | 6148 | **metadata platform** (macOS Finder), bukan bukti |
| 2 | `P6-R1-RECONCILIATION-REPORT.md` | 20603 | narasi bukti |
| 3–10 | `artifacts/P6-R1-ACCEPTANCE-MATRIX.json` … `P6-R1-WORKSHEET-DEPENDENCY-MATRIX.json` (8 artefak) | 17834, 2265, 65, 3773, 5457, 2052, 2734, 5993, 1725, 5851* | artefak bukti |
| 11–13 | termasuk `P6-R1-EVIDENCE-MANIFEST.json` (2265), `P6-R1-EVIDENCE-MANIFEST.sha256` (65) | — | self-identity manifest R2.1 |

\*daftar lengkap 13 path ada di `baseline/R2.1-BASELINE.json`. Total 13 file, 76719 byte `TERUKUR`.

Rincian substansi: **12 berkas substantif** (laporan + 8 artefak + manifest + sidecar) dan **1 berkas
metadata** (`.DS_Store`). Klaim "13 file R2.1" adalah benar sebagai hitungan file filesystem, tetapi
menyesatkan bila dibaca sebagai "13 artefak bukti".

### 4.2 `artifacts_validated: 9` vs 8

- `P6-R1-GENERATOR-VALIDATION.json#artifacts` berisi **8** entri.
- `P6-R1-EVIDENCE-MANIFEST.json#artifacts` berisi **8** kunci.
- Field `artifacts_validated` bernilai **9**.

Kesimpulan: **9 adalah kesalahan hitung** pada artefak R2.1. Jumlah artefak yang benar-benar divalidasi dan
tercantum adalah 8. Penyebab persisnya (mis. manifest ikut dihitung) **UNPROVEN** karena generator R2.1
tidak ada. `TERUKUR` untuk fakta 8 vs 9.

### 4.3 Kebijakan klasifikasi metadata vs bukti

Ditetapkan untuk keperluan verifikasi lanjutan (tanpa mengubah byte R2.1):

- `.DS_Store` dan sejenisnya = **metadata**, tidak dihitung sebagai artefak bukti, tetapi tetap termasuk
  dalam identitas direktori demi kompatibilitas dengan `R2.1-BASELINE.json` dan aggregate `0c78c47d…`.
- Konsekuensi yang harus disadari: menyentuh direktori R2.1 dengan Finder mengubah `.DS_Store` dan memicu
  `BLOCKED: R2.1 no longer matches the captured baseline` (fail-closed, disengaja).
- Rekomendasi: R2.1 diperlakukan sebagai arsip read-only; penyalinan arsip sebaiknya mengecualikan
  `.DS_Store` secara eksplisit dan mencatat pengecualian itu.

### 4.4 Preservasi

Tidak ada file R2.1 yang diubah, dihapus, atau dinormalisasi. Manifest R2.1 yang stale tetap dipertahankan
sebagai jejak audit (§4 pada `INDEPENDENT-REVIEW.md`).

---

## 5. G5 — Pemisahan dua klaim F5

### 5.1 Klaim A — Integritas snapshot asli

| Aspek | Isi |
|---|---|
| Pernyataan | Raw snapshot yang dipakai sebagai basis seluruh angka adalah file yang sama dengan yang dideklarasikan |
| Bukti | `sha256(/Users/azer/Documents/Codex/2026-11-29/new-chat/db-simplification/P6-R1/raw/production-snapshot-raw.json)` = `90ecdcc0ecabafd20180775d8a5b95249cd52affaa4d3c6bd5e8b16e58599e96` |
| Pembanding | `MANIFEST.json#inputs.rawSnapshotSha256`, `EXECUTION-LOG.json#inputs.rawSnapshotSha256`, `P6-R1-EVIDENCE-MANIFEST.json#raw_evidence_hashes` |
| Hasil | Cocok `TERUKUR` |
| Cakupan | Hanya integritas byte file snapshot lokal; tidak membuktikan snapshot itu sendiri setia terhadap produksi |
| Limitasi | Snapshot adalah hasil acquire owner; kesetiaannya ke produksi **tidak dapat diverifikasi** tanpa rute live (F6 `BLOCKED_AUTH`) |

### 5.2 Klaim B — Identitas generator rekonstruksi

| Aspek | Isi |
|---|---|
| Pernyataan | Generator yang menghasilkan paket R2.4 tercatat dengan hash nyata, menggantikan `"pending"` milik R2.1 |
| Bukti | `sha256(scripts/p6/generate_p6_r2.4.py)` = `38c13687acecf6c3317cba07453aa6ae28fbb0aa7742ddefc8f324c0b409a46b`; sama dengan `MANIFEST.json#generatorSha256`, `GENERATOR-SHA256.txt`, dan `PACKAGE-BOUNDARY.json#externalGenerator.sha256` |
| Cakupan | Identitas **file rekonstruksi**, bukan generator R2.1 asli |
| Limitasi | Generator R2.1 (`generate_p6_r2.1.py`) tidak ada di disk; hash-nya tidak pernah tercatat; **tidak ada klaim replay byte-identical** |
| Turunan | Determinisme 4 artefak terbukti (2 run independen), tetapi determinisme itu milik rekonstruksi |

### 5.3 Mengapa pemisahan ini penting

Klaim A dapat tetap PASS meskipun Klaim B gagal, dan sebaliknya. Menggabungkannya (seperti pada judul F5
semula) membuat pembaca menyimpulkan bahwa identitas generator R2.1 asli telah terverifikasi — kesimpulan
yang tidak didukung bukti. Di `FINAL-INDEPENDENT-REVIEW.md`, keduanya diberi ID terpisah: **F5a** dan **F5b**.

---

## 6. D6 — Batas paket dan checker

### 6.1 Mengapa `INDEPENDENT-REVIEW.md` membuat checker exit 1

`stage_check` pada `scripts/p6/generate_p6_r2.4.py` menetapkan:

```
listed = manifest.files            # 9 entri
actual = semua file di direktori paket kecuali MANIFEST.json, MANIFEST.sha256
for p in actual: if p not in listed: problems.append("unexpected: " + p)
```

File audit apa pun yang diletakkan di direktori paket otomatis dianggap `unexpected`. Karena path
`INDEPENDENT-REVIEW.md` diwajibkan oleh penugasan (di dalam direktori paket), checker lama pasti gagal.
Ini **bukan** kerusakan bukti: 9 file tersertifikasi tetap identik.

### 6.2 Batas paket yang ditetapkan (`PACKAGE-BOUNDARY.json`)

| Kategori | Anggota | Aturan checker baru |
|---|---|---|
| Anggota tersertifikasi | 9 file yang tercantum di `MANIFEST.json` | wajib ada, ukuran + sha256 harus cocok |
| Self-identity | `MANIFEST.json`, `MANIFEST.sha256` | wajib ada; sidecar harus = `sha256(MANIFEST.json)` |
| Generator eksternal | `scripts/p6/generate_p6_r2.4.py` | wajib ada di luar direktori paket; sha harus = `MANIFEST.generatorSha256` |
| Companion audit | `PACKAGE-BOUNDARY.json`, `INDEPENDENT-REVIEW.md`, `REMEDIATION-C2.md`, `FINAL-INDEPENDENT-REVIEW.md`, `VERIFICATION-C2.json` | boleh ada, boleh tidak ada, boleh berubah; **tidak** disertifikasi |
| Lainnya | apa pun | **ditolak** (`unexpected file`) |

Checker baru: `scripts/p6/check_p6_r2.4_boundary.py`
(`check [pkg]` → exit 0/1; `selftest` → 8 kontrol).

### 6.3 Hubungan dengan checker lama

`scripts/p6/generate_p6_r2.4.py` **tidak diubah** (hash-nya tersertifikasi di manifest; mengubahnya akan
merusak identitas paket). Konsekuensinya checker lama tetap melaporkan `unexpected:` untuk companion —
dan itu disengaja serta terdokumentasi. Untuk paket ini, otoritas batas adalah checker baru; checker lama
tetap berlaku sebagai pemeriksaan ketat tanpa companion.

### 6.4 Kontrol positif dan negatif (terukur)

| # | Kontrol | Diharapkan | Diamati | Verdict |
|---|---|---|---|---|
| 1 | `positive_untampered_package` | PASS | PASS | OK |
| 2 | `companion_absent_is_tolerated` | PASS | PASS | OK |
| 3 | `companion_modified_is_tolerated` | PASS | PASS | OK |
| 4 | `undeclared_file_rejected` (`EXTRA.json`) | FAIL | FAIL | OK |
| 5 | `undeclared_lookalike_rejected` (`FINAL-INDEPENDENT-REVIEW.md.bak`) | FAIL | FAIL | OK |
| 6 | `certified_file_missing_rejected` | FAIL | FAIL | OK |
| 7 | `certified_file_modified_rejected` | FAIL | FAIL | OK |
| 8 | `damaged_manifest_signature_rejected` | FAIL | FAIL | OK |

`selftest` exit `0`, `allControlsAsExpected: true` — 8/8 `TERUKUR` (lihat `VERIFICATION-C2.json`).

### 6.5 Tidak ada regenerasi manifest

`MANIFEST.json` dan `MANIFEST.sha256` tidak ditulis ulang. Nilai `fileCount`, `totalBytes`,
`aggregateSha256`, `generatorSha256`, dan 9 hash anggota tetap persis seperti semula.

---

## 7. Perintah verifikasi dan exit code (eksekusi C.2)

| # | Perintah | Exit | Output ringkas |
|---|---|---|---|
| 1 | `python3 scripts/p6/check_p6_r2.4_boundary.py check` | `0` | `PASS package boundary+integrity (9 certified files, 32153 bytes, canonical aggregate ea84c0a3404a3abd...)` |
| 2 | `python3 scripts/p6/check_p6_r2.4_boundary.py selftest` | `0` | 8/8 kontrol sesuai harapan, `allControlsAsExpected: true` |
| 3 | `python3 scripts/p6/generate_p6_r2.4.py check` | `1` | `FAIL unexpected:` untuk setiap companion yang ada (saat run: `INDEPENDENT-REVIEW.md`, `PACKAGE-BOUNDARY.json`, `REMEDIATION-C2.md`, `FINAL-INDEPENDENT-REVIEW.md`, `VERIFICATION-C2.json`) — perilaku lama, disengaja (§6.3) |
| 4 | hash 9 anggota vs `MANIFEST.json` | `0` | 9/9 cocok; 32153 byte |
| 5 | aggregate R2.1 (sort-by-path) | `0` | `0c78c47d…1026a`, 13 file, 76719 byte |
| 6 | derivasi ulang F3 (snapshot) | `0` | 22 item = 14/8/0 |
| 7 | verifikasi E1/E2 (snapshot) | `0` | 3 order (12.000+6.000+12.000 = 30.000), 2 `DONE` + 1 tanpa `TransactionOperations`; 8 akun `NormalBalance` kosong |
| 8 | `python3 -c "compile(...)"` atas checker baru | `0` | sintaks valid |

---

## 8. File baru dan yang diubah

| Aksi | Path |
|---|---|
| Baru | `docs/evidence/P6-R1-REVIEW-R2.4/PACKAGE-BOUNDARY.json` |
| Baru | `docs/evidence/P6-R1-REVIEW-R2.4/REMEDIATION-C2.md` |
| Baru | `docs/evidence/P6-R1-REVIEW-R2.4/FINAL-INDEPENDENT-REVIEW.md` |
| Baru | `docs/evidence/P6-R1-REVIEW-R2.4/VERIFICATION-C2.json` |
| Baru | `scripts/p6/check_p6_r2.4_boundary.py` |

Tidak diubah: 9 file tersertifikasi R2.4, `MANIFEST.json`, `MANIFEST.sha256`,
`scripts/p6/generate_p6_r2.4.py`, seluruh isi R2.1, source candidate, produksi/staging,
`.opencode/agents/numlock.md`.
