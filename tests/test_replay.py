from fastapi.testclient import TestClient

from backend.app import app
from backend.auth import issue, transaction
from backend.config import settings
from backend.history import directory
from benchmarks.phase3 import REQUEST


def test_replay_cursor_and_exact_observations():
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

            path = f"matches/{match}/replay/windows"
            assert client.get(path, params={**q, "limit": 101}).status_code == 422
            assert client.get(path, params={**q, "mapId": "wrong"}).status_code == 404
            first = client.get(path, params=q)
            assert len(first.content) <= 524288 and first.status_code == 200
            body = first.json()
            if payload is REQUEST:
                assert body["total"] is None and not body["participants"] and not body["events"]
                assert client.get(path, params={**q, "start": 1}).status_code == 404
                continue
            assert len(body["participants"]) == 10
            cursor = body["nextCursor"]
            assert cursor
            projected = client.get(path, params={**q, "cursor": cursor, "timeline": True})
            detailed = client.get(path, params={**q, "cursor": cursor})
            assert projected.status_code == detailed.status_code == 200
            assert projected.json()["start"] == detailed.json()["start"] == 5
            assert len(projected.content) < len(detailed.content) <= 524288
            for mark, event in zip(projected.json()["events"], detailed.json()["events"], strict=True):
                assert "lanes" not in mark
                assert {"eventId", "tickNs", "ordinal", "action", "type"} <= mark.keys()
                assert mark.pop("positions") == [
                    pid
                    for pid, lane in event["lanes"].items()
                    if lane.get("position") and lane["position"][2] == "Exact"
                ]
                assert all(event[key] == value for key, value in mark.items())
            for override in ({"limit": 4}, {"cursor": cursor + "x"}):
                assert client.get(path, params={**q, "cursor": cursor, **override}).status_code == 400
            assert client.get(path, params={**q, "cursor": cursor, "start": 5}).status_code == 422
            first_next = client.get(path, params={**q, "cursor": cursor}).json()
            assert first_next["events"] == client.get(path, params={**q, "start": 5}).json()["events"]
            e = first_next["events"][0]
            assert e == client.get(path, params={**q, "eventId": e["eventId"]}).json()["events"][0]
            at = client.get(
                f"matches/{match}/observations", params={**q, "eventId": e["eventId"]}
            ).json()["detail"]["at"]
            for lane in at["lanes"]:
                for label in ("alive", "position", "currentHealth", "currentArmor"):
                    field = lane["fields"].get(label)
                    value = e["lanes"][lane["id"]][label]
                    if not field or field["status"] == "Unknown":
                        assert value is None
                    else:
                        assert value[:3] == [field["value"], field["offsetMs"], field["status"]]
            assert client.get(path, params={**q, "start": body["total"]}).status_code == 404
    finally:
        with transaction() as db:
            db.execute("DELETE FROM private.codes WHERE id=%s", (uid,))


def test_boundaries():
    import orjson

    from analytics.replay import build

    def frame(n, tick, payload, cut=None):
        return [
            0,
            tick,
            n,
            0,
            str(n),
            "raw",
            1,
            "example",
            False,
            cut,
            False,
            None,
            orjson.dumps(payload),
        ]

    rows = [
        frame(0, 1, [["p", "t", None, {"alive": True, "position": {"x": 0, "y": 0}}]]),
        frame(1, 1, []),
        frame(2, 3000000002, []),
        frame(3, 3000000003, [], "Sequence gap"),
    ]
    data = build(rows, None)
    a, b, c, d = data["events"]
    assert a["lanes"]["p"]["position"][2] == "Exact"
    assert b["lanes"]["p"]["position"][2] == "Coincident"
    assert not c["lanes"]["p"]["position"] and not d["lanes"]
    assert not data["hasFacts"] and all(not e["lastSpikeEvent"] for e in data["events"])


def test_dense_window():
    from uuid import uuid4

    import orjson

    from backend.observations import Replay, replay_page

    rows = [{"eventId": str(i), "payload": "a" * 12000} for i in range(195)]
    q = Replay(scopeId=uuid4(), module="Results", team="team", mapId="m", roundId=1)
    found = []
    while True:
        result = replay_page(
            {"events": [], "nextCursor": None},
            {"events": rows, "bounds": None, "hasFacts": True},
            q,
            "test-only",
        )
        assert len(orjson.dumps(result)) <= 524288
        assert len(result["events"]) < 100
        found.extend(result["events"])
        if not result["nextCursor"]:
            break
        q.cursor = result["nextCursor"]
    assert found == rows


def test_preview_frontend_imports_are_in_the_allowlist():
    import re

    from scripts.package import sources

    files = set(sources())
    for path in files:
        if path.suffix not in (".ts", ".tsx"):
            continue
        for rel in re.findall(
            r'(?:from|import)\s+["\'](\./[^"\']+)["\']', path.read_text(encoding="utf8")
        ):
            component = path.parent / rel
            assert component in files or any(
                component.with_suffix(ext) in files for ext in (".ts", ".tsx")
            ), component


def test_replay_projection_requires_identical_membership_and_binding(monkeypatch):
    from analytics import replay

    active = ({"m": {"1": [1]}}, {}, ())
    cache = {"value": active, "size": 0, "expires": float("inf")}
    calls = []
    monkeypatch.setattr(replay, "_cache", cache)

    def build(rows, facts, *, framing):
        assert framing
        calls.append(1)
        return {"events": [len(calls)]}

    monkeypatch.setattr(replay, "build", build)
    same = ("scope", "team", "Results", "mask")
    first = replay.project_round(active, "m", "1", same)
    assert replay.project_round(active, "m", "1", same) is first
    assert replay.project_round(active, "m", "1", (*same, "change")) is not first
    cache["expires"] = 0
    assert replay.project_round(active, "m", "1", (*same, "change"))["events"] == [3]
    cache["expires"] = float("inf")
    assert replay.project_round((*active,), "m", "1", (*same, "change"))["events"] == [4]
    cache["size"] = replay.LIMIT
    replay.project_round(active, "m", "1", same)
    assert "projection" not in cache
