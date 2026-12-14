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
    from backend.fusion import digest

    prefix = "/api/v1"
    assert c.get(prefix + "/admin/resources").status_code in (401, 403)
    sid = c.post(prefix + "/scopes/resolve", json=REQUEST).json()["id"]
    report = c.get(prefix + f"/analysis/{sid}/quality").json()
    game = report["maps"][0]
    match = report["matchId"]
    mid = game["mapId"]
    q = {"scopeId": sid, "team": report["team"], "module": report["module"]}
    cal = prefix + f"/maps/{mid}/calibration"
    obs = prefix + f"/matches/{match}/observations"
    map_query = dict(q, matchId=match)
    state_query = dict(q, mapId=mid, limit=10)
    assert c.get(cal, params=dict(map_query, patch="0.00")).status_code == 409
    assert c.get(obs, params=dict(state_query, scopeId=uuid4())).status_code == 404
    runs = []
    seen = {}
    for name, path, params in [("map", cal, map_query), ("events", obs, state_query)]:
        hashes = set()
        for _ in range(4):
            wall, cpu = time.perf_counter(), time.process_time()
            r = c.get(path, params=params)
            wall_ms = (time.perf_counter() - wall) * 1000
            cpu_ms = (time.process_time() - cpu) * 1000
            assert r.status_code == 200
            body = r.json()
            assert body["scopeId"] == sid and body["mapId"] == mid
            if name == "events":
                assert all(row["time"] is None and row["players"] is None for row in body["events"])
                cursor = body["nextCursor"]
                hashes.add(digest(body["events"]))
            else:
                assert not body["overlay"] and not body["landmarks"]
                hashes.add(
                    digest([body[k] for k in ("map", "patch", "overlay", "floor", "sourceVersions")])
                )
            if is_local:
                rss = psutil.Process().memory_info().rss
            else:
                timing = r.headers["server-timing"]
                cpu_ms = float(re.search(r"process;dur=([0-9.]+)", timing)[1])
                rss = int(re.search(r"rss;desc=(\d+)", timing)[1])
            runs.append(
                {
                    "name": name,
                    "wallMs": round(wall_ms, 3),
                    "processMs": round(cpu_ms, 3),
                    "rss": rss,
                    "bytes": len(r.content),
                }
            )
        assert len(hashes) == 1
        seen[name] = hashes.pop()
    assert cursor
    second = c.get(obs, params=dict(state_query, cursor=cursor)).json()
    assert second["events"][0]["roundId"] > body["events"][-1]["roundId"]
    assert c.get(obs, params=dict(state_query, cursor=cursor, limit=5)).status_code == 400
    return {
        "digests": seen,
        "runs": runs,
        "version": report["sourceVersions"][1],
        "mask": report["maskDigest"],
    }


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
        ["node", "frontend/phase4-native.mjs"], env=env, stdout=subprocess.PIPE, check=True, timeout=180
    )
    return json.loads(run.stdout)


if __name__ == "__main__":
    try:
        tag = sys.argv[1]
        result = {"local": local, "preview": remote, "browser": browser}[tag]()
        path = ROOT / "benchmarks" / f"native-{tag}-{time.time_ns()}.json"
        with path.open("x") as out:
            json.dump(result, out)
        print(path.name)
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
