from fastapi.testclient import TestClient

from backend.app import app
from backend.auth import issue, transaction
from backend.config import settings
from backend.history import directory
from benchmarks.phase3 import REQUEST


def test_kill_moments():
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
                "roundId": r["maps"][0]["rounds"][0],
                "team": r["team"],
                "module": r["module"],
                "limit": 5,
            }

            page = client.get(f"matches/{match}/replay/windows", params={**q, "limit": 100}).json()
            q.pop("limit")
            q["matchId"] = match
            assert client.get("kills/missing/snapshot", params=q).status_code == 404
            if payload is REQUEST:
                continue
            k = page["kills"][0]
            path = "kills/" + k["eventId"] + "/snapshot"
            r = client.get(path, params=q)
            assert r.status_code == 200 and len(r.content) < 524288
            body = r.json()
            assert len(body["at"]["event"]["lanes"]) == 10
            assert body["at"]["event"]["eventId"] == k["eventId"]
            assert body["at"]["offsetMs"] == 0
            assert client.get(path, params={**q, "matchId": "wrong"}).status_code == 404
            assert client.get(path, params={**q, "seconds": 6}).status_code == 422
            assert client.get(path, params={**q, "seconds": 15}).status_code == 200
    finally:
        with transaction() as db:
            db.execute("DELETE FROM private.codes WHERE id=%s", (uid,))


def test_tied_and_missing():
    from backend.observations import moment

    def row(i, t, cut=None):
        return {
            "eventId": i,
            "tickNs": str(t),
            "role": "Elimination",
            "session": 1,
            "paused": False,
            "order": "Bounded",
            "break": cut,
            "lanes": {},
        }

    rows = [
        row("a", 0),
        row("b", 1000000000),
        row("c", 1000000000),
        row("d", 1100000000, "Sequence gap"),
    ]
    r = moment(rows, "b", 10)
    assert r["before"]["offsetMs"] == -1000 and r["after"]["offsetMs"] == 0 and r["high"] == 2
    assert moment(rows, "c", 10)["after"] is None
    assert moment(rows, "d", 10)["before"] is None


def test_all_historical_kills():
    from analytics.replay import build, load
    from backend.observations import moment
    from benchmarks.device import reference_input

    idx, sid, _ = reference_input()
    parts, facts, _ = load(idx, "test", sid, idx.rev)
    count = 0
    for gid, games in parts.items():
        for n, frames in games.items():
            rows = build(frames, facts[gid][n])["events"]
            for event in rows:
                if event["role"] != "Elimination":
                    continue
                r = moment(rows, event["eventId"], 10)
                assert len(r["at"]["event"]["lanes"]) == 10
                assert -10000 <= r["lowerMs"] <= 0 <= r["upperMs"] <= 10000
                count += 1
    assert count == 440
