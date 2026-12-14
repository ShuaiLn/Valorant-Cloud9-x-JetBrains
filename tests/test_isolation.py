import logging
import secrets

import httpx
import pytest
from fastapi.testclient import TestClient

from backend.app import app
from backend.auth import issue, transaction
from backend.config import engine, settings
from backend.credentials import credential
from backend.providers import Grid, Unavailable, status


def test_provider_isolation(monkeypatch, caplog, tmp_path):
    canary = secrets.token_hex(20)
    monkeypatch.setenv("GRID_API_KEY", canary)
    monkeypatch.setenv("CITO_API_KEY", "invalid\nsetting")
    assert credential("CITO_API_KEY") is None
    monkeypatch.setattr(settings, "root", tmp_path)
    (tmp_path / "metadata").mkdir()

    def handler(request):
        assert canary not in str(request.url)
        return httpx.Response(200, json={"data": canary})

    with caplog.at_level(logging.INFO):
        logging.getLogger("match_room").error("Invalid %s", canary)
        with monkeypatch.context() as m:
            m.setattr("backend.providers.reserve", lambda _: None)
            m.setattr("backend.providers.report", lambda *a, **kw: None)
            with pytest.raises(Unavailable) as err:
                list(Grid(httpx.MockTransport(handler)).recent())
        assert canary not in str(err.value) + str(status()) + caplog.text
    with transaction() as db:
        assert canary not in str(db.execute("SELECT * FROM private.data_sources").fetchall())
    assert not list(tmp_path.rglob("*.provider"))


def test_runtime_boundaries():
    owner, code = issue()
    try:
        with transaction(owner) as db:
            for table in ("codes", "admin_sessions", "failures", "usage", "dispatches", "results"):
                assert not db.execute(f"SELECT 1 FROM private.{table}").fetchone()
        with engine.connect() as conn:
            assert conn.exec_driver_sql(
                "SELECT NOT rolsuper AND NOT rolbypassrls FROM pg_roles WHERE rolname=current_user"
            ).scalar()
            assert not conn.exec_driver_sql("SELECT current_setting('match.owner',true)").scalar()
        c = TestClient(app, base_url="https://localhost", headers={"Origin": settings.origin})
        c.post("/api/v1/auth/access-code", json={"code": code})
        for route in ("admin/integrations/status", "admin/access-codes"):
            assert c.get("/api/v1/" + route).status_code == 401
        assert c.get("/api/v1/sources/status").status_code == 200
    finally:
        with transaction() as db:
            db.execute("DELETE FROM private.codes WHERE id=%s", (owner,))
