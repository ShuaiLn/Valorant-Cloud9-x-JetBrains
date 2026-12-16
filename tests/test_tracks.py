import orjson
import pytest
from fastapi.testclient import TestClient

from analytics.components import Planner
from analytics.movement import density, select
from analytics.timeline import capture, objective, reduce_round
from backend.app import app
from backend.auth import issue, transaction
from backend.calibration import Basis, fit
from backend.config import settings
from backend.history import directory
from benchmarks.phase3 import REQUEST


def tick(ms, kind="update", x=1, alive=True, cut=None):
    p = {"alive": alive, "position": {"x": x, "y": 1}}
    return [
        1,
        ms * 10**6,
        ms,
        0,
        str(ms),
        "t",
        1000000,
        kind,
        False,
        cut,
        False,
        None,
        orjson.dumps([["a", "t", None, p], ["b", "u", None, p]]).decode(),
    ]


def test_density_comparable_with_extra_samples_and_death():
    basis = Basis("Synthetic", "m", "v", "p", "one")
    m = fit(
        basis,
        [((0, 0), (0.0, 0.0)), ((10, 0), (1.0, 0.0)), ((0, 10), (0.0, 1.0))],
        [((5, 5), (0.5, 0.5))],
    )
    a = [
        tick(0, "round-ended-freezetime"),
        tick(1000, x=6),
        tick(1600, alive=False),
        tick(2500, "team-won-round", alive=False),
    ]
    b = [a[0], tick(200), tick(750), a[1], tick(1200, x=6), *a[2:]]
    result = []
    for data in (a, b):
        rows, part = select(data, "a", transform=m, basis=basis)
        assert part["emptyBins"] == 1
        assert len(part["bins"]) == 2 and part["bins"][-1][1] == 600000000
        assert all(r["phase"] == "Active" for r in rows)
        result.append(part)
    one, two = [density([p]) for p in result]
    assert one["cells"] == two["cells"]
    assert sum(c["fraction"] for c in density(result)["cells"]) == pytest.approx(1)
    assert density([select(b)[1]])["cells"] == []


def test_breaks_and_clock():
    a = [
        tick(0, "round-ended-freezetime"),
        tick(1000),
        tick(1001, alive=False),
        tick(1500),
        tick(6000, cut="Observation gap"),
        tick(6700, cut="Clock reversal"),
    ]
    rows, part = select(a, "a")
    assert not part["valid"] and not part["bins"]
    assert rows[2]["segment"] != rows[1]["segment"] and rows[3]["segment"] != rows[2]["segment"]
    assert all(r["offsetMs"] is None and not r["linked"] for r in rows)


def test_attempts_and_conflicts():
    def record(label, n, who="p"):
        return {"tickNs": str(n * 1000000), "objective": label, "actor": who}

    result = objective(
        [
            record("Planted", 1),
            record("Defuse start", 2),
            record("Defuse stop", 3),
            record("Defuse start", 4),
            record("Defused", 6),
        ]
    )
    assert result["terminal"] == "Defused" and result["rows"][-1]["attempt"] == 2
    assert result["rows"][-1]["elapsedAfterPlantMs"] == 5
    assert all(r["progress"] is None and r["carrierObserved"] is None for r in result["rows"])
    assert objective([record("Defused", 4)])["plantTickNs"] is None
    assert objective([record("Defused", 4), record("Detonated", 5)])["terminal"] is None
    assert objective([record("Pickup", 1), record("Pickup", 1, "q")])["conflict"]


def test_ties_and_assists():
    frames = [
        tick(1, "player-killed-player"),
        tick(2, "player-killed-player"),
        tick(3, "player-assisted-player"),
    ]
    frames[1][1] = frames[0][1]
    obj = {"facts": {}}
    for f in frames:
        capture(
            obj, [1, 0, 0, 0, "g", 1, f[4]], {"type": f[7], "actor": {"id": "a"}, "target": {"id": "b"}}
        )
    k = reduce_round(frames, obj["facts"]["g"]["1"])
    assert k["opening"] is None and k["combat"][-1]["role"] == "Assist"
    assert all(row["damage"] is None for row in k["combat"])


def test_real_parity():
    idx = directory()
    sid = idx.candidates("Cloud9")[0]
    data = Planner(idx).materialize(sid, ["frames", "facts", "kills", "quality", "results"])
    ids = set()
    for g, rounds in data["frames"].items():
        for n, frames in rounds.items():
            k = reduce_round(frames, data["facts"][g].get(n, {}))
            ids.update(r["eventId"] for r in k["combat"] if r["role"] == "Elimination")
            for r in k["spike"]["rows"]:
                assert r["progress"] is None
    assert ids == {v["key"][-1] for v in data["kills"]}


def test_scoped_services():
    uid, code = issue(audience="participant")
    try:
        c = TestClient(app, base_url="https://localhost/api/v1/", headers={"Origin": settings.origin})
        assert c.post("auth/access-code", json={"code": code}).status_code == 200
        for payload in (
            REQUEST,
            {"teams": [directory().resolve("Cloud9")], "modules": ["Results"], "n": 1},
        ):
            sid = c.post("scopes/resolve", json=payload).json()["id"]
            report = c.get(f"analysis/{sid}/quality").json()
            match = report["matchId"]
            game = report["maps"][0]
            q = {
                "team": report["team"],
                "module": report["module"],
                "mapId": game["mapId"],
                "scopeId": sid,
                "limit": 3,
            }
            for mode in ["movement", "heatmaps", "combat", "spike"]:
                params = {**q}
                path = f"matches/{match}/" + mode
                if mode in ("movement", "heatmaps"):
                    params["matchId"] = match
                    path = f"analysis/{sid}/" + mode
                assert c.get(path, params={**params, "team": "invalid"}).status_code == 404
                response = c.get(path, params=params)
                assert response.status_code == 200 and len(response.content) < 512 * 1024
                body = response.json()
                if payload is REQUEST:
                    assert not body["records"] and body["coverage"]["records"] is None
                else:
                    assert body["summary"]
                    if body["nextCursor"]:
                        assert (
                            c.get(
                                path, params={**params, "cursor": body["nextCursor"], "limit": 5}
                            ).status_code
                            == 400
                        )
    finally:
        with transaction() as db:
            db.execute("DELETE FROM private.codes WHERE id=%s", (uid,))
