"""Isolated browser exercise. Start the actual job scheduler without source polling."""

import os
import subprocess
import threading
import time
from pathlib import Path

import uvicorn
from fastapi.staticfiles import StaticFiles

from backend import history, jobs, scopes
from backend.app import app
from backend.auth import issue, transaction
from backend.config import settings


def run(study=False):
    if not settings.local:
        raise RuntimeError("Local only")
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
    owner, code = issue(label="Phase 7 local browser", audience="participant" if study else "visitor")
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
                "study.spec.ts" if study else "lab.spec.ts",
                "-c",
                "coach.config.ts",
            ],
            env={**env, ("STUDY_SESSION" if study else "LAB_SESSION"): code},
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


if __name__ == "__main__":
    run()
