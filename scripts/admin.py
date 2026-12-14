"""One-time bootstrap for the private local workstation."""

import os
import secrets

from backend.auth import encode_password
from backend.config import ROOT, settings


def bootstrap():
    if not settings.local or os.getenv("ADMIN_ACCESS_HASH"):
        raise SystemExit("Use only with an unconfigured local administrator")
    password = secrets.token_urlsafe(32)
    with (ROOT / "administrator.private").open("x", encoding="ascii") as out:
        out.write(password)
    with (ROOT / ".env").open("a", encoding="ascii") as out:
        out.write("\nADMIN_ACCESS_HASH=" + encode_password(password) + "\n")
    print("Local administrator created in the private data directory")


if __name__ == "__main__":
    bootstrap()
