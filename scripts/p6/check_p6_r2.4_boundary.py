#!/usr/bin/env python3
"""P6 R2.4 package-boundary checker (read-only, additive, C.2).

Certified package identity comes from the untouched MANIFEST.json + MANIFEST.sha256
written by scripts/p6/generate_p6_r2.4.py. This script adds an explicit boundary:

  certified members  -> advertised by MANIFEST.json (9 files, hashed)
  self-identity      -> MANIFEST.json, MANIFEST.sha256 (excluded from their own inventory)
  external generator -> scripts/p6/generate_p6_r2.4.py, bound by MANIFEST.generatorSha256
  companions         -> audit documents declared in PACKAGE-BOUNDARY.json (mutable by design)

Undeclared files still fail. A companion that is absent also passes: companions are optional
audit documents, never evidence of record.

Subcommands
  check [pkg]  read-only boundary+integrity check, exit 0 on PASS
  selftest     copies the package to a temp dir and asserts 8 boundary controls

Canonical aggregate (recorded in MANIFEST.json#aggregateSha256):
  sha256 over the concatenation of f"{sha256}  {relpath}\\n" for entries sorted by
  relpath in byte order. Sorting the composed lines instead of the paths yields a
  different value; the alternate algorithm is computed and reported, never treated
  as canonical.
"""
import hashlib
import json
import os
import shutil
import sys
import tempfile

SCRIPT = os.path.abspath(__file__)
REPO = os.path.dirname(os.path.dirname(os.path.dirname(SCRIPT)))
DEFAULT_PKG = os.path.join(REPO, "docs/evidence/P6-R1-REVIEW-R2.4")
GENERATOR_REL = "scripts/p6/generate_p6_r2.4.py"
MANIFEST = "MANIFEST.json"
SIDECAR = "MANIFEST.sha256"
BOUNDARY = "PACKAGE-BOUNDARY.json"


def sha256_file(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def walk(root):
    out = {}
    for base, _dirs, files in os.walk(root):
        for name in files:
            full = os.path.join(base, name)
            out[os.path.relpath(full, root).replace(os.sep, "/")] = full
    return out


def aggregate_by_path(entries):
    """Canonical: sort by relpath bytes, then hash the composed lines."""
    lines = [f'{e["sha256"]}  {e["path"]}\n' for e in sorted(entries, key=lambda e: e["path"].encode())]
    return hashlib.sha256("".join(lines).encode()).hexdigest()


def aggregate_by_line(entries):
    """Alternate (non-canonical): sort the composed lines themselves."""
    lines = sorted(f'{e["sha256"]}  {e["path"]}' for e in entries)
    return hashlib.sha256(("".join(x + "\n" for x in lines)).encode()).hexdigest()


def inspect(pkg):
    """Return (problems, report). Reads only."""
    problems, report = [], {"package": pkg}
    mpath, spath = os.path.join(pkg, MANIFEST), os.path.join(pkg, SIDECAR)
    if not os.path.exists(mpath) or not os.path.exists(spath):
        return ["missing manifest or sidecar"], report
    side = open(spath, encoding="utf-8").read().strip()
    manifest_digest = sha256_file(mpath)
    report["manifestSha256"] = manifest_digest
    if side != manifest_digest:
        problems.append("damaged manifest signature (sidecar != sha256(MANIFEST.json))")
    manifest = json.load(open(mpath, encoding="utf-8"))
    entries = manifest["files"]

    actual = walk(pkg)

    # 1. certified members: presence, size, hash
    for e in entries:
        p = actual.get(e["path"])
        if p is None:
            problems.append(f"missing certified file: {e['path']}")
            continue
        if os.path.getsize(p) != e["size"]:
            problems.append(f"size drift: {e['path']}")
        elif sha256_file(p) != e["sha256"]:
            problems.append(f"hash drift: {e['path']}")

    # 2. canonical aggregate + alternate for the record
    canon = aggregate_by_path(entries)
    alt = aggregate_by_line(entries)
    report["aggregateCanonical"] = canon
    report["aggregateAlternateByLine"] = alt
    if canon != manifest["aggregateSha256"]:
        problems.append("canonical aggregate mismatch")

    # 3. external generator binding
    gen = os.path.join(REPO, GENERATOR_REL)
    gen_sha = sha256_file(gen) if os.path.exists(gen) else None
    report["generatorSha256"] = gen_sha
    if gen_sha != manifest["generatorSha256"]:
        problems.append("external generator sha mismatch")

    # 4. boundary: only declared names are allowed
    boundary_path = os.path.join(pkg, BOUNDARY)
    companions = []
    if os.path.exists(boundary_path):
        boundary = json.load(open(boundary_path, encoding="utf-8"))
        companions = list(boundary.get("companions", {}).get("files", []))
        report["boundaryContract"] = boundary.get("contract")
    else:
        problems.append(f"missing boundary declaration: {BOUNDARY}")
    allowed = {e["path"] for e in entries} | {MANIFEST, SIDECAR} | set(companions)
    unexpected = sorted(set(actual) - allowed)
    for name in unexpected:
        problems.append(f"unexpected file: {name}")
    report["companionsDeclared"] = companions
    report["companionsPresent"] = sorted(n for n in companions if n in actual)
    report["companionsAbsent"] = sorted(n for n in companions if n not in actual)
    report["certifiedCount"] = len(entries)
    report["certifiedBytes"] = sum(e["size"] for e in entries)
    return problems, report


def check(pkg, quiet=False):
    problems, report = inspect(pkg)
    if not quiet:
        for p in problems:
            print("FAIL", p)
        print(f"{'PASS' if not problems else 'FAIL'} package boundary+integrity "
              f"({report.get('certifiedCount')} certified files, {report.get('certifiedBytes')} bytes, "
              f"canonical aggregate {str(report.get('aggregateCanonical'))[:16]}...)")
        print(f"  companions: {len(report.get('companionsPresent', []))} present / "
              f"{len(report.get('companionsAbsent', []))} absent (declared)")
    return not problems, report


def selftest(pkg):
    work = tempfile.mkdtemp(prefix="p6r24-boundary-cases-")
    results = []

    def fresh(name):
        dst = os.path.join(work, name)
        shutil.copytree(pkg, dst)
        return dst

    def case(label, mutate, expect):
        d = fresh(label)
        mutate(d)
        ok, rep = check(d, quiet=True)
        observed = "PASS" if ok else "FAIL"
        results.append({"control": label, "expected": expect, "observed": observed,
                        "verdict": "OK" if observed == expect else "CONTROL_DEFECT"})

    case("positive_untampered_package", lambda d: None, "PASS")
    case("companion_absent_is_tolerated",
         lambda d: os.remove(os.path.join(d, "INDEPENDENT-REVIEW.md")), "PASS")
    case("companion_modified_is_tolerated",
         lambda d: open(os.path.join(d, "INDEPENDENT-REVIEW.md"), "a").write("\nlocal edit\n"), "PASS")
    case("undeclared_file_rejected",
         lambda d: open(os.path.join(d, "EXTRA.json"), "w").write("{}\n"), "FAIL")
    case("undeclared_lookalike_rejected",
         lambda d: open(os.path.join(d, "FINAL-INDEPENDENT-REVIEW.md.bak"), "w").write("x\n"), "FAIL")
    case("certified_file_missing_rejected",
         lambda d: os.remove(os.path.join(d, "F3-STANDARD-COST-RECONCILIATION.json")), "FAIL")
    case("certified_file_modified_rejected",
         lambda d: open(os.path.join(d, "README.md"), "a").write("\n"), "FAIL")
    case("damaged_manifest_signature_rejected",
         lambda d: open(os.path.join(d, SIDECAR), "w").write("0" * 64 + "\n"), "FAIL")
    shutil.rmtree(work, ignore_errors=True)

    ok = all(r["verdict"] == "OK" for r in results)
    print(json.dumps({"controls": results, "allControlsAsExpected": ok}, indent=1))
    return ok, results


def main():
    cmd = sys.argv[1] if len(sys.argv) > 1 else "check"
    pkg = sys.argv[2] if len(sys.argv) > 2 else DEFAULT_PKG
    if cmd == "check":
        ok, _ = check(pkg)
        return 0 if ok else 1
    if cmd == "selftest":
        ok, _ = selftest(pkg)
        return 0 if ok else 1
    print(__doc__)
    return 2


if __name__ == "__main__":
    sys.exit(main())
