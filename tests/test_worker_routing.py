"""Exercise the actual migration, RLS, relay protocol and API in a rollback-only local database."""

import hashlib
import hmac
import os
import secrets
from contextlib import contextmanager
from pathlib import Path
from types import SimpleNamespace
from uuid import uuid4

import psycopg
import pytest
from fastapi import HTTPException
from fastapi.testclient import TestClient
from psycopg import sql
from psycopg.rows import dict_row
from sqlalchemy.engine import URL

from backend import auth, coach_work, jobs, resources
from backend.app import app
from backend.config import connection_failure, database_url, settings
from scripts import worker_login

PATH = "/api/v1/internal/jobs/dispatch"
ORIGINS = {"preview": "https://review.example.org", "production": "https://app.example.org"}


@pytest.mark.parametrize("lane", ORIGINS)
def test_connection_failure_redaction(lane):
    canary = secrets.token_hex(24)
    url = URL.create(
        "postgresql",
        username=f"match_app_{lane}.vswghpcnggjehzbrrtgg",
        password=canary,
        host="aws-1-us-west-2.pooler.supabase.com",
        port=6543,
        database="postgres",
    )
    error = RuntimeError("password authentication failed for " + canary)
    assert connection_failure(url, lane, error) == "authentication"
    assert connection_failure(url, lane, RuntimeError(canary)) == "unavailable"
    assert connection_failure(url.set(port=5432), lane, error) == "pool"
    assert connection_failure(url.set(username="match_app"), lane, error) == "role"


def script(name):
    return Path("database", name + ".sql").read_text(encoding="utf8")


@pytest.mark.parametrize("lane", ORIGINS)
def test_worker_login_only_uses_pinned_pooler(monkeypatch, lane):
    from unittest.mock import MagicMock

    role = "match_app_" + lane
    user = role + "." + worker_login.PROJECT
    fake = MagicMock()
    monkeypatch.setattr(worker_login.psycopg, "connect", fake)
    fake.return_value.__enter__.return_value.execute.return_value.fetchone.side_effect = [
        (role, role, True),
        (True,),
        (lane,),
    ]
    value = f"postgresql://{user}:sample%40value@{worker_login.POOL}:6543/postgres?sslmode=require"
    assert database_url(f'\ufeffDATABASE_URL="{value}"\r\n', lane) == value
    assert database_url(f"  {value}\r\n", lane) == value
    with pytest.raises(RuntimeError):
        database_url(f"'{value.replace(worker_login.POOL, 'other.example')}'", lane)
    with pytest.raises(RuntimeError):
        database_url(f"'{value}'", "preview" if lane == "production" else "production")
    assert worker_login.check(lane, value.replace(worker_login.POOL, "other.example")) != "PASS"
    assert worker_login.check(lane, value.replace("%40", "@")) != "PASS"
    fake.assert_not_called()
    assert worker_login.check(lane, value) == "PASS"
    assert fake.call_args.kwargs["password"] == "sample@value"
    fake.side_effect = psycopg.OperationalError("password authentication failed " + value)
    assert worker_login.check(lane, value) == "Password rejected"


@pytest.fixture
def hosted(monkeypatch):
    assert settings.local
    keys = {lane: secrets.token_hex(32) for lane in ORIGINS}
    with psycopg.connect(os.environ["DIRECT_DATABASE_URL"], row_factory=dict_row) as db:
        assert db.info.host == "127.0.0.1" and db.info.dbname == "match_room"
        # Transactional schema swap. Never use a hosted connection or commit these stand-ins.
        db.execute("""
            SET LOCAL lock_timeout='3s';
            ALTER SCHEMA private RENAME TO local_saved_for_test;
            CREATE SCHEMA vault;
            CREATE SCHEMA cron;
            CREATE SCHEMA net;
            CREATE SCHEMA extensions;
            CREATE EXTENSION pgcrypto WITH SCHEMA extensions;
            CREATE ROLE anon;
            CREATE ROLE authenticated;
            CREATE TABLE vault.decrypted_secrets(name text,decrypted_secret text);
            CREATE TABLE net.calls(n serial,url text,headers jsonb,body jsonb,timeout_ms integer);
            CREATE TABLE cron.job(jobname text,frequency text,command text,active boolean default true);
            CREATE FUNCTION cron.schedule(text,text,text) RETURNS void LANGUAGE sql AS
            'INSERT INTO cron.job VALUES($1,$2,$3)';
            CREATE FUNCTION net.http_post(url text,headers jsonb,body jsonb,timeout_milliseconds integer)
            RETURNS void LANGUAGE sql AS 'INSERT INTO net.calls(url,headers,body,timeout_ms) VALUES($1,$2,$3,$4)';
        """)
        for i in range(1, 17):
            db.execute(script(f"{i:03}.up"))
        original = script("preview").replace("BEGIN;", "").replace("COMMIT;", "")
        db.execute(original.replace("REPLACE_WITH_HTTPS_PREVIEW_ORIGIN", ORIGINS["preview"]))
        db.execute(script("preview_workload"))
        db.execute(script("worker_roles"))
        owner = db.execute("""INSERT INTO private.codes(digest,expires)
             VALUES('fixture',now()+interval '1 hour') RETURNING id""").fetchone()["id"]
        db.execute("INSERT INTO private.sample(revision,payload) VALUES('sample','[]')")
        legacy = db.execute(
            """INSERT INTO private.jobs(owner,request_key,source_version,checkpoint)
              VALUES(%s,gen_random_uuid(),'sample','{"saved":1}') RETURNING id,revision,checkpoint""",
            (owner,),
        ).fetchone()
        db.execute("INSERT INTO private.migrations(version) SELECT generate_series(1,16)")
        install = (
            Path("database/worker_install.psql").read_text().split("BEGIN;", 1)[1].split("COMMIT;")[0]
        )
        install = (
            install.replace("current_user<>'postgres'", "current_user<>'match_admin'")
            .replace("current_database()<>'postgres'", "current_database()<>'match_room'")
            .replace(":'preview_origin'", "'" + ORIGINS["preview"] + "'")
            .replace(":'production_origin'", "'" + ORIGINS["production"] + "'")
            .replace(r"\ir 017.up.sql", script("017.up"))
            .replace(r"\ir worker_hosted.sql", script("worker_hosted"))
        )
        with pytest.raises(psycopg.errors.RaiseException, match="untagged pending"), db.transaction():
            db.execute(install)
        db.execute("SET LOCAL worker.legacy_preview_confirmed='yes'")
        db.execute(install)
        assert (
            db.execute(
                "SELECT id,revision,checkpoint FROM private.jobs WHERE environment='preview'"
            ).fetchone()
            == legacy
        )
        db.execute("DELETE FROM private.jobs WHERE id=%s", (legacy["id"],))
        for lane, key in keys.items():
            db.execute(
                "INSERT INTO vault.decrypted_secrets VALUES(%s,%s)", ("match_dispatch_" + lane, key)
            )

        @contextmanager
        def begin():
            with db.transaction():
                role = sql.Identifier("match_app_" + settings.environment)
                db.execute(sql.SQL("SET LOCAL SESSION AUTHORIZATION {}").format(role))
                yield SimpleNamespace(connection=SimpleNamespace(driver_connection=db))
                db.execute("RESET SESSION AUTHORIZATION")

        def select(lane):
            monkeypatch.setattr(settings, "local", False)
            monkeypatch.setattr(settings, "environment", lane)
            monkeypatch.setattr(settings, "production", lane == "production")
            monkeypatch.setattr(settings, "origin", ORIGINS[lane])
            monkeypatch.setattr(settings, "sync_destination", lane)
            monkeypatch.setenv("DISPATCH_SIGNING_SECRET", keys[lane])
            return TestClient(app, base_url=ORIGINS[lane])

        monkeypatch.setattr(auth, "engine", SimpleNamespace(begin=begin))
        monkeypatch.delenv("COACH_AI_APPROVAL", raising=False)
        monkeypatch.setattr(jobs, "compute", lambda job, m: {"version": "sample"})
        try:
            yield db, owner, select, keys
        finally:
            db.rollback()


def forward(db, headers, lane):
    return db.execute(
        "SELECT private.forward_worker(%s,%s,%s,%s,%s) AS mac",
        (
            headers["X-Dispatch-Id"],
            headers["X-Dispatch-Time"],
            headers["X-Dispatch-Signature"],
            lane,
            ORIGINS[lane],
        ),
    ).fetchone()["mac"]


def calls(db):
    return [row["headers"] for row in db.execute("SELECT * FROM net.calls ORDER BY n")]


@pytest.mark.parametrize("lane", ORIGINS)
def test_recovery_and_delivery(hosted, lane):
    db, owner, select, keys = hosted
    other = "production" if lane == "preview" else "preview"
    client = select(lane)
    body = jobs.Submission(request_key=uuid4())
    row = jobs.submit(body, owner)
    assert jobs.submit(body, owner)["id"] == row["id"]
    assert not calls(db)  # retained while the route is disabled
    enable = Path("database/worker_enable.psql").read_text().split("BEGIN;", 1)[1].split("COMMIT;")[0]
    enable = enable.replace(":'lane'", "'" + lane + "'").replace(":'origin'", "'" + ORIGINS[lane] + "'")
    with pytest.raises(psycopg.errors.RaiseException, match="restricted login"), db.transaction():
        db.execute(enable)
    db.execute(sql.SQL("ALTER ROLE {} LOGIN").format(sql.Identifier("match_app_" + lane)))
    db.execute(enable)
    assert db.execute("SELECT environment FROM private.worker_routes WHERE enabled").fetchall() == [
        {"environment": lane}
    ]
    select(other)
    jobs.dispatch()
    assert not calls(db) and not jobs.claim()
    assert not db.execute("SELECT * FROM private.usage").fetchall()
    for _ in range(2):
        db.execute("SELECT private.dispatch_pending_jobs()")
    (first,) = calls(db)
    assert first["X-Dispatch-Environment"] == lane
    assert "x-vercel-protection-bypass" not in first
    assert not forward(db, first, other)
    assert not forward(db, {**first, "X-Dispatch-Signature": "0" * 64}, lane)
    assert forward(db, first, lane)  # lost HTTP response, no worker arrived
    assert not forward(db, first, lane)
    db.execute("UPDATE private.worker_tickets SET created=now()-interval '61 seconds'")
    db.execute("SELECT private.dispatch_pending_jobs()")
    retry = calls(db)[1]
    assert retry["X-Dispatch-Id"] != first["X-Dispatch-Id"]
    assert not forward(db, first, lane)
    signature = forward(db, retry, lane)
    message = f"worker.v2.{lane}.{ORIGINS[lane]}.{retry['X-Dispatch-Time']}.{retry['X-Dispatch-Id']}"
    assert signature == hmac.new(keys[lane].encode(), message.encode(), hashlib.sha256).hexdigest()
    signed = {**retry, "X-Dispatch-Signature": signature}
    assert select(other).post(PATH, headers=signed).status_code == 401
    select(lane)
    for invalid in (
        retry,
        {**signed, "Host": "other.example.org"},
        {**signed, "X-Dispatch-Environment": other},
        {**signed, "X-Dispatch-Environment": ""},
    ):
        assert client.post(PATH, headers=invalid).status_code == 401
    assert resources.usage()["held"] == pytest.approx(0.4)
    assert client.post(PATH, headers=signed).json() == {"processed": True}
    assert client.post(PATH, headers=signed).status_code == 409
    continuation = calls(db)[2]
    assert continuation["X-Dispatch-Environment"] == lane
    continuation["X-Dispatch-Signature"] = forward(db, continuation, lane)
    assert client.post(PATH, headers=continuation).json() == {"processed": True}
    assert jobs.detail(row["id"], owner)["state"] == "COMPLETED"
    assert resources.usage()["held"] == 0
    assert resources.usage()["invocations"] == 2
    db.execute("SELECT private.dispatch_pending_jobs()")
    assert len(calls(db)) == 3
    select(other)
    assert not jobs.listing(owner)
    assert not jobs.updates(owner)["notifications"]


def test_shared_capacity_and_fencing(hosted):
    db, owner, select, _ = hosted
    body = jobs.Submission(request_key=uuid4())
    db.execute("UPDATE private.worker_routes SET enabled=true")
    select("preview")
    preview = jobs.submit(body, owner)["id"]
    select("production")
    prod = jobs.submit(body, owner)["id"]
    assert prod != preview and resources.usage()["held"] == pytest.approx(0.8)
    assert [r["X-Dispatch-Environment"] for r in calls(db)] == ["preview", "production"]
    stale = jobs.claim()
    assert stale["id"] == prod
    select("preview")
    assert not jobs.claim()  # one owner, across both lanes
    assert not jobs.finish(stale, {}, {})
    with pytest.raises(HTTPException) as denied:
        jobs.cancel(prod, owner)
    assert denied.value.status_code == 404
    with auth.transaction() as cursor:
        resources.release(cursor, prod)
        cursor.execute("SELECT set_config('match.environment','production',true)")
        assert not cursor.execute("SELECT id FROM private.jobs").fetchall()
    assert resources.usage()["held"] == pytest.approx(0.8)
    db.execute("UPDATE private.jobs SET lease=now()-interval '1 second' WHERE id=%s", (prod,))
    assert jobs.claim()["id"] == preview
    jobs.cancel(preview, owner)
    assert resources.usage()["held"] == pytest.approx(0.4)
    select("production")
    recovered = jobs.claim()
    assert recovered["id"] == prod and recovered["token"] != stale["token"]
    assert not jobs.finish(stale, {}, {})
    jobs.cancel(prod, owner)
    assert resources.usage()["held"] == 0


def test_coach_and_unavailable_route(hosted):
    db, owner, select, _ = hosted
    pdf, ai = uuid4(), uuid4()
    for lane, processor, jid in (("preview", coach_work.PDF, pdf), ("production", coach_work.AI, ai)):
        select(lane)
        with auth.transaction() as cursor:
            coach_work.enqueue(cursor, owner, jid, processor)
            assert cursor.execute("SELECT environment FROM private.ai_settings").fetchall() == [
                {"environment": lane}
            ]
            cursor.execute(
                """INSERT INTO private.ai_requests(owner,version,job,fingerprint,model,policy,state)
                VALUES(%s,gen_random_uuid(),%s,'same-fingerprint','fixture',1,'reserved')""",
                (owner, jid),
            )
    db.execute("UPDATE private.worker_routes SET enabled=true")
    db.execute("DELETE FROM vault.decrypted_secrets WHERE name='match_dispatch_preview'")
    db.execute("SELECT private.dispatch_pending_jobs()")
    assert [r["X-Dispatch-Environment"] for r in calls(db)] == ["production"]
    assert jobs.claim()["id"] == ai
    jobs.cancel(ai, owner)
    assert (
        db.execute("SELECT state FROM private.ai_requests WHERE job=%s", (ai,)).fetchone()["state"]
        == "released"
    )
    assert (
        db.execute("SELECT state FROM private.ai_requests WHERE job=%s", (pdf,)).fetchone()["state"]
        == "reserved"
    )
    select("preview")
    assert jobs.claim()["id"] == pdf
    jobs.cancel(pdf, owner)
    assert not resources.usage()["held"]
