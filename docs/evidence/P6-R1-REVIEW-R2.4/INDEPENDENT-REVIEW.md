# INDEPENDENT-REVIEW — P6-R1-REVIEW-R2.4

**Tanggal:** 2026-12-16
**Mode:** read-only lokal. Tidak ada akses produksi/staging, tidak ada regenerasi atau penulisan ulang
artefak R2.1/R2.4, tidak ada perubahan source candidate, tidak ada operasi Git.
**Executor:** `numlock` (single executor, tanpa subagent).
**Klasifikasi tugas:** NEW TASK · reasoning L3 · risiko R2.

---

## 1. Ruang lingkup dan metodologi

Review ini memeriksa artefak aktual, bukan laporan penyelesaian sebelumnya. Metode:

1. Menghitung ulang seluruh hash (`shasum -a 256`) dan ukuran byte setiap file paket serta setiap file R2.1.
2. Menghitung ulang aggregate dengan dua interpretasi urutan (`sort` per baris gabungan vs `sort` per path).
3. Menjalankan ulang `python3 scripts/p6/generate_p6_r2.4.py check` (read-only) terhadap paket.
4. Menjalankan ulang `generate` dua kali ke direktori temporer terpisah, lalu membandingkan byte
   keempat artefak deterministik dengan byte paket.
5. Menderivasi ulang secara independen dari raw snapshot: census 19 sheet, atribusi 13 order tanpa link,
   saldo BalanceLedger, 1:1 recognition, resolusi ExpenseID, klasifikasi 22 item standard cost,
   dan daftar header-only sheet — memakai kode sendiri, bukan generator R2.4.
6. Mencocokkan hasil derivasi independen dengan angka yang diklaim di `VERIFICATION.json`,
   `GENERATOR-VALIDATION.json`, `F3-STANDARD-COST-RECONCILIATION.json`, `FINDINGS-RECONCILIATION.json`.
7. Membaca ulang register E1–E4 dan acceptance matrix A1–A10 di paket R2.1 (read-only).

Label bukti yang dipakai di seluruh laporan:

| Label | Arti |
|---|---|
| `TERUKUR` | Diverifikasi ulang sendiri pada sesi ini, dengan perintah dan exit code. |
| `DUKUNGAN_LOG` | Hanya didukung artefak log eksekusi sebelumnya; tidak diukur ulang. |
| `INFERENSI` | Kesimpulan turunan dari artefak, bukan dari bukti sumber langsung. |
| `BELUM_TERVERIFIKASI` | Tidak dapat diverifikasi pada sesi ini. |

---

## 2. Konfirmasi perubahan language policy

File yang diubah: `.opencode/agents/numlock.md` (hanya penambahan, tidak ada penghapusan).

- Blok `## Language policy (mandatory)` muncul **tepat satu kali** (`grep -c` = 1) `TERUKUR`.
- Frontmatter tidak berubah: `mode: primary`, `model: 9router/numlock-explore-free`, `permissions: []`.
- Isi lama (baris 8–36: batas otorisasi, clasp, Git, browser, Rule 7/8, @685) tetap utuh — diff hanya `+15` baris.
- Tidak ada agent/subagent baru: `.opencode/agents/` hanya berisi `numlock.md`; jumlah `mode: subagent` = 0 `TERUKUR`.
- Tidak ada perubahan provider, model, API key, atau autentikasi.
- `git diff --check` exit `0` `TERUKUR`.

Catatan: file owner-level `~/.config/opencode/AGENTS.md` sudah memuat kebijakan bahasa yang setara. Karena
itu kebijakan kini ada di dua file berbeda (owner-level dan project agent), bukan duplikasi di dalam satu file.
Tidak ada konflik norma: keduanya menetapkan Bahasa Indonesia sebagai default.

---

## 3. Rekonsiliasi inventaris paket

### 3.1 Isi nyata paket

11 file di `docs/evidence/P6-R1-REVIEW-R2.4/` + 1 generator di `scripts/p6/generate_p6_r2.4.py` = **12 file**.

### 3.2 Isi `MANIFEST.json`

`fileCount = 9`, `totalBytes = 32153`, `aggregateSha256 = ea84c0a3…72495`. `TERUKUR`.

| Status | File | Alasan |
|---|---|---|
| Tercakup manifest (9) | `EXECUTION-LOG.json`, `F3-STANDARD-COST-RECONCILIATION.json`, `FINDINGS-RECONCILIATION.json`, `GENERATOR-SHA256.txt`, `GENERATOR-VALIDATION.json`, `R2.1-IMMUTABILITY.json`, `README.md`, `VERIFICATION.json`, `baseline/R2.1-BASELINE.json` | inventaris paket |
| Dikecualikan (1) | `MANIFEST.json` | self-identity; dinyatakan eksplisit di field `selfIdentity` |
| Dikecualikan (1) | `MANIFEST.sha256` | self-identity; sidecar memuat `sha256(MANIFEST.json)` |
| Di luar paket (1) | `scripts/p6/generate_p6_r2.4.py` | dicatat lewat `generatorSha256` + `generatorPath` + `GENERATOR-SHA256.txt`, bukan lewat inventaris file |

**Kesimpulan:** selisih 12 vs 9 **bukan omisi**. Dua file dikecualikan secara sengaja dan terdokumentasi
(aturan self-identity), satu file berada di luar direktori paket dan diikat oleh hash.
Tidak ada file paket yang tidak tercakup: `check` melaporkan `unexpected` = 0 `TERUKUR`.

### 3.3 Autentikasi manifest

- `MANIFEST.sha256` = `aded6e3ec8d3add05e65ed444dfb432e647a4ae1c7140eee2554c32783e9498e`
  = `sha256(MANIFEST.json)` `TERUKUR`.
- Hash 9 file tercatat di manifest identik dengan hash terukur `TERUKUR` (9/9).
- `totalBytes` 32153 identik `TERUKUR`.
- `GENERATOR-SHA256.txt` = `38c13687acecf6c3317cba07453aa6ae28fbb0aa7742ddefc8f324c0b409a46b`
  = hash generator di disk `TERUKUR`.

### 3.4 Cacat dokumentasi aggregate (minor, tidak merusak integritas)

`aggregateSha256` **hanya** cocok bila baris `"<sha256>  <relpath>\n"` diurutkan **berdasarkan path**.
Jika string metodologi `"sha256 over sorted '<sha256>  <relpath>\n' lines"` dibaca literal (sort atas baris
gabungan), hasilnya `1e4f31d0…9be9f` ≠ `ea84c0a3…72495`. `TERUKUR` untuk kedua interpretasi.

Artinya: nilai aggregate benar, tetapi kalimat metodenya ambigu dan dapat menghasilkan "kegagalan" palsu bagi
verifikator independen yang membaca literal. Ini temuan dokumentasi, bukan pelanggaran integritas.

**Risiko struktural:** karena generator berada di luar direktori paket, paket tidak self-contained. Pemindahan
direktori atau pengarsipan tanpa repo akan memutus klaim reproduksi.

---

## 4. Imutabilitas R2.1

Sumber: `/Users/azer/Documents/Codex/2026-11-29/new-chat/db-simplification/P6-R1-REVIEW-R2.1`
(dibaca read-only, tidak dimodifikasi).

- Jumlah file: **13** `TERUKUR`.
- Total byte: **76719** `TERUKUR`.
- Aggregate (path-sorted, newline akhir): `0c78c47d67ebcc7aa2bfdafa68a20ee5192dcde1fb1e627f01013a672751026a`
  — **identik** dengan `R2.1-BASELINE.json` dan `postWorkAggregateSha256` `TERUKUR`.
- 13/13 hash individual dan 13/13 ukuran byte identik dengan baseline `TERUKUR`.
- `unexpectedNewFiles` = `[]` sesuai kenyataan; tidak ada file baru di direktori R2.1 `TERUKUR`.
- Sidecar R2.1 (`P6-R1-EVIDENCE-MANIFEST.sha256` = `416e1cd1…49c82`) masih sah terhadap byte manifest
  R2.1 itu sendiri `TERUKUR`.

### 4.1 Temuan: baseline memuat `.DS_Store`

`R2.1-BASELINE.json` memasukkan `.DS_Store` (6148 byte) sebagai salah satu dari "13 file". Maka "13 file
R2.1" = 12 artefak + 1 berkas metadata macOS, bukan 13 artefak bukti. Konsekuensi operasional: bila Finder
menyentuh direktori itu, hash agregat berubah dan `stage_baseline` akan berhenti dengan
`BLOCKED: R2.1 no longer matches the captured baseline` (perilaku fail-closed, benar, tetapi rapuh).

### 4.2 Temuan: drift manifest R2.1 terkonfirmasi independen

| Artefak | Ukuran di manifest | Ukuran nyata | Hash cocok |
|---|---|---|---|
| `P6-R1-ACCEPTANCE-MATRIX.json` | 17632 | 17834 | tidak |
| `P6-R1-EXCEPTION-REGISTER.json` | 4160 | 3773 | tidak |
| `P6-R1-REFERENTIAL-INTEGRITY.json` | 2219 | 2219 | tidak |

`TERUKUR`. Ini bukan kerusakan data: ketiga artefak diedit setelah manifest 14:19Z. R2.4 mencatatnya dan
**tidak** menulis ulang R2.1 — sesuai batas tugas.

### 4.3 Temuan tambahan (R2.1, di luar cakupan R2.4)

`P6-R1-GENERATOR-VALIDATION.json` menyatakan `"artifacts_validated": 9`, tetapi array `artifacts` berisi 8
entri dan `P6-R1-EVIDENCE-MANIFEST.json#artifacts` juga berisi 8 kunci. Selisih 9 vs 8 tidak dijelaskan di
R2.1 dan tidak dibahas di R2.4. `TERUKUR`. Tidak memblokir, tetapi menambah bukti bahwa envelope R2.1
memang mengandung cacat hitung.

---

## 5. Asesmen rekonstruksi generator

`scripts/p6/generate_p6_r2.4.py` (801 baris).

| Pertanyaan | Hasil | Label |
|---|---|---|
| Provenance terdokumentasi? | Ya: docstring menyatakan RECONSTRUCTION, `generatorReconstructed: true`, `originalFilePresentOnDisk: false`, plus daftar `unrecoverableBehaviours` | `TERUKUR` |
| Perhitungan dapat ditelusuri ke snapshot asli? | Ya: seluruh angka berasal dari `production-snapshot-raw.json` (sha `90ecdcc0…99e96`) dan `Numlock Transaction.xlsx` (sha `09cb561b…f473e6`), keduanya terverifikasi ada dan cocok | `TERUKUR` |
| Empat artefak deterministik identik antar run independen? | Ya. Dua run baru ke direktori temporer terpisah: `GENERATOR-VALIDATION.json` `f75b8e62…`, `FINDINGS-RECONCILIATION.json` `125f2f7c…`, `F3-STANDARD-COST-RECONCILIATION.json` `9ad19690…`, `README.md` `2882fa2e…` — identik run A = run B = byte paket | `TERUKUR` |
| Output terisolasi dari R2.1? | Ya: generator hanya membaca R2.1; `stage_baseline` menolak rebaseline; satu-satunya penulisan ke R2.1 = tidak ada (path tulis semuanya di bawah `PKG` atau `tempfile.mkdtemp`) | `TERUKUR` (inspeksi kode + imutabilitas §4) |
| Limitasi terdokumentasi akurat? | Ya, termasuk pernyataan eksplisit "validates values, not byte-identical re-emission of R2.1" | `TERUKUR` |

**Tidak diklaim:** replay byte-identical generator R2.1 asli. Generator asli tidak ada di disk; hash-nya
tidak pernah tercatat (`generator_sha256: "pending"` di R2.1). Karena itu setiap angka yang "sama" adalah
kesamaan **nilai hasil derivasi ulang**, bukan kesamaan proses.

### 5.1 Temuan telemetri eksekusi

`EXECUTION-LOG.json` mencatat 5 stage (`baseline`, `generate`, `verify`, `manifest_negative_controls`,
`pre_manifest_check`). Kode `pipeline` menjalankan stage ke-6 (`final_check_after_manifest`, baris 792)
**setelah** log ditulis (baris 790), sehingga hasilnya hanya tercetak ke stdout dan tidak pernah tersimpan.
`TERUKUR`. Dampak: klaim integritas akhir bersandar pada stdout yang hilang, bukan pada log persisten —
meski `check` yang saya jalankan ulang sekarang PASS.

### 5.2 Catatan siklus manifest

`stage_manifest` dipanggil **dua kali** dalam `pipeline` (baris 785 dan 791). Manifest final mencakup
`EXECUTION-LOG.json` karena ia ditulis sebelum pemanggilan kedua. Urutan ini konsisten dengan byte paket
(hash log tercantum di manifest dan cocok) `TERUKUR`.

---

## 6. Asesmen assertion F2

Predikat: `unlinked == 13 and user13c == 3 and dekker == 10 and user13c + dekker == unlinked`.

- Kasus positif (3/10/13) → PASS. `TERUKUR` (dijalankan ulang; hasil derivasi independen saya: 13 unlinked,
  `dekker.log@gmail.com` = 10, `USER_13C…9075` = 3, `PrimaryTransactionLinks` = 82 baris dari 79 order).
- Empat kontrol negatif gagal karena alasan yang dimaksud:

| Kontrol | Input | Alasan gagal | Sesuai maksud |
|---|---|---|---|
| `swapped_attribution_10_3` | 10/3/13 | klausa `user13c == 3` | ya |
| `plausible_wrong_split_4_9` | 4/9/13 | klausa `user13c == 3` | ya |
| `all_from_one_creator_13_0` | 13/0/13 | klausa `dekker == 10` | ya |
| `correct_split_wrong_total_3_10_12` | 3/10/12 | klausa `unlinked == 13` (dan `user13c+dekker == unlinked`) | ya |

- Tidak dapat lolos saat total tidak konsisten: total diuji dua kali (`unlinked == 13` dan
  `user13c + dekker == unlinked`) → kasus (2,11,13) juga gagal `TERUKUR`.
- Koreksi tidak melemahkan validasi asli: predikat bersifat **fail-closed** dengan angka eksplisit; ia justru
  lebih ketat daripada self-check R2.1 yang runtuh ke int/bool.
- Klasifikasi akar masalah tetap `artifact-inferred`
  (`rootCauseEvidenceClass: INFERRED_FROM_OBSERVED_ARTIFACT_NOT_FROM_SOURCE`). Tidak ditemukan bukti sumber
  langsung di sesi ini (generator R2.1 tidak ada). Klaim R2.4 konsisten dengan bukti yang tersedia.

Catatan: predikat bersifat hard-coded terhadap census tertentu. Konsekuensi yang diterima — perubahan data
sah akan memicu FAIL (fail-closed), dan predikat ini tidak dapat dipakai ulang untuk dataset lain.

---

## 7. Review 22 item F3

Derivasi ulang independen (`PurchaseCost / UsableQty` vs `RecipeStandardCost.StandardCost` via
`InventoryItems.SourceIngredientID`, toleransi 0.001) menghasilkan **22 item: 14 MATCH, 8 DISCREPANCY,
0 NOT_REPRODUCIBLE** — identik dengan artefak, termasuk seluruh nilai `derived`, `standard`, dan `delta`
`TERUKUR`.

Delapan diskrepansi, dinilai satu per satu:

| Ingredient | derived | standard | delta | Bukti angka | Penjelasan eksplisit | Status |
|---|---|---|---|---|---|---|
| ING-009 | 19.167 | 20.000 | −0.833 | lengkap | hanya lewat E3 (UOM carton→ml, UsableQty 1.000 vs numerator 12.000) | INFERENSI |
| ING-010 | 28.571 | 28.333 | +0.238 | lengkap | **tidak ada** penjelasan spesifik | GAP |
| ING-011 | 0.211 | 0.421 | −0.210 | lengkap | **tidak ada** penjelasan spesifik | GAP |
| ING-018 | 2857.143 | 2500.000 | +357.143 | lengkap | hanya lewat E3 (gr→slice, 21 vs 24) | INFERENSI |
| ING-020 | 20.000 | 19.000 | +1.000 | lengkap | **tidak ada** penjelasan spesifik | GAP |
| ING-021 | 1.300 | 1.500 | −0.200 | lengkap | **tidak ada** penjelasan spesifik | GAP |
| ING-031 | 950.000 | 1000.000 | −50.000 | lengkap | **tidak ada** penjelasan spesifik | GAP |
| ING-034 | 100.000 | 10.000 | +90.000 | lengkap | **tidak ada** penjelasan spesifik | GAP |

Kesimpulan: klasifikasi **22/22 terdokumentasi** benar dan **bukan** 22/22 exact match — artefak menyatakan
`matched: 14`, `discrepancies: 8` secara eksplisit. Namun syarat "explicit explanation" per item **belum
terpenuhi** untuk 5 dari 8 diskrepansi: `discrepancyRegister` hanya memuat angka, tanpa hipotesis penyebab
atau rujukan baris. Ini gap dokumentasi, bukan gap perhitungan.

Penjelasan `19/22` vs `14/22` di `historicalReconciliation` ("denominator/numerator tidak reproducible,
perbandingan lebih longgar") adalah `INFERENSI`: generator asli tidak ada, sehingga sebab tepatnya tidak
dapat dibuktikan. Register E3 R2.1 sendiri masih memuat kalimat saling bertentangan
("`PurchaseCost / UsableQty` for 19 of 22" berdampingan dengan "8 mismatches") — R2.4 tidak mewarisi
kontradiksi itu ke artefaknya, tetapi juga tidak membedahnya secara eksplisit sebagai cacat E3.

---

## 8. Penilaian disposisi F1–F6

| ID | Disposisi R2.4 | Penilaian independen | Label |
|---|---|---|---|
| F1 | `CLOSED_LOCAL`, A1/A2/A10 tetap UNPROVEN | Sesuai. Acceptance matrix R2.1 berisi 10 item, tiap item punya `status` + `evidence_ref`; A1, A2, A10 = UNPROVEN. Tidak ada bukti baru yang membenarkan promosi. A10 tetap turunan A2. | `TERUKUR` |
| F2 | `CLOSED_LOCAL`, assertion dikoreksi | Didukung: data 3/10/13 terderivasi ulang; predikat fail-closed; 1 positif + 4 negatif bekerja. Akar masalah tetap `artefak-inferensi`. | `TERUKUR` (data) / `INFERENSI` (akar masalah) |
| F3 | `CLOSED_LOCAL`, 14/22 + 8 diskrepansi | Angka benar dan reproducible; penjelasan per item belum lengkap (§7). `CLOSED_LOCAL` dapat diterima sebagai "terderivasi ulang", tidak sebagai "sebab diketahui". | `TERUKUR` (angka) / `INFERENSI` (sebab) |
| F4 | `CLOSED_LOCAL`, ProductVariants hadir | Terverifikasi: 4 file, 9 kemunculan, per-file 4, 0 token tulis pada baris referensi. 7 sheet tetap `METHODOLOGY_UNRESOLVED` (InventoryOpenings, OrderLines, Orders, PurchaseEventResolutions, RecipeStandardCost, TreasuryOperations, tabops) dan **tidak** dinaikkan menjadi PASS. Heuristik statis dinyatakan bukan bukti runtime. | `TERUKUR` |
| F5 | `CLOSED_LOCAL`, hash snapshot + identitas generator | Raw snapshot `90ecdcc0…99e96` cocok dengan deklarasi; generator sha `38c13687…46b` cocok dengan manifest, `GENERATOR-SHA256.txt`, dan file di disk. Yang tersertifikasi adalah identitas **generator rekonstruksi**, bukan generator R2.1 asli. Judul F5 ("generator raw-snapshot hash") ambigu karena mencampur dua klaim. | `TERUKUR` |
| F6 | `UNPROVEN_BLOCKED_AUTH` | Dipertahankan. Saya **tidak** mencoba rute live dan **tidak** mencoba melewati `invalid_grant`; status blokir adalah warisan R2.1, bukan pengukuran baru sesi ini. | `DUKUNGAN_LOG` |
| F2c | `CLOSED_LOCAL`, cacat manifest R2.1 dicatat | Terkonfirmasi independen (§4.2). R2.1 tidak ditulis ulang. | `TERUKUR` |

Temuan lintas: seluruh 15 check di `VERIFICATION.json` berstatus PASS dan semuanya dapat saya reproduksi
secara numerik, termasuk `f1_matrix_a1_a10`, `f4_product_variants_present`,
`f4_product_variants_role_agrees`, `ledger_balanced` (358 posting, debit = kredit = 5.003.131,58),
`recognition_1to1` (79/79), `header_only_11` (11 sheet), `purchase_expenseID_resolved` (16/16),
dan 19 nilai census `TERUKUR`.

Perlu dicatat: laporan R2.1 memakai frasa "All evidence properly manifested with SHA256 hashes" dan
"Generator executed end-to-end with validated output" — dua klaim yang, berdasarkan §4.2 dan §5, tidak
sepenuhnya benar untuk envelope R2.1. R2.4 sudah mengoreksi hal ini; tidak ada klaim serupa yang berlebihan
di artefak R2.4.

---

## 9. Review exception register E1–E4

Register asli: `P6-R1-REVIEW-R2.1/artifacts/P6-R1-EXCEPTION-REGISTER.json`, `generatedAt` 2026-12-15T14:17:49Z.

| ID | Temuan asli | Bukti pendukung | Disposisi saat ini | Ketidakpastian tersisa | Perlu acceptance owner | Blokir closure formal |
|---|---|---|---|---|---|---|
| E1 | 3 order (ORD-b20fb5102, ORD-6ba215d1c, ORD-1c42b2de) punya event RECOGNITION yang tertaut ke TransactionOperations non-COMMITTED (2 DONE, 1 MISSING); revenue 12.000 + 6.000 + 12.000 = 30.000 | Angka 30.000 konsisten dengan selisih 21.432.000 (ledger/operasional) − 21.402.000 (proyeksi recognised) | `documented_for_preservation` | Keputusan akuntansi (koreksi vs preservasi) belum diambil; status COMMITTED aktual di produksi beku tidak dapat dibaca | Ya | Tidak memblokir review ini; memblokir penutupan bersyarat |
| E2 | 8 akun (4000, 5000, 6100, 6200, 6300, 6310, 6400, 6500) tanpa `NormalBalance` di snapshot; E5 digabung ke E2 | Daftar akun & catatan "6 akun tambahan selain 4000/5000" konsisten secara internal | `documented_for_preservation` | Nilai `NormalBalance` pasca-migrasi UNPROVEN (tidak ada capture produksi) | Ya | Tidak memblokir review; perlu jendela akuntansi P5 |
| E3 | 3 ingredient dengan konflik UOM (ING-009 carton→ml 1.000 vs 12.000; ING-018 gr→slice 21 vs 24; ING-032 pack→pcs 200 vs 25); 14/22 match, 8 mismatch | 14/22 dan 8 ID diskrepansi terderivasi ulang persis; ING-032 memang match standard cost (900 = 900), jadi konflik UOM ≠ mismatch biaya | `documented_for_preservation` | Teks E3 memuat kontradiksi internal "19 of 22" vs "8 mismatch"; sebab angka 19 tidak dapat direkonstruksi | Ya (review standard cost) | Tidak memblokir review; memerlukan koreksi teks E3 |
| E4 | 13 order tanpa baris PrimaryTransactionLinks, dibuat 3 × `USER_13C…` dan 10 × `dekker.log@gmail.com`, diduga era aplikasi di luar scope migrasi V816 | Terderivasi ulang persis (79 order, 82 link, 13 unlinked, 3/10) | `documented_for_preservation` | Status "di luar scope V816" adalah inferensi, bukan bukti migrasi; E1 ⊂ E4 dikonfirmasi secara struktur | Ya | Tidak memblokir review |
| E5 | Digabung ke E2 | Dinyatakan eksplisit di register dan laporan | `merged_into_E2` | Tidak ada | Ya (sebagai bagian E2) | Tidak |

Tidak ada exception yang saya hapus, turunkan, atau diam-diam selesaikan. Keempatnya (plus E5) tetap
memerlukan acceptance owner sebelum penutupan formal P6.

---

## 10. Perintah verifikasi dan exit code

| # | Perintah | Exit | Hasil |
|---|---|---|---|
| 1 | `python3 scripts/p6/generate_p6_r2.4.py check` | `0` | `PASS package integrity (9 files, 32153 bytes, aggregate ea84c0a3404a3abd...)` |
| 2 | `python3 scripts/p6/generate_p6_r2.4.py generate <tmp>/a` | `0` | 4 artefak ditulis ke direktori temporer |
| 3 | `python3 scripts/p6/generate_p6_r2.4.py generate <tmp>/b` | `0` | 4 artefak identik byte dengan run a dan dengan paket |
| 4 | `shasum -a 256` atas 9 file manifest + agregat | `0` | 9/9 hash cocok; aggregate cocok (interpretasi path-sorted); `totalBytes` 32153 cocok |
| 5 | `shasum -a 256 MANIFEST.json` vs `MANIFEST.sha256` | `0` | cocok (`aded6e3e…8e`) |
| 6 | `shasum -a 256 scripts/p6/generate_p6_r2.4.py` | `0` | `38c13687…46b`, cocok dengan manifest + `GENERATOR-SHA256.txt` |
| 7 | `shasum -a 256` atas 13 file R2.1 + agregat path-sorted | `0` | 13/13 cocok; aggregate `0c78c47d…026a` cocok; 76719 byte |
| 8 | `shasum -a 256` raw snapshot + workbook | `0` | `90ecdcc0…99e96`, `09cb561b…f473e6` cocok |
| 9 | derivasi ulang independen (Python, snapshot saja) | `0` | 44 sheet; 79 order/82 link/13 unlinked (3+10); ledger 358 posting seimbang 5.003.131,58; 79/79 recognition; 16/16 ExpenseID; 11 header-only; 22 item F3 = 14/8/0; 19/19 census cocok |
| 10 | `grep -o ProductVariants <candidate>/*.js \| wc -l` + `grep -c` per file | `0` | 9 kemunculan di 4 file (1/1/5/1), 81 file candidate |
| 11 | `git diff --check -- .opencode/agents/numlock.md` | `0` | tidak ada whitespace error |
| 12 | `git status --short docs/evidence .opencode/agents` | `0` | hanya ` M .opencode/agents/numlock.md` + paket R2.4 untracked; R2.1 tidak tersentuh |

Tidak ada perintah yang menulis ke R2.1, R2.4, source candidate, produksi, atau staging. Direktori temporer
yang dibuat untuk uji determinisme sudah dihapus.

### 10.1 Efek samping penempatan laporan ini (terukur, disengaja)

`python3 scripts/p6/generate_p6_r2.4.py check` dijalankan **sebelum** laporan ini ditulis → exit `0`.
Dijalankan **sesudah** laporan ini ditulis di dalam direktori paket (path wajib menurut penugasan) → exit `1`
dengan `FAIL unexpected: INDEPENDENT-REVIEW.md`.

Penyebab: `stage_check` menolak file yang tidak tercantum di `MANIFEST.json`, dan manifest tidak (dan tidak
boleh, tanpa otorisasi) memuat laporan review eksternal. Kesimpulan: integritas 9 file tersertifikasi masih
utuh (hash dan aggregate tidak berubah); yang berubah hanya status pemeriksaan paket karena keberadaan
deliverable review di dalamnya. Ini harus diselesaikan oleh owner: terima sebagai file di luar manifest,
atau re-issue manifest atas otorisasi eksplisit.

---

## 11. Klasifikasi temuan

### PASS

| ID | Temuan | Bukti |
|---|---|---|
| P1 | Integritas paket R2.4 utuh: 9/9 hash, sidecar, aggregate, generator sha | `TERUKUR` |
| P2 | Rekonsiliasi inventaris 12 vs 9 selesai: pengecualian disengaja & terdokumentasi, bukan omisi | `TERUKUR` |
| P3 | R2.1 byte-identical: 13 file, 76719 byte, aggregate `0c78c47d…` | `TERUKUR` |
| P4 | Drift manifest R2.1 (3 artefak) terkonfirmasi, tidak ditulis ulang | `TERUKUR` |
| P5 | Determinisme 4 artefak terbukti lewat 2 run independen | `TERUKUR` |
| P6 | Assertion F2 fail-closed; 1 positif + 4 negatif bekerja sesuai maksud | `TERUKUR` |
| P7 | F3 14/8/0 terderivasi ulang persis, termasuk seluruh delta | `TERUKUR` |
| P8 | F4 ProductVariants: 4 file, 9 kemunculan, 0 token tulis pada baris referensi | `TERUKUR` |
| P9 | F5 raw snapshot hash + identitas generator rekonstruksi tercatat nyata | `TERUKUR` |
| P10 | Language policy ditambahkan tepat sekali; agent tetap tunggal; model/permission tidak berubah | `TERUKUR` |

### UNPROVEN (dipertahankan, benar)

| ID | Temuan | Alasan |
|---|---|---|
| U1 | A1, A2, A10 audit acceptance | Tidak ada census owner 7 sheet header-only; row count ≠ bukti sel-level; A10 turunan A2 |
| U2 | F6 sertifikasi produksi sel-level | `invalid_grant`, tanpa rute live; tidak dicoba ulang, tidak dilewati |
| U3 | 7 perbedaan peran sheet (InventoryOpenings, OrderLines, Orders, PurchaseEventResolutions, RecipeStandardCost, TreasuryOperations, tabops) | `METHODOLOGY_UNRESOLVED`; heuristik jendela ±20 baris over/under-detect |
| U4 | Status "di luar scope migrasi V816" untuk 13 unlinked order (E4) | Inferensi, bukan bukti migrasi |

### BLOCKED

| ID | Temuan | Status |
|---|---|---|
| B1 | Pengukuran live produksi/staging (F6) | `BLOCKED_AUTH` — diwarisi; tidak ada upaya bypass |

### FAIL — tidak ada kegagalan integritas atau perhitungan

Tidak ditemukan satu pun hash, ukuran, angka derivasi, atau kontrol negatif yang salah. `check` exit `0`.

### Gap dokumentasi (menyebabkan status CONDITIONAL)

| ID | Gap | Bukti | Dampak |
|---|---|---|---|
| G1 | 5 dari 8 diskrepansi F3 (ING-010, ING-011, ING-020, ING-021, ING-031, ING-034) tanpa penjelasan spesifik per item | §7; `discrepancyRegister` hanya memuat angka | Menghalangi klaim "setiap diskrepansi dijelaskan" |
| G2 | String `aggregateMethod` ambigu (sort baris gabungan vs sort per path) | §3.4; `1e4f31d0…` vs `ea84c0a3…` | Risiko "FAIL" palsu bagi verifikator independen |
| G3 | `EXECUTION-LOG.json` tidak mencatat stage `final_check_after_manifest` (ditulis sebelum stage itu berjalan) | §5.1; kode baris 790 vs 792 | Klaim integritas akhir tanpa jejak persisten |
| G4 | `R2.1-BASELINE.json` memasukkan `.DS_Store` dalam "13 file"; R2.1 sendiri menyebut `artifacts_validated: 9` untuk 8 artefak | §4.1, §4.3 | Salah hitung konseptual, rapuh terhadap metadata macOS |
| G5 | Judul F5 mencampur dua klaim (hash snapshot vs identitas generator) | §8 | Ambiguitas pembacaan; isi substansi benar |

---

## 12. Risiko tersisa dan keputusan owner

### Risiko

1. **F6 tetap UNPROVEN_BLOCKED_AUTH.** Tidak ada sertifikasi sel-level produksi pasca-migrasi. Tidak ada
   jalur verifikasi lain yang sah dalam batas tugas ini.
2. **Generator asli R2.1 tidak dapat dipulihkan.** Semua reproduksi adalah kesamaan nilai, bukan replay
   byte-identical. Klaim masa depan harus dibatasi pada pernyataan itu.
3. **Paket tidak self-contained** (generator di luar direktori paket). Pengarsipan tanpa repo memutus
   reproduksi.
4. **Baseline R2.1 memuat `.DS_Store`.** Sentuhan Finder akan mengubah aggregate dan memicu fail-closed.
5. **Heuristik dependency matrix tetap tidak otoritatif** untuk keputusan retensi sheet; 7 perbedaan
   metode belum terselesaikan.
6. **Kontradiksi teks E3** ("19 of 22" berdampingan dengan "8 mismatch") masih ada di register R2.1 dan
   belum dikoreksi.
7. **`check` paket kini exit `1`** karena `INDEPENDENT-REVIEW.md` berada di dalam direktori paket tanpa
   tercantum di manifest (§10.1). Integritas 9 file tersertifikasi tidak berubah; status pemeriksaan paket
   berubah dan memerlukan keputusan owner.

### Keputusan yang diperlukan owner

| # | Keputusan | Alasan |
|---|---|---|
| D1 | Terima atau tolak penutupan P6 dengan A1/A2/A10 + F6 tetap UNPROVEN | Review ini tidak mengubah status bukti |
| D2 | Setujui remediasi dokumentasi G1–G5 (tanpa mengubah byte bukti R2.1) | Gap terukur, perbaikan murah, tetapi tetap memerlukan otorisasi karena menyentuh artefak paket |
| D3 | Tetapkan disposisi akuntansi E1/E2/E3 (jendela P5) atau terima sebagai preservasi permanen | Exception register memerlukan acceptance eksplisit |
| D4 | Putuskan apakah `.DS_Store` dikeluarkan dari definisi baseline R2.1 (tanpa mengubah R2.1) | Menentukan arti "13 file" dan kestabilan baseline |
| D5 | Putuskan apakah pemilihan source baseline dan tata kelola test boleh dimulai | Di luar wewenang review ini; dilarang melanjutkan tanpa otorisasi |
| D6 | Putuskan status `INDEPENDENT-REVIEW.md` terhadap manifest paket (§10.1) | Tanpa keputusan ini `check` tetap exit `1` |

### Rekomendasi

Jangan menutup P6 sebelum D1 dan D3 terjawab. G1–G5 tidak merusak integritas bukti, tetapi G1 secara
langsung bertabrakan dengan syarat "setiap diskrepansi memiliki penjelasan eksplisit", dan G2/G3 dapat
membuat verifikator independen berikutnya menyimpulkan FAIL secara keliru.

---

## KESIMPULAN

**INDEPENDENT_REVIEW_CONDITIONAL — REMEDIATION_REQUIRED**

Alasan: seluruh integritas kriptografis, seluruh angka derivasi, kontrol negatif manifest, determinisme, dan
imutabilitas R2.1 **PASS terukur**. Status CONDITIONAL diberikan karena 5 gap dokumentasi (G1–G5) — terutama
penjelasan per item untuk 5 dari 8 diskrepansi F3 serta ambiguitas metode aggregate — bukan karena kegagalan
bukti. F6 tetap UNPROVEN_BLOCKED_AUTH dan E1–E4 tetap memerlukan acceptance owner.

Review independen ini tidak memberi otorisasi penutupan formal P6, tidak memilih source baseline, dan tidak
memulai tata kelola test. Berhenti di sini menunggu review serta otorisasi owner.
