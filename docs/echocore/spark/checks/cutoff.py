import asyncio
import os
import subprocess
import sys
import threading
import time
from pathlib import Path

sys.path.insert(0, os.getcwd())
from benchmarks import integration as i

d = Path(__file__).resolve().parent
assert Path(os.environ["TEMP"]).resolve().drive.upper() == "D:"
assert sys.argv[1] in {"chromium", "firefox", "webkit"} and sys.argv[2] in {
    "revoke",
    "expire",
    "consent",
    "policy",
}
assert i.settings.local and i.settings.origin == "http://127.0.0.1:5173"
sys.addaudithook(i.offline)
for n in i.NAMES:
    os.environ.pop(n, None)
i.app.mount("/", i.StaticFiles(directory="frontend/dist", html=True))
with i.grid_https() as pem:
    i.settings.origin = "https://127.0.0.1:5174"
    i.settings.browser_origins = {i.settings.origin}
    server = i.uvicorn.Server(
        i.uvicorn.Config(
            i.app,
            host="127.0.0.1",
            port=5174,
            lifespan="off",
            access_log=False,
            log_level="warning",
            ssl_certfile=pem,
        )
    )
    thread = threading.Thread(
        target=lambda: asyncio.run(server.serve(), loop_factory=asyncio.SelectorEventLoop), daemon=True
    )
    thread.start()
    try:
        for _ in range(100):
            if server.started:
                break
            time.sleep(0.1)
        assert server.started
        env = {
            k: v
            for k, v in os.environ.items()
            if k.upper()
            in ["PATH", "APPDATA", "LOCALAPPDATA", "SYSTEMROOT", "COMSPEC", "PROGRAMDATA", "SYSTEMDRIVE", "USERPROFILE", "TEMP", "TMP", "PATHEXT", "PROGRAMFILES", "PROGRAMFILES(X86)", "WINDIR", "HOMEDRIVE", "HOMEPATH"]
        }
        env["PLAYWRIGHT_BROWSERS_PATH"] = r"D:\ValorantIntelligenceData\cache\grid-browsers"
        with i.temporary("evaluation", True) as (uid, code), i.temporary("summary") as other:
            env["SECOND_SESSION"] = other
            env["EVIDENCE_SESSION"] = code
            from backend import auth

            with subprocess.Popen(
                ["node", str(d / "cutoff.cjs"), sys.argv[1], sys.argv[2]],
                cwd="frontend",
                env=env,
                stdout=subprocess.PIPE,
                stdin=subprocess.PIPE,
                text=True,
            ) as p:
                line = p.stdout.readline().strip()
                if line == "CUT":
                    if sys.argv[2] == "revoke":
                        auth.revoke(uid)
                    elif sys.argv[2] == "policy":
                        # In-process fixture only. Remove the evaluation grant
                        # without ending the participant session.
                        from unittest.mock import patch

                        policy = list(auth.POLICY["starter"])
                        policy[3] = False
                        with patch.dict(auth.POLICY, {"starter": policy}):
                            print(p.communicate("ack\n", timeout=100)[0].strip())
                        sys.exit(p.returncode)
                    elif sys.argv[2] == "expire":
                        with auth.transaction() as db:
                            assert (
                                db.execute(
                                    "update private.codes set expires=now()-interval '1 minute' where id=%s",
                                    (uid,),
                                ).rowcount
                                == 1
                            )
                    else:
                        raise ValueError
                    print(p.communicate("ack\n", timeout=100)[0].strip())
                else:
                    print(line)
                    p.wait(timeout=40)

    finally:
        server.should_exit = True
        thread.join(10)
sys.exit(p.returncode)
