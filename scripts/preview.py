"""Explicit, process-local preview configuration. Never import this module in the app."""

import argparse
import hashlib
import hmac
import os
import secrets
import subprocess
import sys
import tempfile
from pathlib import Path
from urllib.parse import unquote, urlsplit

import psycopg
from dotenv import dotenv_values
from psycopg import sql

PROJECT = "vswghpcnggjehzbrrtgg"
POOL = "aws-1-us-west-2.pooler.supabase.com"
ORIGIN = "https://match-room-0d-vswghpcn-ning17.vercel.app"
ROOT = Path("D:/ValorantIntelligenceData")
FILE = Path(__file__).resolve().parents[1] / ".env.preview.local"
RUNTIME = (
    "APP_ENV",
    "APP_BASE_URL",
    "DATABASE_URL",
    "SESSION_SECRET",
    "ACCESS_CODE_PEPPER",
    "DISPATCH_SIGNING_SECRET",
)
LABEL = b"preview-protection-v1:vswghpcnggjehzbrrtgg"


def validate_url(url, admin=False):
    parsed = urlsplit(url)
    roles = ("postgres",) if admin else ("match_app", "match_app_preview")
    if (
        parsed.scheme != "postgresql"
        or parsed.hostname != POOL
        or parsed.username not in {role + "." + PROJECT for role in roles}
        or not parsed.password
        or parsed.port != (5432 if admin else 6543)
        or parsed.path != "/postgres"
        or parsed.fragment
    ):
        raise ValueError("Unexpected target, pool or role")
    return parsed


def verify_local():
    if (
        os.getenv("VERCEL")
        or Path(sys.executable) != Path(r"D:\envs\env\Scripts\python.exe")
        or sys.prefix == sys.base_prefix
    ):
        raise RuntimeError("Use the local PyCharm SDK")
    ignored = subprocess.run(["git", "check-ignore", "-q", FILE.name], cwd=FILE.parent, check=False)
    if ignored.returncode or FILE.is_symlink():
        raise RuntimeError("Private file must remain ignored")


def load_preview(*, admin=False):
    verify_local()
    if "backend.config" in sys.modules:
        raise RuntimeError("Load preview settings before importing the application")
    env = dotenv_values(FILE, interpolate=False, encoding="utf-8-sig")
    if (
        env.get("APP_ENV") != "preview"
        or env.get("APP_BASE_URL") != ORIGIN
        or env.get("MATCH_PREVIEW_ORIGIN") != ORIGIN
    ):
        raise RuntimeError("Preview not prepared")
    validate_url(env["DATABASE_URL"])
    if urlsplit(env["DATABASE_URL"]).query != "sslmode=require":
        raise RuntimeError("Restricted TLS connection required")
    for k in ("DIRECT_DATABASE_URL", "DATABASE_DIRECT_URL", "LOCAL_DATA_DIR"):
        os.environ.pop(k, None)
    if admin:
        direct = env["DIRECT_DATABASE_URL"]
        validate_url(direct, True)
        if urlsplit(direct).query != "sslmode=require":
            raise RuntimeError("Administrative TLS connection required")
        os.environ["DIRECT_DATABASE_URL"] = direct
    os.environ.update({k: env[k] for k in RUNTIME})
    if env.get("WORKER_PREVIEW_BYPASS"):
        os.environ["WORKER_PREVIEW_BYPASS"] = env["WORKER_PREVIEW_BYPASS"]
    os.environ.update(
        VERCEL_ENV="preview",
        GRID_DISABLED="1",
        MATCH_PREVIEW_ORIGIN=ORIGIN,
        MATCH_PREVIEW_CODE=env["MATCH_PREVIEW_CODE"],
    )
    return {k: env[k] for k in RUNTIME}


def protection():
    if os.getenv("WORKER_PREVIEW_BYPASS"):
        return os.environ["WORKER_PREVIEW_BYPASS"]
    return hmac.new(os.environ["DISPATCH_SIGNING_SECRET"].encode(), LABEL, hashlib.sha256).hexdigest()[
        :32
    ]


def prepare():
    verify_local()
    env = dotenv_values(FILE, interpolate=False, encoding="utf-8-sig")
    if env.get("APP_ENV") == "preview":
        load_preview(admin=True)
        return
    if set(env) != {"DATABASE_DIRECT_URL", "DATABASE_URL"}:
        raise RuntimeError("Unrecognized starting file. Preserve it for review.")
    direct = env["DATABASE_DIRECT_URL"]
    u = validate_url(direct, True)
    backup = ROOT / "checkpoints/phase0-original-preview.private"
    if not backup.exists():
        with backup.open("xb") as f:
            f.write(FILE.read_bytes())
    if backup.read_bytes() != FILE.read_bytes():
        raise RuntimeError("Backup mismatch")
    with psycopg.connect(
        host=POOL,
        user=u.username,
        password=unquote(u.password),
        port=5432,
        dbname="postgres",
        sslmode="require",
        connect_timeout=10,
    ) as db:
        if db.execute("SELECT array_agg(version ORDER BY version) FROM private.migrations").fetchone()[
            0
        ] != [1, 2, 3]:
            raise RuntimeError("Wrong migration state")
    token = secrets.token_hex(32)
    env.update(
        APP_ENV="preview",
        APP_BASE_URL=ORIGIN,
        MATCH_PREVIEW_ORIGIN=ORIGIN,
        DATABASE_URL=f"postgresql://match_app.{PROJECT}:{token}@{POOL}:6543/postgres?sslmode=require",
        DIRECT_DATABASE_URL=direct.split("?")[0] + "?sslmode=require",
        MATCH_PREVIEW_CODE=secrets.token_urlsafe(24),
    )
    for key in ("SESSION_SECRET", "ACCESS_CODE_PEPPER", "DISPATCH_SIGNING_SECRET"):
        env[key] = secrets.token_hex(32)
    with tempfile.NamedTemporaryFile(
        mode="w", encoding="utf8", prefix=".env.preview.", suffix=".local", dir=FILE.parent, delete=False
    ) as f:
        for k, v in env.items():
            if any(char in v for char in "\r\n'"):
                raise RuntimeError("Unsafe dotenv format")
            f.write(f"{k}='{v}'\n")
    os.replace(f.name, FILE)
    load_preview(admin=True)


def provision():
    prepare()
    app = validate_url(os.environ["DATABASE_URL"])
    if app.username != "match_app." + PROJECT:
        raise RuntimeError("Use the worker routing runbook for the scoped login")
    with psycopg.connect(os.environ["DIRECT_DATABASE_URL"], connect_timeout=10) as db:
        role = db.execute("""SELECT rolcanlogin FROM pg_roles WHERE rolname='match_app' AND
               NOT (rolsuper OR rolcreatedb OR rolcreaterole OR rolbypassrls OR rolreplication)""").fetchone()
        if not role:
            raise RuntimeError("Role has unexpected privileges")
        if not role[0]:
            # Send a salted SCRAM verifier, never a plaintext password in DDL.
            verifier = db.pgconn.encrypt_password(app.password.encode(), b"match_app", b"scram-sha-256")
            db.execute(
                sql.SQL("ALTER ROLE match_app LOGIN PASSWORD {}").format(sql.Literal(verifier.decode()))
            )
        existing = db.execute(
            """SELECT decrypted_secret=%s FROM vault.decrypted_secrets
                               WHERE name='match_dispatch'""",
            (os.environ["DISPATCH_SIGNING_SECRET"],),
        ).fetchone()
        if existing is None:
            db.execute(
                "SELECT vault.create_secret(%s,'match_dispatch')",
                (os.environ["DISPATCH_SIGNING_SECRET"],),
            )
        elif not existing[0]:
            raise RuntimeError("Existing signing material differs")
        digest = hmac.new(
            os.environ["ACCESS_CODE_PEPPER"].encode(),
            os.environ["MATCH_PREVIEW_CODE"].encode(),
            hashlib.sha256,
        ).hexdigest()
        db.execute(
            """INSERT INTO private.codes(digest,expires) VALUES (%s,now()+interval '7 days')
                      ON CONFLICT (digest) DO NOTHING""",
            (digest,),
        )
    with psycopg.connect(os.environ["DATABASE_URL"], connect_timeout=12, prepare_threshold=None) as db:
        if db.execute("SELECT current_user,singleton FROM private.health").fetchone() != (
            "match_app",
            True,
        ):
            raise RuntimeError("Wrong application login")
    print("Restricted login, health, signing material and test code verified")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("action", choices=["prepare", "provision", "verify"])
    args = parser.parse_args()
    try:
        if args.action == "prepare":
            prepare()
        elif args.action == "provision":
            provision()
        else:
            load_preview()
    except Exception as exc:  # noqa: BLE001 - keep credentials out of failures.
        print("Provisioning stopped", type(exc).__name__, getattr(exc, "sqlstate", None))
        sys.exit(1)
