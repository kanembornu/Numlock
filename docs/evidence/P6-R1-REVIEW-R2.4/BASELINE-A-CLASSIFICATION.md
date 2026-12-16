# BASELINE-A-CLASSIFICATION — klasifikasi 11 berkas di bawah baseline A

**Tanggal:** 2026-12-16 · **Dasar:** K8=A (production 2026-11-25 sebagai basis). **Mode:** read-only.
**Batas:** belum ada berkas source yang disalin, diubah, atau dihapus.

---

## 1. Fakta yang menyederhanakan segalanya

Perbandingan byte `HEAD` vs snapshot production 2026-11-25 untuk 11 berkas yang menyimpang:

| Hasil | Berkas | Arti |
|---|---|---|
| `HEAD` **identik byte** dengan production, worktree (2026-11-28) berbeda | **9** berkas `.js` | worktree memuat pekerjaan lokal yang **belum pernah di-push** |
| `HEAD` **≠** production, dan worktree **=** `HEAD` | **2** berkas `.html` | production punya versi **lebih baru** yang **belum pernah ditarik** ke repo |

Jadi arah penyimpangan **tidak seragam** — dan itu tidak dapat disimpulkan dari tanggal file saja.

---

## 2. Kelompok 1 — 9 berkas `.js`: worktree lebih baru (forward work)

| Berkas | prod = HEAD | worktree | Fungsi baru | Fungsi hilang | Verdict |
|---|---|---|---|---|---|
| `20.Data.Source.js` | 14.511 | 26.968 | **+16** | 0 | worktree maju |
| `21.Transaction.Entry.js` | 308.553 | 312.368 | +4 | 0 | worktree maju |
| `22.Transaction.Lifecycle.js` | 25.136 | 25.890 | +1 | 0 | worktree maju |
| `47.Purchase.Events.js` | 112.539 | 143.421 | +18 | 0 | worktree maju |
| `91.Transactions.Query.js` | 32.578 | 34.330 | +1 | 0 | worktree maju |
| `95A.Transaction.Production.js` | 62.247 | 67.003 | +1 | 0 | worktree maju |
| `97A.SalesRecognition.V2.Save.js` | 89.057 | 91.871 | +3 | 0 | worktree maju |
| `97B.SalesRecognition.V2.Projection.js` | 47.043 | 52.260 | +3 | 0 | worktree maju |
| `97C.SalesRecognition.V2.Correction.js` | 113.811 | 115.940 | +2 | 0 | worktree maju |

**Tidak ada satu pun fungsi production yang hilang** di 9 berkas ini (0 removal). Jadi worktree = superset
tegas dari production. Ini bukan percabangan; ini penambahan.

Fungsi baru yang terukur (contoh): `canonicalReadContext_`, `canonicalReadFields_`,
`canonicalOperationalSaleRow_`, `canonicalEntryWriteValues_`, `salesRecognitionV2SaveSurfaces_`,
`salesRecognitionV2MutationSurfaces_`, `legacyPostedPurchaseJournal_`, `finishPreparedOrder_`,
`linkedPurchaseTransactionIds_`.

**Dipakai atau kode mati?** Setiap fungsi baru diuji hitungan kemunculan di seluruh root `*.js`:

| Status | Jumlah |
|---|---|
| Definisi + ≥1 pemanggil | **16 dari 17** |
| Definisi tanpa pemanggil | **1** — `canonicalTransactionSchemaOrNull_` (refs=1) |

Catatan: 1 fungsi tak terpakai → kode mati kecil di `20.Data.Source.js`. Tidak berbahaya, tetapi tidak boleh
masuk baseline tanpa alasan.

## 3. Kelompok 2 — 2 berkas `.html`: production lebih baru (repo tertinggal)

| Berkas | prod 11-25 | `HEAD` = worktree | Bukti arah |
|---|---|---|---|
| `190.View.Index.html` | 496.782 | 501.862 | production memakai token lebih banyak: `--text-kpi-size` **7×** vs repo **4×**; `var(...)` pada `overview-kpi-value` |
| `196.View.Dashboard.Render.html` | 108.489 | 107.144 | production masih `bg-slate-50` (1×); repo mengganti ke inline `var(--card-border)`/`var(--radius-card)` |

**Bacaan:** `190` production lebih sesuai `DESIGN-SYSTEM.md` (token, bukan `24px !important`) → production
adalah versi yang lebih baru dan lebih patuh. `196` arahnya berlawanan sebagian (repo justru menghapus
`bg-slate-50`). Keduanya **tidak** dapat diputuskan hanya dari angka; perlu keputusan pemilik UI.

Yang pasti: repo **tidak** memuat kondisi live terakhir yang tercatat (11-25) untuk dua berkas ini.

## 4. Baseline A — bentuk konkretnya

| Kelompok | Berkas | Sumber yang dipakai | Tindakan |
|---|---|---|---|
| Identik | 66 | production 11-25 = repo worktree | tidak ada |
| Forward work | 9 `.js` | **worktree** (superset) | tidak ada (sudah di tempat) atau diformalkan |
| Stale UI | 2 `.html` | **production 11-25** | perlu salin 2 berkas ke repo (belum dijalankan) |
| Eksperimen | 3 modul candidate-only | **tidak dipakai** — 0 referensi di repo | tidak ada |
| Delta candidate | 25 berkas | di luar cakupan baseline A | terpisah |

Konsekuensi penting: **baseline A ≠ menyalin production apa adanya.** Baseline A = production 11-25
**+ 9 berkas forward work dari worktree + 2 berkas UI dari production**.

## 5. Tindakan terkecil yang benar (belum diotorisasi)

Salin dua berkas dari snapshot production ke repo — satu-satunya perubahan berkas yang dibutuhkan baseline A:

| # | Sumber (read-only) | Tujuan | Bytes |
|---|---|---|---|
| 1 | `.local/maintenance/postpush-verify-ee62909/190.View.Index.html` | `190.View.Index.html` | 496.782 |
| 2 | `.local/maintenance/postpush-verify-ee62909/196.View.Dashboard.Render.html` | `196.View.Dashboard.Render.html` | 108.489 |

- Operasi: **2 penulisan berkas lokal**, 0 sentuhan spreadsheet/production/Git.
- Validasi wajib setelahnya: `node --test tests/assembled-syntax-gate.test.js` (L1) +
  `grep` token/hex diff + `git diff --stat`.
- Rollback: `git checkout -- 190.View.Index.html 196.View.Dashboard.Render.html` (kembali ke `HEAD`).
- Risiko: regresi visual pada Dashboard jika versi production sebenarnya bukan yang diinginkan pemilik.
- Catatan: versi repo saat ini **lebih tua** dari yang berjalan di production 11-25, jadi menyalin = mengejar
  ketertinggalan, bukan mengubah desain.

### 5.1 Hasil eksekusi (diotorisasi owner, 2026-12-16)

| Langkah | Hasil terukur |
|---|---|
| Salin 2 berkas | `190` sha `c9230fbb…47526` (496.782 B), `196` sha `9097956f…17a94` (108.489 B) — identik byte dengan sumber |
| `git diff --stat` | 2 berkas, 182 insertions, 380 deletions |
| `node --test tests/assembled-syntax-gate.test.js` | exit `0` — 6/6 blok script parse |
| `node --test tests/html-service-viewport.test.cjs` | exit `0` |
| `node --test tests/responsive-top-products-scroll.test.js` | exit `0` |
| `node --test tests/sidebar-collapse-layout.test.js` | exit `1` pada run pertama, exit `0` pada run ulang → **flaky**, bukan regresi |
| `node --test tests/main-header-space.test.js` | exit `1` — `0 !== 96` |

**Uji atribusi kegagalan `main-header-space`:** berkas dikembalikan sementara ke versi `HEAD`
(sha `205557e5…c9f3`) lalu tes dijalankan ulang → **gagal identik** (`0 !== 96`). Berkas kemudian dipulihkan
ke versi production (sha `c9230fbb…` diverifikasi). Kesimpulan: kegagalan itu **sudah ada sebelum** perubahan
ini, bukan akibat penyalinan. Tidak saya perbaiki di sini (di luar cakupan, dan bukan penyebabnya).

## 6. Yang tidak saya lakukan

- Tidak menyalin berkas source selain 2 berkas HTML yang diotorisasi (§5.1).
- Tidak memperbaiki kegagalan `main-header-space.test.js` (pre-existing).
- Tidak menyentuh production/staging, `appsscript.json`, deployment, atau Git.

## 7. Verifikasi

| Perintah | Exit | Hasil |
|---|---|---|
| derivasi fungsi/hash/byte (`python3`, read-only) | `0` | angka §1–§4 |
| `python3 scripts/p6/check_p6_r2.4_boundary.py check` | `0` | 9 file tersertifikasi utuh |
