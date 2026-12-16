# BASELINE-PROVENANCE-S1S2 — provenance 3 modul + klasifikasi 24 berkas (read-only)

**Tanggal:** 2026-12-16 · **Dasar:** K6a=Ya (izinkan S1/S2). **Mode:** read-only. Nol perubahan source,
nol pemilihan baseline, nol penulisan data.

**Koreksi wajib lebih dulu:** klaim di `BASELINE-TEST-GOVERNANCE-STEP1.md` §2 bahwa
`readCanonicalTable` "tidak didefinisikan di source root" adalah **SALAH**. Kesalahan saya: perintah
`grep -rln ... | head -10` terpotong oleh `head` sehingga hanya menampilkan salinan di `.local/**`.
Fakta terukur: `function readCanonicalTable` ada di `20.Data.Source.js` baris 1 **dan** di `HEAD:20.Data.Source.js`.
Kesimpulan turunan "repo root tidak dapat berjalan mandiri" **dicabut**.

---

## 1. S1 — provenance 3 modul candidate-only

| Modul | Ukuran | sha256 | mtime | Padanan di repo | Riwayat Git |
|---|---|---|---|---|---|
| `09.Operator.Console.js` | 11.415 B | `db6f76ad…fb89b` | 2026-12-15T16:09:17 | **tidak ada** | 0 commit |
| `10.Canonical.Authority.js` | 74.030 B | `5862a84e…5ccb3` | 2026-12-15T16:08:01 | **tidak ada** | 0 commit |
| `50.Canonical.Migration.js` | 46.447 B | `426c62f1…c66b21` | 2026-12-15T16:09:05 | **tidak ada** | 0 commit |

Isi simbol: `10.*` 66 fungsi (`canonicalV3*`), `09.*` 13 fungsi (`numlockOperator*`), `50.*` 25 fungsi
(`canonicalMigration*`).

**Dipakai siapa?**

| Sisi | Referensi `canonicalV3/canonicalMigration/numlockOperator` |
|---|---|
| Source repo root (worktree, 140 berkas) | **0** |
| Source repo root pada `HEAD` | **0** |
| Source candidate (80 berkas) | **38+** (mis. `21.Transaction.Entry.js` 12×, `47.Purchase.Events.js` 14×, `22` 8×) |

Kesimpulan: tiga modul itu **bagian dari eksperimen candidate**, bukan kebutuhan repo. Menambahkannya ke repo
tanpa berkas pemanggilnya = kode mati; memakainya bersama berkas candidate = mengadopsi 24 perubahan candidate.

## 2. S2 — tiga arah: production snapshot vs worktree vs candidate

Titik acuan baru yang menentukan semuanya: `.local/maintenance/postpush-verify-ee62909/` = **77 berkas
production pasca-push 2026-11-25**, dengan `appsscript.json` + `.clasp.json` tersimpan.

| Perbandingan | Hasil terukur |
|---|---|
| Production snapshot (2026-11-25) vs repo worktree | **66 identik · 11 berbeda · 0 hilang** |
| Repo `HEAD` (v756, 2026-11-04) vs worktree | 9 berkas source berbeda (uncommitted, 2026-11-28) + berkas test |
| Candidate (2026-12-15) vs production snapshot | **52 identik · 25 berbeda · 3 hanya-candidate** |

**Arti baris pertama:** repo worktree **bukan** salinan production terbaru. 11 berkas menyimpang dari
production 11-25:

| Berkas | Production 11-25 | Worktree | Catatan |
|---|---|---|---|
| `190.View.Index.html` | 496.782 | 501.862 | worktree **= HEAD**, keduanya ≠ production 11-25 → repo tertinggal |
| `196.View.Dashboard.Render.html` | 108.489 | 107.144 | worktree **= HEAD**, keduanya ≠ production 11-25 → repo tertinggal |
| `20.Data.Source.js` | 14.511 | 26.968 | +85% ukuran |
| `21.Transaction.Entry.js` | 308.553 | 312.368 | worktree ≠ HEAD; arah vs production belum pasti |
| `22.Transaction.Lifecycle.js` | 25.136 | 25.890 | idem |
| `47.Purchase.Events.js` | 112.539 | 143.421 | +27%; idem |
| `91.Transactions.Query.js` | 32.578 | 34.330 | idem |
| `95A.Transaction.Production.js` | 62.247 | 67.003 | idem |
| `97A.SalesRecognition.V2.Save.js` | 89.057 | 91.871 | idem |
| `97B.SalesRecognition.V2.Projection.js` | 47.043 | 52.260 | idem |
| `97C.SalesRecognition.V2.Correction.js` | 113.811 | 115.940 | idem |

**Kronologi (tanggal file/git, bukan dugaan):**

1. 2026-11-04 — `HEAD` 8d11712 "align NUMLOCK source with production **v756**".
2. 2026-11-25 — push production; snapshot 77 berkas disimpan.
3. 2026-11-28 — 9 berkas source di worktree diubah (uncommitted) + 2 berkas HTML diubah tanpa jejak Git.
4. 2026-12-15 — sesi P5-A membuat candidate dari snapshot 11-25 + 28 berkas diubah/ditambah.

Tidak ada bukti yang menyatakan production setelah 11-25. Jadi **tidak ada** salinan yang boleh disebut
"production sekarang".

## 3. Klasifikasi 24 berkas (worktree vs candidate)

Dasar: himpunan nama fungsi tiap sisi + hitungan referensi modul baru.

| Kelas | Jumlah | Berkas |
|---|---|---|
| **Candidate lebih luas** (repo ⊂ candidate) | 7 | `20.Data.Source`, `21.Transaction.Entry`, `47.Purchase.Events`, `91.Transactions.Query`, `95A.Transaction.Production`, `97A.SalesRecognition.V2.Save`, `97D.SalesRecognition.V2.OperatorGuard` |
| **Bercabang** (kedua sisi punya fungsi yang tidak ada di sisi lain) | 8 | `195.View.Transactions.Actions.html`, `200.View.Finance.Render.html`, `36.Finance.Service`, `40.Cash.Foundation`, `43.Inventory.Receipt.Migration`, `92.Products.Domain`, `97B.SalesRecognition.V2.Projection`, `99D.Treasury.Operator.Api` |
| **Nama fungsi sama, isi berbeda** (hanya badan fungsi berubah) | 9 | `100.Code`, `190.View.Index.html`, `22.Transaction.Lifecycle`, `30.Analytics.Aggregate`, `37.Depreciation.Service`, `90.Dashboard.Service`, `94.Supplier.Master`, `95.Transaction.Operational`, `97C.SalesRecognition.V2.Correction` |
| **Repo lebih luas** (candidate kehilangan fungsi) | **0** | — |

Catatan penting: `43.Inventory.Receipt.Migration.js` — worktree punya **1** fungsi yang tidak ada di candidate,
candidate punya **8** yang tidak ada di worktree (16 KB → 27 KB). Ini percabangan nyata, bukan versi.

## 4. Uji kelengkapan simbol (bukan asumsi)

`grep`-turunan: setiap identifier berpola `*_` yang **dipanggil** tetapi **tidak didefinisikan** dalam satu set.

| Set | Berkas | Simbol terdefinisi | Dipanggil-tapi-tak-terdefinisi |
|---|---|---|---|
| Repo root (worktree) | 140 | 2.787 | **1** (`MISSING_`, penanda literal di `39.Balance.Foundation.js`) |
| Candidate src | 80 | 2.060 | **2** (`MISSING_`, `inventoryReceiptTestRuntime_`) |

Kesimpulan: **repo root mandiri secara simbol**; candidate justru menyisakan satu simbol test yang tak
terdefinisi. Ini membalik rekomendasi awal §3 `BASELINE-TEST-GOVERNANCE-STEP1.md` (opsi B) — bukan karena
selera, tetapi karena bukti.

## 5. Opsi baseline (belum dipilih)

| Opsi | Isi | Konsekuensi |
|---|---|---|
| **A. Production 11-25 sebagai basis** | 66 berkas identik diterima apa adanya; 11 berkas diselidiki satu per satu terhadap worktree/candidate | basis dengan provenance terkuat; perlu 11 keputusan berkas |
| **B. Repo worktree sebagai basis** | pertahankan 140 berkas; 11 penyimpangan dari production 11-25 diselidiki | mandiri secara simbol; tetapi **menyimpang dari production yang diketahui** di 11 berkas, tanpa catatan siapa/kenapa |
| **C. Candidate sebagai basis** | 80 berkas candidate + impor suite test repo | butuh 3 modul baru + meninggalkan 63 berkas repo; 1 simbol test tak terdefinisi; provenance lebih lemah dari A |
| **D. Tunda** | lanjutkan diff per-berkas | tidak ada kemajuan |

**Rekomendasi: A, dengan B sebagai bahan pembanding** — bukan karena worktree buruk, tetapi karena 11
penyimpangan itu tidak memiliki catatan asal. Sebelum A dijalankan, tiap berkas dari 11 itu harus
diklasifikasikan: (i) production lebih baru, (ii) worktree memuat perbaikan yang tidak pernah di-push,
(iii) keduanya bercabang.

## 6. Yang tidak dilakukan

- Tidak menyalin/menggabungkan/memilih source baseline.
- Tidak mengubah berkas source, test, atau `appsscript.json`.
- Tidak menyentuh production/staging.
- Tidak menjalankan push/deploy.

## 7. Verifikasi

| Perintah | Exit | Hasil |
|---|---|---|
| derivasi hash & himpunan simbol (`python3`, read-only) | `0` | angka §1–§4 |
| `python3 scripts/p6/check_p6_r2.4_boundary.py check` | `0` | 9 file tersertifikasi utuh |
