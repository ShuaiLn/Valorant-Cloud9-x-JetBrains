"""Lifecycle for the dedicated loopback cluster. Never touch another PGDATA."""

import argparse
import secrets
import subprocess
import sys
from pathlib import Path

import psycopg
from dotenv import dotenv_values
from psycopg import sql

ROOT = Path(r"D:\ValorantIntelligenceData")
BIN = ROOT / "pgsql/bin"
PG = ROOT / "postgres"
CONF = ROOT / ".env"
PORT = 55439
PY = Path(r"D:\envs\env\Scripts\python.exe")
FOLDERS = (
    "compressed/grid",
    "compressed/ability-supplements",
    "processed",
    "temporary",
    "manifests",
    "metadata",
    "models",
    "checkpoints",
    "cache",
    "logs",
    "benchmarks",
)


def run(name, *args, check=True):
    return subprocess.run(
        [BIN / (name + ".exe"), *args],
        check=check,
        stdin=subprocess.DEVNULL,
        stdout=subprocess.DEVNULL if name == "pg_ctl" else None,
    ).returncode


def setup():
    for d in FOLDERS:
        (ROOT / d).mkdir(parents=True, exist_ok=True)
    if not CONF.exists():
        if PG.exists():
            raise RuntimeError("Existing cluster without configuration")
        # Restrict the new data directory to the current Windows user and SYSTEM.
        user = subprocess.check_output(["whoami"], text=True).strip()
        subprocess.run(
            ["icacls", ROOT, "/inheritance:r", "/grant:r", user + ":(OI)(CI)F", "*S-1-5-18:(OI)(CI)F"],
            check=True,
            stdout=subprocess.DEVNULL,
        )
        with CONF.open("x", encoding="ascii") as f:
            for var, role in (("DIRECT_DATABASE_URL", "match_admin"), ("DATABASE_URL", "match_app")):
                f.write(
                    f"{var}=postgresql://{role}:{secrets.token_hex(32)}@127.0.0.1:{PORT}/match_room\n"
                )
            for var in ("SESSION_SECRET", "ACCESS_CODE_PEPPER", "DISPATCH_SIGNING_SECRET"):
                f.write(f"{var}={secrets.token_hex(32)}\n")
            f.write("APP_ENV=local\nAPP_BASE_URL=http://127.0.0.1:5173\n")
    cfg = dotenv_values(CONF)
    if not (PG / "PG_VERSION").exists():
        password = ROOT / "temporary" / "bootstrap.pw"
        password.write_text(
            psycopg.conninfo.conninfo_to_dict(cfg["DIRECT_DATABASE_URL"])["password"] + "\n",
            encoding="ascii",
        )
        try:
            run(
                "initdb",
                "-D",
                PG,
                "-U",
                "match_admin",
                "-A",
                "scram-sha-256",
                "--encoding=UTF8",
                "--locale=C",
                "--pwfile=" + str(password),
            )
        finally:
            password.unlink()
        with (PG / "postgresql.conf").open("a", encoding="ascii") as f:
            f.write(
                f"\nlisten_addresses='127.0.0.1'\nport={PORT}\nlog_statement='none'\nlog_min_error_statement=panic\n"
            )
    if run("pg_ctl", "-D", PG, "status", check=False):
        run("pg_ctl", "-D", PG, "-l", ROOT / "logs/postgres.log", "-w", "start")
    admin = cfg["DIRECT_DATABASE_URL"]
    with psycopg.connect(admin, dbname="postgres", autocommit=True) as db:
        if not db.execute("SELECT 1 FROM pg_roles WHERE rolname='match_app'").fetchone():
            pw = psycopg.conninfo.conninfo_to_dict(cfg["DATABASE_URL"])["password"]
            db.execute(sql.SQL("CREATE ROLE match_app LOGIN PASSWORD {}").format(sql.Literal(pw)))
        if not db.execute("SELECT 1 FROM pg_database WHERE datname='match_room'").fetchone():
            db.execute("CREATE DATABASE match_room")
    migrate()


def migrate(down=False):
    with psycopg.connect(dotenv_values(CONF)["DIRECT_DATABASE_URL"]) as db:
        db.execute("SELECT pg_advisory_xact_lock(4300)")
        versions = []
        if db.execute("SELECT to_regclass('private.migrations')").fetchone()[0]:
            versions = [
                r[0] for r in db.execute("SELECT version FROM private.migrations ORDER BY version")
            ]
        if down:
            if versions:
                n = versions[-1]
                db.execute("DELETE FROM private.migrations WHERE version=%s", (n,))
                db.execute(Path(f"database/{n:03}.down.sql").read_text())
        else:
            for file in sorted(Path("database").glob("???.up.sql")):
                n = int(file.name[:3])
                if n not in versions:
                    db.execute(file.read_text(encoding="utf8"))
                    db.execute("INSERT INTO private.migrations(version) VALUES (%s)", (n,))
        print("Migration transaction ready", "down" if down else "up")


def main():
    if Path(sys.executable) != PY or sys.prefix == sys.base_prefix or sys.version_info[:2] != (3, 12):
        raise RuntimeError("Use the configured PyCharm interpreter")
    parser = argparse.ArgumentParser()
    parser.add_argument("action", choices=["setup", "stop", "up", "down", "serve", "check"])
    action = parser.parse_args().action
    if action == "setup":
        setup()
    elif action == "stop":
        run("pg_ctl", "-D", PG, "-w", "stop", "-m", "fast")
    elif action in ("up", "down"):
        migrate(action == "down")
    elif action == "serve":
        import uvicorn

        uvicorn.run(
            "backend.app:app", host="127.0.0.1", port=8042, access_log=False, log_level="warning"
        )
    else:
        from sqlalchemy import text

        from backend.config import engine, settings

        with engine.connect() as db:
            assert db.scalar(text("SELECT singleton FROM private.health"))
        assert settings.local and settings.root == ROOT and all((ROOT / d).is_dir() for d in FOLDERS)
        print("Preflight OK", sys.executable, sys.version.split()[0])
        for name in ("node.exe", "npm.cmd", "uv"):
            subprocess.run([name, "--version"], check=True)


if __name__ == "__main__":
    main()
