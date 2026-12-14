"""Create or verify the private supplement without changing any historical archive."""

import argparse
import json
from collections import Counter
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

from scripts.package import sources
from scripts.price_catalog import SEED, TABLES, TARGET, projection, render, tables
from scripts.recovery import FOLDER, ROOT, compare, verify_zip
from scripts.revision import digest, inventory, sha
from scripts.validate import read, require, validate

NAME = "HANDOFF-5G-001-S1"
BASELINE = "9e17066e740793d5d008bee16f9420d17e8956184a306e32ff3e360945d42939"
MANIFEST = Path("docs/phase-5-supplement.json")
REPORT = Path("docs/phase-5-supplement.md")
EXTRA = {
    "benchmarks/phase5_evidence.py",
    "benchmarks/phase5_spatial.py",
    "benchmarks/phase5_supplement.py",
    "frontend/phase5-supplement.mjs",
    "frontend/src/price-data.ts",
    "frontend/src/prices.ts",
    "frontend/src/supplement.test.ts",
    "scripts/price_catalog.py",
    "scripts/phase5_checkpoint.py",
    "tests/test_phase5_supplement.py",
    REPORT.as_posix(),
    MANIFEST.as_posix(),
}


def audit():
    docs = read()
    validate(docs, "5.0")
    graph, states = inventory(docs)
    require(
        len(graph) == 78 and Counter(v[0] for v in states.values()) == {"COMPLETED": 43, "PLANNED": 35},
        "Wrong inventory",
    )
    meta = json.loads(MANIFEST.read_bytes())
    require(meta["checkpoint"] == NAME and meta["baseline"] == BASELINE, "Wrong parent")
    require(
        sha("MASTER_PLAN.md") == meta["master"] and sha("docs/revision-5-trace.csv") == meta["matrix"],
        "Changed plan or trace",
    )
    require(
        all(wp.removeprefix("WP-") in graph for entry in meta["trace"] for wp in entry["packages"]),
        "Invalid trace",
    )
    require(
        all(NAME in docs[k] for k in docs if k != "MASTER_PLAN")
        and NAME in REPORT.read_text(encoding="utf8"),
        "Missing supplement record",
    )
    require(
        TARGET.read_text(encoding="utf8") == render(projection(tables(SEED))), "Price projection drift"
    )
    paths = {f.as_posix(): sha(f) for f in sources()}
    require(
        len(paths) == 77
        and digest(json.dumps(paths, separators=(",", ":"), sort_keys=True).encode()) == meta["inputs"],
        "Preview sources drift",
    )
    for f, h in meta["seed"].items():
        require(Path(f).name == f and sha(SEED / f) == h, "Catalog drift")
    return meta


def evidence(meta):
    captures = {}
    for role, (file, checksum) in meta["captures"].items():
        path = ROOT / "benchmarks" / file
        require(Path(file).name == file and sha(path) == checksum, "Capture drift")
        captures[role] = json.loads(path.read_bytes())
    stats = captures["support"]
    require(
        stats["series"] == 50
        and stats["counts"] == meta["counts"]
        and stats["coverage"] == meta["coverage"],
        "Support totals changed",
    )
    require(
        len(stats["records"]) == 48 and not any(r["overlay"] for r in stats["records"].values()),
        "Unexpected calibration",
    )
    for mode in ("local", "preview"):
        run = captures[mode]
        require(
            run["checks"] == 6
            and run["contrast"] >= 4.5
            and run["reused"]
            and run["files"] == 1
            and run["errors"] == run["violations"] == 0
            and run["maxBytes"] <= 524288
            and set(run["grants"]) == {200},
            "Invalid device evidence",
        )
    for key in (
        "points",
        "cells",
        "usage",
        "received",
        "casts",
        "matched",
        "missing",
        "ready",
        "maxBytes",
    ):
        require(captures["local"][key] == captures["preview"][key], "Environment disagreement")


def checkpoint(create=False, check_evidence=False):
    meta = audit()
    if create or check_evidence:
        evidence(meta)
    parent = verify_zip(FOLDER / "HANDOFF-5G-001.zip", BASELINE)
    seeds = {f"{name}.csv" for name in TABLES} | {"price_catalog.sqlite", "README.md"}
    require(set(meta["seed"]) == seeds, "Catalog inventory")
    names = set(parent) | EXTRA | {(SEED / name).as_posix() for name in seeds}
    changed = {name for name, data in parent.items() if Path(name).read_bytes() != data}
    require(changed == set(meta["changed"]) and "MASTER_PLAN.md" not in changed, "Unexpected change")
    path = FOLDER / (NAME + ".zip")
    sidecar = Path(str(path) + ".sha256")
    if create:
        from scripts.artifacts import private_values

        require(not path.exists() and not sidecar.exists(), "Reserved checkpoint exists")
        secrets = private_values()
        data = {}
        for name in sorted(names):
            f = Path(name)
            require(not f.is_symlink() and f.resolve().is_relative_to(Path.cwd()), "Unexpected path")
            raw = f.read_bytes()
            require(not any(secret in raw for secret in secrets), "Private value in " + name)
            data[name] = raw
        with ZipFile(path, "x", ZIP_DEFLATED) as z:
            for name, raw in data.items():
                z.writestr(name, raw)
        with sidecar.open("x", encoding="ascii") as out:
            print(sha(path), path.name, file=out)
    files = verify_zip(path)
    require(set(files) == names, "Inventory drift")
    compare(Path.cwd(), files)
    print(NAME, len(files), sha(path))


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--create", action="store_true")
    parser.add_argument("--evidence", action="store_true")
    args = parser.parse_args()
    checkpoint(args.create, args.evidence)
