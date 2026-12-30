"""Run the scoped Worker regression with disposable identities on loopback HTTPS."""

import asyncio
from concurrent.futures import ThreadPoolExecutor
import os
import subprocess
import sys
import threading
import time
from pathlib import Path

from benchmarks import integration as local


def main():
    script = Path(__file__).with_suffix(".cjs")
    if len(sys.argv) > 1 and sys.argv[1] in {"dashboard", "grid", "cap", "cap-ui", "retry", "corrective"}:
        script = script.with_name(sys.argv.pop(1) + ".cjs")
    output = Path(os.environ["TEMP"]).resolve(strict=True)
    if (
        not local.settings.local
        or local.settings.origin != "http://127.0.0.1:5173"
        or output.drive.upper() != "D:"
        or output.is_relative_to(Path.cwd())
        or sys.platform != "win32"
    ):
        raise RuntimeError("Use the Windows local profile and private D-drive TEMP directory")
    sys.addaudithook(local.offline)
    for name in local.NAMES:
        os.environ.pop(name, None)
    local.app.mount("/", local.StaticFiles(directory="frontend/dist", html=True))
    with local.grid_https() as pem:
        config = local.uvicorn.Config(
            local.app,
            host="127.0.0.1",
            port=5173,
            lifespan="off",
            access_log=False,
            log_level="warning",
            ssl_certfile=pem,
        )
        server = local.uvicorn.Server(config)
        thread = threading.Thread(
            target=lambda: asyncio.run(server.serve(), loop_factory=asyncio.SelectorEventLoop),
            daemon=True,
        )
        thread.start()
        try:
            for _ in range(100):
                if server.started or not thread.is_alive():
                    break
                time.sleep(0.1)
            if not server.started:
                raise RuntimeError("Loopback HTTPS unavailable")
            allowed = {
                "PATH",
                "APPDATA",
                "LOCALAPPDATA",
                "SYSTEMROOT",
                "COMSPEC",
                "PROGRAMDATA",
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
                "PLAYWRIGHT_BROWSERS_PATH",
            }
            env = {k: v for k, v in os.environ.items() if k.upper() in allowed}
            def exercise(args):
                with local.temporary("evaluation") as code:
                    return subprocess.run(
                        ["node", str(script.resolve()), *args],
                        cwd="frontend",
                        env={**env, "EVIDENCE_SESSION": code},
                        timeout=1200,
                        check=False,
                    ).returncode

            if len(sys.argv) > 1 and sys.argv[1] == "engines":
                # Independent browser contexts and credentials. Never overlap
                # performance measurement or server jobs with this matrix.
                runs = [[engine, *sys.argv[2:]] for engine in ("chromium", "firefox", "webkit")]
                with ThreadPoolExecutor(max_workers=2) as pool:
                    return int(any(list(pool.map(exercise, runs))))
            return exercise(sys.argv[1:])
        finally:
            server.should_exit = True
            thread.join(10)


if __name__ == "__main__":
    sys.exit(main())
