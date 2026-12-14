"""Compare independently authorized VCT samples. Record sanitized timings only."""

import json
import os
import re
import subprocess
import sys
import time
from uuid import uuid4

import httpx
import psutil

from benchmarks.hosted import client, database
from benchmarks.phase2_preview import login
from benchmarks.phase3 import REQUEST
from scripts.preview import ORIGIN, ROOT, load_preview

STORAGE = """SELECT pg_database_size(current_database()) db_bytes,
pg_total_relation_size('private.analysis_scopes') scope_bytes,
pg_indexes_size('private.analysis_scopes') scope_indexes,
pg_total_relation_size('private.search_cursors') cursor_bytes,
(SELECT count(*) FROM private.analysis_scopes) scopes"""


def local():
    from fastapi.testclient import TestClient

    from backend.app import app
    from backend.auth import issue, transaction
    from backend.config import settings

    user, code = issue()
    try:
        with transaction() as db:
            before = db.execute(STORAGE).fetchone()
        c = TestClient(app, base_url="https://localhost", headers={"Origin": settings.origin})
        assert c.post("/api/v1/auth/access-code", json={"code": code}).status_code == 200
        result = compare(c, True)
        with transaction() as db:
            after = db.execute(STORAGE).fetchone()
        return {**result, "before": before, "after": after}
    finally:
        with transaction() as db:
            db.execute("DELETE FROM private.codes WHERE id=%s", (user,))


def compare(c, is_local):
    prefix = "/api/v1"
    assert c.get(prefix + "/admin/resources").status_code in (401, 403)
    sid = c.post(prefix + "/scopes/resolve", json=REQUEST).json()["id"]
    url = prefix + "/analysis/" + sid
    assert c.get(prefix + "/analysis/" + str(uuid4()) + "/quality").status_code == 404
    assert c.get(url + "/quality?team=denied").status_code == 404
    runs = []
    masks = []
    for i in range(6):
        t, cpu = time.perf_counter(), time.process_time()
        r = c.get(url + ("/telemetry" if i == 1 else "/quality"))
        elapsed = time.perf_counter() - t
        cpu_ms = (time.process_time() - cpu) * 1000
        assert r.status_code == 200, r.status_code
        item = r.json()
        assert item["scopeId"] == sid and item["state"] == "Partial"
        assert item["eligible"] == 3 and item["sampleSize"] == 3
        assert all(
            next(cell["valid"] for cell in g["cells"] if cell["name"] == "Position") is None
            for g in item["maps"]
        )
        masks.append(item["maskDigest"])
        if is_local:
            rss = psutil.Process().memory_info().rss
        else:
            timing = r.headers["server-timing"]
            cpu_ms = float(re.search(r"process;dur=([0-9.]+)", timing)[1])
            rss = int(re.search(r"rss;desc=(\d+)", timing)[1])
        runs.append(
            {
                "bytes": len(r.content),
                "wallMs": round(elapsed * 1000, 2),
                "processMs": round(cpu_ms, 3),
                "rss": rss,
            }
        )
    assert len(set(masks)) == 1 and max(x["bytes"] for x in runs) < 512 * 1024
    links = prefix + "/evidence/" + item["evidenceIds"][0] + "/links?scopeId=" + sid
    assert c.get(links).status_code == 200 and c.get(links + "&roundId=2").status_code == 404
    assert c.post(prefix + "/auth/logout", json={}).status_code == 200
    assert c.get(links).status_code == 401 and c.get(url + "/quality").status_code == 401
    return {"runs": runs, "digest": masks[0], "version": item["sourceVersions"][1]}


def remote():
    load_preview(admin=True)
    protected = httpx.get(ORIGIN + "/api/v1/health", follow_redirects=False, timeout=20).status_code
    assert protected in (302, 307, 401, 403)
    with database() as db, client() as c:
        before = db.execute(STORAGE).fetchone()
        login(c)
        result = compare(c, False)
        after = db.execute(STORAGE).fetchone()
    return {**result, "before": before, "after": after, "protected": protected}


def browser():
    from scripts.preview import protection

    load_preview()
    names = [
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
    env = {k: v for k, v in os.environ.items() if k.upper() in names}
    env.update(
        MATCH_PREVIEW_CODE=os.environ["MATCH_PREVIEW_CODE"],
        MATCH_PREVIEW_ORIGIN=ORIGIN,
        MATCH_PREVIEW_PROTECTION=protection(),
    )
    run = subprocess.run(
        ["node", "frontend/phase4.mjs"], env=env, stdout=subprocess.PIPE, check=True, timeout=180
    )
    return json.loads(run.stdout)


if __name__ == "__main__":
    try:
        tag = sys.argv[1]
        result = {"local": local, "preview": remote, "browser": browser}[tag]()
        path = ROOT / "benchmarks" / f"phase4-{tag}-{time.time_ns()}.json"
        with path.open("x") as out:
            json.dump(result, out)
        print(path.name, json.dumps(result))
    except Exception as exc:  # noqa: BLE001 - Never expose connection or browser secrets.
        print(
            type(exc).__name__,
            [
                (os.path.basename(f.tb_frame.f_code.co_filename), f.tb_lineno)
                for f in [exc.__traceback__, exc.__traceback__.tb_next]
                if f
            ],
        )
        sys.exit(1)
