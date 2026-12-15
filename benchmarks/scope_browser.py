"""Supplemental browser check, with temporary judge and private aggregate captures."""

import json
import os
import subprocess
import sys
import time

from benchmarks.phase5 import services
from scripts.preview import load_preview, protection
from scripts.recovery import ROOT


def check():
    if sys.argv[1:] not in ([], ["preview"]):
        raise ValueError("Unknown target")
    preview = bool(sys.argv[1:])
    if preview:
        load_preview()
    from backend.auth import issue, transaction
    from backend.config import GRID_END, require_starter, settings

    if settings.local == preview or time.time() >= GRID_END:
        raise RuntimeError("Wrong target or expired")
    if not preview:
        require_starter()
    rows = json.loads((ROOT / "benchmarks" / "scope-sampling.json").read_bytes())
    sample = rows[0]
    group = next(
        row
        for row in rows
        if row["patch"] == "12.04"
        and len({s["sid"] for s in rows if s["team"] == row["team"] and s["patch"] == row["patch"]}) >= 2
    )
    pair = list(
        dict.fromkeys(
            r["sid"] for r in rows if r["team"] == group["team"] and r["patch"] == group["patch"]
        )
    )[:2]
    env = {
        k: v
        for k, v in os.environ.items()
        if k.upper()
        in {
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
        }
    }
    owner, code = issue(1, "Temporary scope verification", "judge")
    try:
        with services(not preview):
            args = {
                "protection": protection() if preview else None,
                "origin": settings.origin,
                "series": sample["sid"],
                "team": sample["team"],
                "judge": code,
                "pair": pair,
                "other": group["team"],
            }
            data = subprocess.check_output(
                ["node", "frontend/scope-check.mjs"],
                env=env,
                input=json.dumps(args).encode(),
                timeout=205,
            )
        path = ROOT / "benchmarks" / f"scope-browser-{settings.local}-{time.time_ns()}.json"
        path.write_bytes(data)
        print(path.name, json.loads(data))
    finally:
        with transaction() as db:
            db.execute("DELETE FROM private.sessions WHERE owner=%s", (owner,))
            if preview:
                db.execute("UPDATE private.codes SET revoked=true,expires=now() WHERE id=%s", (owner,))
            else:
                db.execute("DELETE FROM private.codes WHERE id=%s", (owner,))


if __name__ == "__main__":
    check()
