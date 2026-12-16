"""Verify the local Phase 7 source image without modifying archived plans or recovery members."""

import argparse
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile

from scripts.package import sources
from scripts.phase7_gates import CODE as PRIOR_CODE
from scripts.phase7_supplement import CAPTURE, PREVIEW, REGISTER
from scripts.recovery import FOLDER, ROOT, compare, verify_zip
from scripts.revision import PLAN_SHA, inventory, sha
from scripts.validate import read, require, validate

KEY = "PHASE-7-CONTINUATIONS-004"
PARENT = "PHASE-7-GATES-003"
PRIOR = "79f9bcdad0388179a20edc9d8d671e7f1fee568bf3fee003304d3697cd4ccce1"
CODE = PRIOR_CODE | set(
    """analytics/rollout.py benchmarks/continuation_review.py tests/test_phase7_extensions.py
frontend/e2e/rehearsal.mjs docs/phase-7-continuations.md scripts/phase7_continuations.py""".split()
)
REPORT = "docs/phase-7-continuations.md"


def record():
    """Pin the single offline development result. Do not alter package acceptance."""
    from analytics.cohort import load
    from benchmarks.continuation_review import KEY as REPORT_KEY, signature

    require(not (FOLDER / (KEY + ".zip")).exists(), "Recovery already sealed")
    lab = json.loads(REGISTER.read_bytes())
    require(lab["checkpoint"] in (PARENT, KEY), "Wrong checkpoint")
    require(sha("MASTER_PLAN.md") == PLAN_SHA, "Plan drift")
    result = load(REPORT_KEY)
    require(
        result["code"] == signature() and not result["release"] and result["scope"] == "development",
        "Unidentified evidence",
    )
    graph, state = inventory(read())
    held = {k for k in graph if k.startswith("7") and state[k][0] != "COMPLETED"}
    require(len(held) == 14 and set(lab["packages"]) == {"7A", "7F"}, "Unexpected review state")
    for package in sorted(held):
        lab["work"][package].update(
            review=REPORT,
            pending=[parent for parent in sorted(graph[package]) if state[parent][0] != "COMPLETED"],
        )
    lab["checkpoint"] = KEY
    lab["prior"] = PRIOR
    lab["ownerAccepted"] = PARENT
    seq = result["sequences"]
    lab["evaluation"]["continuation"] = dict(
        scope=result["scope"],
        release=False,
        trainSeries=seq["folds"][0],
        developmentSeries=seq["folds"][1],
        counts=seq["counts"],
        scores=seq["average"],
        peak=result["peak"],
        cpu=result["cpu"],
        seconds=result["elapsed"],
    )
    lab["evaluation"]["symmetricMap"] = dict(
        scope=result["scope"],
        release=False,
        diagnostics={
            domain: {name: row[name]["ece"] for name in ("parent", "symmetric")}
            for domain, row in result["maps"].items()
            if domain in ("all", "side/attacker", "side/defender", "unseen team", "unseen patch")
        },
    )
    lab["files"] = {p: sha(p) for p in sorted(CODE)}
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
    previous = FOLDER / (PARENT + ".zip")
    require(sha(previous) == PRIOR, "Wrong parent")
    with ZipFile(previous) as z:
        prior = dict.fromkeys(z.namelist())
        accepted = json.loads(z.read(REGISTER.as_posix()))
        require(
            accepted["packages"] == lab["packages"] and lab["ownerAccepted"] == PARENT,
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
