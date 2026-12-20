"""P8.1 changes acceptance only. Mutate disposable copies, never a live grant or checkpoint."""

import json
from datetime import UTC, datetime

import pytest

from backend.forecast import VERSION, validated_score
from backend.fusion import digest
from backend.simulation import aggregate
from scripts.phase8_amendment import MATRIX, RECORD, apply, matrix, rows
from scripts.revision import ASSURANCE


@pytest.mark.parametrize(
    "claim",
    [
        "monthlyHosted",
        "coachEvaluation",
        "independentJudgeAccess",
        "release",
        "modelRelease",
        "generation",
        "automaticSync",
        "phase9",
    ],
)
def test_claim_not_promoted(claim):
    record = json.loads(RECORD.read_bytes())
    record["limits"][claim] = True
    with pytest.raises(ValueError, match="scope"):
        apply(json.loads(ASSURANCE.read_bytes()), record)


@pytest.mark.parametrize("change", ["history", "o2", "order", "unchanged", "artifact"])
def test_review_integrity(change):
    record = json.loads(RECORD.read_bytes())
    packages = record["packages"]
    if change == "artifact":
        record["decision"]["released"].append("terminal")
    elif change == "history":
        packages["8C"]["prior"][0]["checks"]["monthly"] = "PASS"
    elif change == "o2":
        packages["8F"]["checks"]["O2"] = "PASS"
    elif change == "order":
        packages["8G"] = packages.pop("8G")
    else:
        packages["8A"] = packages["8C"]
    with pytest.raises(ValueError):
        apply(json.loads(ASSURANCE.read_bytes()), record)


@pytest.mark.parametrize("field", ["task", "verdict", "domains", "version", "export", "fallback"])
def test_every_task_withheld(field):
    data = rows(MATRIX)
    matrix(data)
    data[-1][field] = ""
    with pytest.raises(ValueError):
        matrix(data)


def test_closed_domain_and_restored_artifact():
    # Pure boundary fixture, no game observations or fitted weights.
    model = {"temperature": 1, "mean": [0], "scale": [1], "coef": [[0], [0]], "bias": [0, 0]}
    row = {"task": "round", "teams": ["A", "B"], "map": "fixture", "patch": "v", "x": [0]}
    key = digest([row["map"], row["patch"], row["teams"]])
    domain = {"approved": True, "interval": [0, 1], "minimum": 2, "count": 2}
    card = {
        "task": "round",
        "version": VERSION,
        "validation": "Validated",
        "artifact": digest(model),
        "signature": "fixture",
        "domains": {key: domain},
        "expires": "2025-01-01T00:00:00Z",
        "series": 200,
        "rows": 1000,
        "reviewed": True,
        "calibrated": True,
        "leakFree": True,
        "logistic": {"n": 1000, "logLoss": 0.5, "brier": 0.2, "ece": 0.02},
        "baselines": [{"n": 1000, "logLoss": 0.6, "brier": 0.3}],
    }
    registry = {
        "version": VERSION,
        "signature": "fixture",
        "release": True,
        "cards": {"round": card},
        "models": {"round": model},
    }
    cutoff = datetime(2025, 1, 1, tzinfo=UTC).timestamp()
    assert validated_score(registry, "round", row, cutoff - 1) is not None
    assert validated_score(registry, "round", row, cutoff) is None
    for changed in (dict(row, patch="future"), dict(row, teams=["B", "A"]), dict(row, x=[])):
        assert validated_score(registry, "round", changed, cutoff - 1) is None
    for changed in (
        dict(registry, release=False),
        dict(registry, version="old"),
        dict(registry, signature="revoked"),
        dict(registry, models={}),
    ):
        assert validated_score(changed, "round", row, cutoff - 1) is None
    for changed in (
        dict(card, rows=999),
        dict(card, series=199),
        dict(card, reviewed=False),
        dict(card, calibrated=False),
        dict(card, domains={key: dict(domain, count=1)}),
    ):
        assert (
            validated_score(dict(registry, cards={"round": changed}), "round", row, cutoff - 1) is None
        )


def test_no_terminal_inference_from_completed_or_censored_paths():
    chunk = {
        "first": 0,
        "last": 2,
        "keys": ["ready", "censored"],
        "hashes": ["a", "b"],
        "traces": {},
        "encounter": True,
        "terminal": True,
        "winProbability": 1,
    }
    for value in (aggregate([], 2), aggregate([chunk], 2)):
        assert not value["encounter"] and not value["terminal"] and value["terminalCount"] == 0
        assert value["winProbability"] is None
