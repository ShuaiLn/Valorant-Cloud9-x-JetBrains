"""Exercise Production configuration with synthetic credentials and the local test database."""

import secrets
import subprocess
import sys

import pytest
from fastapi.testclient import TestClient

from backend import auth, config
from backend.app import app

PRODUCTION = "https://app.example.org"
PREVIEW = "https://protected.example.org"
DATABASE = "postgresql://match_app.example@localhost/test?sslmode=require"


@pytest.fixture
def production(monkeypatch):
    assert config.settings.local
    for key, value in {
        "VERCEL": "1",
        "VERCEL_ENV": "production",
        "VERCEL_PROJECT_PRODUCTION_URL": "app.example.org",
        "APP_ENV": "production",
        "APP_BASE_URL": PREVIEW,
        "DATABASE_URL": DATABASE,
    }.items():
        monkeypatch.setenv(key, value)
    for name in ("SESSION_SECRET", "ACCESS_CODE_PEPPER", "DISPATCH_SIGNING_SECRET"):
        monkeypatch.setenv(name, secrets.token_hex(32))
    for name in ("DIRECT_DATABASE_URL", "DATABASE_DIRECT_URL", "ADMIN_ACCESS_HASH"):
        monkeypatch.delenv(name, raising=False)
    return config.Settings()


def test_production_startup(production):
    assert production.production and not production.local
    assert production.origin == PRODUCTION
    # Import the actual function in a fresh process. No lifespan or external connections.
    subprocess.run(
        [
            sys.executable,
            "-B",
            "-c",
            """
from api.index import app
from fastapi.testclient import TestClient
client = TestClient(app)
assert client.get('/api/v1/auth/session').status_code == 401
assert client.post('/api/v1/auth/admin', json={}).status_code == 422
assert client.post('/api/v1/internal/preview/measure').status_code == 404
""",
        ],
        check=True,
    )


@pytest.mark.parametrize(
    "key,value",
    [
        ("VERCEL", ""),
        ("VERCEL_ENV", "preview"),
        ("APP_ENV", "preview"),
        ("APP_ENV", "local"),
        ("VERCEL_PROJECT_PRODUCTION_URL", ""),
        ("VERCEL_PROJECT_PRODUCTION_URL", "app.example.org/path"),
        ("VERCEL_PROJECT_PRODUCTION_URL", "user@app.example.org"),
        ("VERCEL_PROJECT_PRODUCTION_URL", "*.example.org"),
        ("DATABASE_URL", DATABASE.split("?")[0]),
        ("DATABASE_URL", DATABASE.replace("match_app", "postgres")),
        ("DIRECT_DATABASE_URL", DATABASE),
        ("DATABASE_DIRECT_URL", DATABASE),
        ("SESSION_SECRET", ""),
        ("ACCESS_CODE_PEPPER", ""),
        ("DISPATCH_SIGNING_SECRET", ""),
    ],
)
def test_production_rejects_unsafe_settings(production, monkeypatch, key, value):
    monkeypatch.setenv(key, value)
    with pytest.raises(RuntimeError):
        config.Settings()


@pytest.mark.parametrize("host", ["protected.example.org", "branch.vercel.app", "build.vercel.app"])
def test_preview_sign_in(production, monkeypatch, host):
    monkeypatch.setenv("APP_ENV", "preview")
    monkeypatch.setenv("VERCEL_ENV", "preview")
    monkeypatch.setenv("VERCEL_GIT_COMMIT_REF", "celeste-eureka")
    monkeypatch.setenv("VERCEL_BRANCH_URL", "branch.vercel.app")
    monkeypatch.setenv("VERCEL_URL", "build.vercel.app")
    preview = config.Settings()
    assert preview.origin == PREVIEW
    monkeypatch.setattr(auth, "settings", preview)
    password = secrets.token_urlsafe()
    monkeypatch.setenv("ADMIN_ACCESS_HASH", auth.encode_password(password))
    owner, code = auth.issue(audience="participant")
    try:
        for route, body in (("admin", {"password": password}), ("access-code", {"code": code})):
            client = TestClient(
                app, base_url=f"https://{host}/api/v1/", client=(secrets.token_hex(8), 5000),
                headers={"Accept": auth.MEDIA, "X-Forwarded-Proto": "https", "X-Forwarded-Host": host},
            )
            path = "auth/" + route
            for origin in (None, "null", PRODUCTION, "https://other.vercel.app"):
                headers = {"Origin": origin} if origin else {}
                assert client.post(path, json=body, headers=headers).status_code == 403
            client.headers["Origin"] = "https://" + host
            wrong = {"Host": "branch.vercel.app" if host == "build.vercel.app" else "build.vercel.app"}
            assert client.post(path, json=body, headers=wrong).status_code == 403
            assert client.post(path, json=body).status_code == 200
            assert client.get("auth/session").status_code == 200
            assert client.post("auth/logout").status_code == 200
    finally:
        with auth.transaction() as db:
            db.execute("DELETE FROM private.codes WHERE id=%s", (owner,))


def test_production_admin_session(production, monkeypatch):
    # Swap only the auth settings. The connection pool stays on loopback.
    monkeypatch.setattr(auth, "settings", production)
    password = secrets.token_urlsafe()
    body = {"password": password}
    client = TestClient(app, base_url=PRODUCTION + "/api/v1/", client=(secrets.token_hex(8), 5000))
    for headers in ({}, {"Origin": PREVIEW}, {"Origin": PREVIEW, "X-Forwarded-Host": "app.example.org"}):
        assert client.post("auth/admin", json=body, headers=headers).status_code == 403
    client.headers["Origin"] = PRODUCTION
    assert client.post("auth/admin", json=body).status_code == 401
    monkeypatch.setenv("ADMIN_ACCESS_HASH", "malformed")
    assert client.post("auth/admin", json=body).status_code == 401
    monkeypatch.setenv("ADMIN_ACCESS_HASH", auth.encode_password(password))
    assert client.post("auth/admin", json={"password": "invalid"}).status_code == 401
    assert not client.cookies
    response = client.post("auth/admin", json=body)
    assert response.status_code == 200
    try:
        assert response.headers["cache-control"] == "no-store"
        flags = set(response.headers["set-cookie"].lower().split("; ")[1:])
        assert flags == {"httponly", "secure", "samesite=strict", "max-age=3600", "path=/"}
        assert client.get("auth/session").json() == {
            "authenticated": True,
            "role": "administrator",
            "idle": 900,
            "local": False,
        }
        assert client.get("device/access").status_code == 401
        with monkeypatch.context() as other:
            other.setenv("VERCEL_ENV", "preview")
            other.setenv("APP_ENV", "preview")
            preview = config.Settings()
            assert preview.origin == PREVIEW
            other.setattr(auth, "settings", preview)
            assert client.get("auth/session").status_code == 401
        assert client.get("auth/session").status_code == 200
    finally:
        assert client.post("auth/logout").status_code == 200
    assert auth.ADMIN not in client.cookies
    assert client.get("auth/session").status_code == 401


@pytest.mark.parametrize("audience", ["visitor", "judge", "participant"])
def test_existing_code_permissions(production, monkeypatch, audience):
    owner, code = auth.issue(audience=audience)
    try:
        monkeypatch.setattr(auth, "settings", production)
        client = TestClient(
            app,
            base_url=PRODUCTION + "/api/v1/",
            headers={"Origin": PRODUCTION},
            client=(secrets.token_hex(8), 5000),
        )
        assert client.post("auth/access-code", json={"code": code}).status_code == 200
        assert client.get("admin/access-codes").status_code == 401
        assert client.get("device/access").json()["audience"] == audience
        assert client.post("auth/logout").status_code == 200
    finally:
        with auth.transaction() as db:
            db.execute("DELETE FROM private.codes WHERE id=%s", (owner,))
