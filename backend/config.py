import logging
import os
import re
from contextvars import ContextVar
from datetime import UTC, datetime
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

from dotenv import load_dotenv
from sqlalchemy import create_engine, event

ROOT = Path("D:/ValorantIntelligenceData")
HOSTED = ("preview", "production")


def authorized_origin(origin):
    return bool(
        re.fullmatch(
            r"https://[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?"
            r"(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+",
            origin,
        )
    )


def database_url(value, environment):
    # A pasted dotenv assignment can include quoting or a leading BOM. Accept
    # wrappers only around the exact scoped Supabase URL checked by worker_login.
    if environment not in HOSTED:
        return value
    cleaned = value.strip().removeprefix("\ufeff").strip()
    cleaned = cleaned.removeprefix("DATABASE_URL=").strip()
    if len(cleaned) >= 2 and cleaned[0] == cleaned[-1] and cleaned[0] in ("'", '"'):
        cleaned = cleaned[1:-1].strip()
    if cleaned != value and not re.fullmatch(
        rf"postgresql://match_app_{environment}\.vswghpcnggjehzbrrtgg:"
        r"(?:[a-zA-Z0-9._~-]|%[0-9a-fA-F]{2})+@aws-1-us-west-2\.pooler\.supabase\.com"
        r":6543/postgres\?sslmode=require",
        cleaned,
    ):
        raise RuntimeError("Invalid database URL wrapper")
    if not cleaned.startswith("postgresql://"):
        raise RuntimeError("Invalid database URL scheme" if cleaned else "Missing database URL")
    return cleaned


if not os.getenv("VERCEL") and os.getenv("APP_ENV", "local") == "local":
    load_dotenv(ROOT / ".env", interpolate=False)


class Settings:
    def __init__(self):
        env = os.getenv("APP_ENV", "")
        self.environment = env
        self.local = env == "local"
        self.production = env == "production"
        self.sync_destination = os.getenv("SYNC_DESTINATION", "preview") if self.local else env
        vercel = os.getenv("VERCEL")
        if (
            env not in {"local", "preview", "production"}
            or (vercel and (self.local or os.getenv("VERCEL_ENV") != env))
            or (self.production and vercel != "1")
        ):
            raise RuntimeError("Invalid environment")
        if self.production:
            # Only trust Vercel's canonical domain, never a request header or a Preview alias.
            host = os.getenv("VERCEL_PROJECT_PRODUCTION_URL", "").lower()
            if not re.fullmatch(r"[a-z0-9-]+(?:\.[a-z0-9-]+)+", host):
                raise RuntimeError("Invalid Production domain")
            self.origin = "https://" + host
        else:
            self.origin = os.getenv("APP_BASE_URL", "").rstrip("/")
        self.url = database_url(os.getenv("DATABASE_URL", ""), env)
        if len(os.getenv("DISPATCH_SIGNING_SECRET", "")) < 32:
            raise RuntimeError("Missing dispatch signing configuration")
        if not self.url.startswith("postgresql://") or any(
            len(os.getenv(k, "")) < 32 for k in ("SESSION_SECRET", "ACCESS_CODE_PEPPER")
        ):
            raise RuntimeError("Missing application authentication settings")
        self.root = Path(os.getenv("LOCAL_DATA_DIR") or ROOT)
        if self.local:
            if (
                self.root.resolve().drive.upper() != "D:"
                or urlsplit(self.url).hostname != "127.0.0.1"
                or self.origin != "http://127.0.0.1:5173"
            ):
                raise RuntimeError("Use the local D: cache and loopback services")
        elif not (
            authorized_origin(self.origin)
            and parse_qs(urlsplit(self.url).query).get("sslmode") in (["require"], ["verify-full"])
        ):
            raise RuntimeError("Hosted environments require TLS")
        elif vercel and (
            not (urlsplit(self.url).username or "").startswith(("match_app.", f"match_app_{env}."))
            or any(os.getenv(k) for k in ("DIRECT_DATABASE_URL", "DATABASE_DIRECT_URL"))
        ):
            raise RuntimeError("Use a restricted hosted login")
        # Browser aliases never change the canonical worker or sync origin.
        self.browser_origins = {self.origin}
        if (
            env == "preview"
            and vercel == "1"
            and os.getenv("VERCEL_GIT_COMMIT_REF") == "celeste-eureka"
        ):
            for key in ("VERCEL_BRANCH_URL", "VERCEL_URL"):
                host = os.getenv(key, "").lower()
                if host.endswith(".vercel.app") and authorized_origin("https://" + host):
                    self.browser_origins.add("https://" + host)
        self.downloads = int(os.getenv("DOWNLOAD_CONCURRENCY", "3"))
        if not 1 <= self.downloads <= 3:
            raise RuntimeError("Use one to three downloads")
        self.limits = {
            k: int(os.getenv(k.upper() + "_LIMIT", n))
            for k, n in (("compressed", 2**30), ("processed", 2**31), ("temporary", 2**28))
        }
        if min(self.limits.values()) <= 0:
            raise RuntimeError("Invalid cache limits")


settings = Settings()
engine = create_engine(
    settings.url.replace("postgresql://", "postgresql+psycopg://", 1),
    **(
        {"pool_size": 5, "max_overflow": 2, "pool_timeout": 5, "pool_pre_ping": True}
        if settings.local
        else {
            "pool_size": 1,
            "max_overflow": 2,
            "pool_timeout": 5,
            "pool_pre_ping": True,
            "pool_recycle": 60,
        }
    ),
    connect_args={"connect_timeout": 5, "prepare_threshold": None},
    hide_parameters=True,
)


def connection_failure(url, environment, error):
    """Return a fixed diagnostic only. Driver messages can contain private values."""
    if url.username != f"match_app_{environment}.vswghpcnggjehzbrrtgg":
        return "role"
    if (
        url.host != "aws-1-us-west-2.pooler.supabase.com"
        or url.port != 6543
        or url.database != "postgres"
    ):
        return "pool"
    if not url.password:
        return "missing-password"
    message = str(error).lower()
    for phrase, category in (
        ("password authentication", "authentication"),
        ("wrong password", "authentication"),
        ("authentication failed", "authentication"),
        ("tenant or user", "pool-identity"),
        ("permission denied", "permissions"),
        ("does not exist", "missing-object"),
        ("too many", "capacity"),
        ("timeout", "timeout"),
        ("ssl", "tls"),
        ("resolve", "dns"),
    ):
        if phrase in message:
            return category
    return "unavailable"


@event.listens_for(engine, "handle_error")
def report_database_failure(context):
    if not settings.local and (context.connection is None or context.is_disconnect):
        category = connection_failure(engine.url, settings.environment, context.original_exception)
        logging.getLogger("match_room").error("Database connection category=%s", category)


# local storage, cloud compute, cloud persistence, judge display, visitor display, AI, training
POLICY = {
    # Judge display is limited to the authorized browser. Training is local and project-only.
    "starter": (True, False, False, True, False, False, True),
    "starter_abilities": (True, False, False, True, False, False, True),
    "starter_demo": (True, False, False, True, False, False, False),
    "vct_summary": (True, True, True, True, True, False, False),
    "reference_version": (True, True, True, True, True, False, False),
}


GRID_END = int(datetime(2027, 2, 3, 23, tzinfo=UTC).timestamp())
GRID_REVISION = "af2355877299e99b27e247951415e6fb5a40fc82"


def grid_active(now):
    return os.getenv("GRID_DISABLED", "0") == "0" and now < GRID_END


def training_permitted(source, revision, purpose):
    """Source permission only. Stage, manifest, evaluation and release checks are independent."""
    return (
        settings.local
        and source in ("starter", "starter_abilities")
        and revision == GRID_REVISION
        and purpose == "hackathon-predictive-training"
        and POLICY[source][0]
        and POLICY[source][6]
        and grid_active(datetime.now(UTC).timestamp())
    )


class StarterDenied(PermissionError):
    """The local source is unavailable to this request."""


# Offline readers have no HTTP audience. Web requests begin denied and the
# authenticated dependency narrows the grant to the current request only.
starter_until = ContextVar("starter_until", default=None)


def require_starter():
    now = datetime.now(UTC).timestamp()
    until = starter_until.get()
    if not (settings.local and POLICY["starter"][0] and grid_active(now)) or (
        until is not None and now >= until
    ):
        raise StarterDenied("Historical source disabled")
