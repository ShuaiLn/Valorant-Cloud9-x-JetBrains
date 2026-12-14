import secrets

import pytest
from fastapi.testclient import TestClient

from backend.app import app
from backend.auth import digest, encode_password, issue, transaction
from backend.config import settings


def browser():
    assert settings.local
    return TestClient(
        app,
        base_url="https://localhost/api/v1/",
        headers={"Origin": settings.origin},
        client=(secrets.token_hex(6), 5000),
    )


@pytest.fixture
def admin(monkeypatch):
    password = secrets.token_urlsafe()
    monkeypatch.setenv("ADMIN_ACCESS_HASH", encode_password(password))
    c = browser()
    assert c.post("auth/admin", json={"password": password}).status_code == 200
    yield c
    c.post("auth/logout")


def test_admin(admin):
    path = "admin/access-codes"
    data = admin.post(path, json={"label": "Unit test"}).json()
    code = data["code"]
    key = data["id"]
    try:
        assert code not in admin.get(path).text
        assert admin.get("jobs/updates").status_code == 401
        c = browser()
        for _ in range(2):
            assert c.post("auth/access-code", json={"code": code}).status_code == 200
            if not _:
                first = c.cookies["match_room"]
        assert c.cookies["match_room"] != first
        assert c.get(path).status_code == 401
        assert (
            admin.delete(path + "/" + key, headers={"origin": "https://other.example"}).status_code
            == 403
        )
        assert admin.patch(path + "/" + key, json={"label": "Edited", "days": 2}).status_code == 200
        assert admin.delete(path + "/" + key).status_code == 200
        assert c.get("auth/session").status_code == 401
        assert c.post("auth/access-code", json={"code": code}).status_code == 401
    finally:
        with transaction() as db:
            db.execute("DELETE FROM private.codes WHERE id=%s", (key,))


@pytest.mark.parametrize(
    "role,field,minutes",
    [
        ("visitor", "issued", 481),
        ("visitor", "touched", 31),
        ("administrator", "issued", 61),
        ("administrator", "touched", 16),
    ],
)
def test_expiry(admin, role, field, minutes):
    key, code = issue()
    c = browser()
    if role == "visitor":
        c.post("auth/access-code", json={"code": code})
        table, cookie = "sessions", "match_room"
    else:
        c = admin
        table, cookie = "admin_sessions", "match_admin"
    with transaction() as db:
        db.execute(
            f"UPDATE private.{table} SET {field}=now()-%s*interval '1 minute' WHERE digest=%s",
            (minutes, digest(c.cookies[cookie])),
        )
    assert c.get("auth/session").status_code == 401
    with transaction() as db:
        db.execute("DELETE FROM private.codes WHERE id=%s", (key,))


def test_limits(monkeypatch):
    monkeypatch.delenv("ADMIN_ACCESS_HASH", raising=False)
    c = browser()
    key, expired = issue(0)
    assert c.post("auth/access-code", json={"code": expired}).status_code == 401
    with transaction() as db:
        db.execute("DELETE FROM private.codes WHERE id=%s", (key,))
    for path, field in (("access-code", "code"), ("admin", "password")):
        c = browser()
        for i in range(11):
            assert c.post("auth/" + path, json={field: "invalid"}).status_code == (
                401 if i < 10 else 429
            )
