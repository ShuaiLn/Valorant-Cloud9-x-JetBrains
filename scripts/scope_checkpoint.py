"""Exclusive S2 archive creation, independent restore and optional private evidence checks."""

import argparse
import json
from collections import Counter
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile

from scripts.package import sources
from scripts.recovery import FOLDER, ROOT, compare, verify_zip
from scripts.revision import digest, inventory, sha
from scripts.validate import read, require, validate

NAME = "HANDOFF-5G-001-S2"
PARENT = "HANDOFF-5G-001-S1"
PIN = "da7788981368eb5c43da007e19e14727d2aaf4d903bfb2a78bd4ef0bccae688a"
MANIFEST = Path("docs/phase-5-integration.json")
REPORT = Path("docs/phase-5-integration.md")
EXTRA = {
    "benchmarks/scope_sampling.py",
    "benchmarks/scope_browser.py",
    "frontend/scope-sampling.mjs",
    "frontend/scope-check.mjs",
    "frontend/src/Heatmap.tsx",
    "frontend/src/device-quality.ts",
    "frontend/src/device-scope.ts",
    "frontend/src/device-scope.test.ts",
    "scripts/scope_checkpoint.py",
    "tests/test_scope_integration.py",
    MANIFEST.as_posix(),
    REPORT.as_posix(),
}


def verify_evidence(meta):
    records = {}
    for label, (file, checksum) in meta["captures"].items():
        path = ROOT / "benchmarks" / file
        require(Path(file).name == file and sha(path) == checksum, "Evidence changed")
        records[label] = json.loads(path.read_bytes())
    for mode in ("local", "preview"):
        data = records[mode]
        require(
            data["client"] == ("Local" if mode == "local" else "Local bundle with Preview API")
            and data["reused"]
            and data["switched"]
            and data["files"] == 3
            and data["multi"] == data["groups"] == 2
            and data["maxBytes"] <= 524288
            and data["violations"] == data["errors"] == 0
            and data["checks"] == 6
            and data["contrast"] >= 4.5
            and set(data["grants"]) == {200},
            "Unexpected verification results",
        )
    for key in ("requested", "observed", "points", "cells", "casts", "usage", "multi", "groups"):
        require(records["local"][key] == records["preview"][key], "Browser disagreement")
    matches = [
        r
        for r in records["windows"]
        if r["baseline"] == 53 and round(r["windows"][0]["requested"], 2) == 1215.33
    ]
    require(
        len(matches) == 2 and len(records["windows"]) == 20 and len(records["raw"]) == 270,
        "Sampling drift",
    )
    for match in matches:
        require(
            [w["step"] for w in match["windows"]] == [1000, 500, 250, 100]
            and match["windows"][1]["count"] == 74,
            "Sampling mismatch",
        )
    require(all(not r["overlay"] for r in records["spatial"]["records"].values()), "Unexpected overlay")


def checkpoint(create=False, evidence=False):
    docs = read()
    validate(docs, "5.0")
    graph, states = inventory(docs)
    require(
        len(graph) == 78 and Counter(v[0] for v in states.values()) == {"COMPLETED": 43, "PLANNED": 35},
        "Inventory changed",
    )
    parent = verify_zip(FOLDER / (PARENT + ".zip"), PIN)
    meta = json.loads(MANIFEST.read_bytes())
    require(meta["checkpoint"] == NAME and meta["parent"] == PIN, "Incorrect parent")
    require(
        all(NAME in docs[k] for k in docs if k != "MASTER_PLAN")
        and NAME in REPORT.read_text(encoding="utf8"),
        "Handoff missing",
    )
    changes = {name for name, data in parent.items() if Path(name).read_bytes() != data}
    require(
        changes == set(meta["changed"])
        and all(not p.startswith(("MASTER_PLAN", "docs/", "tests/")) for p in changes),
        "Protected file changed",
    )
    paths = {f.as_posix(): sha(f) for f in sources()}
    require(
        set(paths) <= parent.keys() | EXTRA
        and len(paths) == 80
        and digest(json.dumps(paths, sort_keys=True, separators=(",", ":")).encode()) == meta["inputs"],
        "Input drift",
    )
    if create or evidence:
        verify_evidence(meta)
    path = FOLDER / (NAME + ".zip")
    sidecar = Path(str(path) + ".sha256")
    names = parent.keys() | EXTRA
    if create:
        from scripts.artifacts import private_values

        require(not path.exists() and not sidecar.exists(), "Reserved checkpoint already exists")
        forbidden = private_values()
        raw = {}
        for name in sorted(names):
            p = Path(name)
            require(not p.is_symlink() and p.resolve().is_relative_to(Path.cwd()), "Invalid source")
            data = p.read_bytes()
            require(not any(v in data for v in forbidden), "Private content in " + name)
            raw[name] = data
        with ZipFile(path, "x", ZIP_DEFLATED) as z:
            for name, data in raw.items():
                z.writestr(name, data)
        with sidecar.open("x", encoding="ascii") as out:
            print(sha(path), path.name, file=out)
    files = verify_zip(path)
    require(set(files) == names, "Recovery inventory mismatch")
    compare(Path.cwd(), files)
    with TemporaryDirectory(dir=ROOT / "temporary") as temp:
        with ZipFile(path) as archive:
            archive.extractall(temp)
        compare(Path(temp), files)
    print(NAME, len(files), sha(path))


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--create", action="store_true")
    parser.add_argument("--evidence", action="store_true")
    args = parser.parse_args()
    checkpoint(args.create, args.evidence)
