import time
from uuid import uuid4

import orjson
import pytest
from fastapi import HTTPException
from fastapi.testclient import TestClient

from analytics.components import Planner
from analytics.frames import change, events, inspect, native
from analytics.stream import Interrupted, extract
from backend import calibration as c
from backend.app import app
from backend.auth import issue, transaction
from backend.config import settings
from backend.history import directory
from backend.observations import offset, token
from benchmarks.phase3 import REQUEST


def test_landmarks_and_wrong_plane():
    basis = c.Basis("Synthetic", "a", "v", "1", "main")
    controls = [((0, 0), (0.2, 0.3)), ((1, 0), (0.6, 0.3)), ((0, 1), (0.2, 0.7))]
    hold = [((1, 1), (0.6, 0.7))]
    model = c.fit(basis, controls, hold)
    assert model.inverse(model.project((0.5, 0.5), basis)) == pytest.approx((0.5, 0.5))
    assert model.project((0, 1), c.Basis("Synthetic", "a", "v", "2", "main")) is None
    for p in [(100, 0), (True, 1), (float("nan"), 0)]:
        assert model.project(p, basis) is None
    for bad in [[], [controls[0]], [((1, 1), (0.5, 0.6))]]:
        with pytest.raises(ValueError):
            c.fit(basis, controls, bad)
    with pytest.raises(ValueError):
        c.fit(basis, controls, hold, -1)
    with pytest.raises(ValueError):
        c.fit(basis, controls[:2] + [((2, 0), (0.5, 0.5))], hold)


def test_bounds_and_orientation(monkeypatch):
    monkeypatch.setattr(
        c,
        "catalog",
        lambda: (
            "1.02.03",
            [
                {
                    "displayName": "A",
                    "uuid": "a",
                    "xMultiplier": 0.1,
                    "yMultiplier": -0.1,
                    "xScalarToAdd": 0.5,
                    "yScalarToAdd": 0.5,
                    "callouts": [
                        {"location": {"x": x, "y": y}, "regionName": "Synthetic"}
                        for x, y in [(0, 0), (0, 1), (1, 0), (1, 1), (2, 2), (1, 2)]
                    ],
                }
            ],
        ),
    )
    record = c.describe("A", "1.01", "Synthetic", True)
    assert not record["overlay"] and record["holdouts"] == 2 and record["catalogPatch"] == "1.02"
    assert record["landmarks"][1]["point"] == pytest.approx((0.6, 0.5))


def frame(i, patch, ns=None, full=False, cut=None):
    return [
        1,
        ns if ns is not None else i * 1000000000,
        i,
        0,
        str(i),
        "raw",
        1,
        "test",
        full,
        cut,
        False,
        None,
        orjson.dumps([["p", "t", "a", patch]]).decode(),
    ]


def test_clocks_and_validity():
    a, b = native("2026-01-01T01:00:00.000000001+01:00")
    assert a - native("2026-01-01T00:00:00Z")[0] == b == 1
    with pytest.raises(ValueError):
        native("2026-01-01T01:00:00.1234567890Z")
    data = [
        frame(
            0,
            {"alive": True, "currentArmor": 0, "currentHealth": 99, "position": {"x": 1, "y": 2}},
            full=True,
        ),
        frame(1, {"currentHealth": None}),
        frame(2, {}),
        frame(4, {}),
        frame(5, {}, cut="Sequence gap"),
    ]

    def lane(n):
        return inspect(data, n)[0]["fields"]

    assert lane(1)["currentHealth"]["value"] is None
    assert lane(1)["currentArmor"]["value"] == 0 and lane(1)["position"]["offsetMs"] == -1000
    assert lane(2)["position"]["status"] == "Faded" and lane(3)["position"]["value"] is None
    assert "position" not in lane(4)
    rev = [frame(0, {}, 4), frame(1, {}, 2, cut="Clock reversal"), frame(2, {}, 4)]
    assert [e["causalIndex"] for e in events(rev)] == [1, 0, 2]
    assert events(rev)[0]["order"] == "Conflicting"


def test_delete_reset_and_revival():
    data = [
        frame(
            0, {"alive": True, "inventory": {"items": [{"id": "i", "quantity": 1}]}, "currentArmor": 10}
        ),
        frame(1, {"inventory": {"items": [{"id": "i", "quantity": 0}]}, "alive": False}),
        frame(2, {"alive": True}),
        frame(3, {}, full=True),
        frame(4, {"deleted": True}),
    ]
    assert inspect(data, 1)[0]["fields"]["inventory"]["value"] == {}
    assert inspect(data, 2)[0]["fields"]["life"]["value"] == 2
    assert "currentArmor" not in inspect(data, 2)[0]["fields"]
    assert "alive" not in inspect(data, 3)[0]["fields"]
    assert not inspect(data, 4)
    p = ["a", "t", "attacker", {}]
    state = {}
    counts = change(state, {}, [p, p, [None, None, None, {}]], 0, False)
    assert counts["missingIdentity"] == counts["conflicts"] == 1 and not state


def test_cursor():
    value = token("a", 2, int(time.time()) + 120)
    assert offset("a", value) == 2 and "=" not in value
    for scope, cursor in (("a", "?"), ("b", value), ("a", token("a", 1, 0))):
        with pytest.raises(HTTPException):
            offset(scope, cursor)


def test_real_resume_and_legacy(tmp_path):
    idx = directory()
    sid = idx.candidates("Cloud9")[0]
    mods = ["quality", "results", "frames", "kills"]
    cp = tmp_path / "frames.cp"
    with pytest.raises(Interrupted):
        extract(idx, sid, mods, cp, interrupt=75)
    a = extract(idx, sid, mods, cp)
    b = Planner(idx).materialize(sid, mods)
    assert not cp.exists() and all(a[k] == b[k] for k in mods)
    all_frames = [f for series in b["frames"].values() for frames in series.values() for f in frames]
    assert sum("killed-player" in f[7] for f in all_frames) == len(b["kills"])
    assert {f[8] for f in all_frames} == {True, False}


def test_real_scoped_pages_and_denial():
    users = [issue(audience="participant") for _ in range(2)]
    client, other = [
        TestClient(app, base_url="https://localhost/api/v1/", headers={"Origin": settings.origin})
        for _ in users
    ]
    try:
        assert client.get("matches/x/observations").status_code == 401
        for c1, (_, code) in zip([client, other], users, strict=True):
            assert c1.post("auth/access-code", json={"code": code}).status_code == 200
        for payload in (
            REQUEST,
            {"teams": [directory().resolve("Cloud9")], "modules": ["Results"], "n": 1},
        ):
            sid = client.post("scopes/resolve", json=payload).json()["id"]
            report = client.get(f"analysis/{sid}/quality").json()
            match = report["matchId"]
            gid = report["maps"][0]["mapId"]
            params = {"scopeId": sid, "module": report["module"], "team": report["team"]}
            path = f"maps/{gid}/calibration"
            assert client.get(path, params=dict(params, matchId=match, patch="0.00")).status_code == 409
            assert not client.get(path, params=dict(params, matchId=match)).json()["overlay"]
            url = f"matches/{match}/observations"
            params.update(mapId=gid, limit=2)
            assert client.get(url, params=dict(params, scopeId=uuid4())).status_code == 404
            assert other.get(url, params=params).status_code == 404
            first = client.get(url, params=params).json()
            assert len(first["events"]) == 2 and first["nextCursor"]
            more = dict(params, cursor=first["nextCursor"])
            assert client.get(url, params=dict(more, limit=1)).status_code == 400
            next_page = client.get(url, params=more).json()
            assert first["events"][-1] != next_page["events"][0]
            if payload is REQUEST:
                assert all(e["time"] is None for e in first["events"])
                continue
            event_id = first["events"][0]["eventId"]
            r = client.get(url, params=dict(params, eventId=event_id))
            assert len(r.content) < 512 * 1024
            assert len(r.json()["detail"]["at"]["lanes"]) == 10
    finally:
        with transaction() as db:
            for uid, _ in users:
                db.execute("DELETE FROM private.codes WHERE id=%s", (uid,))
