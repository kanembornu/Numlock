# TASK-Q-FORWARD-ONLY-SPEC — spesifikasi task antrean koreksi standard cost

**Status: ANTREAN — belum diotorisasi untuk eksekusi. Diblokir `BLOCKED_AUTH`.**
Dokumen ini spesifikasi, bukan izin. Tidak ada perintah tulis yang boleh dijalankan atas dasar dokumen ini.

---

## 1. Tujuan

Memperbaiki akurasi `RecipeStandardCost` ke depan tanpa menghapus riwayat, sehingga 7 dari 8 diskrepansi F3
berhenti menghasilkan HPP menyimpang **mulai tanggal cutover**, sementara transaksi lampau tetap identik.

Bukan tujuan: menghapus baris, menulis ulang HPP historis, mengubah `COGSIngredients`/`UsableQty`.

## 2. Ruang lingkup

| Target | `RecipeStandardCost` pada workbook kanonik `1ubfWtRVdrToBYZIxewgT9H-scIeszZHDUHDrLd64e9M` |
|---|---|
| Item | Batch 1: ING-010, ING-011, ING-020, ING-021, ING-031 · Batch 2: ING-009, ING-018 · Batch 3: ING-034 (lihat `STANDARD-COST-DECISION-SHEET.md`) |
| Dikecualikan sementara | **ING-018** (UOM 21 vs 24), **ING-009** (UOM 1.000 vs 12.000), **ING-034** (basis `PurchaseCost` 500 vs `UsableQty` 500). Mengubah `StandardCost` saja akan menyembunyikan konflik, bukan menyelesaikannya. |
| Operasi per item | 1 penutupan jendela (`EffectiveTo`) + 1 sisip baris baru |
| Jumlah operasi | **14** (7 tutup + 7 sisip); 7 baris baru — dieksekusi per batch, bukan sekaligus |
| Footprint kolom | lama: `EffectiveTo`; baru: `ID`, `ItemID`, `StandardCost`, `EffectiveFrom`, `EffectiveTo`, `IsActive`, `CreatedAt`, `CreatedBy`, `UpdatedAt`, `UpdatedBy` |

## 3. Nilai baru — keputusan, bukan asumsi

| Item | `standard` sekarang | `derived` (PurchaseCost/UsableQty) | Kandidat nilai baru |
|---|---|---|---|
| ING-009 | 20,000 | 19,167 | `derived`, atau hasil review owner |
| ING-010 | 28,333 | 28,571 | `derived`, atau hasil review owner |
| ING-011 | 0,421 | 0,211 | `derived` — dampak terbesar relatif (≈ ×2) |
| ING-020 | 19,000 | 20,000 | `derived`, atau hasil review owner |
| ING-021 | 1,500 | 1,300 | `derived`, atau hasil review owner |
| ING-031 | 1.000,000 | 950,000 | `derived`, atau hasil review owner |
| ING-034 | 10,000 | 100,000 | `derived`, atau hasil review owner — delta terbesar (×10) |

`derived` **hanya** usulan berbasis snapshot, bukan penetapan. Nilai final wajib ditetapkan owner/akuntansi
sebelum eksekusi. Tidak ada nilai yang boleh diisi otomatis oleh executor.

## 4. Aturan anti-error (wajib)

Berdasarkan `95A.Transaction.Production.js:77` dan `97A.SalesRecognition.V2.Save.js:388-396`, setiap
`ItemID` harus match **tepat satu** baris aktif pada tanggal transaksi:

- 0 match → `STANDARD_COST_NOT_AVAILABLE` (pembuatan penjualan diblokir)
- 2+ match → `STANDARD_COST_NOT_UNIQUE` (throw)

Karena itu:

1. Jangan hapus baris lama.
2. Jangan timpa `StandardCost` baris lama.
3. `EffectiveTo` baris lama = **cutover − 1 hari** (perbandingan inklusif `at <= end`).
4. Baris baru: `EffectiveFrom = cutover`, `EffectiveTo` kosong, `IsActive = true`.
5. Tidak boleh ada dua baris aktif beririsan per `ItemID`.

## 5. Prasyarat otorisasi (belum terpenuhi)

- [ ] Target sheet + 7 ID eksplisit disetujui owner
- [ ] Nilai final 7 item ditetapkan (bukan `derived` otomatis)
- [ ] Cutover date ditetapkan
- [ ] Backup sebelum tulis (ekspor sheet + hash)
- [ ] Jumlah operasi (14) dan footprint disetujui
- [ ] Jurnal operasi + mekanisme rollback disetujui
- [ ] Rute tulis pulih (`invalid_grant` teratasi) — **saat ini FAIL**
- [ ] Otorisasi eksak per operasi

## 6. Validasi pra dan pasca tulis

Untuk setiap 7 `ItemID`, hitung baris aktif yang match pada tiga tanggal: `cutover − 1`, `cutover`, hari ini.

| Waktu | Syarat |
|---|---|
| sebelum | 1 baris per tanggal (kondisi sekarang) |
| sesudah | 1 baris per tanggal, dengan nilai baru hanya pada `cutover` dan setelahnya |

Tambahan: rekonsiliasi F3 dijalankan ulang; ekspektasi 7 item berpindah ke `MATCH` (atau nilai yang
ditetapkan owner), ING-018 tetap terpisah, dan total item tetap 22.

## 7. Rollback

- Kembalikan `EffectiveTo` baris lama ke nilai semula (`kosong`).
- Nonaktifkan (`IsActive = false`) atau hapus **hanya** baris baru yang dibuat task ini (baris buatan task,
  bukan data historis).
- Verifikasi ulang triple-date = 1 match.

## 8. Dampak yang dinyatakan

- HPP historis **tidak berubah**: dibekukan di `OrderLines.UnitHppSnapshot` / `ProductPricing.HPP` dengan
  `RecipeVersionID`.
- Hanya transaksi mulai cutover yang memakai nilai baru.
- Risiko residu bila nilai final salah: HPP semua produk yang memakai ingredient tersebut salah sejak
  cutover sampai koreksi berikutnya.

## 9. Status

`BLOCKED_AUTH` + `NOT_AUTHORIZED`. Executor tidak akan menjalankan operasi apa pun sampai §5 terpenuhi.
