"""E2E-31 through 35, 41 and 64. Mutate only isolated copies."""

from datetime import UTC, datetime
from pathlib import Path
from tempfile import TemporaryDirectory

import pytest

from scripts.health import verdict
from scripts.recovery import ORIGINAL, ROOT, baseline, verify_zip
from scripts.revision import FROZEN, contracts, inventory, transitions
from scripts.validate import read, validate


def test_archive_and_current():
    assert "/78" in validate(read(), "5.0")
    with TemporaryDirectory(dir=ROOT / "temporary") as root:
        tree = Path(root)
        for name, content in verify_zip(ORIGINAL).items():
            path = tree / name
            path.parent.mkdir(exist_ok=True, parents=True)
            path.write_bytes(content)
        assert "22/58" in baseline(tree)
        (tree / "PROGRESS.md").write_bytes(b"x")
        with pytest.raises(ValueError, match="Changed file"):
            baseline(tree)
    with pytest.raises(ValueError):
        validate(read(), "4.2")


@pytest.mark.parametrize(
    "name,old,new",
    [
        ("PROGRESS", "/78", "/77"),
        ("AGENTS", "Phase 6 accepted", "PLANNED"),
        ("PROGRESS", "COMPLETED | BM-6F-001", "PLANNED | Pending 6F"),
        ("MASTER_PLAN", "APPROVED Phase 5", "Phase 6 accepted"),
        ("PROGRESS", "| 4A |", "| 4Z |"),
        ("MASTER_PLAN", "REQ-VISION-", "REMOVED-"),
        ("MASTER_PLAN", "/kills/{sid}/{index}/snapshot", "/missing"),
        ("PROGRESS", "117 Python", "118 Python"),
        ("PROGRESS", "PLANNED | Pending 9F", "COMPLETED | BM-3E-001"),
        ("DECISIONS", "## Phase 4 operations", "## Mixed"),
        ("PROGRESS", "4H, 1C, 1F, 2B, 3D", "1C, 1F, 2B, 3D"),
    ],
)
def test_mutation(name, old, new):
    docs = read()
    assert old in docs[name]
    docs[name] = docs[name].replace(old, new, 1)
    with pytest.raises(ValueError):
        validate(docs, "5.0")


def test_alias():
    plan = read()["MASTER_PLAN"]
    assert len(contracts(plan)) == 15
    with pytest.raises(ValueError, match="route"):
        contracts(plan.replace("/kills/{sid}/{index}/snapshot", "/missing"))


def test_mutable_reopening():
    history = ["PLANNED", "IN_PROGRESS", "IMPLEMENTED", "VERIFYING", "COMPLETED", "REOPENED"]
    assert transitions(history) == "REOPENED"
    with pytest.raises(ValueError):
        transitions(history, frozen=True)
    with pytest.raises(ValueError):
        transitions(history + ["COMPLETED"])


def test_release_propagation():
    docs = read()
    graph, states = inventory(docs)
    clock = datetime(2026, 12, 13, tzinfo=UTC)
    base = {
        "capability": "scope",
        "environment": "preview",
        "build": "one",
        "grant": "public",
        "schema": "015",
        "configuration": "test",
        "dependencies": "v1",
        "required": True,
    }
    specs = [{**base, "package": p} for p in graph]
    ok = {
        "status": "HEALTHY",
        "at": "2026-12-01T00:00:00Z",
        "authorized": True,
        "passed": True,
        "consumersPassed": True,
        "expected": "read",
        "observed": "read",
        "method": "behavior",
        "trigger": "change",
        "evidence": "test",
        "issue": "none",
        "impact": "none",
        "workaround": "none",
        "owner": "development",
    }
    log = [{**s, **ok, "id": s["package"]} for s in specs]

    def check():
        return verdict(graph, specs, log, "4G", "preview", clock)

    assert check()["allowed"]
    log.append({**log[0], "status": "FAILED", "id": "bad", "at": "2026-12-02T00:00:00Z"})
    assert check()["worst"] == "FAILED" and not check()["allowed"]
    assert len(FROZEN) == 22 and all(states[p][0] == "COMPLETED" for p in FROZEN)
    log.append({**log[0], "id": "fixed", "at": "2026-12-03T00:00:00Z"})
    with pytest.raises(ValueError, match="linked"):
        check()
    log[-1]["retestOf"] = "bad"
    assert check()["allowed"]
    specs[0]["build"] = "other"
    assert check()["unknowns"] == [("0A", "scope", "preview")]
    specs[0]["build"] = "one"
    log[-1]["expires"] = "2026-12-04T00:00:00Z"
    assert not check()["allowed"]
    log[-1].pop("expires")
    specs[0]["required"] = False
    log[-1]["status"] = "DEGRADED"
    assert not check()["allowed"]
    log[-1]["fallbackPassed"] = True
    assert check()["allowed"]
