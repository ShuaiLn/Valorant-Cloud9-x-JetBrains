import os
from datetime import UTC, datetime
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.pool import NullPool

ROOT = Path("D:/ValorantIntelligenceData")
if not os.getenv("VERCEL") and os.getenv("APP_ENV", "local") == "local":
    load_dotenv(ROOT / ".env", interpolate=False)


class Settings:
    def __init__(self):
        env = os.getenv("APP_ENV", "")
        self.local = env == "local"
        if env not in {"local", "preview"} or (
            os.getenv("VERCEL") and (self.local or os.getenv("VERCEL_ENV") != "preview")
        ):
            raise RuntimeError("Invalid environment")
        self.origin = os.getenv("APP_BASE_URL", "").rstrip("/")
        self.url = os.getenv("DATABASE_URL", "")
        if not self.url.startswith("postgresql://") or any(
            len(os.getenv(k, "")) < 32
            for k in ("SESSION_SECRET", "ACCESS_CODE_PEPPER", "DISPATCH_SIGNING_SECRET")
        ):
            raise RuntimeError("Missing database or authentication settings")
        self.root = Path(os.getenv("LOCAL_DATA_DIR") or ROOT)
        if self.local:
            if (
                self.root.resolve().drive.upper() != "D:"
                or urlsplit(self.url).hostname != "127.0.0.1"
                or self.origin != "http://127.0.0.1:5173"
            ):
                raise RuntimeError("Use the local D: cache and loopback services")
        elif not (
            self.origin.startswith("https://")
            and urlsplit(self.origin).path == ""
            and parse_qs(urlsplit(self.url).query).get("sslmode") in (["require"], ["verify-full"])
        ):
            raise RuntimeError("Preview requires TLS")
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
        else {"poolclass": NullPool}
    ),
    connect_args={"connect_timeout": 5, "prepare_threshold": None},
    hide_parameters=True,
)

# local storage, cloud compute, cloud persistence, judge display, visitor display, AI, training
POLICY = {
    "starter": (True, False, False, False, False, False, False),
    "starter_demo": (True, False, False, True, False, False, False),
    "vct_summary": (True, True, True, True, True, False, False),
    "reference_version": (True, True, True, True, True, False, False),
}


def require_starter():
    if not (
        settings.local
        and POLICY["starter"][0]
        and os.getenv("GRID_DISABLED") != "1"
        and datetime.now(UTC) < datetime(2027, 2, 3, 23, tzinfo=UTC)
    ):
        raise PermissionError("Historical source disabled")
