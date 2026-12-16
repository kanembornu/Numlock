# ACCEPTANCE-DRAFT-E1-E4 — keputusan `ACCEPTED_PRESERVED`

**Tanggal:** 2026-12-16
**Dasar:** rekomendasi Phase C.2 (opsi 1 — acceptance tanpa penulisan data); owner menyatakan setuju.
**Mode:** dokumentasi saja. Tidak ada penulisan ke workbook, R2.1, 9 file tersertifikasi R2.4, atau source
candidate. Tidak ada deploy, migrasi, atau perubahan kredensial/OAuth/trigger/Script Properties.
**Klasifikasi:** CURRENT TASK · reasoning L2 · risiko R2.

---

## 1. Keputusan

| Butir | Isi |
|---|---|
| Keputusan | E1, E2, E3, E4, dan E5 (sebagai bagian E2) diterima sebagai **`ACCEPTED_PRESERVED`** |
| Objek keputusan | disposisi exception, bukan perubahan data |
| Perubahan data | **nol** |
| Perubahan artefak R2.1 | **nol** |
| Status sebelumnya | `documented_for_preservation` |
| Status setelah keputusan | `ACCEPTED_PRESERVED` (dicatat di dokumen ini, bukan dengan menulis ulang register R2.1) |

Keputusan ini **tidak** menutup P6 secara formal dan **tidak** memberi otorisasi tulis apa pun. Penutupan
formal tetap memerlukan keputusan owner D1 dan penyelesaian/akseptasi F6.

---

## 2. Cakupan penerimaan per exception

| ID | Kondisi yang diterima | Bukti terukur | Risiko residu yang **diterima** owner | Yang **tidak** termasuk penerimaan | Acceptance owner |
|---|---|---|---|---|---|
| **E1** | 3 order dengan event RECOGNITION tertaut ke `TransactionOperations` non-`COMMITTED`; revenue 30.000 | 3 order ada; `OrderLines` 12.000 / 6.000 / 12.000; event `RECOGNITION` jumlah sama; 2 operation `DONE`, 1 order tanpa operasi | 30.000 berada di ledger/operasional tetapi di luar proyeksi recognised; keputusan akuntansi ditunda | Bukan pernyataan bahwa ketiga order "benar"; bukan koreksi jurnal; bukan pernyataan bahwa status produksi = snapshot | Diperlukan dan **diberikan** |
| **E2** | 8 akun tanpa `NormalBalance`: 4000, 5000, 6100, 6200, 6300, 6310, 6400, 6500; E5 digabung | 23 akun total; tepat 8 kosong | Nilai `NormalBalance` pasca-migrasi tetap UNPROVEN; laporan bisa salah tanda bila akun dipakai | Bukan pengisian nilai; bukan pernyataan bahwa nilai produksi sama dengan snapshot | Diperlukan dan **diberikan** |
| **E3** | 3 konflik UOM (ING-009, ING-018, ING-032) + 8 mismatch standard cost | 22 item = 14 match / 8 diskrepansi / 0 tak-repro; ING-018 terjelaskan numerator UOM 24 vs UsableQty 21 | HPP untuk item bermasalah tetap tidak akurat sampai task koreksi dijalankan; ING-034 potensi overstated ×10 | Bukan pengesahan angka standard cost; bukan pembatalan review akurasi; bukan izin mengubah resep/ingredient | Diperlukan dan **diberikan** |
| **E4** | 13 order tanpa `PrimaryTransactionLinks`; 3 × `USER_13C…`, 10 × `dekker.log@gmail.com` | 79 order, 82 link, 13 unlinked, 3/10; E1 ⊂ E4 | Status "di luar scope migrasi V816" tetap inferensial | Bukan bukti migrasi; bukan izin repointing lintas sheet | Diperlukan dan **diberikan** |
| **E5** | Tidak independen; digabung ke E2 | Tidak ada baris E5 terpisah; catatan penggabungan eksplisit | Tidak ada | — | Diperlukan dan **diberikan** (sebagai bagian E2) |

Yang **tidak** diubah oleh dokumen ini: register E1–E4 di R2.1, `P6-R1-ACCEPTANCE-MATRIX.json`,
`R2.1-BASELINE.json`, `P6-R1-IMMUTABILITY.json`, dan seluruh 9 file tersertifikasi R2.4.

---

## 3. Konsekuensi terhadap status temuan

| Temuan | Sebelum | Sesudah |
|---|---|---|
| E1–E5 sebagai gate P6 | terbuka, menunggu acceptance | **tertutup sebagai gate** (status `ACCEPTED_PRESERVED`) |
| Akurasi standard cost (E3) | gate + risiko akurasi | gate tertutup; **risiko akurasi tetap terbuka**, dialihkan ke antrean §4 |
| F6 sertifikasi produksi sel-level | `UNPROVEN_BLOCKED_AUTH` | tidak berubah |
| D5 `.DS_Store` / arti "13 file" | keputusan owner tertunda | tidak berubah |
| D7 pemilihan source baseline | di luar wewenang | tidak berubah |

---

## 4. Antrean task terpisah — koreksi forward-only (opsi 3)

Status: **BELUM diotorisasi**, **tidak dijalankan**, **diblokir** oleh `invalid_grant` untuk rute tulis.

Ruang lingkup bila nanti diotorisasi:

| Aspek | Ketentuan |
|---|---|
| Target | `RecipeStandardCost` pada workbook kanonik `1ubfWtRVdrToBYZIxewgT9H-scIeszZHDUHDrLd64e9M` |
| Item | ING-009, ING-010, ING-011, ING-020, ING-021, ING-031, ING-034 (7 item); **ING-018 menunggu keputusan UOM 21 vs 24** |
| Operasi | per item: tutup jendela lama (`EffectiveTo = cutover − 1 hari`) + sisip baris baru (`EffectiveFrom = cutover`, `EffectiveTo` kosong, `IsActive = true`) |
| Larangan | hapus baris, timpa nilai historis, dua baris aktif beririsan, mengubah `COGSIngredients`/`UsableQty` tanpa keputusan UOM |
| Risiko yang harus dicegah | 0 match → `STANDARD_COST_NOT_AVAILABLE`; 2 match → `STANDARD_COST_NOT_UNIQUE` (`95A.Transaction.Production.js:77`, `97A.SalesRecognition.V2.Save.js:388-396`) |
| Validasi wajib | tepat 1 baris match per `ItemID` pada cutover−1, cutover, dan hari ini; diuji sebelum dan sesudah tulis |
| Prasyarat otorisasi | target sheet + daftar ID, jumlah operasi, footprint kolom, backup sebelum tulis, jurnal, rollback, dan otorisasi eksak owner |
| Riwayat | transaksi lampau tidak terpengaruh: HPP historis dibekukan di `OrderLines.UnitHppSnapshot` / `ProductPricing.HPP` dengan `RecipeVersionID` |

---

## 5. Verifikasi

| # | Perintah | Exit | Hasil |
|---|---|---|---|
| 1 | `python3 scripts/p6/check_p6_r2.4_boundary.py check` | `0` | 9 file tersertifikasi utuh (32153 byte, `ea84c0a3…`); dokumen ini diterima sebagai companion yang dideklarasikan |
| 2 | `python3 scripts/p6/check_p6_r2.4_boundary.py selftest` | `0` | 8/8 kontrol sesuai harapan |
| 3 | hash 9 anggota vs `MANIFEST.json` | `0` | 9/9 cocok (tidak berubah oleh dokumen ini) |
| 4 | agregat R2.1 | `0` | `0c78c47d…1026a`, 13 file, 76719 byte (tidak berubah) |

Dokumen ini adalah companion audit, bukan bukti: ia tidak mengubah identitas paket dan tidak disertifikasi
oleh `MANIFEST.json`.
