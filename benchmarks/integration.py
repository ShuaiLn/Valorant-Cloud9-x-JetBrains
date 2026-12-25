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
def temporary(role, with_id=False, label="Integrated browser verification"):
    uid, code = issue(1, label, role)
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


@contextmanager
def grid_https():
    """Exercise Secure session cookies on WebKit, including Windows loopback."""
    from datetime import datetime, timedelta, timezone
    from ipaddress import ip_address
    from pathlib import Path
    from tempfile import TemporaryDirectory

    from cryptography import x509
    from cryptography.hazmat.primitives import hashes, serialization
    from cryptography.hazmat.primitives.asymmetric import ec

    host = "127.0.0.1"
    key = ec.generate_private_key(ec.SECP256R1())
    name = x509.Name([x509.NameAttribute(x509.NameOID.COMMON_NAME, host)])
    now = datetime.now(timezone.utc)
    cert = (
        x509.CertificateBuilder()
        .subject_name(name)
        .issuer_name(name)
        .public_key(key.public_key())
        .serial_number(x509.random_serial_number())
        .not_valid_before(now - timedelta(minutes=1))
        .not_valid_after(now + timedelta(hours=1))
        .add_extension(x509.SubjectAlternativeName([x509.IPAddress(ip_address(host))]), False)
        .sign(key, hashes.SHA256())
    )
    with TemporaryDirectory(dir=settings.root / "cache") as folder:
        pem = Path(folder) / "loopback.pem"
        pem.write_bytes(
            cert.public_bytes(serialization.Encoding.PEM)
            + key.private_bytes(
                serialization.Encoding.PEM,
                serialization.PrivateFormat.PKCS8,
                serialization.NoEncryption(),
            )
        )
        previous = settings.origin, settings.browser_origins
        settings.origin = "https://127.0.0.1:5173"
        settings.browser_origins = {settings.origin}
        try:
            yield str(pem)
        finally:
            settings.origin, settings.browser_origins = previous


def run(files):
    if not settings.local or settings.origin != "http://127.0.0.1:5173":
        raise RuntimeError("Loopback only")
    sys.addaudithook(offline)
    for name in NAMES:
        os.environ.pop(name, None)
    if files == ["grid33"]:
        with grid_https() as cert:
            return _serve(files, cert)
    return _serve(files)


def _serve(files, cert=None):
    password = secrets.token_urlsafe()
    os.environ["ADMIN_ACCESS_HASH"] = encode_password(password)
    app.mount("/", StaticFiles(directory="frontend/dist", html=True))
    server = uvicorn.Server(
        uvicorn.Config(
            app, host="127.0.0.1", port=5173, lifespan="off", access_log=False, log_level="warning",
            ssl_certfile=cert,
        )
    )
    def run_server():
        if cert and sys.platform == "win32":
            # Proactor TLS shutdown can lose connection_lost on a browser reset.
            import asyncio

            asyncio.run(server.serve(), loop_factory=asyncio.SelectorEventLoop)
        else:
            server.run()

    thread = threading.Thread(target=run_server, daemon=True)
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
                    temporary("project" if key in ("INTEGRATION", "STUDY") else "summary")
                )
            env["COACH_ADMIN"] = password
            if "grid33" in files and "PLAYWRIGHT_BROWSERS_PATH" in os.environ:
                env["PLAYWRIGHT_BROWSERS_PATH"] = os.environ["PLAYWRIGHT_BROWSERS_PATH"]
            if "settings33" in files:
                label = "Management rehearsal " + secrets.token_hex(6)
                stack.enter_context(temporary("summary", label=label))
                env["EC11_LABEL"] = label
            if files == ["device"]:
                import json

                from benchmarks.phase8_preview import device
                from scripts.local import ROOT

                result = device(stack.enter_context(temporary("evaluation")), hosted=False)
                path = ROOT / "benchmarks" / f"local-phase8-device-{time.time_ns()}.json"
                with path.open("x") as stream:
                    json.dump(result, stream)
                print(path.name)
                return
            choices = {"integration", "study", "lab", "coach", "isolation","briefing33","settings33"}
            if "briefing33" in files and os.getenv("EC10_CAPTURE") == "1":
                env["EC10_CAPTURE"] = "1"
            if cert:
                choices.add("grid33")
                env["EVIDENCE_SESSION"] = stack.enter_context(temporary("evaluation"))
            if {"foundations33","findings33","acceptance33","preparation33"}.intersection(files):
                choices.update({"foundations33","findings33","acceptance33","preparation33"})
                env["EVIDENCE_SESSION"] = stack.enter_context(temporary("evaluation"))
            if not files or "isolation" in files:
                env["ISOLATION_ADMIN"] = password
                for mode in ("DARK", "LIGHT"):
                    uid, code = stack.enter_context(temporary("summary", with_id=True))
                    env["ISOLATION_" + mode] = code
                    env["ISOLATION_" + mode + "_ID"] = str(uid)
            if {"activity32", "evidence32", "selection32", "replay32","spatial32"}.intersection(files):
                from pathlib import Path

                out = Path(os.environ["ACTIVITY_RESULTS"]).resolve()
                assert out.is_relative_to(Path("D:/ValorantIntelligenceData/checkpoints"))
                out.mkdir()
                env["ACTIVITY_RESULTS"] = str(out)
                if "replay32" in files and os.getenv("REPLAY_TRACE") == "1":
                    env["REPLAY_TRACE"] = "1"
                if os.getenv("ACTIVITY_CAPTURE") == "1":
                    env["ACTIVITY_CAPTURE"] = "1"
                choices.update({"activity32", "evidence32", "selection32", "replay32","spatial32"})
                if {"evidence32", "replay32","spatial32"}.intersection(files):
                    env["EVIDENCE_SESSION"] = stack.enter_context(temporary("evaluation"))
            if files == ["entry"]:
                from pathlib import Path

                out = Path(os.environ["ENTRY_RESULTS"]).resolve()
                assert out.is_relative_to(Path("D:/ValorantIntelligenceData/checkpoints"))
                out.mkdir()
                env["ENTRY_RESULTS"] = str(out)
                env["ENTRY_SESSION"] = stack.enter_context(temporary("evaluation"))
                env["ENTRY_MODE"] = os.getenv("ENTRY_MODE", "full")
                choices.add("entry")
            if not set(files) <= choices:
                raise ValueError("Unsupported suite")
            process = subprocess.run(
                [
                    "node",
                    "node_modules/@playwright/test/cli.js",
                    "test",
                    *(name + ".spec.ts" for name in sorted(files or choices)),
                    *(["--grep", "local project uses scoped"] if files == ["findings33"] and os.getenv("EC05_PROJECT_ONLY") == "1" else []),
                    "-c",
                    "coach.config.ts",
                    "--output",
                    f"D:/ValorantIntelligenceData/cache/browser-results-{time.time_ns()}",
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
                        "EC12 ",
                        "EC11 ",
                        "EC10 ",
                        "EC09 ",
                        "EC08 ",
                        "EC05 ",
                        "EC07 ",
                        "EC02 ",
                        "EC04 ",
                        "EC06 ",
                        "EC03 ",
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
                    print(line[:180].replace("›", ">"))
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
