from copy import deepcopy

import pytest

from analytics.index import Index
from backend.auth import transaction
from backend.fusion import fuse, instant, resolve, starter


@pytest.fixture(scope="module")
def pair():
    idx = Index()
    left = starter(idx, idx.candidates("Cloud9")[0])
    right = deepcopy(left)
    right.update(source="alias", id="second")
    return left, right


def test_rename_order_and_duplicate(pair):
    a, b = deepcopy(pair)
    assert len(fuse(a, [b, b])["evidence"]) == 2
    a["teams"][0]["aliases"].append("Prior")
    b["teams"][0]["name"] = "Prior"
    b["teams"].reverse()
    b["score"].reverse()
    for score in b["map_scores"]:
        score.reverse()
    r = fuse(a, [b, b])
    assert not r["conflicts"] and r["independentSources"]["score"] == 1
    assert r["teams"][0]["name"] != "Prior"
    assert instant("2026-01-01T00:00:00-01:00") == instant("2026-01-01T01:00:00Z")
    with pytest.raises(ValueError):
        instant("2026-01-01")


def test_ambiguous_and_missing_players(pair):
    a, b = deepcopy(pair)
    assert len(fuse(a, [b, {**b, "id": "other"}])["separate"]) == 2
    assert fuse(a, [{**b, "maps": list(reversed(b["maps"]))}])["separate"]
    b["teams"][0]["players"] = []
    assert fuse(a, [b])["separate"]


def test_conflicting_evidence(pair):
    a, b = deepcopy(pair)
    b["score"] = [8, 9]
    r = fuse(a, [b])
    assert "score" not in r["values"] and len(r["conflicts"]["score"]) == 2
    assert all(e["source"] and e["start"] and e["version"] for e in r["conflicts"]["score"])


def test_persist_repeated():
    idx = Index()
    sid = idx.candidates("Cloud9")[0]
    r = resolve(idx, sid)
    assert resolve(idx, sid) == r
    with transaction() as db:
        assert (
            db.execute("SELECT evidence FROM private.series WHERE canonical=%s", (r["id"],)).fetchone()[
                "evidence"
            ]
            == r
        )
        assert (
            db.execute(
                "SELECT count(*) AS n FROM private.participants WHERE canonical=%s", (r["id"],)
            ).fetchone()["n"]
            >= 10
        )


def test_evidence_labels(pair):
    a, b = deepcopy(pair)
    a["patch"] = "10.00"
    b["patch"] = "Patch 10.0"
    result = fuse(a, [b])
    assert "patch" not in result["conflicts"]
    assert result["observations"]["patch"][1]["value"] == "Patch 10.0"
    b["patch"] = "Patch 10.10"
    assert "patch" in fuse(a, [b])["conflicts"]


def test_preview_evidence(monkeypatch):
    from fastapi import HTTPException

    from backend.config import settings
    from backend.fusion import evidence

    with transaction() as db:
        sample = db.execute("SELECT payload FROM private.sample").fetchone()["payload"][0]
    monkeypatch.setattr(settings, "local", False)
    assert evidence("vct-" + sample["id"])["teams"] == sample["teams"]
    with pytest.raises(HTTPException):
        evidence("starter-1")


def test_secondary_outage_preserves_known_evidence(monkeypatch):
    from analytics import feeds

    idx = Index()
    sid = idx.candidates("Cloud9")[0]
    good = resolve(idx, sid)

    def fail(*args, **kwargs):
        raise OSError

    monkeypatch.setattr(feeds.Reference, "query", fail)
    recovered = resolve(idx, sid)
    assert recovered["referenceStatus"] == "Unavailable"
    assert recovered["values"] == good["values"] and recovered["conflicts"] == good["conflicts"]
