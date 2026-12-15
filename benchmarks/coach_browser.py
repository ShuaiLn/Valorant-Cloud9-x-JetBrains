"""Isolated browser exercise. Start the actual job scheduler without source polling."""

import os
import secrets
import subprocess
import threading
import time
from pathlib import Path

import uvicorn
from fastapi.staticfiles import StaticFiles

from backend import history, jobs, scopes
from backend.app import app
from backend.auth import encode_password, issue, transaction
from backend.config import settings


def run():
    if not settings.local:
        raise RuntimeError("Local only")
    password = secrets.token_urlsafe(32)
    os.environ["ADMIN_ACCESS_HASH"] = encode_password(password)
    os.environ.pop("OPENAI_API_KEY", None)
    # Exercise only the deployed VCT summary shape. No GRID index or local DuckDB extension.
    scopes.reference_rosters = lambda source: {}
    history.teams = list
    app.mount("/", StaticFiles(directory="frontend/dist", html=True), name="frontend")
    server = uvicorn.Server(
        uvicorn.Config(
            app, host="127.0.0.1", port=5173, access_log=False, log_level="warning", lifespan="off"
        )
    )
    thread = threading.Thread(target=server.run, daemon=True)
    thread.start()
    for _ in range(150):
        if server.started:
            break
        time.sleep(0.1)
    if not server.started:
        raise RuntimeError("Local port unavailable")
    stop = threading.Event()
    worker = threading.Thread(target=jobs.scheduler, args=(stop,), daemon=True)
    worker.start()
    with transaction() as db:
        db.execute(
            "UPDATE private.codes SET revoked=true WHERE label='Local report browser' AND NOT revoked"
        )
    owner, code = issue(label="Local report browser")
    try:
        env = {
            k: v
            for k, v in os.environ.items()
            if k.upper()
            in {
                "PATH",
                "APPDATA",
                "LOCALAPPDATA",
                "PROGRAMDATA",
                "SYSTEMROOT",
                "COMSPEC",
                "SYSTEMDRIVE",
                "USERPROFILE",
                "TEMP",
                "TMP",
                "PATHEXT",
                "PROGRAMFILES",
                "PROGRAMFILES(X86)",
                "WINDIR",
                "HOMEDRIVE",
                "HOMEPATH",
            }
        }
        subprocess.run(
            [
                "node",
                "node_modules/@playwright/test/cli.js",
                "test",
                "coach.spec.ts",
                "-c",
                "coach.config.ts",
            ],
            env={**env, "COACH_SESSION": code, "COACH_ADMIN": password},
            cwd=Path("frontend"),
            check=True,
        )
    finally:
        server.should_exit = True
        stop.set()
        jobs.wake.set()
        worker.join(10)
        thread.join(10)
        with transaction() as db:
            db.execute("DELETE FROM private.codes WHERE id=%s", (owner,))
            db.execute(
                "DELETE FROM private.admin_sessions WHERE generation=%s",
                (os.environ["ADMIN_ACCESS_HASH"],),
            )


if __name__ == "__main__":
    run()
