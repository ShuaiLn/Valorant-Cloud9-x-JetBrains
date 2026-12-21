"""Compare the authorized compact rail with the corresponding historical frames."""

from backend.history import directory
from backend.app import app
from backend.auth import issue, transaction
from backend.config import settings
from fastapi.testclient import TestClient


def test_spatial_projection_on_historical_window():
    uid, code = issue(audience="participant")
    try:
        client = TestClient(
            app, base_url="https://localhost/api/v1/", headers={"Origin": settings.origin}
        )
        assert client.post("auth/access-code", json={"code": code}).status_code == 200
        payload = {"teams": [directory().resolve("Cloud9")], "modules": ["Results"], "n": 1}
        sid = client.post("scopes/resolve", json=payload).json()["id"]
        report = client.get(f"analysis/{sid}/quality").json()
        path = f"matches/{report['matchId']}/replay/windows"
        game = report["maps"][0]
        params = dict(scopeId=sid, team=report["team"], module=report["module"],
                      mapId=game["mapId"], roundId=game["rounds"][0], limit=10)
        params.update(timeline=True, spatial=True)
        assert client.get(path, params={**params, "mapId": "wrong"}).status_code == 404
        seen = count = 0
        while True:
            response = client.get(path, params=params)
            assert response.status_code == 200 and len(response.content) <= 524288
            page = response.json()
            assert page["start"] == count
            full = client.get(path, params={**params, "timeline": False}).json()
            assert full["mask"] == page["mask"]
            for mark, row in zip(page["events"], full["events"], strict=True):
                count += 1
                assert mark["eventId"] == row["eventId"] and mark["tickNs"] == row["tickNs"]
                assert mark["lifeSupport"] == row["lifeSupport"]
                assert set(mark["samples"]) == set(row["lanes"])
                for pid, lane in row["lanes"].items():
                    expected = {k: v for k, v in lane.items() if v and
                                (k == "side" or (k in ("position", "currentHealth", "alive", "possession")
                                                 and v[2] == "Exact"))}
                    assert mark["samples"][pid] == expected
                    seen += int("position" in expected)
            if not page["nextCursor"]:
                break
            params["cursor"] = page["nextCursor"]
        assert count == page["total"] and seen > 0
    finally:
        with transaction() as db:
            db.execute("DELETE FROM private.codes WHERE id=%s", (uid,))
