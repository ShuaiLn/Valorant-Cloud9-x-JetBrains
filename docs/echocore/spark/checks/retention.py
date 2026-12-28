"""Loopback regression. Requires a disposable SP-00 test cluster, never a user database."""

import io
import json
import os
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from unittest.mock import patch
from uuid import uuid4

import psycopg
from fastapi import HTTPException
from psycopg import sql

from backend import auth, cache, jobs, scopes
from benchmarks.integration import offline
from scripts.retention import main, purge
from tests.test_echocore_entry import issued, user

TABLES = (
    "analysis_scopes",
    "ai_reports",
    "report_versions",
    "report_sections",
    "briefing_items",
    "export_receipts",
)
RESULT = {}


def counts(cx, owner):
    return [
        cx.execute(
            sql.SQL("SELECT count(*) FROM private.{} WHERE owner=%s").format(sql.Identifier(table)),
            (owner,),
        ).fetchone()[0]
        for table in TABLES
    ]


def prepare(owner, code):
    client = user(code)
    client.headers["x-ec-session"] = client.get("auth/session").json()["binding"]
    scope = scopes.resolve(scopes.Selection(teams=["vct:LOUD"], modules=["Results"], n=1), owner)
    data = {"scopeId": scope["id"], "kind": "counter", "practice": True}
    report = client.post("reports/assemble", json=data).json()
    version = report["id"]
    link = "reports/" + version
    assert client.get(link + "/briefing").status_code == 200
    with auth.transaction(owner) as cur:
        saved = cur.execute(
            """SELECT ordinal,class,citations,value_refs FROM private.report_sections
               WHERE owner=%s AND version=%s ORDER BY ordinal""",
            (owner, version),
        ).fetchall()
        assert saved and len(saved) == len(report["sections"])
        for i, section in enumerate(report["sections"]):
            assert saved[i] == {
                "ordinal": i,
                "class": section["category"],
                "citations": section["support"] + section["contrary"],
                "value_refs": [section["id"], section["metric"]],
            }
        assert client.get(link).json()["sections"] == report["sections"]
        cur.execute(
            """INSERT INTO private.briefing_items SELECT owner,version,ordinal,0
            FROM private.report_sections WHERE owner=%s AND version=%s ORDER BY ordinal LIMIT 1
            ON CONFLICT DO NOTHING""",
            (owner, version),
        )
    return client, version, link


def export(client, version, link):
    response = client.post(
        link + "/exports", json={"versionId": version, "sectionIds": ["guide-0"], "paper": "A4"}
    )
    assert response.status_code == 202 and jobs.execute()
    return "exports/" + response.json()["id"]


def run(cx, mode):
    with issued() as (a, ac), issued("evaluation") as (b, bc):
        client, version, link = prepare(a, ac)
        other, _, allowed = prepare(b, bc)
        assert other.get(link).status_code == 404
        control = export(client, version, link)
        assert client.get(control).content.startswith(b"%PDF")
        assert client.get(control).status_code == 404
        download = export(client, version, link)
        before = counts(cx, a)
        intact = counts(cx, b)
        row = RESULT[mode] = {"before": before, "control": intact}
        assert all(before)
        if mode in {"revoked", "expired"}:
            # Disposable in-memory backup, no user sessions or secrets.
            backup = [
                cx.execute(
                    sql.SQL("SELECT json_agg(t)::text FROM private.{} t WHERE owner=%s").format(
                        sql.Identifier(t)
                    ),
                    (a,),
                ).fetchone()[0]
                for t in TABLES
            ]
            shared, isolated = str(uuid4()), str(uuid4())
            for key in [shared, isolated]:
                cx.execute("INSERT INTO private.results(digest,payload) VALUES(%s,'{}')", (key,))
            for who, key in [(a, shared), (b, shared), (a, isolated)]:
                cx.execute(
                    """INSERT INTO private.jobs(owner,request_key,source_version,state,result)
                    VALUES(%s,gen_random_uuid(),'fixture','COMPLETED',%s)""",
                    (who, key),
                )
            pending = jobs.submit(jobs.Submission(request_key=uuid4()), a)
            job = jobs.claim()
            assert job["id"] == pending["id"]
            if mode == "revoked":
                auth.revoke(a)
            else:
                cx.execute(
                    "UPDATE private.codes SET expires=now()-interval '1 minute' WHERE id=%s", (a,)
                )
            row["denied"] = [client.get(url).status_code for url in (link, link + "/briefing", download)]
            assert row["denied"] == [401] * 3
            try:
                jobs.submit(jobs.Submission(request_key=uuid4()), a)
            except HTTPException as error:
                assert error.status_code == 403
            else:
                raise AssertionError("Late write accepted")
            assert jobs.finish(
                job, {"stale": 1}, {"cpu_s": 0, "elapsed_s": 0, "rss_bytes": 0, "bytes": 0}
            )
            assert cx.execute(
                "SELECT state,checkpoint FROM private.jobs WHERE id=%s", (job["id"],)
            ).fetchone() == ("CANCELLED", None)
            with cx.transaction(force_rollback=True):
                purge(cx, a)
                assert not any(counts(cx, a))
            assert counts(cx, a) == before
            start = time.perf_counter()
            purge(cx, a)
            row["ms"] = round(1000 * (time.perf_counter() - start), 2)
            assert not any(counts(cx, a))
            assert cx.execute(
                "SELECT digest FROM private.results WHERE digest IN (%s,%s)", (shared, isolated)
            ).fetchall() == [(shared,)]
            assert not jobs.finish(job, {"stale": 1}, {})
            with cx.transaction():
                for table, image in zip(TABLES, backup, strict=True):
                    cx.execute(
                        sql.SQL("""INSERT INTO private.{0}
                        SELECT * FROM json_populate_recordset(NULL::private.{0},%s::json)""").format(
                            sql.Identifier(table)
                        ),
                        (image,),
                    )
                row["restoredOffline"] = counts(cx, a)
                assert row["restoredOffline"] == before
                purge(cx, a)
            purge(cx, a)
            assert not any(counts(cx, a))
            assert client.get(link).status_code == 401
            cx.execute("DELETE FROM private.jobs WHERE owner=%s AND result=%s", (b, shared))
            cx.execute("DELETE FROM private.results WHERE digest=%s", (shared,))
        elif mode == "race":
            # The application role can fence writes but cannot delete versions.
            with auth.owner_write(a) as cur:
                assert not cur.execute(
                    """SELECT has_table_privilege('private.report_versions','DELETE') AS allowed"""
                ).fetchone()["allowed"]
                assert not cx.execute(
                    "SELECT pg_try_advisory_xact_lock(hashtextextended(%s,641))", (str(a),)
                ).fetchone()[0]
                assert cx.execute(
                    "SELECT pg_try_advisory_xact_lock(hashtextextended(%s,641))", (str(b),)
                ).fetchone()[0]
            auth.revoke(a)

            def worker(_):
                with psycopg.connect(os.environ["DIRECT_DATABASE_URL"]) as temp:
                    purge(temp, a)

            with ThreadPoolExecutor(max_workers=2) as pool:
                list(pool.map(worker, range(2)))
            assert not any(counts(cx, a))
            with (
                patch.object(sys, "argv", ["retention"]),
                patch.object(sys, "stdin", io.StringIO(str(a))),
            ):
                main()
            assert not any(counts(cx, a))
        elif mode == "pending":
            queued = client.post(
                link + "/exports", json={"versionId": version, "sectionIds": ["guide-0"], "paper": "A4"}
            )
            assert queued.status_code == 202
            job = jobs.claim()
            assert str(job["id"]) == queued.json()["job"]
            cx.execute("UPDATE private.export_receipts SET expires=now() WHERE job=%s", (job["id"],))
            assert jobs.finish(
                job, {"hash": "synthetic"}, {"cpu_s": 0, "elapsed_s": 0, "rss_bytes": 0, "bytes": 0}
            )
            assert cx.execute(
                """SELECT j.state,e.rendered FROM private.jobs j JOIN private.export_receipts e
                   ON e.job=j.id WHERE j.id=%s""",
                (job["id"],),
            ).fetchone() == ("FAILED", None)
            purge(cx, a)
            assert counts(cx, a) == [*before[:-1], 1]
            assert client.get(download).content.startswith(b"%PDF")
        elif mode == "edges":
            with cx.transaction(force_rollback=True):
                cx.execute("UPDATE private.report_versions SET prior=%s WHERE owner=%s", (version, b))
                cx.execute("UPDATE private.report_versions SET expires=now() WHERE owner=%s", (a,))
                try:
                    purge(cx, a)
                except RuntimeError as error:
                    assert "inconsistent ownership" in str(error)
                else:
                    raise AssertionError("Unsafe cascade")
                assert counts(cx, b) == intact
        elif mode == "receipt":
            cx.execute("UPDATE private.export_receipts SET expires=now() WHERE owner=%s", (a,))
            assert client.get(download).status_code == 404
            purge(cx, a)
            assert counts(cx, a) == [*before[:-1], 0]
            assert client.get(link).status_code == 200
        elif mode == "policy":
            with patch.object(cache, "permitted", return_value=False):
                assert client.get(link).status_code == 403
                purge(cx, a)
            assert client.get(link).status_code == 404
            assert not any(counts(cx, a)[1:])
        else:
            child = cx.execute(
                """INSERT INTO private.report_versions(owner,report,prior,digest,manifest)
                SELECT owner,report,id,'fixture',manifest FROM private.report_versions WHERE id=%s
                RETURNING id""",
                (version,),
            ).fetchone()[0]
            cx.execute("UPDATE private.report_versions SET expires=now() WHERE id=%s", (version,))
            purge(cx, a)
            assert client.get(link).status_code == 404
            assert cx.execute(
                "SELECT prior FROM private.report_versions WHERE id=%s", (child,)
            ).fetchone() == (None,)
        row["after"] = counts(cx, a)
        assert counts(cx, b) == intact and other.get(allowed).status_code == 200


if __name__ == "__main__":
    sys.addaudithook(offline)
    root = Path(os.environ["TEMP"]).resolve()
    assert auth.settings.local and root.drive.upper() == "D:" and "Spark-SP00-" in root.name
    with psycopg.connect(os.environ["DIRECT_DATABASE_URL"], autocommit=True) as connection:
        assert connection.info.host == "127.0.0.1"
        assert (
            Path(connection.execute("SHOW data_directory").fetchone()[0]).resolve()
            == (root / "isolated/postgres").resolve()
        )
        with patch.object(jobs, "dispatch", lambda: None):
            for scenario in (
                "revoked",
                "expired",
                "receipt",
                "policy",
                "version",
                "edges",
                "race",
                "pending",
            ):
                run(connection, scenario)
    (root / "server.json").write_text(json.dumps(RESULT))
    print(RESULT)
