"""Local API v1 permission, projection and transaction checks."""

import secrets
from uuid import uuid4

import pytest

from backend import auth, cache, management
from tests.test_echocore_entry import browser, issued, user


@pytest.fixture
def admin(monkeypatch):
    password = secrets.token_urlsafe()
    monkeypatch.setenv("ADMIN_ACCESS_HASH", auth.encode_password(password))
    client = browser()
    assert client.post("auth/admin", json={"password": password}).is_success
    yield client
    client.post("auth/logout", json={})


def test_projection_and_revocation(admin, monkeypatch):
    fields = {"model": {"model", "version", "enabled"}, "logs": {"events"},
              "performance": {"jobs", "worker", "start"},
              "validation": {"check", "version", "date", "outcome", "summary"}}
    with issued() as (_, code):
        participant = user(code)
        for area, allowed in fields.items():
            path = "admin/diagnostics/" + area
            result = admin.get(path)
            assert result.is_success and set(result.json()) == allowed
            assert result.headers["cache-control"] == "no-store"
            if area == "logs":
                assert all(set(event) == {"at"} for event in result.json()["events"])
            if area == "performance":
                assert set(result.json()["jobs"]) == {"terminal", "failures", "turnaround"}
            denied = participant.get(path, headers={"If-None-Match": "*"})
            assert denied.status_code == 401 and set(denied.json()) == {"detail"}
            assert denied.headers["cache-control"] == "no-store"
        assert admin.get("settings/usage").status_code == 401
        assert participant.get("admin/maintenance").status_code == 401
        assert participant.post("admin/maintenance/cleanup",
                                json={"scope": "expired-shared-round-wins"}).status_code == 401
        data = admin.get("admin/maintenance").json()
        assert set(data) == {"catalog", "cache"}
        assert all(set(row) == {"audited_at", "field", "disposition", "facts"}
                   for row in data["catalog"])
        assert admin.post("admin/maintenance/cleanup", json={"scope": "all"}).status_code == 422
        monkeypatch.setenv("ADMIN_ACCESS_HASH", auth.encode_password(secrets.token_urlsafe()))
        for area in fields:
            response = admin.get("admin/diagnostics/" + area, headers={"If-None-Match": "*"})
            assert response.status_code == 401 and set(response.json()) == {"detail"}


def test_usage_scope(monkeypatch):
    from contextlib import nullcontext

    class Rollback(Exception):
        pass

    with issued() as (owner, code), issued() as (_, other):
        request = uuid4()
        with pytest.raises(Rollback), auth.transaction() as db:
            monkeypatch.setattr(management, "transaction", lambda: nullcontext(db))
            db.execute("""INSERT INTO private.ai_requests
                    (id,owner,version,job,fingerprint,model,policy,state)
                    VALUES (%s,%s,%s,%s,'fixture','fixture',1,'reserved')""",
                           (request, owner, uuid4(), uuid4()))
            db.execute("""INSERT INTO private.ai_reservations VALUES
                    (%s,500,'{}',now()+interval '1 minute')""", (request,))
            assert user(code).get("settings/usage").json() == {
                "pending": 1, "requests": 1, "held": 500, "spent": 0}
            assert user(other).get("settings/usage").json() == {
                "pending": 0, "requests": 0, "held": 0, "spent": 0}
            raise Rollback


def test_cleanup_scope(monkeypatch):
    from contextlib import nullcontext

    class Rollback(Exception):
        pass

    with pytest.raises(Rollback), auth.transaction() as db:
        keys = [str(uuid4()) for _ in range(3)]
        for i, key in enumerate(keys):
            db.execute("""INSERT INTO private.analysis_cache_entries
              (key,version,match_id,component,audience,policy,content_hash,payload,expires)
              VALUES (%s,'fixture','fixture',%s,%s,%s,'fixture','{}',%s::date)""",
                       (key, cache.COMPONENT, cache.AUDIENCE,
                        "other" if i == 2 else cache.POLICY_VERSION,
                        "2099-01-01" if i == 1 else "1970-01-01"))
        monkeypatch.setattr(management, "transaction", lambda: nullcontext(db))
        management.cleanup(management.Cleanup(scope="expired-shared-round-wins"))
        assert {r["key"] for r in db.execute(
            "SELECT key FROM private.analysis_cache_entries WHERE key=ANY(%s)", (keys,))} == set(keys[1:])
        raise Rollback

