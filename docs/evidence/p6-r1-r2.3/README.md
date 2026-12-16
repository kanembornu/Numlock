# P6 R2.3 — independent verification of the R2.1 evidence envelope

**Date:** 2026-12-16
**Mode:** read-only local. No production access, no regeneration of R2.1 artifacts, no mutation of
`P6-R1-REVIEW-R2.1/`.
**Runnable check:** `node scripts/verify-p6-r2.3.mjs`
**Machine output:** [`VERIFICATION.json`](VERIFICATION.json)

## Result

**11/12 checks PASS (MEASURED).**

Passing:

- raw snapshot sha256 `90ecdcc0…99e96` matches the manifest declaration
- owner workbook `Numlock Transaction.xlsx` sha256 `09cb561b…f473e6` matches
- manifest sidecar sha256 `416e1cd1…49c82` matches the manifest bytes
- 44 sheets (declared = actual)
- Finding 2 attribution re-derived: 13 unlinked orders = 3 × `USER_13C…9075` + 10 × `dekker.log@gmail.com`
- Finding 3 re-derived: 14/22 standard-cost matches, 8 mismatches (`ING-009/010/011/018/020/021/031/034`)
- 11 header-only sheets; `SalesRecognitionEvents` 79 = `SalesRecognitionAudits` 79; `BalanceLedger` 358 postings
- Finding 4: `ProductVariants` present in the dependency matrix
- Finding 1: acceptance matrix has A1–A10 with status and `evidence_ref`

Failing:

- **`manifest_artifact_hashes`** — three R2.1 artifacts changed after the manifest was generated
  (`generatedAt 14:19:24Z`):

| Artifact | Manifest size | Actual size | Consequence |
|---|---|---|---|
| `P6-R1-ACCEPTANCE-MATRIX.json` | 17,632 | 17,834 | not covered by the manifest |
| `P6-R1-EXCEPTION-REGISTER.json` | 4,160 | 3,773 | not covered by the manifest |
| `P6-R1-REFERENTIAL-INTEGRITY.json` | 2,219 | 2,219 | same size, different hash — the 3/10 attribution correction landed after the manifest |

The 21:19 manifest therefore does not certify the 21:55 artifact set. The **data** is correct (independently
re-derived here); the **evidence envelope** is stale.

## Required next action (not performed — needs authorization)

1. Re-issue the manifest for the current R2.1 artifact bytes as `P6-R1-REVIEW-R2.4/P6-R1-EVIDENCE-MANIFEST.json`
   plus sidecar, preserving R2.1 untouched.
2. Reconstruct `generate_p6_r2.1.py` (absent) and record a real `generator_sha256` instead of `"pending"`.
3. Fix the faulty assertion `correct_creator_attribution_3_USER_13C_10_dekker: false` in
   `P6-R1-GENERATOR-VALIDATION.json`; its own data already agree with the verified 3/10.
4. Ignore `P6-R1-REVIEW-R2.2/` — empty directory, 368-byte zip, no evidence.

Rewriting the R2.1 manifest in place would destroy the audit trail of the correction and is therefore
prohibited without explicit owner authorization.
