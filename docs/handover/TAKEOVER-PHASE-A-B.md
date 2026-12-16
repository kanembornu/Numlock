# NUMLOCK TAKEOVER — PHASE A/B REPORT

**Document:** NUMLOCK-TAKEOVER-PHASE-A-B-001
**Date:** 2026-12-16
**Authorization state:** READ-ONLY production. No apply, migration, deployment, write, OAuth, trigger or
Script-Property change was performed. P7 not started.
**Companion:** [`EXTERNAL_ARTIFACT_DISCOVERY.md`](EXTERNAL_ARTIFACT_DISCOVERY.md)

Evidence classes used: **MEASURED** (executed this session), **VERIFIED HISTORICAL** (read from preserved
evidence), **UNPROVEN**, **BLOCKED**.

---

## A. Repository identity — MEASURED

| Item | Value |
|---|---|
| Path | `/Users/azer/Documents/GitHub/Numlock` |
| Branch | `main` |
| Commit | `e7a1ea8912ccd16c183582d3a7e6fcbcbdc3862c` (2026-11-27 01:45 +0700, `v1.0.0-406-ge7a1ea8`) |
| Working tree | 18 modified tracked files, 92 untracked entries |
| Node / Python | v24.18.0 / 3.9.6 |
| Dev deps | `playwright@1.62.1`, `tailwindcss@3.4.17` |
| Syntax gate on the 18 modified JS files (`node --check`) | **0 failures (MEASURED)** |
| `git diff --check` | clean (MEASURED) |

`HEAD` bytes equal production `@902` pulled bytes for every file compared (`95A`, `21`, `91`, `20`, `47`,
`97A`). The uncommitted edits are **local post-`@902` work dated 2026-11-28** and are a separate lineage from
the Dec-12→15 candidate chain.

## B. Application architecture — VERIFIED CURRENT (source) / with unknowns

- **Platform:** Google Apps Script V8 web app; Google Sheets as data store; flat Apps Script file layout
  (`NN.Name.js`, `NNN.View.*.html`, `appsscript.json`), `clasp`-compatible.
- **Backend entry:** `100.Code.js` (server services), `10.Config.js` (version/metadata owner),
  `20.Data.Source.js` (spreadsheet access, `requireNumlockProductionSpreadsheet()`)
- **Transaction authority:** `21.Transaction.Entry.js` (creates/validates), `22.Transaction.Lifecycle.js`
  (correct/void), `95.Transaction.Operational.js`, `95A.Transaction.Production.js`, `91.Transactions.Query.js`
  (`getTransactionsPeriodRows`, `getTransactionsPage`), `47.Purchase.Events.js`
- **Sales recognition V2:** `97.SalesRecognition.V2.Foundation.js`, `97A/97B/97C/97D/97E` (save, projection,
  correction, operator guard, activation)
- **Finance:** `36.Finance.Service.js`, `39.Balance.Foundation.js`, `40.Cash.Foundation.js`,
  `37.Depreciation.Service.js`, `38.CapitalEquity.Service.js`, `101/102` single-commit control + transitional
  clearing close
- **Inventory:** `37.Inventory.Policy.Evidence.js`, `40.Inventory.Conversion.Population.js`,
  `41.Inventory.Opening.Staging.js`, `42–45` receipt foundation/migration/operational/orchestration
- **Treasury:** `99/99A/99B/99C/99D` (foundation, durable save, clearing projection, reversal, operator API)
- **Frontend entry:** `190.View.Index.html` (502 KB single-page shell) + `189.View.Tailwind.html`;
  views `191`–`204` for diagnostics/transactions/dashboard/finance/treasury
- **Tests:** `tests/` (24 root specs), `tests/browser/` (Playwright), `_test_runner.js`, `98.Tests.Runner.js`
  (in-app), `scripts/preflight/` (Node + Python permission smoke)
- **Unknown:** runtime call graph not reconstructed in this phase; CodeGraph index absent (no `.codegraph`
  directory — not created, per policy). Dependency claims below are static-source-only where marked.

## C. Database inventory

44 worksheet names appear in the owner-acquired production snapshot (MEASURED). Proposal-target schema
groups per `docs/` + P1 design (`db-simplification/p1-final/target-database-schema.json`):

- Master: `Accounts`, `Products`, `ProductVariants`, `ProductPricing`, `ExpenseItems`, `InventoryItems`,
  `Suppliers`, `Variants`, `Recipes`, `RecipeVersions`, `RecipeVersionLines`, `COGSRecipes`,
  `COGSIngredients`, `RecipeStandardCost`, `InventoryUOMConversions`, `StandardCost`
- Transactions: `tabsal`, `tabops`, `Orders`, `OrderLines`, `Payments`, `PurchaseEvents`,
  `PurchaseEventResolutions`, `PrimaryTransactionLinks`, `InventoryReceipts`, `InventoryLedger`,
  `InventoryOpenings`
- Finance: `BalanceLedger`, `Settlements`, `FinanceLedger`, `FinanceOpeningBalances`,
  `DepreciationLedger`, `CapitalEquity`, `Assets`
- Operational/audit: `TransactionOperations`, `SalesRecognitionEvents`, `SalesRecognitionAudits`,
  `TreasuryReceipts`, `TreasuryOperations`, `TreasuryAudits`, `PurchaseMetadataRepairs`, `Logs`, `Helper`,
  `MigrationExceptions`, `CashPlanConfig`, `CashPlanScenario`, `Calendar`

Header contracts: authoritative machine evidence exists in
`Codex/2026-11-29/new-chat/GATE-C-VERIFIED-PM5-SCHEMA-CONTRACTS.json` and
`GATE-C-OWNER-ACTUAL-HEADERS.json` (Gate C 27/27 assertions was historically achieved). **Whitespace-sensitive
headers (`" HPP"`, `" HJ"` in `tabsal`) must not be trimmed.** Verified-this-session: 11 header-only sheets,
`SalesRecognitionEvents` 79 = `SalesRecognitionAudits` 79, `BalanceLedger` 358 postings.

Inconsistency to keep open: the historical directive lists 36 worksheet references / 29 modeled; the live
snapshot census is 44 sheets. Neither count is a contract — schema authority is the Gate C header evidence.

## D. Production baseline

| Item | Evidence |
|---|---|
| Deployment ID | `AKfycbxyll_HUHO9_YmUL6QuJ93ZeIgO8Asy_LcsqTaK2C2dK8nesZXAzPkkSEhbwZKxkX6q` (VERIFIED HISTORICAL, unchanged in `docs/`) |
| Canonical workbook | `1ubfWtRVdrToBYZIxewgT9H-scIeszZHDUHDrLd64e9M` (enforced by `requireNumlockProductionSpreadsheet()`) |
| `HEAD` vs `@902` | byte-identical for all compared files (MEASURED) |
| Recorded post-migration census | 44 sheets; `tabsal` 10,971; `tabops` 1,999; `PurchaseEvents` 16; `Settlements` 2; `InventoryItems` 22 (owner-reported, VERIFIED HISTORICAL) |
| Snapshot used by P6 | `/Users/azer/Downloads/Numlock Transaction.xlsx`, sha256 `09cb561b…f473e6` (MEASURED, matches generator declaration) |
| Live read status | **BLOCKED_AUTH** — production and staging audit routes return `invalid_grant`; no bypass attempted |
| Cell-level post-migration certification | **UNPROVEN** — accepted P5-A zero-write limitation, not reinterpreted as success |

## E. Engineering health

- Source is syntactically clean (`node --check` 17/17 modified files pass).
- Two divergent lineages must not be silently merged: repo Nov-28 edits vs Dec-15 candidate
  (`p5a-closure-candidate/src`, 81 deployable files, +`10.Canonical.Authority.js`,
  `+50.Canonical.Migration.js`, `+09.Operator.Console.js`).
- Known architectural risks carried forward: public anonymous full CRUD (owner-accepted), duplicated
  business logic between legacy and single-commit paths, transitional 24K clearing still present,
  `95A` grew from 62 KB to 67 KB of accumulated governance code.
- Test-debt risk: historical 219 PASS / 15 FAIL (v816) with dispositions; current suite not re-run this
  phase → **UNPROVEN**.

## F. Test health — UNPROVEN (not executed this phase)

- Present: 24 Node specs + `tests/browser/` Playwright specs + in-app `98.Tests.Runner.js` + preflight scripts.
- Not executed here (no source change, and browser/runtime suites need explicit acceptance scope).
- Historical measured references only: v815 smoke 126/126; PM5 Gate B 26/26 offline; Gate C 27/27 schema;
  P5-A closure suite PASS locally (see `p5a-closure-candidate/evidence/P5-A-CLOSURE-TEST-RESULTS.json`).
- `docs/development/TESTING.md` and the directive's cleanup mandate remain open backlog items.

## G. P6 status — six findings

| # | Finding | Current state | Evidence class |
|---|---|---|---|
| 1 | Acceptance artifact incomplete (A1–A2 only) | **resolved in R2.1** — `P6-R1-ACCEPTANCE-MATRIX.json` has A1–A10, each with `evidence_ref`, actual/expected, disposition; A1/A2/A10 UNPROVEN by design | MEASURED (file) |
| 2 | Reversed referential attribution | Data correct: 3 × `USER_13C…9075`, 10 × `dekker.log@gmail.com` — **independently recomputed from raw snapshot** | MEASURED |
| 2b | residual defect | `P6-R1-GENERATOR-VALIDATION.json` states `correct_creator_attribution_3_USER_13C_10_dekker: false` although its own data/report say 3/10 → assertion bug, must be fixed and re-run | MEASURED |
| 2c | residual defect (new) | R2.1 evidence envelope stale: 3 artifacts changed after manifest generation (`ACCEPTANCE-MATRIX` 17,632→17,834 B; `EXCEPTION-REGISTER` 4,160→3,773 B; `REFERENTIAL-INTEGRITY` same size, changed hash). Manifest no longer certifies the artifact set. Data independently re-derived as correct. See `docs/evidence/p6-r1-r2.3/` | MEASURED |
| 3 | E3 standard cost 19/22 → 14/22 | **reproduced 14/22** with `PurchaseCost / UsableQty` vs `RecipeStandardCost`, tol 0.001; same 8 mismatches: `ING-009 −0.833`, `ING-010 +0.238`, `ING-011 −0.210`, `ING-018 +357.143`, `ING-020 +1.000`, `ING-021 −0.200`, `ING-031 −50.000`, `ING-034 +90.000`. 19/22 was a different (unsound) denominator/tolerance | MEASURED |
| 4 | `ProductVariants` missing from dependency matrix | present in R2.1 (4 files / 4 refs, `no_write_capable_reference_detected`) | MEASURED (file) |
| 5 | Generator raw-snapshot hash | raw file sha256 `90ecdcc0…99e96` matches the value declared in `P6-R1-GENERATOR-VALIDATION.json` (MEASURED). Remaining gaps: `generator_sha256: "pending"`, `generate_p6_r2.1.py` **absent** | MEASURED / UNPROVEN |
| 6 | Production cell-level certification | **UNPROVEN preserved**; evidence would require a post-migration cell-level capture (live read or owner export with cell hashes) | BLOCKED_AUTH |

`P6-R1-REVIEW-R2.2/` is empty and its zip is 368 bytes — no run evidence; treat as failed attempt, do not cite.
R2.1 recommends closure conditional on owner review of E1–E4 and acknowledgment of UNPROVEN A1/A2/A10.
This report does **not** assert P6 closure.

## H. Knowledge base

Existing (024 + documents): `AGENTS.md`, `DESIGN-SYSTEM.md`, `docs/architecture/*`, `docs/contracts/*`,
`docs/development/{PROJECT_STATUS,PROJECT-HISTORY,DECISIONS,CHANGELOG,TESTING,RELEASE,ROADMAP,PARITY-INVENTORY}.md`,
`docs/operations/*`, `docs/repository-audit/*`, `docs/features/*` (≈50), `docs/evidence/*`.

Created this session: `docs/handover/EXTERNAL_ARTIFACT_DISCOVERY.md`, this report.
Updated: `docs/development/PROJECT_STATUS.md` (dated takeover banner — the body predates Nov-27 activity).

Missing per directive (deliberately not created as duplicates): `ARCHITECTURE.md`, `DATABASE_SCHEMA.md`,
`BUSINESS_RULES.md`, `SECURITY_AND_AUTHORIZATION.md`, `RISK_REGISTER.md`, `RELEASE_HISTORY.md`,
`TEST_GOVERNANCE.md`, `PRODUCTION_CHANGELOG.md`, `DECISION_LOG.md`, `PROJECT_CONTEXT.md`. Each has a
functional equivalent in `docs/`; canonicalising them is a documentation-consolidation task that must be
authorized rather than duplicated.

## I. Recommended execution plan (risk-ordered)

1. **P6 evidence integrity (local, read-only)** — reconstruct `generate_p6_r2.1.py`, fix the attribution
   assertion, add `generator_sha256`, emit a new `P6-R1-REVIEW-R2.3` with no mutation of R2.1. Then submit
   P6 closure to the owner with the exception register.
2. **Preservation** — copy the P6-critical artifact set into `docs/evidence/p6-r1/` (hash manifest included),
   excluding every credential/profile path.
3. **Lineage decision (owner gate)** — decide whether the repo Nov-28 working tree or the Dec-15 candidate is
   the forward base. This is a source-authority decision and must be explicit; nothing else can safely proceed
   in parallel.
4. **Test governance** — run the Node suite + preflight as MEASURED baseline, then execute the obsolete/duplicate
   test audit with the required per-test dispositions.
5. **Knowledge-base consolidation** — one canonical document per directive topic, no duplication.
6. **Risk register** — open items: anonymous CRUD exposure, two lineages, absent live-read route, missing
   generator, `work/` unclassified 10 k files.

## J. Safety declaration

No production change, deployment, migration, permission change, OAuth/scope change, trigger change, Script
Property change, or destructive operation was performed. No credential file was read. No discovered external
artifact was moved, renamed, deleted or executed. Writes were limited to two new files under
`docs/handover/` and one banner line in `docs/development/PROJECT_STATUS.md`.
