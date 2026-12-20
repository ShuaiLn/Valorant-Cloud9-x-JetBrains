"""Verify the local Phase 7 source image against the targeted P7.1 decision and its predecessor."""

import argparse
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile

from scripts.package import sources
from scripts.phase7_continuations import CODE as PRIOR_CODE
from scripts.phase7_supplement import CAPTURE, PREVIEW, REGISTER
from scripts.recovery import FOLDER, ROOT, compare, verify_zip
from scripts.revision import ORIGINAL_PLAN, PLAN_SHA, PRACTICAL, inventory, sha
from scripts.validate import read, require, validate

KEY = "PHASE-7-PRACTICAL-005"
PARENT = "PHASE-7-CONTINUATIONS-004"
PRIOR = "bce48316082141f1a2d94074665044764656290fbe5242728382bc55be3b379c"
CODE = PRIOR_CODE | set(
    """analytics/practice.py analytics/observed_routes.py backend/practice.py
benchmarks/practical.py benchmarks/practical_check.py frontend/src/Practice.tsx
frontend/src/PracticePanel.tsx frontend/src/CreditOptions.tsx frontend/src/PurchaseOptions.tsx
frontend/src/practice-data.ts frontend/src/practice-data.test.ts frontend/src/practice.css
tests/test_practical.py docs/phase-7-practical.md docs/phase-7-amendment.json
docs/phase-7-trace.csv scripts/phase7_practical.py""".split()
)
REPORT = "docs/phase-7-practical.md"


def record():
    """Refresh hashes for an already reviewed register. Never assign acceptance here."""
    require(not (FOLDER / (KEY + ".zip")).exists(), "Recovery already sealed")
    lab = json.loads(REGISTER.read_bytes())
    require(
        lab["checkpoint"] == KEY
        and lab["prior"] == PRIOR
        and lab["approvedPlan"] == PLAN_SHA == sha("MASTER_PLAN.md"),
        "Wrong image",
    )
    graph, state = inventory(read())
    for p in PRACTICAL:
        item = lab["packages"][p]
        require(
            state[p][0] == "COMPLETED"
            and item["revision"] == "P7.1"
            and item["history"][-1] == "COMPLETED"
            and item["dependencies"] == graph[p],
            "Review missing",
        )
        require(all(q in CODE for q in item["files"]), "Unexpected evidence")
        item["files"] = {q: sha(q) for q in item["files"]}
    lab["files"] = {q: sha(q) for q in sorted(CODE)}
    lab["current"] = {q: sha(q) for q in lab["superseded"]}
    REGISTER.write_text(
        json.dumps(lab, ensure_ascii=False, indent=2) + "\n", encoding="utf8", newline="\n"
    )


def check(create=False):
    docs = read()
    print(validate(docs, "5.0"))
    graph, status = inventory(docs)
    require(
        len(graph) == 78
        and sum(s == "COMPLETED" for s, _ in status.values()) == 65
        and {k for k, (s, _) in status.items() if s == "COMPLETED" and k.startswith("7")}
        == {"7A", "7F"} | PRACTICAL,
        "Wrong stage",
    )
    lab = json.loads(REGISTER.read_bytes())
    require(
        lab["checkpoint"] == KEY and lab["release"] is False and lab["prior"] == PRIOR, "Wrong image"
    )
    require(
        sha("MASTER_PLAN.md") == PLAN_SHA and set(lab["files"]) == CODE, "Contract or inventory drift"
    )
    require(
        lab["hosted"]["package"] == PREVIEW
        and lab["hosted"]["capture"] == CAPTURE
        and lab["hosted"]["revoked"]
        and not lab["modelRelease"]
        and not lab["automaticSync"]
        and not lab["generation"]
        and all(not x["release"] for x in lab["evaluation"].values()),
        "Unexpected release or missing Preview record",
    )
    import csv

    with Path("docs/phase-7-trace.csv").open(encoding="utf8", newline="") as stream:
        trace = list(csv.DictReader(stream))
    require([r["package"] for r in trace] == [p for p in graph if p.startswith("7")], "Wrong trace")
    for r in trace:
        p = r["package"]
        require(
            r["dependencies"] == ", ".join(graph[p])
            and r["review"] == lab["packages"][p]["handoff"]
            and r["status"] == status[p][0] == "COMPLETED",
            "Tracker mismatch",
        )
    inputs = {p.as_posix() for p in sources()}
    require(
        not any(
            p in inputs
            for p in ("backend/practice.py", "analytics/practice.py", "analytics/observed_routes.py")
        )
        and {
            "frontend/src/Practice.tsx",
            "frontend/src/practice-data.ts",
            "frontend/src/PracticePanel.tsx",
            "frontend/src/CreditOptions.tsx",
            "frontend/src/practice.css",
        }
        <= inputs,
        "Delivery boundary changed",
    )
    previous = FOLDER / (PARENT + ".zip")
    require(sha(previous) == PRIOR, "Wrong parent")
    with ZipFile(previous) as z:
        prior = dict.fromkeys(z.namelist())
        accepted = json.loads(z.read(REGISTER.as_posix()))
        require(
            accepted["packages"] == {k: lab["packages"][k] for k in ("7A", "7F")}
            and lab["originalPlan"] == ORIGINAL_PLAN
            and lab["accepted"] == 65
            and lab["ownerAccepted"] == accepted["ownerAccepted"],
            "Accepted package drift",
        )
    names = (
        prior.keys()
        | CODE
        | {REGISTER.as_posix(), "docs/worker-routing.json", "docs/worker-routing.md"}
        | json.loads(Path("docs/worker-routing.json").read_bytes()).keys()
    )
    target = FOLDER / (KEY + ".zip")
    side = Path(str(target) + ".sha256")
    with TemporaryDirectory(dir=ROOT / "temporary") as tmp:
        if create:
            from scripts.artifacts import check as scan
            from scripts.artifacts import private_values

            require(not target.exists() and not side.exists(), "Preserve existing archive")
            blocked = private_values()
            entries = {}
            for name in sorted(names):
                p = Path(name)
                require(not p.is_symlink() and p.resolve().is_relative_to(Path.cwd()), "Invalid member")
                content = p.read_bytes()
                require(not any(v in content for v in blocked), "Private content in " + name)
                entries[name] = content
            staging = Path(tmp) / "package.zip"
            with ZipFile(staging, "x", ZIP_DEFLATED) as z:
                for file in sources():
                    z.writestr(file.as_posix(), entries[file.as_posix()])
            scan(staging)
            with ZipFile(target, "x", ZIP_DEFLATED) as z:
                for name, value in entries.items():
                    z.writestr(name, value)
            with side.open("x", encoding="ascii") as stream:
                print(sha(target), target.name, file=stream)
        restored = verify_zip(target)
        require(set(restored) == names, "Unexpected member")
        compare(Path.cwd(), restored)
        with ZipFile(target) as z:
            z.extractall(Path(tmp) / "restore")
        compare(Path(tmp) / "restore", restored)
    print(
        KEY,
        len(restored),
        sha(target),
        "P7.1 local completion. Qualified model and public release held.",
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--create", action="store_true")
    parser.add_argument("--record", action="store_true")
    args = parser.parse_args()
    if args.record:
        record()
    if not args.record or args.create:
        check(args.create)
