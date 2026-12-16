from uuid import uuid4

import pytest
from fastapi.testclient import TestClient

from analytics.components import Planner
from analytics.quality import LABELS, anchors, distribution, life_summary, masks
from analytics.stream import Interrupted, extract
from backend import telemetry as t
from backend.app import app
from backend.auth import issue, transaction
from backend.config import settings
from backend.history import directory
from benchmarks.feasibility import feasibility
from benchmarks.phase3 import REQUEST
from scripts.verify_4i import parity


def test_summary_or_local_alone_cannot_prove_hosted_coverage():
    with pytest.raises(ValueError, match="Missing real environment"):
        parity({"local": {}}, "target")
    with pytest.raises(ValueError, match="Changed cohort"):
        parity(
            {
                "local": {"version": "v", "digest": "summary"},
                "preview": {"protected": 302, "version": "v"},
                "edge": {},
                "browser": {},
            },
            "target",
        )


def test_gap_and_alive_denominators():
    from analytics.quality import time_coverage

    r = {
        "start": 1000,
        "end": 6000,
        "conflicts": 0,
        "missingIdentity": 0,
        "cuts": 0,
        "ticks": [[1000, 1, 0, "a", 0], [5100, 2, 0, "b", 0]],
        "players": {"p": {"samples": [[0, True, True, 1], [1, True, None, 1]]}},
    }
    bins = time_coverage({"rounds": {"1": r}}, 1, "p")
    assert bins["gaps"] == [[1000, 5100]]
    assert bins["eligible"] == 5 and bins["exact"] == 1


def test_independent_masks():
    assert tuple(t.BASE) == LABELS
    assert masks(
        {
            "position": {"x": 1, "y": False},
            "currentArmor": 0,
            "alive": False,
            "currentHealth": -1,
            "abilities": None,
            "inventory": {"items": []},
        }
    ) == [2, 3, 6]
    assert distribution([])["p95"] is None
    assert distribution([2, 7, 5, 1])["median"] == 3.5
    assert t.cell("Health", "rows", 2, 3, 5)["missing"] == 2
    assert t.cell("Alive", "rows", 0, 0, 5)["valid"] == 0
    assert t.missing(["Position"], "No source")[0]["valid"] is None


def test_anchor_window_and_exclusions():
    teams = {str(i): str(i // 5) for i in range(10)}
    r = {
        "start": 1000,
        "end": 2001,
        "cuts": 0,
        "conflicts": 0,
        "ticks": [[750], [1000]],
        "players": {p: {"samples": [[int(team), True, True, 1]]} for p, team in teams.items()},
    }
    a = anchors(r, teams)
    assert a["fiveExact"] == 1 and a["tenBounded"] == 1 and not a["tenExact"]
    r["ticks"][0][0] = 749
    assert not anchors(r, teams).get("tenBounded")
    r["cuts"] = 1
    assert anchors(r, teams) == {"excludedRounds": 1}


def test_rights_independent_of_landing():
    assert feasibility(10, None, "allow", True) == ["Infeasible in scope"]
    assert feasibility(210, 1001, "unknown", True) == ["Training unknown"]
    assert feasibility(210, 1001, "allow", False, True) == ["No verified landing"]
    assert feasibility(210, 1001, "deny", True, True) == ["Training deny"]
    assert feasibility(210, None, "allow", False) == ["Undetermined"]
    assert feasibility(210, 1100, "allow", True, lower=(200, 1000)) == ["Sample candidate only"]


def test_missing_life_and_death_do_not_bridge_ticks():
    row = {
        "samples": [
            [i, True, v, 1]
            for i, v in enumerate([None, True, None, False, None, True, "unknown", None, True, True])
        ]
    }
    round_data = {"ticks": [[i * 11, i, 0, str(i), int(i == 9)] for i in range(10)]}
    assert life_summary(round_data, row) == ([11], 0, 5)


def test_resume_and_original_parity(tmp_path):
    idx = directory()
    sid = idx.candidates("Cloud9")[0]
    cursor = tmp_path / "telemetry.cp"
    with pytest.raises(Interrupted):
        extract(idx, sid, ["quality", "results"], cursor, interrupt=89)
    resumed = extract(idx, sid, ["quality", "results"], cursor)
    out = Planner(idx).materialize(sid, ["quality", "results", "utility", "kills"])
    assert resumed["quality"] == out["quality"] and resumed["results"] == out["results"]
    assert not cursor.exists()
    rounds = [r for g in out["quality"].values() for r in g["rounds"].values()]
    assert sum(len(r["casts"]) for r in rounds) == len(out["utility"]) > 0
    assert sum(len(r["players"]) for r in rounds) > 500


def test_partial_conflict_and_denied(monkeypatch):
    item = {"id": "vct-1", "version": "one"}
    source = {
        "revision": "two",
        "payload": [{"id": "1", "rounds": [[1, "A", 1, 0, "attack", 0], [1, "A", 1, 1, "defense", 0]]}],
    }
    monkeypatch.setattr(t, "sample", lambda: (source, {}))
    assert t.reference(item, t.Read()) == ([], "Snapshot changed")
    item["version"] = "two"
    maps, _ = t.reference(item, t.Read())
    assert maps[0]["conflicts"] == 1 and maps[0]["cells"][0]["valid"] == 0
    monkeypatch.setattr(t.cache, "permitted", lambda: False)
    with pytest.raises(t.HTTPException) as err:
        t.reference(item, t.Read())
    assert err.value.status_code == 403


def test_real_quality_links_and_isolation(monkeypatch):
    users = [issue(audience="participant") for _ in range(2)]
    c, other = [
        TestClient(app, base_url="https://localhost/api/v1/", headers={"Origin": settings.origin})
        for _ in users
    ]
    try:
        assert c.get(f"analysis/{uuid4()}/quality").status_code == 401
        for client, (_, code) in zip([c, other], users, strict=True):
            assert client.post("auth/access-code", json={"code": code}).status_code == 200
        for request in (
            REQUEST,
            {"teams": [directory().resolve("Cloud9")], "modules": ["Results"], "n": 1},
        ):
            sid = c.post("scopes/resolve", json=request).json()["id"]
            path = f"analysis/{sid}/quality"
            assert other.get(path).status_code == 404
            assert c.get(path + "?team=other").status_code == 404
            assert c.get(path + "?roundId=-1").status_code == 422
            assert c.get(path + "?raw=1").status_code == 422
            data = c.get(path).json()
            assert data["scopeId"] == sid and data["maps"] and data["state"] == "Partial"
            assert c.get(f"analysis/{sid}/telemetry").json()["maskDigest"] == data["maskDigest"]
            game = data["maps"][0]
            one = c.get(path, params={"mapId": game["mapId"], "roundId": 1}).json()
            assert one["maps"][0]["cells"][0]["valid"] > 0
            assert next(x for x in game["cells"] if x["name"] == "Switch feed")["valid"] is None
            link = "evidence/" + data["evidenceIds"][0] + "/links?scopeId=" + sid
            assert c.get(link).json()["parents"][0]["date"] == data["date"]
            assert other.get(link).status_code == 404 and c.get(link + "&roundId=1").status_code == 404
        monkeypatch.setenv("GRID_DISABLED", "1")
        assert c.get(path).status_code == 403 and c.get(link).status_code == 403
    finally:
        with transaction() as db:
            for uid, _ in users:
                db.execute("DELETE FROM private.codes WHERE id=%s", (uid,))


def test_hosted_cpu_cannot_use_local_only_metrics():
    run = {"processMs": 1, "wallMs": 5, "rss": 100, "bytes": 10}
    good = {"version": "v", "digest": "a", "runs": [run] * 6, "before": {"db": 1}, "after": {"db": 1}}
    bad = {**good, "protected": 302, "runs": [dict(run, processMs=0)] * 6}
    with pytest.raises(ValueError, match="Missing runtime CPU"):
        parity({"local": good, "preview": bad, "edge": {}, "browser": {}}, "a")
