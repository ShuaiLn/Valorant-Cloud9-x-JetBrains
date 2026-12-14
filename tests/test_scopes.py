from uuid import UUID, uuid4

import pytest
from fastapi import HTTPException
from fastapi.testclient import TestClient
from pydantic import ValidationError

from backend.app import app
from backend.auth import issue, transaction
from backend.config import settings
from backend.history import directory
from backend.scopes import (
    Budget,
    Selection,
    StopSearch,
    cancel,
    describe,
    expand,
    frozen,
    resolve,
    select,
    vct_rows,
)


@pytest.fixture
def owners():
    a = issue()
    b = issue()
    try:
        yield a, b
    finally:
        with transaction() as db:
            db.execute("DELETE FROM private.codes WHERE id IN (%s,%s)", (a[0], b[0]))


def entries():
    return [
        {
            "start": f"2026-01-0{d}T00:00:00Z",
            "id": str(d),
            "historical": True,
            "source": "test",
            "names": ["A", "B"],
            "version": "v",
        }
        for d in range(6, 0, -1)
    ]


def capabilities(row, budget, cached):
    if cached:
        return None
    partial = int(row["id"]) > 4
    return describe(
        {
            "results": "Available",
            "positions": "Partial" if partial else "Available",
            "economy": "Missing" if partial else "Available",
            "utility": "Missing",
            "vod": "Available",
            "vodIndex": "Partial",
            "kills": "Conflicting",
        },
        "Complete",
    )


@pytest.mark.parametrize(
    ("module", "reason"),
    [
        ("Tactical Map", "positions"),
        ("Economy", "economy"),
        ("Utility Analysis", "utility"),
        ("Verified VOD Index", "vodIndex"),
        ("Kills", "kills"),
    ],
)
def test_latest_actual_never_substitutes(module, reason):
    q = Selection(teams=["A"], modules=[module], n=1)
    r = select(q, module, entries(), {}, capabilities)
    assert r["selected"][0]["id"] == "6" and reason in r["selected"][0]["missing"]
    assert r["summary"] == "0/1" and not r["canExpand"]


def test_latest_complete_and_shared():
    q = Selection(teams=["A"], modules=["Economy", "Results"], mode="Latest Complete", n=1)
    first = select(q, "Economy", entries(), {}, capabilities)
    assert first["cursor"] == 2 and first["canExpand"]
    second = select(q, "Economy", entries(), first, capabilities)
    assert second["selected"][0]["id"] == "4" and len(second["exclusions"]) == 2
    assert select(q, "Results", entries(), {}, capabilities)["selected"][0]["id"] == "6"
    q.shared = True
    assert select(q, "Results", entries(), {}, capabilities)["summary"] == "0/1"
    with pytest.raises(ValidationError):
        Selection(teams=["A"], custom=["invented"], modules=["Custom"])


def test_limits_and_cached_first():
    q = Selection(teams=["A"], n=1)
    r = select(q, "Results", entries(), {}, lambda *args: describe({"results": "Available"}, "Complete"))
    assert not r["used"]["candidates"]
    assert select(q, "Results", entries(), {}, capabilities, lambda: True)["reason"] == "Cancelled"
    b = Budget(1, lambda: False)
    for field in ("storage", "download"):
        with pytest.raises(StopSearch):
            b.charge(**{field: 129 * 2**20})
    b.wall -= 610
    with pytest.raises(StopSearch):
        b.check()


def test_exact_map_and_history(owners):
    owner = owners[0][0]
    idx = directory()
    sid = idx.candidates("Cloud9")[0]
    g = idx.games[sid][0]
    q = Selection(
        teams=["Cloud9"],
        game=g["game_id"],
        exact=sid,
        n=7,
        modules=["Custom"],
        custom=["rounds"],
        patch=g["patch"],
    )
    r = resolve(q, owner)["teams"]["Cloud9"]
    m = r["modules"]["Custom"]
    assert m["summary"] == "1/1" and m["selected"][0]["games"] == [g["game_id"]]
    assert not r["currentVerified"] and m["dates"] == [idx.series[sid]["scheduled_start"][:10]]


def test_scoped_continuation(owners, monkeypatch):
    from analytics import coverage
    from backend import scopes

    owner, other = owners[0][0], owners[1][0]
    monkeypatch.setattr(scopes, "candidates", lambda *args: entries())
    monkeypatch.setattr(coverage, "inspect_match", capabilities)
    request = Selection(teams=["A"], modules=["Economy"], mode="Latest Complete", n=1)
    first = resolve(request, owner)
    sid = UUID(first["id"])
    second = expand(sid, owner)
    assert second["parent"] == first["id"] and frozen(sid, owner) == first
    assert second["teams"]["A"]["modules"]["Economy"]["dates"] == ["2026-01-04"]
    with pytest.raises(HTTPException):
        frozen(sid, other)
    token = uuid4()
    cancel(token, owner)
    request.search_id = token
    assert resolve(request, owner)["teams"]["A"]["modules"]["Economy"]["reason"] == "Cancelled"


def test_real_reference_api(owners):
    name = "vct:" + vct_rows()[0]["names"][0]
    client = TestClient(app, base_url="https://127.0.0.1", headers={"Origin": settings.origin})
    url = "/api/v1/scopes/resolve"
    query = {"teams": [name], "n": 3, "modules": ["Results", "VOD Playback"]}
    assert client.post(url, json=query).status_code == 401
    assert client.post("/api/v1/auth/access-code", json={"code": owners[0][1]}).status_code == 200
    res = client.post(url, json=query)
    assert res.status_code == 200
    data = res.json()
    modules = data["teams"][name]["modules"]
    assert modules["Results"]["eligible"] and not modules["VOD Playback"]["eligible"]
    assert client.get("/api/v1/scopes/" + data["id"]).json() == data
    assert (
        client.get(
            "/api/v1/matches/" + modules["Results"]["selected"][0]["id"] + "/coverage"
        ).status_code
        == 200
    )
    client.close()


def test_real_partial_and_independent_scopes(owners):
    user = owners[0][0]

    def summary(mode, shared=False):
        q = Selection(
            teams=["Cloud9 GC", "SEN Otters"],
            modules=["Utility Analysis", "Default"],
            mode=mode,
            shared=shared,
            n=7,
        )
        return resolve(q, user)["teams"]

    actual = summary("Latest Actual")
    complete = summary("Latest Complete")
    common = summary("Latest Complete", True)
    for name in actual:
        original = actual[name]["modules"]
        filtered = complete[name]["modules"]
        shared = common[name]["modules"]
        assert original["Utility Analysis"]["eligible"] < 7 and original["Default"]["eligible"] == 7
        assert filtered["Utility Analysis"]["eligible"] == 7
        assert original["Default"]["dates"] == filtered["Default"]["dates"]
        assert original["Utility Analysis"]["selected"] != filtered["Utility Analysis"]["selected"]
        assert shared["Default"]["selected"] == shared["Utility Analysis"]["selected"]
        assert all(not m["missing"] for m in shared["Default"]["selected"])
        assert all("supplement" in x["reasons"] for x in original["Utility Analysis"]["exclusions"])
