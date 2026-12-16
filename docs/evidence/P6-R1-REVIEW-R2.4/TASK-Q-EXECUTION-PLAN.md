# TASK-Q-EXECUTION-PLAN — rencana operasi (BLOCKED, belum dieksekusi)

**Status: `BLOCKED_AUTH` + `AWAITING_FINAL_AUTHORIZATION`.** Tidak ada perintah tulis yang dijalankan.
Dokumen ini adalah rencana operasi eksak yang siap dieksekusi setelah rute tulis pulih dan otorisasi final
diberikan. Dasar keputusan: K1=A, K2=setuju rekomendasi, K3/K4/K5 (`OWNER-DATA-DECISIONS.md`).

---

## 1. Ringkasan operasi

| Scope | Objek | Operasi | Jumlah sel/baris |
|---|---|---|---|
| **A — data master** | `COGSIngredients`, `InventoryUOMConversions` | 3 sel diubah | 3 |
| **B — standard cost (forward-only)** | `RecipeStandardCost` | 6 penutupan jendela + 6 sisip baris | 12 |
| Total | | | **15 operasi** |

Cutover: **2027-01-01**. Baris lama ditutup dengan `EffectiveTo = 2026-12-31` (perbandingan inklusif
`at <= end`, sehingga tanggal cutover tidak match baris lama).

---

## 2. Scope A — koreksi data master (3 sel)

| # | Sheet | Baris | Kolom | Nilai sekarang | Nilai baru | Dasar |
|---|---|---|---|---|---|---|
| A1 | `COGSIngredients` | `ID_Ingredient = ING-009` | `PurchaseCost` | 19166.666666666668 | **20000** | K3: harga per kotak 20.000 |
| A2 | `InventoryUOMConversions` | `ItemID = ING-009`, `FromUOM = carton` | `Numerator` | 12000 | **1000** | K3: isi 1.000 ml per kotak |
| A3 | `COGSIngredients` | `ID_Ingredient = ING-018` | `UsableQty` | 21 | **24** | K4: 1 kg = 8 buah × 3 slice |

Catatan: A1 dan A3 mengubah nilai `derived`, bukan `standard`. Setelah A1, ING-009 `derived` = 20.000/1.000 =
20,000 = `standard` (konsisten). Setelah A3, ING-018 `derived` = 60.000/24 = 2.500 = `standard` (konsisten).
Karena itu **tidak ada** perubahan `StandardCost` untuk kedua item ini.

---

## 3. Scope B — forward-only standard cost (6 item)

| # | Item | `standard` sekarang | Nilai baru | Δ/unit | Dasar |
|---|---|---|---|---|---|
| B1 | ING-010 | 28,333 | **28,571** | +0,238 | `derived` (K1=A, tanpa bukti fisik) |
| B2 | ING-011 | 0,421 | **0,211** | −0,211 | `derived` (K1=A) |
| B3 | ING-020 | 19,000 | **20,000** | +1,000 | `derived` (K1=A) |
| B4 | ING-021 | 1,500 | **1,300** | −0,200 | `derived` (K1=A) |
| B5 | ING-031 | 1.000,000 | **950,000** | −50,000 | `derived` (K1=A) |
| B6 | ING-034 | 10,000 | **100,000** | +90,000 | `OWNER_EVIDENCE` K5 (bukan asumsi) |

Nilai `derived` = `PurchaseCost / UsableQty` dari snapshot. Konvensi penyimpanan mengikuti baris yang ada
(maksimum 3 desimal): B1 28,571 · B2 0,211 · B3 20,000 · B4 1,300 · B5 950,000 · B6 100,000.
Nilai presisi penuh untuk verifikasi: B1 28.571428571428573, B2 0.21052631578947367, B3 20, B4 1.3,
B5 950, B6 100.

Per item, dua operasi:

1. Baris lama: `EffectiveTo` ← `2026-12-31` (sebelumnya kosong).
2. Sisip baris baru: `ID` baru, `ItemID` sama, `StandardCost` = nilai baru, `EffectiveFrom = 2027-01-01`,
   `EffectiveTo` kosong, `IsActive = true`, `CreatedAt`/`UpdatedAt` = waktu eksekusi,
   `CreatedBy`/`UpdatedBy` = identitas eksekutor.

---

## 4. Urutan eksekusi wajib

1. Backup: ekspor `COGSIngredients`, `InventoryUOMConversions`, `RecipeStandardCost` + catat hash.
2. Validasi pra: untuk 8 item target, tepat **1** baris aktif match pada `2026-12-31` dan `2027-01-01`.
3. Scope A (3 sel) → verifikasi `derived` ING-009 = 20,000 dan ING-018 = 2.500.
4. Scope B (12 operasi) → verifikasi triple-date.
5. Rekonsiliasi F3 dijalankan ulang: ekspektasi **22/22 MATCH** (8 diskrepansi hilang: 2 oleh data master,
   6 oleh nilai baru). Bila tidak 22/22 → **stop, rollback**, laporkan.
6. Catat jurnal operasi + hasil validasi ke dokumen bukti baru.

---

## 5. Risiko yang dicegah (aturan keras)

| Risiko | Pemicu | Pencegahan |
|---|---|---|
| `STANDARD_COST_NOT_AVAILABLE` (penjualan gagal) | baris dihapus / tidak ada yang match | jangan hapus; tutup jendela, jangan kosongkan |
| `STANDARD_COST_NOT_UNIQUE` (throw) | dua baris aktif beririsan | `EffectiveTo = cutover − 1 hari`, bukan `cutover` |
| HPP historis berubah | menimpa baris lama | hanya `EffectiveTo` yang diubah; `StandardCost` lama tidak disentuh |
| Rekonsiliasi P6 jadi tidak valid | mengubah snapshot/artefak | snapshot dan 9 file tersertifikasi tidak disentuh |
| Salah item | urutan/ID tertukar | operasi per-ID, satu per satu, dengan verifikasi setelah tiap item |

---

## 6. Rollback

| Scope | Langkah |
|---|---|
| A | kembalikan 3 sel ke nilai semula (A1 19166.666666666668, A2 12000, A3 21) |
| B | `EffectiveTo` baris lama ← kosong; hapus 6 baris baru buatan task ini (bukan data historis) |
| Verifikasi | triple-date kembali 1 match per item; rekonsiliasi F3 kembali 14/8 |

---

## 7. Prasyarat yang belum terpenuhi

| # | Prasyarat | Status |
|---|---|---|
| 1 | Rute tulis pulih (`invalid_grant` teratasi) | **BELUM** — `BLOCKED_AUTH` |
| 2 | Otorisasi final per operasi (15 operasi, 3 sheet, 15 sel/baris) | **BELUM** |
| 3 | Backup + hash sebelum tulis | belum dijalankan |
| 4 | Konfirmasi cutover 2027-01-01 | disetujui (K2 = rekomendasi) |
| 5 | Konfirmasi nilai B1–B5 sebagai `OWNER_APPROVED_ASSUMPTION` | disetujui (K1=A) |

Setelah prasyarat 1 dan 2 terpenuhi, eksekusi dijalankan oleh executor ini, bukan diserahkan ke owner
(Rule 8).

---

## 8. Yang tidak termasuk

- Menyentuh `RecipeVersionLines`, `COGSRecipes`, `ProductPricing`, `OrderLines` (HPP historis beku).
- Mengubah `appsscript.json`, trigger, Script Properties, atau kredensial.
- Memilih source baseline atau mengubah source candidate.
