"""Verify the local Phase 7 source image without modifying archived plans or recovery members."""

import argparse
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile

from scripts.package import sources
from scripts.phase7_supplement import CAPTURE, PREVIEW, REGISTER
from scripts.phase7_supplement import CODE as PRIOR_CODE
from scripts.recovery import FOLDER, ROOT, compare, verify_zip
from scripts.revision import PLAN_SHA, inventory, sha
from scripts.validate import read, require, validate

KEY = "PHASE-7-GATES-003"
PRIOR = "51619cee8f16e2070d8bcfb2f2224b434c2af55d947d8fd0056b693395ec9b3c"
CODE = PRIOR_CODE | set(
    """analytics/coverage_study.py benchmarks/gates.py benchmarks/life_motion.py
benchmarks/map_calibration.py benchmarks/notification_delivery.py benchmarks/sequence_order.py
frontend/e2e/study.spec.ts tests/test_study_gates.py docs/phase-7-gates.md scripts/phase7_gates.py""".split()
)
PACKAGE = {
    "7A": [
        "analytics/coverage_study.py",
        "analytics/population.py",
        "analytics/prefixes.py",
        "benchmarks/gates.py",
        "tests/test_study_gates.py",
    ],
    "7F": [
        "backend/updates.py",
        "frontend/src/Activity.tsx",
        "benchmarks/notification_delivery.py",
        "tests/test_updates.py",
    ],
}


def record():
    """Refresh source pins for the reviewed gates after recording the manual evidence verdict."""
    from analytics.cohort import load
    from analytics.coverage_study import RECORD
    from benchmarks.life_motion import NAME
    from benchmarks.map_calibration import KEY as MAP
    from benchmarks.sequence_order import VERSION

    require(not (FOLDER / (KEY + ".zip")).exists(), "Recovery already sealed")
    lab = json.loads(REGISTER.read_bytes())
    require(lab["checkpoint"] in ("PHASE-7-STUDY-002", KEY), "Wrong checkpoint")
    require(sha("MASTER_PLAN.md") == PLAN_SHA, "Plan drift")
    assert lab["hosted"]["capture"] == CAPTURE
    overview = load(RECORD)
    order = load(VERSION)
    movement = load(NAME)
    calibration = load(MAP)
    require(not any(d["release"] for d in (overview, order, movement, calibration)), "Evaluation only")
    docs = read()
    graph, state = inventory(docs)
    for key, files in PACKAGE.items():
        item = lab["packages"][key]
        require(state[key][0] == "COMPLETED" and item["history"][-1] == "COMPLETED", "Missing review")
        require(all(state[p][0] == "COMPLETED" for p in graph[key]), "Missing prerequisite")
        item["files"] = {p: sha(p) for p in files}
        lab["work"][key]["acceptance"] = item["handoff"]
    lab["accepted"] = sum(v[0] == "COMPLETED" for v in state.values())
    lab["prior"] = PRIOR
    lab["checkpoint"] = KEY
    lab["health"] = {
        "training": "accepted infrastructure",
        "updates": "authenticated polling only",
        "currentPreview": "prior accepted scope only",
        "models": "withheld",
        "release": False,
    }
    lab["evaluation"]["reserve"] = dict(
        verified=overview["reserve"], population=overview["population"], release=False
    )
    lab["evaluation"]["motionTransfer"] = dict(horizons=movement["horizons"], release=False)
    lab["evaluation"]["order"] = dict(
        testSeries=order["count"],
        metrics={k: v for k, v in order["candidate"].items() if k != "bins"},
        release=False,
    )
    lab["evaluation"]["mapBoundary"] = dict(
        series=calibration["series"],
        test=calibration["n"],
        ece=calibration["candidate"]["full"]["ece"],
        release=False,
    )
    lab["files"] = {p: sha(p) for p in sorted(CODE)}
    lab["current"] = {p: sha(p) for p in lab["superseded"]}
    REGISTER.write_text(json.dumps(lab, ensure_ascii=False, indent=2) + "\n", encoding="utf8")


def check(create=False):
    docs = read()
    print(validate(docs, "5.0"))
    graph, status = inventory(docs)
    require(
        len(graph) == 78
        and sum(s == "COMPLETED" for s, _ in status.values()) == 51
        and {k for k, (s, _) in status.items() if s == "COMPLETED" and k.startswith("7")}
        == {"7A", "7F"},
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
    previous = FOLDER / "PHASE-7-STUDY-002.zip"
    require(sha(previous) == PRIOR, "Wrong parent")
    with ZipFile(previous) as z:
        prior = dict.fromkeys(z.namelist())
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
    print(KEY, len(restored), sha(target), "7A and 7F only. Models and release held.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--create", action="store_true")
    parser.add_argument("--record", action="store_true")
    args = parser.parse_args()
    if args.record:
        record()
    if not args.record or args.create:
        check(args.create)
