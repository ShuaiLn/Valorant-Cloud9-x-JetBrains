"""Single-owner local maintenance. Run after cutoffs and before enabling restored readers."""

from uuid import UUID

from psycopg import sql
from psycopg.rows import dict_row

from backend import cache
from backend.auth import fence_owner


def check_edges(db, owner):
    # Schema 020 FKs guarantee existence but not matching ownership.
    # Quarantine a malformed restore instead of cascading across codes.
    for parent, child, column in (
        ("analysis_scopes", "analysis_scopes", "parent"),
        ("analysis_scopes", "search_cursors", "id"),
        ("analysis_scopes", "ai_reports", "scope"),
        ("ai_reports", "report_versions", "report"),
        ("report_versions", "report_versions", "prior"),
        ("report_versions", "report_sections", "version"),
        ("report_versions", "ai_interpretations", "version"),
        ("report_versions", "briefing_items", "version"),
        ("report_versions", "export_receipts", "version"),
    ):
        if db.execute(
            sql.SQL("""SELECT 1 FROM private.{} p JOIN private.{} c ON p.id=c.{}
                       WHERE p.owner=%s AND c.owner<>p.owner LIMIT 1""").format(
                sql.Identifier(parent), sql.Identifier(child), sql.Identifier(column)
            ),
            (owner,),
        ).fetchone():
            raise RuntimeError("Quarantine inconsistent ownership")


def purge(connection, owner: UUID):
    """Use the existing local maintenance connection, never the request role.

    A failed transaction is retryable. Re-evaluate policy and time inside
    the lock. A caller restoring a backup must reconcile current revocations
    before calling this function and keep readers offline until it commits.
    """
    if not isinstance(owner, UUID) or connection.info.host not in {"127.0.0.1", "::1"}:
        raise ValueError("Local maintenance requires one owner")
    with connection.transaction(), connection.cursor(row_factory=dict_row) as db:
        if not db.execute(
            """SELECT 1 WHERE current_database()='match_room' AND session_user='match_admin'
               AND private.worker_environment()='local'
               AND (SELECT max(version) FROM private.migrations)=20"""
        ).fetchone():
            raise RuntimeError("Incompatible storage")
        fence_owner(db, owner)
        code = db.execute(
            """SELECT revoked OR expires<=clock_timestamp() AS ended
               FROM private.codes WHERE id=%s FOR UPDATE""",
            (owner,),
        ).fetchone()
        if not code:
            return
        ended = code["ended"]
        check_edges(db, owner)
        if db.execute(
            "SELECT FROM private.jobs WHERE owner=%s AND environment<>'local'", (owner,)
        ).fetchone():
            raise RuntimeError("Mixed environment")
        # Lock before resolving descendants. Keep spend, usage, job identity
        # and unexpired holds for reconciliation. Never remove another
        # owner's reference to a shared result.
        if ended:
            db.execute("DELETE FROM private.sessions WHERE owner=%s", (owner,))
            jobs = db.execute(
                "SELECT id,result FROM private.jobs WHERE owner=%s FOR UPDATE", (owner,)
            ).fetchall()
            db.execute(
                """UPDATE private.ai_requests SET state=CASE WHEN state='reserved'
                   THEN 'released' ELSE 'unknown' END WHERE owner=%s
                   AND state IN ('reserved','sent') AND environment='local'""",
                (owner,),
            )
            db.execute(
                """DELETE FROM private.job_steps s USING private.jobs j
                   WHERE j.id=s.job AND j.owner=%s""",
                (owner,),
            )
            db.execute(
                """UPDATE private.jobs SET state='CANCELLED',token=NULL,lease=NULL,
                   scope_id=NULL,checkpoint=NULL,result=NULL,retries='[]',failure=NULL,
                   changed=clock_timestamp() WHERE owner=%s AND (state<>'CANCELLED'
                   OR scope_id IS NOT NULL OR checkpoint IS NOT NULL OR result IS NOT NULL
                   OR token IS NOT NULL OR lease IS NOT NULL OR failure IS NOT NULL OR retries<>'[]')""",
                (owner,),
            )
            db.execute("DELETE FROM private.notifications WHERE owner=%s", (owner,))
            db.execute("DELETE FROM private.cancel_search WHERE owner=%s", (owner,))
            for digest in sorted({j["result"] for j in jobs if j["result"]}):
                db.execute(
                    """DELETE FROM private.results WHERE digest=%s
                       AND NOT EXISTS (SELECT FROM private.jobs WHERE result=%s)""",
                    (digest, digest),
                )
        db.execute(
            """DELETE FROM private.export_receipts e WHERE e.owner=%s AND
               (%s OR e.expires<=clock_timestamp() OR e.consumed IS NOT NULL
               OR (jsonb_typeof(e.sections)='object' AND NOT EXISTS (
                 SELECT FROM private.sessions s WHERE s.owner=e.owner
                 AND encode(sha256(convert_to(s.digest,'UTF8')),'hex')=e.sections->>'session'
                 AND least(s.issued+interval '8 hours',s.touched+interval '30 minutes')
                     >clock_timestamp())))""",
            (owner, ended),
        )
        expired = db.execute(
            """SELECT id FROM private.report_versions WHERE owner=%s AND
               (%s OR expires<=clock_timestamp() OR
               (%s AND NOT coalesce((manifest->>'synthetic')::boolean,false))) FOR UPDATE""",
            (owner, ended, not cache.permitted()),
        ).fetchall()
        ids = [v["id"] for v in expired]
        if ids:
            # prior is a history link with ON DELETE CASCADE, not ownership.
            db.execute(
                "UPDATE private.report_versions SET prior=NULL WHERE owner=%s AND prior=ANY(%s)",
                (owner, ids),
            )
            db.execute("DELETE FROM private.report_versions WHERE owner=%s AND id=ANY(%s)", (owner, ids))
        db.execute(
            """DELETE FROM private.ai_reports r WHERE owner=%s AND NOT EXISTS
               (SELECT FROM private.report_versions WHERE report=r.id)""",
            (owner,),
        )
        if ended:
            db.execute("DELETE FROM private.analysis_scopes WHERE owner=%s", (owner,))


def main():
    """Maintenance entry point. No scheduler registration or HTTP authority."""
    import sys
    from pathlib import Path

    import psycopg
    from dotenv import dotenv_values

    from scripts.local import CONF, PG

    if len(sys.argv) != 1 or not cache.settings.local:
        raise SystemExit("Supply exactly one local owner UUID on standard input")
    try:
        owner = UUID(sys.stdin.readline().strip())
        with psycopg.connect(dotenv_values(CONF)["DIRECT_DATABASE_URL"]) as cx:
            if (
                cx.info.host != "127.0.0.1"
                or Path(cx.execute("SHOW data_directory").fetchone()[0]).resolve() != PG.resolve()
            ):
                raise ValueError("Unexpected database")
            purge(cx, owner)
    except (ValueError, RuntimeError, KeyError, OSError, psycopg.Error):
        raise SystemExit("Cleanup unconfirmed. Keep isolated and retry after review.") from None
    print("Local retention transaction committed")


if __name__ == "__main__":
    main()
