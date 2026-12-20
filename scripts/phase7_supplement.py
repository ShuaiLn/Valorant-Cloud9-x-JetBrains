"""Verify the local Phase 7 source image without modifying archived plans or recovery members."""

import argparse
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile

from scripts.package import sources
from scripts.phase7_checkpoint import CODE as INITIAL
from scripts.recovery import FOLDER, ROOT, compare, verify_zip
from scripts.revision import PLAN_SHA, inventory, sha
from scripts.validate import read, require, validate

KEY = "PHASE-7-STUDY-002"
PRIOR = "8963ee7675d019801a0fcfaa279962b77d0bed108c1a9333f48db94ba17db61f"
REGISTER = Path("docs/phase-7.json")
CODE = INITIAL | set(
    """analytics/ability_study.py analytics/ability_sample.py analytics/population.py
analytics/prefixes.py benchmarks/expanded.py benchmarks/lab_preview.py benchmarks/native_study.py
benchmarks/phase7_audit.py benchmarks/phase7_review.py benchmarks/utility_calibration.py
tests/test_phase7_study.py docs/phase-7-study.md scripts/phase7_supplement.py""".split()
)
PREVIEW = "324179fa61004b8aa3542e71dd0180978e7ab9279a731d6f6e861060a73cf8e1"
CAPTURE = "3aa2259d1dabfa3bdce0c93f23841d68a1f37734e252297d68a2641d0c1d450d"


def record():
    from datetime import datetime

    from analytics.ability_sample import NAME
    from analytics.cohort import load
    from benchmarks.expanded import REG
    from benchmarks.native_study import KEY as NATIVE
    from scripts.artifacts import check as scan

    require(not (FOLDER / (KEY + ".zip")).exists(), "Archive already sealed")
    hosted = ROOT / "benchmarks" / "hosted-phase7-1797397243489677000.json"
    package = ROOT / "temporary" / "p7-allowlist.zip"
    require(sha(hosted) == CAPTURE and sha(package) == PREVIEW, "Preview evidence drift")
    scan(package)
    lab = json.loads(REGISTER.read_bytes())
    require(lab["checkpoint"] in ("PHASE-7-LOCAL-001", KEY), "Wrong source register")
    old = verify_zip(FOLDER / "PHASE-7-LOCAL-001.zip", PRIOR)
    lab["initialRegister"] = json.loads(old[REGISTER.as_posix()])["checkpoint"]
    lab.update(
        checkpoint=KEY,
        prior=PRIOR,
        end=datetime.now().astimezone().isoformat(timespec="seconds"),
        preview="PASS permitted paths",
        hosted=dict(
            id="dpl_8yEZFCN5BwiysjGkzfdFZp4Nmh9L",
            previous="dpl_4Z31C4dcEArjwVyUkusRhbyce9UY",
            package=PREVIEW,
            capture=CAPTURE,
            **json.loads(hosted.read_bytes()),
        ),
    )
    study = load(REG)
    utility = load(NAME)
    spatial = load(NATIVE)
    require(not any(x["release"] for x in (study, utility, spatial)), "Publication disabled")
    lab["evaluation"] = {
        task: dict(
            series=item["series"],
            rows=item["n"],
            foldSeries=item["foldSeries"],
            split=item["split"],
            numericOnly=item["numeric"],
            release=False,
            **{
                name: {k: item[name][k] for k in ("accuracy", "logLoss", "brier", "ece")}
                for name in ("metrics", "frequency", "simple")
            },
        )
        for task, item in study["results"].items()
    }
    lab["evaluation"]["nextRecordedAbility"] = dict(
        testSeries=utility["series"],
        release=False,
        metrics={k: v for k, v in utility["results"]["candidate"].items() if k != "bins"},
    )
    lab["evaluation"]["native"] = spatial
    for key, file in {
        "7A": "analytics/population.py",
        "7B": "analytics/prefixes.py",
        "7C": "benchmarks/expanded.py",
        "7D": "benchmarks/phase7_review.py",
        "7K": "benchmarks/native_study.py",
        "7L": "benchmarks/utility_calibration.py",
        "7M": "benchmarks/phase7_audit.py",
        "7N": "frontend/src/Lab.tsx",
        "7O": "benchmarks/lab_preview.py",
    }.items():
        lab["work"][key].update(supplement=file, study="BM-7A-002" if key < "7M" else "BM-7M-002")
    lab["files"] = {name: sha(name) for name in sorted(CODE)}
    lab["current"] = {name: sha(name) for name in lab["superseded"]}
    REGISTER.write_text(json.dumps(lab, indent=2, ensure_ascii=False) + "\n", encoding="utf8")


def check(create=False):
    docs = read()
    print(validate(docs, "5.0"))
    graph, status = inventory(docs)
    require(
        len(graph) == 78
        and sum(s == "COMPLETED" for s, _ in status.values()) == 49
        and {k for k, (s, _) in status.items() if s == "IMPLEMENTED"} == {"7A", "7F"},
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
    prior = verify_zip(FOLDER / "PHASE-7-LOCAL-001.zip", PRIOR)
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
    print(KEY, len(restored), sha(target), "Protected manual Preview. Models local only. Release held.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--create", action="store_true")
    parser.add_argument("--record", action="store_true")
    args = parser.parse_args()
    if args.record:
        record()
    if not args.record or args.create:
        check(args.create)
