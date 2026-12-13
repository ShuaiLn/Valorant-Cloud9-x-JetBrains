"""Validate SQL dispatch in a rolled-back native PG transaction using stand-in extensions."""

import hashlib
import hmac
import os
from pathlib import Path

import psycopg

from backend.config import settings


def test_dispatch_contract():
    assert settings.local
    with psycopg.connect(os.environ["DIRECT_DATABASE_URL"]) as db:
        assert db.execute("SELECT current_database()").fetchone() == ("match_room",)
        db.execute("""
        CREATE SCHEMA vault;
        CREATE SCHEMA cron;
        CREATE SCHEMA net;
        CREATE SCHEMA extensions;
        CREATE EXTENSION pgcrypto WITH SCHEMA extensions;
        CREATE ROLE anon;
        CREATE ROLE authenticated;
        CREATE TABLE vault.decrypted_secrets(name text,decrypted_secret text);
        INSERT INTO vault.decrypted_secrets VALUES ('match_dispatch','isolated-test-value');
        CREATE TABLE net.calls(url text,headers jsonb,body jsonb,timeout_ms integer);
        CREATE TABLE cron.scheduled(job text,frequency text,command text);
        CREATE FUNCTION cron.schedule(text,text,text) RETURNS void LANGUAGE sql AS
        'INSERT INTO cron.scheduled VALUES($1,$2,$3)';
        CREATE FUNCTION net.http_post(url text,headers jsonb,body jsonb,timeout_milliseconds integer)
          RETURNS void LANGUAGE sql AS 'INSERT INTO net.calls VALUES($1,$2,$3,$4)';
        """)
        script = Path("database/preview.sql").read_text().replace("BEGIN;", "").replace("COMMIT;", "")
        db.execute(script.replace("REPLACE_WITH_HTTPS_PREVIEW_ORIGIN", "https://test.invalid"))
        assert db.execute("SELECT * FROM cron.scheduled").fetchone() == (
            "dispatch-pending-analysis",
            "* * * * *",
            "SELECT private.dispatch_pending_jobs()",
        )
        db.execute("SELECT private.dispatch_pending_jobs()")
        assert db.execute("SELECT count(*) FROM net.calls").fetchone()[0] == 0
        db.execute("""WITH test AS (INSERT INTO private.codes(digest,expires)
          VALUES('test',now()+interval '1 hour') RETURNING id)
          INSERT INTO private.jobs(owner,request_key,source_version) SELECT id,gen_random_uuid(),'test' FROM test""")
        db.execute("SELECT private.dispatch_pending_jobs()")
        url, headers, body, timeout = db.execute("SELECT * FROM net.calls").fetchone()
        assert timeout == 75000 and url.endswith("/api/v1/internal/jobs/dispatch") and body == {}
        payload = headers["X-Dispatch-Time"] + "." + headers["X-Dispatch-Id"]
        assert (
            headers["X-Dispatch-Signature"]
            == hmac.new(b"isolated-test-value", payload.encode(), hashlib.sha256).hexdigest()
        )
        db.rollback()
