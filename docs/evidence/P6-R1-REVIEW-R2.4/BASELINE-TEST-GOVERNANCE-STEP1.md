# BASELINE-TEST-GOVERNANCE-STEP1 — pemetaan awal (read-only, tanpa pemilihan)

**Tanggal:** 2026-12-16 · **Dasar:** K6=Ya ("izinkan tahap berikutnya dimulai").
**Batas:** dokumen ini **tidak** memilih, menyalin, atau menggabungkan source baseline. Tidak ada file source
yang diubah. Tidak ada tata kelola test yang ditetapkan. Hanya fakta + opsi + kriteria.

---

## 1. Fakta terukur

| Metrik | Nilai |
|---|---|
| File di `p5a-closure-candidate/src` | 81 |
| File `.js`/`.html` di root repo | 123 + 17 |
| Nama file yang sama di kedua tempat | 77 |
| Di antaranya **byte-identik** | 53 |
| Di antaranya **berbeda isi** | **24** |
| Hanya ada di candidate | 3 (`09.Operator.Console.js`, `10.Canonical.Authority.js`, `50.Canonical.Migration.js`) + `appsscript.json` (repo punya, bukan `.js/.html`) |
| Hanya ada di repo | 63 (dominan berkas test `92.Tests.*`, `94.Tests.*`, `95.Tests.*`, `96.Tests.*`) |
| Test di candidate | 2 berkas (`operator-acceptance.cjs`, `p5a-closure-tests.cjs`) |
| Test di repo | 16 `tests/*.test.js` + beberapa `.test.cjs` + 10 spesifikasi browser |

## 2. Temuan yang mengubah bentuk keputusan

> **DICABUT 2026-12-16 — lihat `BASELINE-PROVENANCE-S1S2.md` §0.** Sub-bagian di bawah ini keliru:
> `function readCanonicalTable` **ada** di `20.Data.Source.js` baris 1 dan di `HEAD:20.Data.Source.js`.
> Perintah `grep -rln ... | head -10` terpotong sehingga hanya menampilkan salinan `.local/**`.
> Uji kelengkapan simbol yang benar: repo root (140 berkas) hanya menyisakan **1** identifier
> dipanggil-tanpa-definisi (`MISSING_`, penanda literal). **Repo root mandiri.** Teks asli dibiarkan
> sebagai catatan sejarah dan **tidak** boleh dipakai sebagai dasar keputusan.

**Repo root tidak lengkap sebagai sumber tunggal.** `readCanonicalTable` **dirujuk** di source root
(6× di `20.Data.Source.js`, juga `22.Transaction.Lifecycle.js`, `40.Cash.Foundation.js`, `97B`, `99C`, dan
beberapa test), tetapi **tidak didefinisikan** di source root mana pun. Definisinya hanya ada di
`p5a-closure-candidate/src/10.Canonical.Authority.js`, yang **tidak ada** di repo (tidak ada di working tree,
tidak tracked).

Implikasi:

1. Repo root **tidak dapat berjalan mandiri** tanpa modul dari candidate — atau tanpa memulihkan versi lama
   `20.Data.Source.js` (salinan di `.local/maintenance/*` dan `.numlock-head-check*/` masih mendefinisikan
   fungsi tersebut).
2. "Pilih salah satu" bukan pilihan yang sah: candidate kehilangan 63 berkas (termasuk seluruh suite test
   repo), repo kehilangan 3 modul inti.
3. 24 berkas yang berbeda isi adalah pekerjaan review per-berkas, bukan keputusan satu baris.

## 3. Opsi (belum dipilih)

| Opsi | Isi | Risiko |
|---|---|---|
| **A. Candidate sebagai baseline** | candidate jadi sumber; suite test repo diimpor terpisah | kehilangan 63 berkas repo; test lama mungkin tidak kompatibel; regresi tidak terdeteksi |
| **B. Repo sebagai baseline + 3 modul dari candidate** | tambah `09`, `10`, `50`; review 24 berkas berbeda satu per satu | 24 berkas bisa memuat perbaikan repo yang lebih baru; salah arah menimbulkan regresi |
| **C. Tunda pemilihan** | hanya lanjutkan pemetaan/diff per berkas | tidak ada kemajuan menuju baseline |

Rekomendasi saya: **B, tetapi dieksekusi bertahap** — mulai dari membuktikan provenance 3 modul candidate,
lalu review diff 24 berkas. Tanpa langkah itu, pemilihan apa pun bersifat tebakan.

## 4. Kriteria yang diusulkan untuk pemilihan baseline (untuk disetujui)

1. Tidak ada simbol yang dirujuk tanpa definisi di dalam set terpilih (uji: setiap `readCanonicalTable`,
   `requireNumlockProductionSpreadsheet`, dan helper `*_` yang dirujuk harus punya definisi).
2. Suite test repo tetap dapat dijalankan; jumlah test tidak berkurang.
3. `appsscript.json` identitas project tidak berubah tanpa otorisasi.
4. Tidak ada file baru yang tidak berasal dari candidate atau repo (tidak ada source karangan).
5. Setiap berkas yang diambil dari candidate harus punya catatan asal + hash.
6. Tidak ada deployment/push sebagai bagian dari pemilihan baseline.

## 5. Tata kelola test — kerangka awal (belum ditetapkan)

| Lapis | Cakupan | Peran |
|---|---|---|
| L1 statis | `node --check`, `assembled-syntax-gate.test.js` | gerbang wajib setiap perubahan |
| L2 unit/regresi | 16 `tests/*.test.js` + `.test.cjs` repo | gerbang wajib, tanpa pengurangan jumlah |
| L3 integrasi snapshot | derivasi read-only atas `production-snapshot-raw.json` | bukti angka (census, ledger, F3) |
| L4 visual/browser | 10 spesifikasi Playwright, breakpoint 320–1440 | gerbang rilis UI saja |

Aturan yang diusulkan: L1+L2 wajib pada setiap perubahan source; L3 wajib pada perubahan logika angka;
L4 wajib hanya pada perubahan UI. Tidak ada test yang dihapus untuk membuat gerbang lulus.

## 6. Langkah berikutnya yang diminta otorisasi

| # | Langkah | Sifat |
|---|---|---|
| S1 | Provenance 3 modul candidate: asal, tanggal, isi, dependensi, apakah ada padanan historis di `.local` | read-only |
| S2 | Diff per berkas 24 berkas berbeda: klasifikasi (candidate lebih baru / repo lebih baru / konflik) | read-only |
| S3 | Usulan set baseline + daftar berkas eksak untuk ditambahkan/dipertahankan | dokumen keputusan |
| S4 | Penetapan tata kelola test (L1–L4) | dokumen keputusan |

S1 dan S2 tidak mengubah apa pun. S3 memerlukan persetujuan Anda sebelum ada perubahan file source.

## 7. Status

`READ_ONLY_MAPPING_COMPLETE`. Tidak ada pemilihan baseline, tidak ada perubahan source, tidak ada
penambahan/penghapusan test.
