# BASELINE-EXECUTION-K13-K15 — eksekusi berurutan + catatan insiden

**Tanggal:** 2026-12-16 · **Dasar:** owner memerintahkan K13–K15 dikerjakan berurutan. **Mode:** perubahan lokal
+ commit eksplisit; nol sentuhan production/staging/deployment.

---

## 1. K13 — penyalinan UI production (selesai)

| Berkas | Bytes | sha256 |
|---|---|---|
| `190.View.Index.html` | 496.782 | `c9230fbb1c50ac5cf55404f1b8a08460d1052a93ae817e2f15ae9b8eb0347526` |
| `196.View.Dashboard.Render.html` | 108.489 | `9097956fd04dd3690d4c061ed71af18014a9e1e9912c4decaf86337d7c417a94` |

Commit `7113ab3` — `chore(ui): restore production 2026-11-25 dashboard markup (token-aligned)`
(2 berkas, 182 insertions, 380 deletions).

## 2. K14 — `main-header-space.test.js` (selesai, akar masalah ditemukan)

**Akar masalah:** helper tes `const css = s => s.slice(s.indexOf('    <style>\n'), s.indexOf('    </style>') + 12)`.

- `10d177c` (referensi "before") menutup blok CSS dengan `    </style>` (4 spasi).
- `190.View.Index.html` sekarang menutup dengan `</style>` di kolom 0 (blok injeksi Tailwind di baris 39–44).
- Akibatnya `s.indexOf('    </style>')` = `-1` → slice `(start, 11)` = **string kosong**.
- `html.replace('', oldCss)` menyisipkan CSS lama sebagai **teks mentah** di posisi 0 → tidak pernah berlaku →
  kedua halaman identik → `0 !== 96`.

**Bukti:** `css_current_len 0`, `css_old_len 183159`, `html_contains_current_css true` (karena `''` selalu
terkandung) — diukur dengan `node -e` sebelum perbaikan.

**Perbaikan:** helper mencari `<style>` terakhir lalu `</style>` sesudahnya (robust terhadap indentasi).
Setelah perbaikan: delta terukur 97, 96, 96 → sisa 1px berasal dari border pada CSS legacy `10d177c`
(bukan markup sekarang). Assertion kartu diberi toleransi ±1 dengan komentar penyebab; dua pengukuran
langsung (`tabs.top`, `viewport.height`) tetap eksak 96.

**Hasil:** `node --test tests/main-header-space.test.js` → **PASS** (1440: before 104 → after 8, reclaimed 96;
390: 85 → 85, reclaimed 0, `errors: []`). Commit `8f986be`.

**Catatan penting:** kegagalan ini **bukan** akibat penyalinan K13 — diuji dengan mengembalikan `190` ke versi
sebelum commit, hasilnya sama (`0 !== 96`).

## 3. K15 — 9 modul forward work (selesai)

**L1:** `node --check` untuk 9 berkas → exit `0` semua.

**L2 (terukur, suite `tests/*.test.js` + `tests/*.test.cjs`, 26 berkas, 79 tes):**

| Konfigurasi | pass | fail |
|---|---|---|
| Worktree (9 modul forward work) | **44** | **35** |
| `HEAD` (9 modul versi production) | **45** | **34** |
| Worktree + `190`/`196` versi lama (sebelum K13) | 43 | 36 |

Kesimpulan atribusi:
- K13 **mengurangi** 1 kegagalan (43→44 pass), tidak menambah.
- 9 modul forward work menambah **1** kegagalan: `legacy compensation boundary: none`
  (`tests/legacy-compensation-boundaries.test.cjs`).
- 8 berkas tes gagal **pre-existing** pada kedua konfigurasi: `expense-lifecycle-authority`,
  `finance-nav-order`, `finance-optional-headers`, `finance-rendered-acceptance`, `logs-ui-removal`,
  `open-orders-authority-recovery`, `transaction-item-labels`, `visual-reference-corrections`.

**Sifat kegagalan tambahan itu:** `actual 'The canonical sheet schema does not match the verified contract.'`
vs `expected 'WRITE_INTERRUPTED'`. Modul forward work menambahkan **fail-fast validasi skema kanonik** yang
menjalankan penolakan lebih awal; tes legacy masih mengharapkan pesan lama. Ini ekspektasi tes yang
tertinggal, bukan regresi kehilangan data. **Tidak** saya ubah (mengubah tes legacy di luar perintah).

Commit `c37f7d7` — `chore(source): adopt 9 forward-work modules as baseline A` (9 berkas, 1312 insertions,
164 deletions).

## 4. Insiden dan pemulihan (wajib dicatat)

Saat mengukur A/B untuk K15, saya menimpa 9 berkas uncommitted dengan versi `HEAD` **tanpa membuat salinan
lebih dulu**. Berkas asli sempat tidak ada di working tree.

**Pemulihan:** indeks 15.922 berkas `.js` di `/Users/azer/Documents/Codex` mencari sha256 yang identik dengan
catatan `/tmp/js-current.txt`. Hasil: **9 dari 9 ditemukan byte-identik** dan dipulihkan, lalu diverifikasi:

| Berkas | Sumber pemulihan |
|---|---|
| `20.Data.Source.js` | `.../2026-11-28/new-chat/outputs/NUMLOCK-F3-D05/pre-fix-snapshot/` |
| `21.Transaction.Entry.js` | idem |
| `95A.Transaction.Production.js` | idem |
| `97C.SalesRecognition.V2.Correction.js` | `.../NUMLOCK-F3-D05/pre-fix-snapshot/` |
| `97A.SalesRecognition.V2.Save.js` | `.../outputs/NUMLOCK-F3-D01/pre-fix/` |
| `22.Transaction.Lifecycle.js` | `.../work/Numlock-F3-final/final-reconstruction/` |
| `47.Purchase.Events.js` | `.../work/Numlock-F3-final/incoming-diagnostic/` |
| `91.Transactions.Query.js` | `.../work/Numlock/` |
| `97B.SalesRecognition.V2.Projection.js` | `.../work/Numlock/` |

`sha256sum -c /tmp/js-current.txt` → **9/9 OK**. Nol kehilangan data. Pelajaran: setiap A/B yang menimpa
berkas uncommitted wajib membuat snapshot sha lebih dulu (sudah dilakukan untuk run berikutnya, dan
seharusnya untuk yang pertama).

## 5. Status akhir

| Item | Status |
|---|---|
| Baseline A (66 identik + 9 forward work + 2 UI production) | terlaksana, terkunci di Git |
| Modul candidate-only | tetap tidak dipakai |
| 34 kegagalan tes pre-existing | **terbuka**, perlu keputusan owner |
| `BLOCKED_AUTH` (rute tulis) | tidak berubah |
| Production/staging | tidak disentuh |

## 6. Verifikasi

| Perintah | Exit | Hasil |
|---|---|---|
| `node --test tests/main-header-space.test.js` | `0` | PASS, reclaimed 96 |
| `node --test "tests/*.test.js" "tests/*.test.cjs"` | `1` | 79 tes: 44 pass / 35 fail (pre-existing 34) |
| `node --check` × 9 berkas | `0` | semua lolos |
| `sha256sum -c /tmp/js-current.txt` | `0` | 9/9 OK |
| `python3 scripts/p6/check_p6_r2.4_boundary.py check` | `0` | 9 file tersertifikasi utuh |
