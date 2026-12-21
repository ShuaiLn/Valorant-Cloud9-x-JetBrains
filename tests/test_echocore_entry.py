"""Local EC-02 checks. No credential or identity is written to test artifacts."""

import secrets
from contextlib import contextmanager

import pytest
from fastapi.testclient import TestClient

from backend import auth
from backend.app import app


def browser():
    assert auth.settings.local and auth.engine.url.host == "127.0.0.1"
    return TestClient(
        app,
        base_url="https://localhost/api/v1/",
        headers={"Origin": auth.settings.origin, "Accept": auth.MEDIA},
        client=(secrets.token_hex(8), 5000),
    )


@contextmanager
def issued(purpose="summary"):
    key, code = auth.issue(audience=purpose)
    try:
        yield key, code
    finally:
        with auth.transaction() as db:
            db.execute("DELETE FROM private.codes WHERE id=%s", (key,))


def user(code):
    client = browser()
    assert client.post("auth/access-code", json={"code": code}).is_success
    return client


@pytest.mark.parametrize("purpose", list(auth.TAGS))
def test_purpose_and_renewal(purpose, monkeypatch):
    with issued(purpose) as (key, code), issued() as (_, other):
        c = user(code)
        session = c.get("auth/session")
        assert "Accept" in session.headers["vary"]
        assert session.headers["content-type"] == auth.MEDIA
        assert session.json()["role"] == "participant" and session.json()["purpose"] == purpose
        assert c.get("admin/access-codes").status_code == 401
        marker = session.json()["binding"]
        c.headers["x-ec-session"] = marker
        first = c.get("device/access").json()
        assert first["enabled"] == (purpose != "summary")
        assert first["audience"] == purpose
        assert first["until"] <= first["cacheUntil"] <= first["cutoff"] <= auth.GRID_END
        assert first["until"] <= session.json()["expires"]
        with monkeypatch.context() as change:
            change.setenv("GRID_DISABLED", "1")
            assert c.get("device/access").json()["material"] is None
        second = user(other)
        second.headers["x-ec-session"] = marker
        assert second.get("jobs/updates").status_code == 401
        assert second.get("device/access").status_code == 401
        with auth.transaction() as db:
            db.execute("UPDATE private.codes SET revoked=true WHERE id=%s", (key,))
        assert c.get("auth/session").status_code == c.get("device/access").status_code == 401


@pytest.mark.parametrize("prefix", ["", "grid1-judge:", "obsolete:"])
def test_retired_session_and_login(prefix):
    with issued() as (key, code):
        c = user(code)
        with auth.transaction() as db:
            db.execute(
                "UPDATE private.codes SET digest=%s WHERE id=%s",
                (prefix + auth.digest(prefix + code, "ACCESS_CODE_PEPPER"), key),
            )
        assert c.get("auth/session").status_code == c.get("jobs/updates").status_code == 401
        assert browser().post("auth/access-code", json={"code": code}).status_code == 401


def test_collision():
    with issued() as (_, code), issued() as (second, _):
        with auth.transaction() as db:
            db.execute(
                "UPDATE private.codes SET digest=%s WHERE id=%s",
                (auth.code_digest(code, "evaluation"), second),
            )
        assert browser().post("auth/access-code", json={"code": code}).status_code == 401


def test_deliberate_reissue(monkeypatch):
    password = secrets.token_urlsafe()
    monkeypatch.setenv("ADMIN_ACCESS_HASH", auth.encode_password(password))
    admin = browser()
    assert admin.post("auth/admin", json={"password": password}).is_success
    assert admin.get("auth/session").json()["role"] == "administrator"
    assert admin.get("device/access").status_code == admin.get("jobs/updates").status_code == 401
    path = "admin/access-codes"
    for obsolete in ("visitor", "judge"):
        assert admin.post(path, json={"label": "Test", "audience": obsolete}).status_code == 422
    with issued() as (key, code):
        old = user(code)
        options = {"label": "Test", "purpose": "evaluation", "replaces": str(key)}
        result = admin.post(path, json=options).json()
        try:
            assert old.get("auth/session").status_code == 401
            assert browser().post("auth/access-code", json={"code": code}).status_code == 401
            assert admin.post(path, json=options).status_code == 409
            assert user(result["code"]).get("auth/session").json()["purpose"] == "evaluation"
        finally:
            with auth.transaction() as db:
                db.execute("DELETE FROM private.codes WHERE id=%s", (result["id"],))
            admin.post("auth/logout")
