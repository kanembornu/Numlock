# STANDARD-COST-DECISION-SHEET — dampak terukur sebelum menetapkan nilai baru

**Tanggal:** 2026-12-16 · **Mode:** read-only dari raw snapshot. Nol penulisan data.
**Tujuan:** memberi owner dasar angka untuk mengisi §3/§5 `TASK-Q-FORWARD-ONLY-SPEC.md`, tanpa menebak nilai.

---

## 1. Dampak per item (terukur)

`usage` = `COGSRecipes.UsageQty` per resep. `Δ/unit` = `derived − standard`. `ΔHPP` = `usage × Δ/unit`
(kontribusi ke HPP satu produk). `varian` = jumlah `(ID_Prod, Tipe)` yang memakai ingredient tersebut.

| Item | standard | derived | Δ/unit | usage min–max | varian | ΔHPP per produk | Kelas keputusan |
|---|---|---|---|---|---|---|---|
| ING-009 | 20,000 | 19,167 | −0,833 | 120–180 | 22 | −100 … −150 | **B — tunggu keputusan UOM** (`UsableQty` 1.000 vs numerator 12.000; `derived` sendiri dipertanyakan) |
| ING-010 | 28,333 | 28,571 | +0,238 | 15–80 | 25 | +3,6 … +19,1 | **A — aman pakai `derived`** (UOM konsisten) |
| ING-011 | 0,421 | 0,211 | −0,211 | 300 | 45 | −63,2 | **A** (UOM konsisten; dampak relatif terbesar karena `standard` ≈ 2× basis) |
| ING-018 | 2.500 | 2.857,143 | +357,143 | (resep 9) | 9 | +357 … (×usage) | **B — tunggu keputusan UOM** (21 vs 24) |
| ING-020 | 19,000 | 20,000 | +1,000 | 15–30 | 9 | +15 … +30 | **A** |
| ING-021 | 1,500 | 1,300 | −0,200 | 150 | 31 | −30,0 | **A** |
| ING-031 | 1.000,000 | 950,000 | −50,000 | 1 | 2 | −50,0 | **A** |
| ING-034 | 10,000 | 100,000 | +90,000 | 1 | 53 | +90,0 | **B — konfirmasi basis** (`PurchaseCost` 500 vs `UsableQty` 500; dua identitas aritmetika sama-sama persis) |

## 2. Blast radius bila 7 item diadopsi sekaligus

| Metrik | Nilai |
|---|---|
| Varian produk terdampak | **53** dari 53 varian aktif |
| Perubahan HPP per produk | −128,14 … +79,07 |
| Perubahan relatif HPP | **−2,07% … +2,99%** |
| Median perubahan relatif | −0,03% |
| Produk dengan HPP > 0 (data valid) | 53 / 53 |

Kesimpulan dampak: pergeseran HPP **kecil** (±3%), bukan perubahan struktural. Ini menurunkan risiko
menjalankan koreksi, tetapi juga berarti koreksi ini **bukan** urgensinya akurasi; urgensinya adalah
konsistensi basis data.

## 3. Temuan yang mengubah rencana sebelumnya

`TASK-Q-FORWARD-ONLY-SPEC.md` semula mengecualikan hanya ING-018. Bukti baru: **ING-009 juga bergantung pada
konflik UOM** (`UsableQty` 1.000 vs numerator 12.000), sehingga `derived` 19,167 tidak lebih dapat
dipercaya daripada `standard` 20,000. Mengadopsi `derived` di sini akan menukar satu angka yang tidak
terbukti dengan angka lain yang juga tidak terbukti.

ING-034 juga tidak sederhana: ΔHPP terbesar (+90) tetapi penjelasannya ambigu (harga 500 vs qty 500).

## 4. Rekomendasi bertahap

| Batch | Item | Dasar | Prasyarat |
|---|---|---|---|
| **1** | ING-010, ING-011, ING-020, ING-021, ING-031 | UOM konsisten, `derived` tunggal dan eksak, dampak HPP ≤ ±63 | nilai final + cutover + otorisasi |
| **2** | ING-009, ING-018 | konflik UOM; butuh keputusan `UsableQty` vs numerator lebih dulu | keputusan UOM owner |
| **3** | ING-034 | butuh konfirmasi apakah `PurchaseCost` 500 atau `UsableQty` 500 yang benar | konfirmasi data pembelian |

Menjalankan Batch 1 lebih dulu mengurangi risiko: 5 item terverifikasi, 24 varian terdampak
(ING-010 25, ING-011 45, ING-020 9, ING-021 31, ING-031 2 — dengan tumpang tindih), tanpa menyentuh item
yang basis datanya belum jelas.

## 5. Yang masih harus diputuskan owner

1. Setujui Batch 1 atau tunda seluruh koreksi (akurasi ±3% bukan risiko besar).
2. Tetapkan nilai final 5 item Batch 1 (usulan: `derived`).
3. Tetapkan cutover date.
4. Putuskan UOM ING-009/ING-018 (21 vs 24; 1.000 vs 12.000) — di luar wewenang executor.
5. Konfirmasi basis ING-034.

## 6. Verifikasi

Angka dihasilkan dari `production-snapshot-raw.json` (`90ecdcc0…99e96`), sheet `COGSRecipes` (410 baris),
`COGSIngredients` (22), `InventoryItems` (22), `RecipeStandardCost` (22), `ProductPricing`.
Perintah: `python3` derivasi read-only; exit `0`. Tidak ada file data yang ditulis.
