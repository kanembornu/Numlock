#!/usr/bin/env node
// P6 R2.3 independent verification — read-only. Recomputes the checkable claims of
// P6-R1-REVIEW-R2.1/artifacts from the raw production snapshot and validates the
// evidence manifest / sidecar integrity. Writes nothing except its report path.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname } from "node:path";

const R21 = "/Users/azer/Documents/Codex/2026-11-29/new-chat/db-simplification/P6-R1-REVIEW-R2.1";
const RAW = "/Users/azer/Documents/Codex/2026-11-29/new-chat/db-simplification/P6-R1/raw/production-snapshot-raw.json";
const XLSX = "/Users/azer/Downloads/Numlock Transaction.xlsx";
const OUT = "/Users/azer/Documents/GitHub/Numlock/docs/evidence/p6-r1-r2.3/VERIFICATION.json";

const sha = (buf) => createHash("sha256").update(buf).digest("hex");
const read = (p) => readFileSync(p);
const results = [];
const check = (id, ok, detail) => results.push({ id, status: ok ? "PASS" : "FAIL", detail });

// 1. raw snapshot integrity
const rawBuf = read(RAW);
const rawHash = sha(rawBuf);
const manifest = JSON.parse(read(`${R21}/artifacts/P6-R1-EVIDENCE-MANIFEST.json`));
check("raw_snapshot_sha256", manifest.raw_evidence_hashes["production-snapshot-raw.json"] === rawHash,
  { declared: manifest.raw_evidence_hashes["production-snapshot-raw.json"], measured: rawHash });
check("workbook_sha256", manifest.source_xlsx_sha256 === sha(read(XLSX)),
  { declared: manifest.source_xlsx_sha256, measured: sha(read(XLSX)) });

// 2. manifest + sidecar
const sidecar = read(`${R21}/artifacts/P6-R1-EVIDENCE-MANIFEST.sha256`).toString("utf8").trim();
check("manifest_sidecar_sha256", sidecar === sha(read(`${R21}/artifacts/P6-R1-EVIDENCE-MANIFEST.json`)),
  { declared: sidecar });
const drift = [];
for (const [name, meta] of Object.entries(manifest.artifacts)) {
  const p = `${R21}/artifacts/${name}`;
  if (!existsSync(p)) { drift.push({ name, issue: "missing" }); continue; }
  const buf = read(p);
  if (sha(buf) !== meta.sha256 || buf.length !== meta.size) {
    drift.push({ name, issue: "hash_or_size_drift", manifestSize: meta.size, actualSize: buf.length });
  }
}
check("manifest_artifact_hashes", drift.length === 0, drift);

// 3. snapshot-derived claims
const snap = JSON.parse(rawBuf);
const S = new Map(snap.sheets.map((s) => [s.title, s]));
const tbl = (n) => {
  const rows = S.get(n).rows;
  return rows.slice(1).map((r) => Object.fromEntries(rows[0].map((h, i) => [h, r[i]])));
};
check("sheet_count_44", snap.sheetCount === 44 && S.size === 44, { declared: snap.sheetCount, actual: S.size });

const orders = tbl("Orders");
const linked = new Set(tbl("PrimaryTransactionLinks").flatMap((r) => Object.values(r)).filter((v) => typeof v === "string"));
const unlinked = orders.filter((o) => !linked.has(o.OrderID));
const byCreator = unlinked.reduce((a, o) => ((a[o.CreatedBy] = (a[o.CreatedBy] || 0) + 1), a), {});
const user13c = byCreator["USER_13C6709574E20BA611F4D9C013647AC11C3B6498AE2529718D91B0CAC4399075"] || 0;
check("finding2_attribution_3_user13c_10_dekker",
  unlinked.length === 13 && user13c === 3 && byCreator["dekker.log@gmail.com"] === 10,
  { unlinked: unlinked.length, user13c, dekker: byCreator["dekker.log@gmail.com"] || 0 });

const items = tbl("InventoryItems");
const ing = tbl("COGSIngredients");
const std = new Map(tbl("RecipeStandardCost").map((r) => [r.ItemID, Number(r.StandardCost)]));
const itemBySource = new Map(items.map((i) => [i.SourceIngredientID, i]));
const mismatches = [];
for (const g of ing) {
  const item = itemBySource.get(g.ID_Ingredient);
  if (!item || !std.has(item.ItemID)) { mismatches.push({ id: g.ID_Ingredient, issue: "unmapped" }); continue; }
  const derived = Number(g.PurchaseCost) / Number(g.UsableQty);
  if (Math.abs(derived - std.get(item.ItemID)) > 0.001) {
    mismatches.push({ id: g.ID_Ingredient, derived: +derived.toFixed(3), standard: std.get(item.ItemID) });
  }
}
const matchCount = ing.length - mismatches.length;
check("finding3_standard_cost_14_of_22", matchCount === 14 && ing.length === 22 && mismatches.length === 8,
  { matched: matchCount, total: ing.length, mismatches });

const headerOnly = [...S.values()].filter((s) => s.rows.length <= 1).map((s) => s.title);
check("header_only_sheet_count", headerOnly.length === 11, { count: headerOnly.length, sheets: headerOnly });
check("events_audits_1to1",
  S.get("SalesRecognitionEvents").rows.length === S.get("SalesRecognitionAudits").rows.length,
  { events: S.get("SalesRecognitionEvents").rows.length - 1, audits: S.get("SalesRecognitionAudits").rows.length - 1 });
check("balance_ledger_postings_358", S.get("BalanceLedger").rows.length - 1 === 358,
  { postings: S.get("BalanceLedger").rows.length - 1 });

// 4. finding 4 — ProductVariants present in R2.1 dependency matrix
const dep = JSON.parse(read(`${R21}/artifacts/P6-R1-WORKSHEET-DEPENDENCY-MATRIX.json`));
check("finding4_product_variants_present", Object.hasOwn(dep.sheets, "ProductVariants"),
  { entry: dep.sheets.ProductVariants ?? null });

// 5. finding 1 — acceptance matrix coverage
const acc = JSON.parse(read(`${R21}/artifacts/P6-R1-ACCEPTANCE-MATRIX.json`));
check("finding1_acceptance_matrix_a1_a10",
  acc.items.length === 10 && acc.items.every((i) => i.id && i.status && i.evidence_ref),
  { items: acc.items.map((i) => `${i.id}:${i.status}`) });

const failed = results.filter((r) => r.status === "FAIL");
const report = {
  contract: "NUMLOCK-P6-R2.3-INDEPENDENT-VERIFICATION/1",
  generatedAt: new Date().toISOString(),
  scope: "READ_ONLY_LOCAL_VERIFICATION_NO_PRODUCTION_ACCESS",
  inputs: { rawSnapshot: RAW, rawSnapshotSha256: rawHash, workbook: XLSX, review: R21 },
  note: "generate_p6_r2.1.py is absent from disk; R2.1 artifacts are NOT regenerated here. This report re-derives their checkable claims from the raw snapshot and audits manifest integrity.",
  summary: { checks: results.length, pass: results.length - failed.length, fail: failed.length },
  checks: results,
};
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify(report, null, 2) + "\n");
for (const r of results) console.log(`${r.status} ${r.id}`);
console.log(`\n${results.length - failed.length}/${results.length} PASS -> ${OUT}`);
process.exit(failed.length === 0 ? 0 : 1);
