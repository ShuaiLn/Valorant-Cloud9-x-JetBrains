"""Apply the owner-approved P8.1 overlay without altering the W8 cards or first decisions."""

import csv
import json
from pathlib import Path

from backend.forecast import TASKS, VERSION
from scripts.validate import require

RECORD = Path("docs/phase-8-amendment.json")
REPORT = "docs/phase-8-acceptance.md"
MATRIX = "docs/phase-8-release.csv"
TRACE = "docs/phase-8-trace.csv"
BASE_HASH = "45094fe0eadc39cc5751e6a00c7825d70c8f15a1556e43fad799436f0779a0ec"
PARENT_HASH = "889b9c2d3238dc4ad1076612025ae732c0315859732030d0d08bd1f865ce3e4b"
PRIOR_PACKAGES = "767cd47ad566244ae3f274d6d60eaa2da516442dd883f3b7b7e3c5fa4c105bf6"
KEY = "PHASE-8-FINAL-003"
COMPLETION = "docs/phase-8-completion.md"
ADDITIONS = {
    COMPLETION,
    "scripts/phase8_final.py",
    REPORT,
    MATRIX,
    TRACE,
    RECORD.as_posix(),
    "scripts/phase8_amendment.py",
    "scripts/phase8_acceptance.py",
    "scripts/phase8_recovery.py",
    "tests/test_phase8_amendment.py",
}
SCOPE = {
    "8C": {"matrix-24", "protected-subset", "application-counters"},
    "8D": {"five-evaluations", "119-strata", "reproducibility", "traceability"},
    "8G": {"registry", "all-domains", "drift-denial", "manual-timing", "7P.C1", "export-denial"},
    "8F": {"protected-rollback", "migration", "interrupted-staging", "protected-deployment"},
}
LIMITS = {
    "monthlyHosted": "UNVERIFIED",
    "monthlyTargetPerSize": 100,
    "sizes": [1, 3, 5, 10],
    "coachEvaluation": "NOT_RUN",
    "coachStudy": "OPTIONAL",
    "independentJudgeAccess": "UNVERIFIED",
    "releaseGate": ["ISSUE-008", "VERIFY-037", "E2E-67", "O2", "9C", "9D", "9E"],
    "release": False,
    "modelRelease": False,
    "generation": False,
    "automaticSync": False,
    "phase9": False,
}


def rows(path):
    with Path(path).open(encoding="utf8", newline="") as stream:
        return list(csv.DictReader(stream))


def matrix(entries):
    require([r["task"] for r in entries] == list(TASKS) and len(entries) == 47, "Task inventory")
    for row in entries:
        require(
            row["package"] == TASKS[row["task"]][0]
            and row["version"] == VERSION
            and row["domains"] == "all"
            and row["verdict"] == "WITHHELD"
            and row["export"] == "DENY"
            and row["reason"]
            and row["fallback"],
            "Unsafe release matrix",
        )


def apply(base, record):
    """Return the effective package register. Retain all three blocked attempts."""
    from scripts.echocore_pins import checked_predecessor
    from scripts.revision import ASSURANCE, PLAN_SHA, digest

    sha = checked_predecessor()

    require(sha(ASSURANCE) == BASE_HASH, "Initial W8 evidence drift")
    require(
        record["revision"] == "P8.1"
        and record["parent"] == "PHASE-8-ACCEPTANCE-002"
        and record["ownerApproved"] is True
        and record["sha256"] == PARENT_HASH
        and record["checkpoint"] == KEY
        and record["approvedPlan"] == PLAN_SHA
        and record["start"] < record["stop"]
        and record["revised"] == ["8C", "8D", "8F"]
        and record["amendedNow"] == ["8F"],
        "P8.1 boundary",
    )
    require(
        record["limits"] == LIMITS
        and record["source"] == base["localInputs"]
        and record["preview"] == base["preview"]
        and record["pending"] == {"8G": [], "8F": []}
        and record["accepted"] == 72,
        "Unauthorized release or scope",
    )
    require(
        record["decision"]
        == {
            "id": "HANDOFF-8G-001",
            "registry": VERSION,
            "manifest": MATRIX,
            "verdict": "WITHHELD",
            "released": [],
            "domains": "all",
            "tasks": 47,
        },
        "Candidate release drift",
    )
    updates = record["packages"]
    require(list(updates) == list(SCOPE), "Wrong amendment order")
    # Freeze the three previous decisions and the entire first 8F attempt.
    previous = updates["8F"].get("prior", [])
    require(len(previous) == 1, "Missing protected rehearsal")
    old = updates | {"8F": previous[0]}
    require(digest(json.dumps(old, sort_keys=True).encode()) == PRIOR_PACKAGES, "P8.1 history drift")
    for p, checks in SCOPE.items():
        item = updates[p]
        prior = previous if p == "8F" else [base["packages"][p]] if p in ("8C", "8D") else []
        start = prior[0]["history"] if prior else ["PLANNED"]
        require(
            item["revision"] == ("P8.1" if prior else "W8")
            and item.get("prior", []) == prior
            and item["history"] == start + ["IN_PROGRESS", "IMPLEMENTED", "VERIFYING", "COMPLETED"]
            and item["state"] == "COMPLETED"
            and REPORT in item["files"]
            and (p != "8F" or {COMPLETION, "scripts/phase8_final.py"} <= item["files"].keys())
            and checks <= item["checks"].keys(),
            "Missing review or prior decision",
        )
        require(
            item["holds"] == []
            and "O2" not in item["checks"]
            and all(value == "PASS" for value in item["checks"].values()),
            "Acceptance gate drift",
        )
    require(
        set(record["inputs"]) == (ADDITIONS - {RECORD.as_posix()}) | {"scripts/revision.py"}
        and all(sha(n) == h for n, h in record["inputs"].items()),
        "P8.1 source drift",
    )
    matrix(rows(MATRIX))
    active = base["packages"] | updates
    trace = rows(TRACE)
    require([row["trace"] for row in trace] == ["WP-" + p for p in active], "W8 trace order")
    require(
        trace[-1]["restriction"] == "ISSUE-008 / VERIFY-037 deferred to release. O2 unverified",
        "Judge access drift",
    )
    for r, (p, item) in zip(trace, active.items(), strict=True):
        require(
            r["dependencies"] == ", ".join(item["dependencies"])
            and r["handoff"] == item["handoff"]
            and r["status"] == item["state"]
            and r["revision"] == item.get("revision", "W8")
            and r["benchmark"] == item["handoff"].replace("HANDOFF", "BM")
            and r["gate"]
            and r["restriction"],
            "W8 trace drift",
        )
    changes = base["changes"].copy()
    name = "scripts/revision.py"
    changes[name] = dict(changes[name], current=record["inputs"][name])
    return dict(
        base, changes=changes, packages=active, accepted=record["accepted"], pending=record["pending"]
    )


def effective(base):
    return apply(base, json.loads(RECORD.read_bytes()))
