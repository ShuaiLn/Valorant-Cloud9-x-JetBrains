from fastapi.testclient import TestClient

from analytics.components import Planner
from analytics.profiles import collect, context, operator, project, utility
from backend.app import app
from backend.auth import issue, transaction
from backend.config import settings
from backend.history import directory
from benchmarks.phase3 import REQUEST


def test_point_evidence():
    def sample(pid, n):
        return {
            "kind": "Possession",
            "player": pid,
            "agent": "x",
            "actor": pid,
            "team": "left",
            "side": None,
            "roundId": n,
            "phase": "Unknown",
            "won": None,
        }

    data = operator([sample("a", 1), sample("b", 1), sample("a", 3)], {("left", 1), ("left", 2)})
    assert data["teams"][0]["share"] == 0.5 and data["teams"][0]["uncovered"] == 1
    assert all(r["durationMs"] is None and not r["useEvents"] for r in data["participants"])
    assert "Transfer" not in data["actions"]
    a = {"gear": {}}
    for action in (
        "player-transferred-item",
        "player-pickedUp-item",
        "player-sold-item",
        "player-purchased-item",
    ):
        collect(
            a,
            [0, 0, 0, 0, "g", 1, action],
            {"type": action, "actor": {"id": "a"}, "target": {"state": {"name": "Operator"}}},
        )
    assert {e["kind"] for e in a["gear"]["g"]["1"].values()} == {
        "Transfer",
        "Pickup",
        "Sale",
        "Purchase",
    }


def test_kit_and_landing():
    idx = directory()
    sid = idx.candidates("Cloud9")[0]
    d = Planner(idx).materialize(sid, ["utility", "gear", "quality", "frames", "results", "facts"])
    total = 0
    for gid, parts in d["frames"].items():
        args = parts, d["facts"][gid], d["gear"][gid]
        people = context(idx, sid, gid)
        casts = [r for r in d["utility"] if r[0][4] == gid]
        rows, items, kit, _, _ = project(*args, casts, people)
        grids = utility(rows, kit)["grids"]
        assert grids[-1]["cells"] == [] and grids[-1]["missing"] == len(rows)
        assert sum(c["n"] for c in grids[0]["cells"]) == grids[0]["sample"]
        assert len(rows) == len(casts)
        assert all(
            0 <= r["roundShare"] <= 1
            for r in utility(rows, kit)["groups"]
            if r["roundShare"] is not None
        )
        total += len(rows)
        assert not any(r["landing"] or r["castOrigin"] for r in rows)
        assert all(r["active"] is None for r in items if r["kind"] == "Possession")
        assert all(r["castsPerKitRound"] is None for r in utility(rows, set())["groups"])
        unmatched = project(*args, [], people)[0]
        assert len(unmatched) == len(casts) and not any(r["matched"] for r in unmatched)
        if casts:
            repeated = project(*args, casts + casts, people)[0]
            assert len(repeated) == len(rows) and not any(r["matched"] for r in repeated)
    assert total > 0


def test_private_and_summary_profiles():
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
            for mode in ("utility", "operator", "equipment"):
                path = f"analysis/{sid}/" + mode if mode != "equipment" else f"matches/{match}/equipment"
                result = client.get(path, params=q)
                assert result.status_code == 200 and len(result.content) < 512 * 1024
                assert client.get(path, params={**q, "matchId": "wrong"}).status_code == 404
                body = result.json()
                if payload is REQUEST:
                    assert body["summary"] is None and body["count"] is None
                elif mode == "utility":
                    assert body["summary"]["casts"] > 0 and body["summary"]["placements"] == 0
                    assert (
                        client.get(
                            path, params={**q, "cursor": body["nextCursor"], "limit": 1}
                        ).status_code
                        == 400
                    )
                else:
                    assert body["summary"]["selectionDurationMs"] is None
    finally:
        with transaction() as db:
            db.execute("DELETE FROM private.codes WHERE id=%s", (uid,))
