"""Create a local access code. Keep the secret in the private, access-controlled D: directory."""

import sys

from backend.auth import issue, transaction
from backend.config import settings


def create(path):
    if not settings.local:
        raise SystemExit("Local mode only")
    if path.exists():
        raise SystemExit("A code file already exists. Use a distinct label.")
    owner, code = issue(audience="participant")
    try:
        with path.open("x", encoding="ascii") as f:
            f.write(code)
    except Exception:
        with transaction() as db:
            db.execute("DELETE FROM private.codes WHERE id=%s", (owner,))
        raise
    print("Access code valid seven days. Open privately:", path)


if __name__ == "__main__":
    label = sys.argv[1] if len(sys.argv) > 1 else "developer"
    if not label.isalnum():
        raise SystemExit("Use an alphanumeric label")
    create(settings.root / (label + ".private"))
