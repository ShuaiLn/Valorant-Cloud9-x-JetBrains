"""Verify the two proposed Vercel database URLs from a local interactive terminal."""

import re
import sys
import warnings
from getpass import GetPassWarning, getpass

import psycopg
from sqlalchemy.engine import make_url

from scripts.preview import POOL, PROJECT, verify_local


def check(lane, value):
    if lane not in ("preview", "production"):
        return "Unknown environment"
    role = "match_app_" + lane
    user = role + "." + PROJECT
    prefix = "postgresql://" + user + ":"
    suffix = "@" + POOL + ":6543/postgres?sslmode=require"
    if not value.startswith(prefix) or not value.endswith(suffix):
        return "Check role, project, pooler, port, database and TLS"
    if not re.fullmatch(r"(?:[A-Za-z0-9._~-]|%[a-fA-F0-9]{2})+", value[len(prefix) : -len(suffix)]):
        return "Use a nonempty password with special characters URL-encoded once"
    try:
        # Parse like the deployed application. Only connect to the pinned transaction pooler.
        password = make_url(value).password
        with psycopg.connect(
            host=POOL,
            port=6543,
            dbname="postgres",
            user=user,
            password=password,
            sslmode="require",
            connect_timeout=8,
            prepare_threshold=None,
        ) as db:
            db.execute("SET TRANSACTION READ ONLY")
            identity = db.execute(
                "SELECT session_user,current_user,singleton FROM private.health"
            ).fetchone()
            if identity != (role, role, True):
                return "Unexpected session identity or health"
            if db.execute(
                "SELECT to_regprocedure('private.worker_environment()') IS NOT NULL"
            ).fetchone()[0]:
                db.execute("SELECT set_config('match.environment',%s,true)", (lane,))
                if db.execute("SELECT private.worker_environment()").fetchone() != (lane,):
                    return "Worker environment mismatch"
            return "PASS"
    except Exception as exc:  # noqa: BLE001 - Never echo connection strings or server messages.
        if "password authentication" in str(exc).lower():
            return "Password rejected"
        return "Connection or permissions check failed"


def main():
    verify_local()
    if not sys.stdin.isatty():
        raise SystemExit("Run in a local interactive terminal")
    warnings.simplefilter("error", GetPassWarning)
    passed = True
    for lane in ("preview", "production"):
        status = check(lane, getpass(f"{lane.title()} DATABASE_URL (hidden): "))
        print(lane.title(), status)
        passed &= status == "PASS"
    return 0 if passed else 1


if __name__ == "__main__":
    sys.exit(main())
