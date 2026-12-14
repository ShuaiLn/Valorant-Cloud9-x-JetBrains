"""Targeted authorized browser check. The existing Preview relay stays origin-bound."""

import hashlib
import json
import os
import subprocess
import sys
import time

from benchmarks.phase5 import services
from scripts.preview import ROOT, load_preview, protection


def run(mode):
    if mode not in ("local", "preview"):
        raise ValueError("Unknown target")
    sid = (
        subprocess.check_output(
            [
                sys.executable,
                "-B",
                "-c",
                "from benchmarks.phase5_scout import reference; print(reference()[0])",
            ]
        )
        .decode()
        .strip()
    )
    local = mode == "local"
    if not local:
        load_preview()
    from backend.auth import issue, transaction
    from backend.config import settings

    if local != settings.local:
        raise ValueError("Target mismatch")
    env = {
        k: v
        for k, v in os.environ.items()
        if k.upper()
        in [
            "PATH",
            "SYSTEMROOT",
            "LOCALAPPDATA",
            "APPDATA",
            "USERPROFILE",
            "PROGRAMFILES",
            "PROGRAMFILES(X86)",
            "PROGRAMDATA",
            "TEMP",
            "TMP",
            "COMSPEC",
            "HOMEDRIVE",
            "HOMEPATH",
            "WINDIR",
            "PATHEXT",
        ]
    }
    owner, code = issue(1, "Temporary supplementary check", "judge")
    try:
        with services(local):
            payload = {
                "origin": settings.origin,
                "series": sid,
                "judge": code,
                "protection": None if local else protection(),
            }
            data = subprocess.check_output(
                ["node", "frontend/phase5-supplement.mjs"],
                env=env,
                input=json.dumps(payload).encode(),
                timeout=180,
            )
        result = json.loads(data)
        path = ROOT / "benchmarks" / f"phase5-supplement-{mode}-{time.time_ns()}.json"
        with path.open("xb") as out:
            out.write(data)
        print(path.name, hashlib.sha256(data).hexdigest(), result)
    finally:
        with transaction() as db:
            db.execute("UPDATE private.codes SET revoked=true,expires=now() WHERE id=%s", (owner,))
            db.execute("DELETE FROM private.sessions WHERE owner=%s", (owner,))
            if local:
                db.execute("DELETE FROM private.codes WHERE id=%s", (owner,))


if __name__ == "__main__":
    run(sys.argv[1])
