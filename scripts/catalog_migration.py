"""Apply only the authorized C2 delta. Default to a rolled-back rehearsal."""

import argparse
import hashlib
import os
from pathlib import Path

import psycopg

from scripts.preview import load_preview


def migrate(apply):
    load_preview(admin=True)
    with psycopg.connect(os.environ["DIRECT_DATABASE_URL"], connect_timeout=8) as db:
        db.execute("SET LOCAL lock_timeout='4s'")
        db.execute("SET LOCAL statement_timeout='12s'")
        db.execute("SELECT pg_advisory_xact_lock(4300)")
        versions = db.execute("SELECT array_agg(version ORDER BY version) FROM private.migrations").fetchone()[0]
        if versions not in [list(range(1, n)) for n in (18,19,20,21)]:
            raise ValueError("Unexpected inventory")
        missing = range(versions[-1]+1,21)
        for n in missing:
            sql = Path(f"database/{n:03}.up.sql").read_text("utf8")
            print(n, hashlib.sha256(sql.encode()).hexdigest())
            db.execute(sql)
            db.execute("INSERT INTO private.migrations(version) VALUES(%s)", (n,))
        result = "applied" if missing else "unchanged"
        for role in ("match_app_preview", "match_app_production"):
            if not db.execute("""SELECT has_table_privilege(%(role)s,'private.health','SELECT')
                AND has_table_privilege(%(role)s,'private.catalog_maintenance','SELECT')
                AND NOT has_table_privilege(%(role)s,'private.catalog_maintenance','UPDATE')
                AND NOT has_column_privilege(%(role)s,'private.catalog_fact','evidence','SELECT')
                AND NOT has_table_privilege(%(role)s,'private.catalog_active','UPDATE')
                AND NOT has_table_privilege(%(role)s,'private.catalog_asset','SELECT')
                AND NOT has_column_privilege(%(role)s,'private.catalog_asset','object_path','SELECT')
                AND NOT has_column_privilege(%(role)s,'private.catalog_asset','rights','SELECT')
                AND has_column_privilege(%(role)s,'private.catalog_asset','digest','SELECT')
                AND (SELECT relrowsecurity FROM pg_class WHERE oid='private.catalog_asset'::regclass)
                AND has_column_privilege(%(role)s,'private.catalog_fact','revision','SELECT')
                AND (SELECT relrowsecurity FROM pg_class WHERE oid='private.catalog_fact'::regclass)
                """, {"role": role}).fetchone()[0]:
                raise ValueError("Role validation failed")
        db.execute("SET LOCAL match.internal='off'")
        if db.execute("SELECT EXISTS(SELECT FROM private.catalog_maintenance)").fetchone()[0]:
            raise ValueError("Review must be internal")
        db.execute("SET LOCAL match.internal='on'")
        db.execute("SELECT count(*) FROM private.catalog_maintenance").fetchone()
        if not apply:
            for n in reversed(missing):
                db.execute(Path(f"database/{n:03}.down.sql").read_text("utf8"))
            db.rollback()
            result = "rehearsal rolled back"
    print(result)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--apply", action="store_true")
    try:
        migrate(parser.parse_args().apply)
    except Exception as error:
        print("Stopped", type(error).__name__, getattr(error, "sqlstate", None))
        raise SystemExit(1) from None
