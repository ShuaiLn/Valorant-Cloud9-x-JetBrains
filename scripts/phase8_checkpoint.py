"""Seal or verify the exact Phase 8 source transaction. Never assign package status."""

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile

from scripts.recovery import FOLDER, ROOT, compare, verify_zip
from scripts.revision import ASSURANCE, PARENT_SHA, PLAN_SHA, digest, inventory, sha
from scripts.validate import SECTIONS, read, require, validate

KEY = "PHASE-8-INTEGRATION-001"
ADDED = {
    "benchmarks/integration.py",
    "benchmarks/phase8_capacity.py",
    "benchmarks/phase8_latency.py",
    "benchmarks/phase8_preview.py",
    "benchmarks/phase8_review.py",
    "benchmarks/phase8_rollback.py",
    "benchmarks/phase8_study.py",
    "docs/phase-8.json",
    "docs/phase-8.md",
    "frontend/e2e/integration.spec.ts",
    "frontend/e2e/isolation.spec.ts",
    "scripts/phase8_audit.py",
    "scripts/phase8_checkpoint.py",
    "scripts/phase8_restore.py",
    "tests/test_phase8.py",
}
MANAGEMENT = {k + ".md" for k in SECTIONS if k != "MASTER_PLAN"}
CATALOG = "valorant_versioned_price_catalog/price_catalog.sqlite"


def contract():
    docs = read()
    print(validate(docs, "5.0"))
    graph, states = inventory(docs)
    register = json.loads(ASSURANCE.read_bytes())
    require(sha("MASTER_PLAN.md") == PLAN_SHA and register["checkpoint"] == KEY, "Wrong contract")
    require(all(states[p][0] == "COMPLETED" for p in graph if p[0] < "8"), "Parent completion drift")
    require([p for p in graph if p[0] == "8"] == ["8" + c for c in "ABCDEGF"], "Wrong order")
    expected = dict.fromkeys(("8A", "8B", "8E"), "COMPLETED") | {
        "8C": "BLOCKED",
        "8D": "BLOCKED",
        "8G": "PLANNED",
        "8F": "PLANNED",
    }
    require({p: s for p, (s, _) in states.items() if p.startswith("8")} == expected, "Wrong boundary")
    require(register["accepted"] == sum(s == "COMPLETED" for s, _ in states.values()) == 68, "Count")
    require(
        not any(register[k] for k in ("release", "generation", "automaticSync", "modelRelease")),
        "Release drift",
    )
    require(register["preview"]["rollback"] and register["preview"]["revoked"], "Unclosed rehearsal")
    require(all(KEY in docs[name] for name in SECTIONS if name != "MASTER_PLAN"), "Handoff drift")
    require(set(register["inputs"]) == ADDED - {ASSURANCE.as_posix()}, "Missing new input")
    for name, value in register["inputs"].items():
        require(sha(name) == value, "New input drift " + name)
    parent = verify_zip(FOLDER / (register["parent"] + ".zip"), PARENT_SHA)
    require(len(parent) == 521 and not ADDED.intersection(parent), "Parent mismatch")
    for name, data in parent.items():
        if name in MANAGEMENT:
            continue
        if name in register["changes"]:
            entry = register["changes"][name]
            require(digest(data) == entry["prior"] and sha(name) == entry["current"], "Change drift")
        else:
            require(sha(name) == digest(data), "Untouched input drift " + name)
    prior = parent["AGENTS.md"].decode()
    for pattern in (r"HANDOFF-\d[A-Z]-\d{3}", r"\]\(([^)]+)\)"):
        require(
            set(re.findall(pattern, prior)) <= set(re.findall(pattern, docs["AGENTS"])),
            "Instruction reference lost",
        )
    require(24000 <= Path("AGENTS.md").stat().st_size <= 28000, "Instruction budget")
    return parent.keys() | ADDED


def captures():
    register = json.loads(ASSURANCE.read_bytes())
    folder = ROOT / "benchmarks"
    require(len(register["captures"]) == 8, "Capture inventory")
    for name, h in register["captures"].items():
        require(
            Path(name).name == name and "phase8" in name and sha(folder / name) == h,
            "Private evidence drift",
        )
    with ZipFile(folder / "phase8-preview-inputs.zip") as preview:
        files = preview.namelist()
        require(len(files) == len(set(files)) == 105 and preview.testzip() is None, "Preview archive")
        from scripts.package import sources

        require(set(files) == {p.as_posix() for p in sources()}, "Unexpected delivery")
        changed = {f for f in files if digest(preview.read(f)) != sha(f)}
        require(
            changed == {"frontend/src/" + f + ".tsx" for f in ("Replay", "Practice", "PracticePanel")},
            "Unreviewed delta",
        )
        stamp = digest(
            b"".join(f.encode() + b"\0" + bytes.fromhex(digest(preview.read(f))) for f in sorted(files))
        )
        require(stamp == register["preview"]["digest"], "Candidate drift")


def check(create=False):
    names = contract()
    require(len(names) == len({n.casefold() for n in names}), "Ambiguous names")
    target = FOLDER / (KEY + ".zip")
    side = Path(str(target) + ".sha256")
    if create:
        from scripts.artifacts import private_values
        from scripts.phase8_audit import public_index

        require(not target.exists() and not side.exists(), "Preserve existing archive")
        require(public_index() == json.loads(ASSURANCE.read_bytes())["localInputs"], "Local build drift")
        candidates = subprocess.check_output(
            ["git", "ls-files", "-z", "--cached", "--others", "--exclude-standard"]
        )
        # The original, immutable, user-supplied price reference is a source seed (see phase5_checkpoint).
        require(
            set(candidates.decode().rstrip("\0").split("\0")) | {CATALOG} == names, "Workspace drift"
        )
        captures()
        forbidden = private_values()
        entries = {}
        for name in sorted(names):
            path = Path(name)
            require(not path.is_symlink() and path.resolve().is_relative_to(Path.cwd()), "Invalid file")
            data = path.read_bytes()
            require(not any(s in data for s in forbidden), "Private content")
            entries[name] = data
        with ZipFile(target, "x", ZIP_DEFLATED) as z:
            for name, data in entries.items():
                z.writestr(name, data)
        with side.open("x", encoding="ascii") as out:
            print(sha(target), target.name, file=out)
    restored = verify_zip(target)
    require(set(restored) == names, "Wrong recovery inventory")
    compare(Path.cwd(), restored)
    with TemporaryDirectory(dir=ROOT / "temporary") as folder:
        root = Path(folder)
        require(not any(root.iterdir()), "Restore directory not empty")
        with ZipFile(target) as z:
            z.extractall(root)
        compare(root, restored)
        require(
            {p.relative_to(root).as_posix() for p in root.rglob("*") if p.is_file()} == names,
            "Restore drift",
        )
        result = subprocess.run(
            [sys.executable, "-B", "-m", "scripts.validate"],
            cwd=root,
            capture_output=True,
            check=False,
        )
        require(result.returncode == 0, "Restored management check failed")
    print(KEY, len(names), target.stat().st_size, sha(target), "Restored and compared. Release held.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--create", action="store_true")
    check(parser.parse_args().create)
