"""Only the project scope and evaluation audience may use the GRID workspace."""

import secrets

import pytest
from fastapi.testclient import TestClient

from backend import auth, config
from backend.app import app


def client():
    return TestClient(
        app,
        base_url="https://localhost/api/v1/",
        headers={"Origin": config.settings.origin},
        client=(secrets.token_hex(6), 5000),
    )


@pytest.mark.parametrize("audience", ["judge", "participant", "visitor"])
def test_scoped_issuance(monkeypatch, audience):
    admin, user = client(), client()
    password = secrets.token_urlsafe()
    monkeypatch.setenv("ADMIN_ACCESS_HASH", auth.encode_password(password))
    assert admin.post("auth/admin", json={"password": password}).is_success
    assert admin.get("device/access").status_code == 401
    path = "admin/access-codes"
    body = {"label": "judge"}
    if audience != "visitor":
        body["audience"] = audience
    result = admin.post(path, json=body).json()
    key, code = result["id"], result["code"]
    try:
        assert user.post("auth/access-code", json={"code": code, "audience": "judge"}).status_code == 422
        assert user.post("auth/access-code", json={"code": code}).is_success
        assert user.post(path, json=body).status_code == 401
        assert admin.patch(path + "/" + key, json={"audience": "judge"}).status_code == 422
        assert admin.patch(path + "/" + key, json={"label": "visitor"}).is_success
        item = next(r for r in admin.get(path).json() if r["id"] == key)
        assert item["audience"] == audience and "digest" not in item
        response = user.get("device/access?audience=judge")
        assert "no-store" in response.headers["cache-control"]
        grant = response.json()
        assert grant["audience"] == audience and grant["revision"] == config.GRID_REVISION
        assert grant["enabled"] == bool(grant["material"]) == (audience != "visitor")
        with auth.transaction() as db:
            db.execute(
                "UPDATE private.codes SET expires=now()+interval '30 seconds' WHERE id=%s", (key,)
            )
        short = user.get("device/access").json()
        assert short["until"] == short["cacheUntil"] <= auth.time.time() + 30
        monkeypatch.setattr(auth, "GRID_END", 0)
        assert user.get("device/access").json()["material"] is None
        assert admin.delete(path + "/" + key).is_success
        assert user.get("device/access").status_code == 401
    finally:
        admin.post("auth/logout")
        with auth.transaction() as db:
            db.execute("DELETE FROM private.codes WHERE id=%s", (key,))


def test_training_scope(monkeypatch):
    purpose = "hackathon-predictive-training"
    rev = config.GRID_REVISION
    check = config.training_permitted
    assert config.grid_active(config.GRID_END - 1) and not config.grid_active(config.GRID_END)
    for source in ("starter", "starter_abilities"):
        assert check(source, rev, purpose)
        assert config.POLICY[source][1:6] == (False, False, True, False, False)
        assert not check(source, "main", purpose)
        for other in ("commercial", "external-ai", "export", "judge", "public", "inference"):
            assert not check(source, rev, other)
    for source in ("vct_summary", "open_access", "starter_demo", "unknown"):
        assert not check(source, rev, purpose)
    monkeypatch.setattr(config.settings, "local", False)
    assert not check("starter", rev, purpose)
    monkeypatch.setattr(config.settings, "local", True)
    monkeypatch.setenv("GRID_DISABLED", "1")
    assert not check("starter", rev, purpose)
    with pytest.raises(PermissionError):
        config.require_starter()
