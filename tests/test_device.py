from fastapi.testclient import TestClient

from backend.app import app
from backend.auth import issue, transaction
from backend.config import settings


def test_workspace_access_and_cutoff(monkeypatch):
    owners = []
    try:
        keys = set()
        for _ in range(2):
            uid, code = issue(audience="participant")
            owners.append(uid)
            client = TestClient(
                app, base_url="https://localhost/api/v1/", headers={"Origin": settings.origin}
            )
            assert client.get("device/access").status_code == 401
            assert client.post("auth/access-code", json={"code": code}).status_code == 200
            a = client.get("device/access")
            assert a.status_code == 200 and "no-store" in a.headers["cache-control"]
            grant = a.json()
            assert grant["enabled"] and grant["until"] <= grant["cacheUntil"] <= 1801695600
            assert len(grant["material"]) == 64 and grant["material"] != grant["namespace"]
            keys.add(grant["material"])
            assert client.post("device/access", json={}).status_code == 405
        assert len(keys) == 2
        monkeypatch.setenv("GRID_DISABLED", "1")
        revoked = client.get("device/access").json()
        assert not revoked["enabled"] and revoked["material"] is None
        assert revoked["namespace"] == grant["namespace"]
    finally:
        with transaction() as db:
            for uid in owners:
                db.execute("DELETE FROM private.codes WHERE id=%s", (uid,))
