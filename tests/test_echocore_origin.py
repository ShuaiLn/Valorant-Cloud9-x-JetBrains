"""EC-00 scoped login and browser origin regression. Only loopback PostgreSQL is used."""

import secrets
from contextlib import closing

import pytest
from fastapi.testclient import TestClient

from backend import auth, config
from backend.app import app

BRANCH = "https://project-git-celeste-eureka.example.org"
WORKER = "https://protected-worker.example.org"


@pytest.fixture
def preview(monkeypatch):
    assert config.settings.local and config.engine.url.host == "127.0.0.1"
    for name in ("DIRECT_DATABASE_URL", "DATABASE_DIRECT_URL"):
        monkeypatch.delenv(name, raising=False)
    for name in ("SESSION_SECRET", "ACCESS_CODE_PEPPER", "DISPATCH_SIGNING_SECRET"):
        monkeypatch.setenv(name, secrets.token_hex(32))
    monkeypatch.setenv("VERCEL", "1")
    monkeypatch.setenv("VERCEL_ENV", "preview")
    monkeypatch.setenv("APP_ENV", "preview")
    monkeypatch.setenv("APP_BASE_URL", BRANCH)
    monkeypatch.setenv(
        "DATABASE_URL", "postgresql://match_app_preview.example@localhost/test?sslmode=require"
    )
    return config.Settings()


def test_scoped_role_and_tls(preview, monkeypatch):
    assert preview.environment == "preview" and preview.origin == BRANCH
    for invalid in (
        preview.url.replace("match_app_preview", "match_app_production"),
        preview.url.replace("require", "disable"),
    ):
        monkeypatch.setenv("DATABASE_URL", invalid)
        with pytest.raises(RuntimeError):
            config.Settings()


def test_branch_origin_and_session(preview, monkeypatch):
    # Keep the local engine and exercise the same auth dependency as hosted requests.
    owner, code = auth.issue(1, "EC-00 local regression")
    try:
        with closing(
            TestClient(app, base_url=BRANCH + "/api/v1/", client=(secrets.token_hex(8), 5000))
        ) as c:
            monkeypatch.setattr(auth, "settings", preview)
            assert c.get("health").status_code == 200
            assert c.get("auth/session").status_code == 401
            c.headers["Origin"] = BRANCH
            # Reproduce a healthy deployment whose configured origin is the fixed relay.
            with monkeypatch.context() as stale:
                stale.setattr(preview, "origin", WORKER)
                assert c.post("auth/access-code", json={"code": code}).status_code == 403
            assert not c.cookies
            assert c.post("auth/access-code", json={"code": code}).status_code == 200
            assert c.get("auth/session").status_code == 200
            assert c.get("admin/access-codes").status_code == 401
            assert c.post("auth/logout", headers={"Origin": WORKER}).status_code == 403
            assert c.get("auth/session").status_code == 200
            assert c.post("auth/logout").status_code == 200
            assert c.get("auth/session").status_code == 401
    finally:
        with auth.transaction() as db:
            db.execute("DELETE FROM private.codes WHERE id=%s", (owner,))
