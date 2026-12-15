"""Verify S4, local Phase 6, immutable plans and the scoped acceptance evidence."""

import argparse
import json
from collections import Counter
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile

from scripts.recovery import FOLDER, ROOT, compare, verify_zip
from scripts.revision import inventory, sha
from scripts.validate import read, require, validate

BASE = "8c04185653acaa667dcd87f2936e2ab4de1c8afc7930a44835d6d4173be219ca"
PLAN = "469566c0e84616cc4a3d9946e3479332cf6a50e3e1f5a6e07957dd2e5e82cd63"
LOCAL = "e01674becebc25d6696f4b0459a6b95a64fb937ce3d46e80097f3d10968406a7"
PRIOR = "9a308cd02ec181e9d32ca0421cca4083091f3272598875defefc85d4df1a3815"
EXTRA = {
    "backend/ai.py",
    "backend/coach_work.py",
    "backend/document.py",
    "backend/print-font.json",
    "backend/printing.py",
    "backend/reports.py",
    "database/016.down.sql",
    "database/016.up.sql",
    "benchmarks/coach_browser.py",
    "benchmarks/coach_pdf.py",
    "benchmarks/coach_preview.py",
    "docs/phase-6.md",
    "docs/phase-6.json",
    "frontend/coach.config.ts",
    "frontend/e2e/coach.spec.ts",
    "frontend/src/coach.test.ts",
    "frontend/src/AISettings.tsx",
    "frontend/src/Reports.tsx",
    "scripts/coach_local.py",
    "scripts/coach_checkpoint.py",
    "tests/test_coach.py",
}
PACKAGES = ["6" + k for k in "ABCDEF"]


def seal(number):
    """Populate each package's input hashes before sealing a new recovery image."""
    path = Path("docs/phase-6.json")
    register = json.loads(path.read_bytes())
    require(
        register["id"] == f"PHASE-6-ACCEPTANCE-{number:03}"
        and not (FOLDER / (register["id"] + ".zip")).exists(),
        "Choose a fresh record",
    )
    for item in register["packages"].values():
        item["files"] = {name: sha(name) for name in item["files"]}
    path.write_text(json.dumps(register, indent=2) + "\n", encoding="utf8", newline="\n")


def check(create=False, number=2):
    docs = read()
    validate(docs, "5.0")
    graph, states = inventory(docs)
    require(
        len(graph) == 78 and Counter(s[0] for s in states.values()) == {"COMPLETED": 49, "PLANNED": 29},
        "Historical projection drift",
    )
    require(sha("MASTER_PLAN.md") == PLAN, "Master plan changed")
    previous = verify_zip(FOLDER / "HANDOFF-5G-001-S4.zip", BASE)
    require(len(previous) == 422, "Unexpected S4 inventory")
    local = verify_zip(FOLDER / "PHASE-6-LOCAL-001.zip", LOCAL)
    require(len(local) == 442 and previous.keys() <= local.keys(), "Local baseline drift")
    prior = verify_zip(FOLDER / "PHASE-6-ACCEPTANCE-001.zip", PRIOR)
    require(len(prior) == 443 and local.keys() <= prior.keys(), "Acceptance baseline drift")
    compare(
        Path.cwd(), {k: v for k, v in previous.items() if k.endswith(".txt") or k == "MASTER_PLAN.md"}
    )
    ledger = json.loads(Path("docs/phase-6.json").read_bytes())
    key = f"PHASE-6-ACCEPTANCE-{number:03}"
    require(
        ledger["base"] == BASE and ledger["id"] == key and list(ledger["packages"]) == PACKAGES,
        "Wrong work register",
    )
    require(
        ledger["local"] == LOCAL
        and ledger["prior"] == PRIOR
        and ledger["accepted"] == 49
        and ledger["inventory"] == 78
        and ledger["phase6Accepted"] == 6
        and ledger["preview"]["generations"] == 3
        and ledger["cumulativeUsd"] == "0.0006304"
        and not ledger["release"],
        "Acceptance boundary",
    )
    require(len(ledger["captures"]) == 4, "Missing private captures")
    from benchmarks.coach_preview import run
    from scripts.package import sources
    from scripts.revision import digest

    run("replay")
    inputs = {f.as_posix(): sha(f) for f in sources()}
    require(
        len(inputs) == 93
        and digest(json.dumps(inputs, sort_keys=True).encode()) == ledger["preview"]["inputs"],
        "Protected source inventory drift",
    )
    for p, data in ledger["packages"].items():
        require(
            data["state"] == "COMPLETED" and data["trace"] == "WP-" + p and not data["holds"],
            "Review scope",
        )
        for path, token in data["files"].items():
            require(sha(path) == token, "Changed input " + path)
    for title, body in docs.items():
        if title != "MASTER_PLAN":
            require(key in body and "docs/phase-6.md" in body, "Missing local handoff in " + title)
    names = prior.keys() | EXTRA
    target = FOLDER / (key + ".zip")
    side = Path(str(target) + ".sha256")
    with TemporaryDirectory(dir=ROOT / "temporary") as tmp:
        root = Path(tmp)
        if create:
            from scripts.artifacts import check as scan
            from scripts.artifacts import private_values

            require(not target.exists() and not side.exists(), "Preserve prior archive")
            forbidden = private_values()
            entries = {}
            for name in sorted(names):
                path = Path(name)
                require(
                    not path.is_symlink() and path.resolve().is_relative_to(Path.cwd()), "Unsafe path"
                )
                value = path.read_bytes()
                require(not any(v in value for v in forbidden), "Private content in " + name)
                entries[name] = value
            with ZipFile(root / "package.zip", "x", ZIP_DEFLATED) as z:
                for file in sources():
                    z.writestr(file.as_posix(), entries[file.as_posix()])
            scan(root / "package.zip")
            with ZipFile(target, "x", ZIP_DEFLATED) as z:
                for name, data in entries.items():
                    z.writestr(name, data)
            with side.open("x", encoding="ascii") as handle:
                print(sha(target), target.name, file=handle)
        restored = verify_zip(target)
        require(restored.keys() == names, "Incorrect recovery inventory")
        compare(Path.cwd(), restored)
        with ZipFile(target) as z:
            z.extractall(root / "restore")
        compare(root / "restore", restored)
    print(
        key,
        len(names),
        sha(target),
        "S4, local and acceptance 001 verified. 49/78 complete. Release held.",
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--create", action="store_true")
    parser.add_argument("--number", type=int, default=2)
    parser.add_argument("--seal", action="store_true")
    args = parser.parse_args()
    if args.seal:
        seal(args.number)
    check(args.create, args.number)
