# OWNER-DATA-DECISIONS — bukti owner untuk standard cost (K2–K5)

**Tanggal:** 2026-12-16 · **Mode:** dokumentasi + derivasi read-only. Nol penulisan data.
**Sumber keputusan:** pernyataan owner pada sesi ini (K1=A, K2=setuju rekomendasi, K3/K4/K5 = bukti fisik, K6=Ya, K7=Ya).

Kelas bukti baru: **`OWNER_EVIDENCE`** — pernyataan owner tentang kondisi fisik/harga. Otoritatif untuk
keputusan, tetapi **tidak dapat diverifikasi ulang** dari snapshot (tidak ada nota pembelian di dalam data).

---

## 1. Pernyataan owner (dikutip apa adanya)

| Kode | Item | Pernyataan owner |
|---|---|---|
| K3 | ING-009 | "komponen tersebut adalah UHT, keterangannya adalah 1000ml dalam 1 kemasan kotak, harga per 1 kotak 20000" |
| K4 | ING-018 | "lemon, harga per kilogram 60000, 1kg berjumlah 8 buah, 1 buah dapat dibagi menjadi 3 slice, 1 slice dapat digunakan untuk komponen 1 produk" |
| K5 | ING-034 | "plastik harga 5000 per 1 pack, 1 pack isi 50 pcs" |

---

## 2. Konsekuensi per item

### 2.1 ING-009 (UHT) — `standard` BENAR, data master salah di 2 tempat

| Field | Nilai snapshot | Nilai menurut owner | Status |
|---|---|---|---|
| `COGSIngredients.PurchaseCost` | 19.166,6667 | **20.000** (per kotak) | **salah** |
| `COGSIngredients.UsableQty` | 1.000 | 1.000 ml | benar |
| `InventoryUOMConversions.Numerator` (carton → ml) | 12.000 | **1.000** | **salah** |
| `RecipeStandardCost.StandardCost` | 20,000 | 20.000/1.000 = **20,000** | **benar** |

Akar masalah: **TERBUKTI** (bukan lagi inferensi). Diskrepansi F3 untuk ING-009 bukan kesalahan standard
cost; kesalahannya ada di harga beli yang tercatat 19.166,6667 (= 20.000 × 23/24) dan di numerator konversi.

### 2.2 ING-018 (lemon) — `standard` BENAR, `UsableQty` salah

| Field | Nilai snapshot | Nilai menurut owner | Status |
|---|---|---|---|
| `COGSIngredients.PurchaseCost` | 60.000 | 60.000 / kg | benar |
| `COGSIngredients.UsableQty` | 21 | **24** (1 kg = 8 buah × 3 slice) | **salah** |
| `InventoryUOMConversions.Numerator` (gr → slice) | 24 / 1.000 | 24 / 1.000 | benar |
| `RecipeStandardCost.StandardCost` | 2.500 | 60.000/24 = **2.500** | **benar** |

Akar masalah: **TERBUKTI**. Konversi sudah benar; `UsableQty` 21 adalah angka lain (kemungkinan hasil
pengukuran operasional). Diskrepansi F3 hilang bila `UsableQty` dikoreksi.

### 2.3 ING-034 (plastik) — data master BENAR, `standard` SALAH

| Field | Nilai snapshot | Nilai menurut owner | Status |
|---|---|---|---|
| `COGSIngredients.PurchaseCost` | 5.000 | 5.000 / pack | benar |
| `COGSIngredients.UsableQty` | 50 | 50 pcs / pack | benar |
| `InventoryUOMConversions.Numerator` (bag → pcs) | 50 | 50 | benar |
| `RecipeStandardCost.StandardCost` | **10,000** | 5.000/50 = **100,000** | **salah (×10 terlalu rendah)** |

Akar masalah: **TERBUKTI**. Ambiguitas K5 sebelumnya selesai: bukan harga 500, bukan qty 500 — nilai
`StandardCost` 10 memang salah. Item ini masuk Batch koreksi (bukan dikecualikan).

---

## 3. Dampak terhadap rekonsiliasi F3 (8 → 3)

| Item | Sebelum | Setelah `OWNER_EVIDENCE` | Tindakan |
|---|---|---|---|
| ING-009 | diskrepansi, akar masalah UNPROVEN | **BUKAN diskrepansi standard cost**; 2 sel data master salah | koreksi `PurchaseCost` + numerator konversi |
| ING-018 | diskrepansi, akar masalah TERBUKTI-NUMERIK | **BUKAN diskrepansi standard cost**; `UsableQty` salah | koreksi `UsableQty` 21 → 24 |
| ING-034 | diskrepansi, UNPROVEN | **diskrepansi nyata**; `StandardCost` salah | masuk Batch 1 (10 → 100) |
| ING-010 | INFERENSI | tetap INFERENSI (tanpa bukti owner) | Batch 1, nilai = `derived` (asumsi disetujui) |
| ING-011 | INFERENSI | tetap INFERENSI | Batch 1, nilai = `derived` (asumsi disetujui) |
| ING-020 | INFERENSI | tetap INFERENSI | Batch 1, nilai = `derived` (asumsi disetujui) |
| ING-021 | INFERENSI | tetap INFERENSI | Batch 1, nilai = `derived` (asumsi disetujui) |
| ING-031 | INFERENSI | tetap INFERENSI | Batch 1, nilai = `derived` (asumsi disetujui) |

Ringkas: **3 dari 8** kini berakar masalah terbukti; **5 dari 8** tetap tanpa bukti fisik dan dikoreksi
berdasarkan persetujuan owner (K1=A) — dicatat sebagai `OWNER_APPROVED_ASSUMPTION`, bukan bukti.

---

## 4. Yang tidak diklaim

- `OWNER_EVIDENCE` tidak membuktikan snapshot setia terhadap produksi (F6 tetap `UNPROVEN_BLOCKED_AUTH`).
- Tidak ada verifikasi fisik yang saya lakukan; saya tidak memiliki akses ke kemasan, nota, atau dapur.
- Angka 19.166,6667 pada snapshot tetap dicatat sebagai fakta historis; koreksi tidak menghapusnya.
