from fastapi.testclient import TestClient

from analytics.deaths import assess, patterns
from backend.app import app
from backend.auth import issue, transaction
from backend.config import settings
from backend.history import directory
from benchmarks.phase3 import REQUEST


def test_scoped_deaths():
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

            event = k["eventId"]
            analysis = client.get(f"deaths/{event}/analysis", params=q)
            assert analysis.status_code == 200 and analysis.json()["target"] == k["target"]
            pattern = "players/" + k["target"] + "/death-patterns"
            report = client.get(pattern, params=q)
            assert report.status_code == 200 and report.json()["series"] == 1
            assert not any(g["recurring"] for g in report.json()["patterns"])
            assert client.get(pattern, params={**q, "mapId": "unknown"}).status_code == 404
            assert client.get("deaths/wrong/analysis", params=q).status_code == 404
    finally:
        with transaction() as db:
            db.execute("DELETE FROM private.codes WHERE id=%s", (uid,))


def frame(i, actor=None, target=None, role=None, cut=None):
    return {
        "eventId": str(i),
        "type": "example",
        "tickNs": str(i * 1000000),
        "action": {"actor": actor, "target": target, "damage": 20},
        "session": 1,
        "role": role,
        "lanes": {},
        "break": cut,
        "order": "Verified",
    }


def test_trade_direction_and_incomplete():
    people = [{"id": k, "teamId": v} for k, v in zip("abcd", "1221", strict=True)]
    kill = frame(0, "a", "b", "Elimination")
    attempt = frame(1000, "c", "a", "Damage")
    prior = [
        frame(-2000, "d", "b", "Damage"),
        frame(-1000, "a", "b", "Damage"),
        kill,
        attempt,
        frame(3000),
    ]
    converted = assess([*prior, frame(5000, "c", "a", "Elimination")], 2, people)
    assert (
        converted["trade"] == "Actual trade"
        and len(converted["damage"]) == 2
        and len(converted["attempts"]) == 1
    )
    assert converted["own"] is None and converted["isolated"] is None and converted["potential"] is None
    assert assess(prior, 2, people)["trade"] == "Unknown"
    assert (
        assess([*prior, frame(5001, "c", "a", "Elimination")], 2, people)["trade"]
        == "Unsuccessful attempt"
    )
    assert (
        assess([*prior, frame(4000, "c", "a", "Elimination", "Sequence gap")], 2, people)["trade"]
        == "Unknown"
    )
    assert assess([kill, frame(0, "c", "a", "Elimination")], 0, people)["trade"] == "Unknown"
    assert (
        assess([kill, frame(2500, "c", "d", "Damage"), frame(5000)], 0, people)["trade"]
        == "No observed trade"
    )


def test_recurrence_requires_independent_rounds():
    base = {
        "team": "a",
        "player": "b",
        "agent": "c",
        "map": "d",
        "patch": "e",
        "side": "attack",
        "eventId": "k",
        "mapId": "m",
        "observed": True,
        "trade": "Actual trade",
        "won": True,
    }
    sample = [dict(base, sid="1", round=i) for i in range(3)]
    assert not patterns(sample)["patterns"][0]["recurring"]
    second = dict(base, sid="2", round=1)
    assert not patterns([*sample[:1], second, second])["patterns"][0]["recurring"]
    data = patterns(
        [
            *sample,
            second,
            dict(second, round=2, observed=False),
            dict(second, round=3, trade="Unknown"),
            dict(second, round=4, eventId=None, trade=None),
        ]
    )
    group = next(g for g in data["patterns"] if g["tag"] == "Actual trade")
    assert group["eligible"] == 5 and group["count"] == 4 and group["series"] == 2 and group["recurring"]
    assert data["excluded"] == 1 and group["excluded"] == 1 and len(group["other"]) == 1
    assert not any(
        g["recurring"] for g in patterns([*sample, dict(second, patch="different")])["patterns"]
    )


def test_independent_historical_trades():
    from analytics.deaths import opportunity
    from analytics.replay import build, load, roster
    from benchmarks.device import reference_input

    idx, sid, _ = reference_input()
    opportunities = []
    tally = 0
    for match in idx.candidates("Cloud9")[:2]:
        parts, actions, _ = load(idx, "test", match, idx.rev)
        for g in idx.games[match]:
            gid = g["game_id"]
            people = roster(idx, match, gid)
            for n, frames in parts[gid].items():
                rows = build(frames, actions[gid][n])["events"]
                for p in people:
                    opportunities.append(opportunity(rows, people, p, match, g, n))
                if match != sid:
                    continue
                for j, e in enumerate(rows):
                    if e["role"] != "Elimination":
                        continue
                    d = assess(rows, j, people)
                    assert d["potential"] is None and d["isolated"] is None
                    if d["converted"]:
                        later = rows[d["converted"]["index"]]
                        assert later["role"] == "Elimination" and later["action"]["target"] == d["actor"]
                        assert 0 < int(later["tickNs"]) - int(e["tickNs"]) <= 5000000000
                    tally += 1
    assert tally == 440
    assert any(
        p["recurring"]
        for pid in {o["player"] for o in opportunities}
        for p in patterns([o for o in opportunities if o["player"] == pid])["patterns"]
    )
