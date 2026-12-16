"""Run the built UI, real API and queue locally without polling providers."""

import os
import secrets
import subprocess
import sys
import threading
import time
from contextlib import ExitStack, contextmanager

import uvicorn
from fastapi.staticfiles import StaticFiles

from backend import jobs
from backend.app import app
from backend.auth import encode_password, issue, transaction
from backend.config import settings
from backend.credentials import NAMES


@contextmanager
def temporary(role, with_id=False):
    uid, code = issue(1, "Integrated browser verification", role)
    try:
        yield (uid, code) if with_id else code
    finally:
        with transaction() as db:
            db.execute("DELETE FROM private.codes WHERE id=%s", (uid,))


def offline(event, args):
    if (
        event == "socket.connect"
        and isinstance(args[1], tuple)
        and args[1][0] not in ("127.0.0.1", "::1")
    ):
        raise PermissionError("External connection disabled for this test")


def run(files):
    if not settings.local or settings.origin != "http://127.0.0.1:5173":
        raise RuntimeError("Loopback only")
    sys.addaudithook(offline)
    for name in NAMES:
        os.environ.pop(name, None)
    password = secrets.token_urlsafe()
    os.environ["ADMIN_ACCESS_HASH"] = encode_password(password)
    app.mount("/", StaticFiles(directory="frontend/dist", html=True))
    server = uvicorn.Server(
        uvicorn.Config(
            app, host="127.0.0.1", port=5173, lifespan="off", access_log=False, log_level="warning"
        )
    )
    thread = threading.Thread(target=server.run, daemon=True)
    thread.start()
    for _ in range(120):
        if server.started:
            break
        time.sleep(0.1)
    if not server.started:
        raise RuntimeError("Port unavailable")
    stop = threading.Event()
    worker = threading.Thread(target=jobs.scheduler, args=(stop,), daemon=True)
    worker.start()
    with ExitStack() as stack:
        try:
            allowed = [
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
            ]
            env = {k: v for k, v in os.environ.items() if k.upper() in allowed}
            for key in ("STUDY", "LAB", "COACH", "INTEGRATION"):
                env[key + "_SESSION"] = stack.enter_context(
                    temporary("participant" if key in ("INTEGRATION", "STUDY") else "visitor")
                )
            env["COACH_ADMIN"] = password
            if files == ["device"]:
                import json

                from benchmarks.phase8_preview import device
                from scripts.local import ROOT

                result = device(stack.enter_context(temporary("judge")), hosted=False)
                path = ROOT / "benchmarks" / f"local-phase8-device-{time.time_ns()}.json"
                with path.open("x") as stream:
                    json.dump(result, stream)
                print(path.name)
                return
            choices = {"integration", "study", "lab", "coach", "isolation"}
            if not files or "isolation" in files:
                env["ISOLATION_ADMIN"] = password
                for mode in ("DARK", "LIGHT"):
                    uid, code = stack.enter_context(temporary("visitor", with_id=True))
                    env["ISOLATION_" + mode] = code
                    env["ISOLATION_" + mode + "_ID"] = str(uid)
            if not set(files) <= choices:
                raise ValueError("Unsupported suite")
            process = subprocess.run(
                [
                    "node",
                    "node_modules/@playwright/test/cli.js",
                    "test",
                    *(name + ".spec.ts" for name in sorted(files or choices)),
                    "-c",
                    "coach.config.ts",
                ],
                cwd="frontend",
                env=env,
                capture_output=True,
                check=False,
                timeout=600,
            )
            output = process.stdout + process.stderr
            for key, val in env.items():
                if key.startswith("ISOLATION_") or key.endswith(("_ADMIN", "_SESSION")):
                    output = output.replace(val.encode(), b"[private]")
            for line in output.decode("utf8", "replace").splitlines():
                if any(
                    token in line
                    for token in (
                        " passed",
                        " failed",
                        "Error:",
                        "spec.ts:",
                        "Acknowledgment",
                        "Hover",
                        "A4 ",
                        "Letter ",
                    )
                ):
                    print(line[:180])
            process.check_returncode()
        finally:
            stop.set()
            jobs.wake.set()
            server.should_exit = True
            thread.join(10)
            worker.join(55)
            if worker.is_alive() or thread.is_alive():
                raise RuntimeError("Server still busy")


if __name__ == "__main__":
    run(sys.argv[1:])
