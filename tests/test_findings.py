"""Local evidence membership, reader compatibility and isolation."""

from fastapi.testclient import TestClient

from backend.app import app
from backend.auth import issue, transaction
from backend.config import settings
from backend.history import directory


def test_project_findings_ownership_and_source():
    users = [issue(audience="participant") for _ in range(2)]
    try:
        client, other = clients = [
            TestClient(app, base_url="https://localhost/api/v1/", headers={"Origin": settings.origin})
            for _ in users
        ]
        for reader, (_, code) in zip(clients, users, strict=True):
            assert reader.post("auth/access-code", json={"code": code}).status_code == 200
        team = directory().resolve("Cloud9")
        request = {"teams": [team], "modules": ["Results"], "n": 1}
        sid = client.post("scopes/resolve", json=request).json()["id"]
        path = f"analysis/{sid}/finding-inputs"
        assert other.get(path).status_code == 404
        result = client.get(path)
        assert result.status_code == 200 and len(result.content) <= 524288
        manifest = result.json()
        assert manifest["scopeId"] == sid and manifest["final"]
        assert client.get(path).json()["binding"] == manifest["binding"]
        first = manifest["maps"][0]
        for item in manifest["maps"]:
            selected = {row["mapId"] for row in manifest["maps"] if row["sid"] == item["sid"]}
            expected = {game["game_id"] for game in directory().games[item["sid"]]}
            assert item["fullSeries"] is bool(expected and expected == selected)
        assert set(first["members"]) == {team}
        args = dict(first["members"][team], scopeId=sid, mapId=first["mapId"],
                    roundId=first["rounds"][0], limit=1)
        url = "matches/" + first["sid"] + "/replay/windows"
        assert other.get(url, params=args).status_code == 404
        event = client.get(url, params=args).json()
        assert event["sourceVersions"][1] == first["version"]
        assert event["events"][0]["eventId"]
    finally:
        with transaction() as db:
            for uid, _ in users:
                db.execute("DELETE FROM private.codes WHERE id=%s", (uid,))
