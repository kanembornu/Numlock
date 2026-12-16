# EXTERNAL ARTIFACT DISCOVERY — NUMLOCK TAKEOVER

**Document:** EXTERNAL-ARTIFACT-DISCOVERY-001
**Date:** 2026-12-16
**Mode:** READ-ONLY discovery (no move, delete, rename, merge, cleanup, execution of unknown scripts)
**Primary root:** `/Users/azer/Documents/GitHub/Numlock`

Classification labels used: `PRIMARY_REPOSITORY`, `ACTIVE_WORKING_COPY`, `HISTORICAL_SOURCE`,
`TEST_HARNESS`, `EXECUTION_EVIDENCE`, `PRODUCTION_EVIDENCE`, `SNAPSHOT`, `BACKUP`,
`DOCUMENTATION`, `DUPLICATE`, `OBSOLETE`, `SENSITIVE_DO_NOT_COPY`, `UNKNOWN_REQUIRES_REVIEW`.

---

## 1. Search locations

| Location | Result |
|---|---|
| `/Users/azer/Documents/GitHub/` | primary repo + 8 source backups + production@902 reader pull + canonical JSON dumps |
| `/Users/azer/Documents/` | Codex staging workspace (PM3→P6 corpus), M8 audit trail, F3 evidence, staging/OAuth workspaces |
| `/Users/azer/Desktop/` | empty of Numlock artifacts (`.DS_Store`, `desktop.ini` only) |
| `/Users/azer/Downloads/` | owner-acquired workbook snapshots, Q1–Q4/RES2/PAYMENT patch packages, qualification harnesses |
| `/Users/azer/Documents/Codex/2026-11-29/new-chat/` and descendants | Decisive find: entire PM3-R2 → PM5 → PRC-1/2/3 → P5-A/P5-B → P6-R1 evidence lineage |

Method: (a) filename pattern scan for the directive identifiers (`PM3-R2`, `PM4`, `PM5`, `PM5-R1`,
`PRC-1`, `P5-A`, `P6`, `gate-c-evidence`, `pm5-evidence`, `GATE-C-*`, `R1-PM1-P8-EXECUTION.json`,
`production reconciliation`, `schema harness`, `source integrity`, `snapshot evidence`);
(b) directory census by size/file-count; (c) SHA-256 comparison of candidate source trees against
primary repository `HEAD` and against each other; (d) read of the discovered reports/JSON evidence.
No Spotlight index, no content crawl of `node_modules`, no credential file was read.

## 2. Discovered artifacts

### 2.1 PRIMARY_REPOSITORY

| Field | Value |
|---|---|
| Path | `/Users/azer/Documents/GitHub/Numlock` |
| Git | `main`, HEAD `e7a1ea8912ccd16c183582d3a7e6fcbcbdc3862c` (2026-11-27, "fix(transactions): use requireNumlockProductionSpreadsheet consistently in getTransactionsPeriodRows"), `git describe` = `v1.0.0-406-ge7a1ea8` |
| Tree state | 18 modified tracked files, 92 untracked entries (measured via `git status --porcelain`); preserved, not touched |
| Size | 17 MB tracked working set + `node_modules/`, 227 entries |
| Runtime | Node v24.18.0, Python 3.9.6, devDeps `playwright 1.62.1`, `tailwindcss 3.4.17` |
| Relevant contents | flat Apps Script V8 sources `00.*`–`102.*`, 16 HTML views, `appsscript.json`, `tests/` (27 JS/CJS specs + `tests/browser/`), `docs/`, `scripts/preflight/` |
| Classification | PRIMARY_REPOSITORY |
| Unique | yes — only version-controlled history (406 commits, tag `v1.0.0`) |

**Critical measured finding:** repository `HEAD` file bytes equal production `@902` pulled bytes for every
compared file (`95A`, `21`, `91`, `20`, `47`, `97A` — identical SHA-256). The 18 uncommitted working-tree
edits are **post-@902 local work of 2026-11-28** and are **not** ancestry of the Dec-12→15 P2/P5-A candidate
lineage, which branched from `@902` independently.

### 2.2 ACTIVE_WORKING_COPY — Codex staging workspace

| Field | Value |
|---|---|
| Path | `/Users/azer/Documents/Codex/2026-11-29/new-chat` |
| Size / files | 1.5 GB / 16,974 files, no `.git` |
| Governing instructions | `AGENTS.md` (staging boundary: primary repo protected, no production access) |
| Continuity artifact | `NUMLOCK-OPENCODE-HANDOFF.md`, `AUTONOMY-CHECKPOINT.json`, `AUTONOMY-CHECKPOINT.prev.json` |
| Classification | ACTIVE_WORKING_COPY + EXECUTION_EVIDENCE |
| Unique | yes — no part of this corpus exists in the primary repo |

Sub-inventory:

| Subdirectory | Files / size | Phase | Classification |
|---|---|---|---|
| `db-simplification/` | 58 entries, 7.2 MB top-level artifacts | P0→P6 | EXECUTION_EVIDENCE / ACTIVE_WORKING_COPY |
| `db-simplification/p0-final`, `p1-final` | 18 / 10 | design baseline | DOCUMENTATION |
| `db-simplification/p2-candidate/src` | 80 deployable | canonical P2 implementation | HISTORICAL_SOURCE |
| `db-simplification/p2-candidate`, `p2-artifacts.sha256` | evidence | P2 | EXECUTION_EVIDENCE |
| `db-simplification/p3-evidence`, `p3-independent-verification` | 8 / 26 | P3 | EXECUTION_EVIDENCE |
| `db-simplification/p5-bridge-candidate`, `p5-operator-candidate` | 3 / 3 dirs | P5 bridge/operator | HISTORICAL_SOURCE |
| `db-simplification/p5a-closure-candidate/src` | 81 deployable | **P5-A closure candidate** (latest candidate source) | ACTIVE_WORKING_COPY |
| `db-simplification/p5a-closure-candidate/evidence` | 8 JSON | P5-A closure tests, operator acceptance, P6 reconciliation | EXECUTION_EVIDENCE |
| `db-simplification/P6-R1/` | report, `generate_artifacts.py` (32,852 B), `raw/` (5.6 MB raw workbook dump, 5.2 MB fixture, 2.0 KB plan, loader log) | **P6-R1** | PRODUCTION_EVIDENCE (snapshot-derived) |
| `db-simplification/P6-R1-REVIEW-R2/` | report + 10 artifacts | P6 R2 | EXECUTION_EVIDENCE (superseded) |
| `db-simplification/P6-R1-REVIEW-R2.1/` | report + 11 artifacts + sha256 sidecar | **P6 R2.1 (latest complete)** | EXECUTION_EVIDENCE |
| `db-simplification/P6-R1-REVIEW-R2.2/` | empty (`logs/` empty dir) + 368-byte zip | **failed/empty run** | OBSOLETE |
| `db-simplification/P4-*.json`, `P5-A-*.json`, `P5-B-*.json`, `P6-PRODUCTION-RECONCILIATION.json` | 20 files | P4/P5/P6 gates | EXECUTION_EVIDENCE |
| `db-simplification/maintenance-bridge/`, `numlock-transition-prep/`, `numlock-debug-fix/` | dirs | maintenance/transition tooling | TEST_HARNESS |
| `db-simplification/worksheet-inventory.json`, `requirement-matrix.json` | 30 KB / 10 KB | DB inventory | DOCUMENTATION |
| `pm5-evidence/` | 280 files | **PM5 gates A–C + `R1-PM1-*`, `R1-PM4-*`, `R1-PM5-*`, `R1-PM6-*` machine evidence** | EXECUTION_EVIDENCE |
| `pm5-candidate/src` | 78 deployable files, 3.4 MB | **frozen PM5 baseline** | HISTORICAL_SOURCE |
| `pm4-candidate/`, `pm4-r1-evidence/` | 274 / 53 files | PM4 | HISTORICAL_SOURCE / EXECUTION_EVIDENCE |
| `pm3-r2-evidence/` | 34 files | PM3-R2 (Gate A FAILED) | EXECUTION_EVIDENCE |
| `gate-c-evidence/` (+`bin/gate-c-harness.mjs`) | 9 files | **Gate C 27/27 harness** | TEST_HARNESS |
| `gate-c-supplemental-evidence/` (+harness) | 16 files | Gate C supplemental | TEST_HARNESS |
| `GATE-C-OWNER-ACTUAL-HEADERS.json`, `GATE-C-VERIFIED-PM5-SCHEMA-CONTRACTS.json`, `GATE-C-CORRECTED-OWNER-HEADERS.json`, `GATE-C-SCHEMA-HARNESS-RESULTS.json`, `GATE-C-WORKSHEET-DEPENDENCY-COVERAGE.json`, `GATE-C-ACTUAL-COMPATIBILITY-MATRIX.json`, `GATE-C-EXTRACTION-ERROR-FINDINGS.json`, `GATE-C-OFFLINE-VALIDATOR-RESULTS.json`, `GATE-C-HEADER-ACQUISITION-COMPLETE.json`, `GATE-C-SUPPLEMENTAL-ACQUISITION-PLAN.json`, `GATE-C-OWNER-ACQUISITION-GUIDE.md` | 11 files, 10 Dec | **authoritative schema evidence** | PRODUCTION_EVIDENCE |
| `prc1-release-readiness/` | 8 files | PRC-1 | EXECUTION_EVIDENCE |
| `prc2-production-preflight/` | 33 files, 11 MB | PRC-2 | EXECUTION_EVIDENCE |
| `prc3-production-cutover/` | 131 files, 37 MB | PRC-3 | EXECUTION_EVIDENCE |
| `outputs/` | 1,272 files, 46 MB, 30 phase dirs `NUMLOCK-G1-*` | earlier generation (G1 acceptance/recovery) | HISTORICAL_SOURCE |
| `work/` | 10,118 files, 471 MB | rolling scratch/execution | OBSOLETE/DUP mostly; requires review before any cleanup |
| `numlock-automation-profile/` | Chrome profile (~100 dirs: `Default/`, `Safe Browsing/`, caches) | browser automation profile | **SENSITIVE_DO_NOT_COPY**, OBSOLETE |
| root scripts | `p3-evidence-runner.cjs`, `pm3-r1-qualification.cjs`, `harness-migration.js`, `migrate-full-snapshot.mjs`, `load_workbook.py`, `test-harness.mjs`, `update-checkpoint.{py,js}`, `production-readonly-audit.js`, `AUTONOMY-CHECKPOINT-FIRST.mjs` + its `.test.mjs` | harnesses | TEST_HARNESS |

### 2.3 HISTORICAL_SOURCE / SNAPSHOT — GitHub-adjacent

| Path | Files | Date | Classification | Unique info |
|---|---|---|---|---|
| `/Users/azer/Documents/GitHub/production902-readers/` | 9 `.js` | 2026-11-28 | SNAPSHOT (production `@902` reader pull) | **No** — byte-identical to repo `HEAD` for all 6 files compared; redundant with `HEAD`, useful as provenance proof |
| `/Users/azer/Documents/GitHub/canonical-actual/` | 3 JSON (`tabsal-full` 1.75 MB, `SalesRecognitionEvents-full` 693 KB, `SalesRecognitionAudits-full` 29 KB) | 2026-11-28 | PRODUCTION_EVIDENCE (read-only pull) | yes — row-level production reads not reproducible offline |
| `/Users/azer/Documents/GitHub/numlock-884…896-source-backup-20261126` (8 dirs) | 78 files each | 2026-11-26 | BACKUP / DEPLOY-WINDOW SNAPSHOT | **partly** — 75/78 files identical to repo `HEAD`; the 3 differing files are `190.View.Index.html`, `91.Transactions.Query.js`, `196.View.Dashboard.Render.html`. The 8 backups differ from each other **only** in `190.View.Index.html` (one distinct build per deploy window 884→896) |
| `/Users/azer/Documents/GitHub/numlock-clasp-oauth.json`, `numlock-clasp-oauth2.json` | — | — | **SENSITIVE_DO_NOT_COPY** | not read |

### 2.4 Downloads — patch packages, harnesses, snapshots

| Path | Size | Date | Classification | Notes |
|---|---|---|---|---|
| `Numlock Transaction.xlsx` | 3,178,441 B, sha256 `09cb561b42801025ce36a6f66cabbc5373fc02ba902d5b7e77f876ee21f473e6` | 2026-12-14 | **PRODUCTION_EVIDENCE (authoritative snapshot)** | the exact input of P6-R1/R2.1; declared hash in generator output matches measured hash |
| `NUMLOCK-VERIFIED-LOCAL-CANDIDATE.zip` | 863 KB, sha256 `a1beef41ddc4ff0afcbc3cbad00a7912f756cbe3acb4c85e3f8217e14aa6d3bd` | 12-14 | SNAPSHOT | candidate packaging |
| `NUMLOCK-Q1-MIGRATION-LOCAL-PATCH/` + `.zip` | 144 KB / 35 KB | 12-14 | TEST_HARNESS | `apply_patch.py`, `SOURCE.diff`, `PATCH-MANIFEST.json`, 15 evidence files, `q1-reversal-negative-controls.cjs` |
| `NUMLOCK-Q4-BATCH-LOCAL-PATCH/` + `.zip` | 192 KB / 54 KB | 12-14 | TEST_HARNESS | adds `NUMLOCK-Q4-batch-acceptance.cjs`, `NUMLOCK-Q4-historical-rehearsal.cjs`, `NUMLOCK-Q3-requalification-for-Q4.cjs` |
| `NUMLOCK-PAYMENT-LOCAL-PATCH/` | 152 KB | 12-13 | TEST_HARNESS | `PAYMENT-REPAIR-EVIDENCE.json`, `source.diff` 26 KB |
| `NUMLOCK-Q1-…`, `Q3-…`, `Q4-CLOSURE-EVIDENCE`, `Q4-FINAL-REVIEW`, `Q4-HISTORICAL-EVIDENCE`, `Q3-FINAL-REVIEW`, `FINAL-LOCAL-REVIEW`, `RES2-*`, `PAYMENT-REPAIR`, `PRODUCTION-TRANSITION-APPLICATION` zips | 811 KB – 5.1 MB | 12-14 | EXECUTION_EVIDENCE | zip-only, no unpacked twin for several |
| `NUMLOCK-Q1-qualification.cjs` (24 KB), `Q2-recovery-probe.cjs`, `Q3-independent-acceptance.cjs`, `RES2-*.cjs` | — | 12-14 | TEST_HARNESS | not executed during discovery |
| `p2-tests/` (`fixtures.js`, `gas-shim.js`, `load-source.js`, `NUMLOCK-RES2-runtime-probe.cjs`) | 34 KB | 12-12 | TEST_HARNESS | local Apps Script shim |

### 2.5 Documents — audit trail, staged work

| Path | Classification | Notes |
|---|---|---|
| `/Users/azer/Documents/Numlock-Maintenance-Audit/` (`M7`, `M8-B1`, `M8-R1…R2F`, `M8-R2F-run`) | HISTORICAL_SOURCE | Nov 12–13 maintenance audit trail |
| `/Users/azer/Documents/numlock-m8r3d-staging/` | HISTORICAL_SOURCE + **SENSITIVE_DO_NOT_COPY** | `M8-R3D-*` reports (11 docs) plus `clasp-o1*-auth.json` credential files — reports usable, credentials never read |
| `/Users/azer/Documents/numlock-m8r2e-oauth/` | **SENSITIVE_DO_NOT_COPY** | mode 700 OAuth workspace |
| `/Users/azer/Documents/F3-FINAL-EVIDENCE/` | EXECUTION_EVIDENCE | F3 standalone cumulative patch (`NUMLOCK-F3-STANDALONE-CUMULATIVE-e7a1ea8.patch`, 165 KB) + report |
| `/Users/azer/Documents/Numlock-Release-Evidence/v790/` | HISTORICAL_SOURCE | v790 release evidence |
| `/Users/azer/Documents/Numlock Product/`, `Numlock Logo/` | OUT OF SCOPE | branding/packaging — excluded by directive |
| `/Users/azer/Documents/*.xlsm`, `*.xlsx`, `Numlock Transaction - *.csv` | UNKNOWN_REQUIRES_REVIEW | Excel/branding-era data, not confirmed application artifacts |

npm/pip artefacts, `.DS_Store`, `desktop.ini`, `node_modules` excluded from classification.

## 3. Reconciliation against the primary repository

| Question | Measured answer |
|---|---|
| Artifacts already preserved in primary repo | `production902-readers` (identical to `HEAD`); 75/78 files of each Nov-26 backup; historical docs already copied into `docs/features/*`, `docs/development/*` |
| Unique historical evidence | entire `Codex/2026-11-29/new-chat` corpus; `canonical-actual/*.json`; `Downloads/Numlock Transaction.xlsx` snapshot; Downloads patch/evidence packages; the 8 distinct `190.View.Index.html` build snapshots; F3 patch |
| Newer vs older source | **Dec-15 P5-A closure candidate** (`p5a-closure-candidate/src`, 81 deployable) is the newest source. It is **not** newer than, and does **not** contain, the repo's 18 uncommitted Nov-28 edits — the two lineages diverge from `@902` |
| Authoritative version | Not the newest timestamp. `@902`-identical `HEAD` is the deployed production truth; `p5a-closure-candidate` is the newest *candidate*; the 8 backups are per-deploy-window artifacts |
| Conflicting hashes | P6 R2 vs R2.1 vs R2.2 (R2.2 empty). `P6-R1-GENERATOR-VALIDATION.json` reports `correct_creator_attribution_3_USER_13C_10_dekker: false` **while its own data and report show 3/10** → self-check defect, not a data defect (independently recomputed, see §5) |
| Missing artifacts | `generate_p6_r2.1.py` — declared in the R2.1 report output list and referenced as `generator_source_file`, **absent on disk**; `generator_sha256` left `"pending"`; R2.2 output set absent (empty dir + 368-byte zip) |
| Necessary to continue P6 | `P6-R1/raw/*`, `P6-R1-REVIEW-R2.1/artifacts/*`, `Downloads/Numlock Transaction.xlsx`, `p5a-closure-candidate/src`, `gate-c-evidence`, `GATE-C-VERIFIED-PM5-SCHEMA-CONTRACTS.json` |
| Obsolete | `P6-R1-REVIEW-R2.2` (empty), `numlock-automation-profile` (browser profile), `work/` scratch (requires review, not deletion), `pm3-r2-evidence`/`pm4-*` (superseded gates but must be retained as failed-gate history) |

## 4. Duplicate analysis (measured, SHA-256)

- `236` files across the 8 `numlock-88x/89x` backups: 75/78 identical to `HEAD`; backups identical to
  each other except `190.View.Index.html` (8 distinct hashes, e.g. `494cd008…` in 884 vs `e4b71857…` in 896).
  Deduplication potential: high, but these are the only per-deploy-window record of `190.View.Index.html`.
- `production902-readers` ⊂ `HEAD`: 100 % duplicate (provenance value only).
- P6 reports: `P6-R1` → `REVIEW-R2` → `REVIEW-R2.1` are successive supersessions. R2.1 is authoritative;
  R2 and P6-R1 remain required as provenance of the corrections.
- `pm5-candidate/src` (78 files) vs `p5a-closure-candidate/src` (81) — same baseline, +`10.Canonical.Authority.js`,
  `50.Canonical.Migration.js`, `09.Operator.Console.js`; 96 `*.Tests.*` files excluded from candidate trees
  but present in the repo.
- `Downloads` zips duplicate their unpacked patch directories for Q1/Q4.

## 5. Independent verification performed during discovery (MEASURED)

Scripts written to the session temp dir and run against `P6-R1/raw/production-snapshot-raw.json`:

| Check | Result |
|---|---|
| Declared sheet count vs actual | 44 = 44 |
| Decline raw hash vs measured file hash | `90ecdcc0…99e96` matches generator-declared value |
| Unlinked orders by creator | **13 total → `USER_13C…9075` = 3, `dekker.log@gmail.com` = 10** (Finding 2 confirmed correct in data; the failing generator assertion is the defect) |
| `tabsal` rows | 10,877 (pre-migration snapshot) |
| `BalanceLedger` postings | 358 |
| `SalesRecognitionEvents` / `Audits` | 79 / 79 (1:1) |
| Header-only sheets | 11 (matches R2.1 claim) |
| E3 standard-cost match, `PurchaseCost / UsableQty` vs `RecipeStandardCost`, tol 0.001 | **14/22**; mismatches `ING-009 -0.833`, `ING-010 +0.238`, `ING-011 -0.210`, `ING-018 +357.143`, `ING-020 +1.000`, `ING-021 -0.200`, `ING-031 -50.000`, `ING-034 +90.000` — identical to R2.1 (Finding 3 reproduced) |
| Dependency matrix contains `ProductVariants` | yes (4 files / 4 refs, `no_write_capable_reference_detected`) (Finding 4 satisfied) |
| `HEAD` == production `@902` | yes for `95A`, `21`, `91`, `20`, `47`, `97A` |

## 6. Missing artifacts / access limitations

1. Live production/staging reads unavailable — both audit routes return `invalid_grant` (expired/revoked
   token). No live workbook access; P6 relies wholly on the owner-acquired snapshot. Post-migration
   cell-level certification remains **UNPROVEN (accepted limitation, P5-A)**.
2. `generate_p6_r2.1.py` absent; R2.1 generator not reproducible from disk. R2.1 artifacts can only be
   re-derived by reconstructing the generator.
3. `P6-R1-REVIEW-R2.2` empty — no evidence that a R2.2 run produced anything.
4. Several `Downloads` review packages exist only as zips (no unpacked twin).
5. Credential-bearing directories (`numlock-m8r2e-oauth`, `numlock-m8r3d-staging/*auth.json`,
   `numlock-clasp-oauth*.json`, `numlock-automation-profile`) were **not** opened; they are outside the
   discovery mandate and must never be copied into the repository.
6. `/Users/azer/Desktop/` contains no Numlock artifact.
7. `work/` (10,118 files) not classified file-by-file; it is scratch space and remains UNKNOWN_REQUIRES_REVIEW.

## 7. Recommended preservation strategy

1. **Do not move, delete or reorganize anything** until the owner authorizes a consolidation plan.
2. Preserve read-only copies of the P6-critical set into
   `docs/evidence/p6-r1/` (report + R2.1 artifacts + raw hashes + the workbook snapshot hash record) —
   artifacts only, never credentials, never the Chrome profile.
3. Freeze `db-simplification/p5a-closure-candidate/src` as the current candidate; record its tree hash in
   the knowledge base; do not overwrite it with repo working-tree edits.
4. Do not reconcile the divergent lineages (repo Nov-28 edits vs Dec candidate) without explicit owner
   authorization — reconciling is a source decision, not a documentation task.
5. Reconstruct the missing `generate_p6_r2.1.py`, fix the faulty attribution assertion, and re-derive R2.1
   artifacts into a new `P6-R1-REVIEW-R2.3` directory (never mutate R2.1).
6. Keep the 8 `numlock-88x/89x` backups as the only per-deploy-window `190.View.Index.html` record until a
   hash manifest proves the values are reproducible elsewhere.
7. Exclude `numlock-automation-profile`, `~/.config` auth material and every `*auth*.json` from all future
   copying, archiving and Git operations.

## 8. Safety declaration

No file was deleted, moved, renamed or overwritten. No script from any discovered directory was executed.
No production workbook, deployment, trigger, Script Property, OAuth scope or credential was read or modified.
The only writes were this document and the takeover report inside the primary repository's `docs/handover/`.
