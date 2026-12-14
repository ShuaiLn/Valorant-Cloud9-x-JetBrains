"""Compare independently authorized VCT samples. Record sanitized timings only."""

import json
import re
import sys
import time

import httpx
import psutil

from benchmarks.hosted import client, database
from benchmarks.phase2_preview import login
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
    route = "/api/v1/device/access"
    assert c.get("/api/v1/admin/resources").status_code in (401, 403)
    runs = []
    for _ in range(3):
        t = time.perf_counter()
        r = c.get(route)
        elapsed = 1000 * (time.perf_counter() - t)
        assert r.status_code == 200 and "no-store" in r.headers.get("cache-control", "")
        grant = r.json()
        assert grant["enabled"] and grant["until"] <= grant["cacheUntil"] <= 1801695600
        assert set(grant) == {"enabled", "namespace", "material", "cacheUntil", "until"}
        assert grant["namespace"] != grant["material"] and len(grant["material"]) == 64
        if is_local:
            cpu = None
            rss = psutil.Process().memory_info().rss
        else:
            timing = r.headers["server-timing"]
            cpu = float(re.search(r"process;dur=([0-9.]+)", timing)[1])
            rss = int(re.search(r"rss;desc=(\d+)", timing)[1])
        runs.append({"bytes": len(r.content), "wallMs": round(elapsed, 3), "processMs": cpu, "rss": rss})
    return {"runs": runs}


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


if __name__ == "__main__":
    tag = sys.argv[1]
    result = {"api": local, "protected": remote}[tag]()
    path = ROOT / "benchmarks" / f"device-{tag}-{time.time_ns()}.json"
    with path.open("x") as out:
        json.dump(result, out)
    print(tag, result["runs"], result["after"]["db_bytes"] - result["before"]["db_bytes"])
