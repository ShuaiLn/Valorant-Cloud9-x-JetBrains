from fastapi.testclient import TestClient

from analytics.lifecycle import distance, reduce_effects
from backend.app import app
from backend.auth import issue, transaction
from backend.config import settings
from backend.history import directory
from benchmarks.phase3 import REQUEST


def test_lifecycle():
    c = {"eventId": "a", "tickNs": "100", "time": "t"}
    base = {"castId": "a", "verified": True, "tickNs": "200", "stage": "Activation", "eventId": "b"}
    area = dict(
        base,
        stage="Effect",
        eventId="c",
        endNs="300",
        environmentVerified=True,
        anchor=[0, 0],
        basis="atlas",
        floor="A",
        shape="Circle",
        radius=1,
        evidence="Observed boundary",
    )
    moving = dict(
        area, eventId="d", anchor=[0, 1], tickNs="270", endNs="360", evidence="Verified mechanics"
    )
    estimate = dict(
        area,
        eventId="e",
        tickNs="360",
        endNs="380",
        evidence="Estimated envelope",
        validation="study",
        uncertainty="interval",
    )
    unknown = dict(area, eventId="f", shape="Sector", sweep=45)
    hit = {
        "eventId": "s",
        "castId": "a",
        "kind": "Status",
        "tickNs": "250",
        "target": "p",
        "sourceId": "entry",
        "direct": True,
        "startNs": "250",
        "endNs": "300",
        "release": "Expired",
    }
    near = dict(
        hit,
        eventId="n",
        target="q",
        direct=False,
        boundedOverlap=True,
        sliceId="c",
        floor="A",
        basis="atlas",
        tickNs="210",
    )
    stat = dict(near, sliceId=None, eventId="m", validation="study", uncertainty="range")
    r = reduce_effects(
        c,
        [base, moving, area, unknown, estimate, dict(base, tickNs="1", eventId="early")],
        [
            hit,
            near,
            stat,
            hit,
            dict(near, eventId="late", tickNs="300"),
            dict(near, sliceId=None, eventId="other"),
        ],
    )
    assert r["durationMs"] == 180 / 1e6 and r["delayMs"] == 100 / 1e6
    assert [s["eventId"] for s in r["shapes"]] == ["c", "d", "e"]
    assert r["actual"] == 1 and r["rejected"] == 4
    assert [l["class"] for l in r["links"]] == [
        "Geometrically possible",
        "Statistical estimate",
        "Actual",
    ]
    assert "status" not in r["links"][0] and r["links"][-1]["status"]["durationMs"] == 50 / 1e6
    assert reduce_effects(c, [moving, dict(area, endNs=None)])["durationMs"] is None
    assert not reduce_effects(c, [dict(estimate, validation=None)])["shapes"]
    p = {"xy": [0, 0], "error": 0.25, "unit": "m", "tickNs": "1", "floor": "A", "basis": "a"}
    assert distance(p, dict(p, xy=[3, 4]))["lower"] == 4.5
    assert all(
        distance(p, dict(p, **{k: "other"})) is None for k in ("floor", "tickNs", "unit", "basis")
    )


def test_stages_scope():
    uid, code = issue(audience="participant")
    try:
        client = TestClient(
            app, base_url="https://localhost/api/v1/", headers={"Origin": settings.origin}
        )
        assert client.post("auth/access-code", json={"code": code}).status_code == 200
        for payload in (
            REQUEST,
            {"teams": [directory().resolve("Cloud9")], "modules": ["Results"], "n": 1},
        ):
            sid = client.post("scopes/resolve", json=payload).json()["id"]
            r = client.get(f"analysis/{sid}/quality").json()
            match = r["matchId"]
            q = {
                "scopeId": sid,
                "mapId": r["maps"][0]["mapId"],
                "matchId": match,
                "team": r["team"],
                "module": r["module"],
                "limit": 5,
            }

            casts = client.get(f"analysis/{sid}/utility", params=q).json()["records"]
            key = "coverage" if payload is REQUEST else casts[0]["instanceId"]
            for name in ("lifecycle", "interactions"):
                path = f"abilities/{key}/{name}"
                assert client.get(f"abilities/wrong/{name}", params=q).status_code == 404
                assert client.get(path, params={**q, "matchId": "wrong"}).status_code == 404
                result = client.get(path, params=q)
                assert result.status_code == 200 and len(result.content) <= 524288
                body = result.json()
                data = body["data"]
                if payload is REQUEST:
                    assert data is None and body["state"] == "Insufficient Data"
                    continue
                assert (
                    data["actual"] == 0
                    and data["links"] == []
                    and body["eventId"] == casts[0]["eventId"]
                )
                if name == "lifecycle":
                    assert [s["stage"] for s in data["stages"]] == ["Cast"] and not data["shapes"]
                    assert data["censored"] and "Landing" in data["missingStages"]
    finally:
        with transaction() as db:
            db.execute("DELETE FROM private.codes WHERE id=%s", (uid,))
