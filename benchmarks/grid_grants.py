"""Judge access and revocation only. The origin and credentials are scoped by scripts.preview."""

import hashlib
import json
import re
import sys
import time

import httpx
import psutil

from scripts.preview import ORIGIN, ROOT, load_preview, protection


def measure(preview):
    if preview:
        load_preview()
    from backend.auth import issue, transaction
    from backend.config import GRID_END, GRID_REVISION, settings

    assert settings.local != preview
    route = "/api/v1/device/access"
    protected = None
    if preview:
        protected = httpx.get(ORIGIN + route, follow_redirects=False).status_code
        assert protected in (302, 307, 401, 403)
        client = httpx.Client(
            base_url=ORIGIN,
            follow_redirects=False,
            timeout=15,
            headers={"Origin": ORIGIN, "x-vercel-protection-bypass": protection()},
        )
    else:
        from fastapi.testclient import TestClient

        from backend.app import app

        client = TestClient(app, base_url="https://localhost", headers={"Origin": settings.origin})
    owner, code = issue(1, "Temporary evaluation access check", "judge")
    runs = []
    try:
        assert client.get(route).status_code == 401
        assert client.post("/api/v1/auth/access-code", json={"code": code}).status_code == 200
        for _ in range(3):
            start = time.perf_counter()
            r = client.get(route)
            wall = round(1000 * (time.perf_counter() - start), 3)
            assert r.status_code == 200 and "no-store" in r.headers["cache-control"]
            g = r.json()
            assert g["enabled"] and g["audience"] == "judge" and g["revision"] == GRID_REVISION
            assert g["until"] <= g["cacheUntil"] <= GRID_END and len(g["material"]) == 64
            timing = r.headers.get("server-timing", "")
            runs.append(
                {
                    "bytes": len(r.content),
                    "wallMs": wall,
                    "rss": int(re.search(r"rss;desc=(\d+)", timing)[1])
                    if preview
                    else psutil.Process().memory_info().rss,
                    "cpuMs": float(re.search(r"process;dur=([0-9.]+)", timing)[1]) if preview else None,
                }
            )
    finally:
        with transaction() as db:
            db.execute("UPDATE private.codes SET revoked=true,expires=now() WHERE id=%s", (owner,))
            db.execute("DELETE FROM private.sessions WHERE owner=%s", (owner,))
            if not preview:
                db.execute("DELETE FROM private.codes WHERE id=%s", (owner,))
    assert client.get(route).status_code == 401
    client.close()
    return {"protected": protected, "revoked": 401, "runs": runs}


if __name__ == "__main__":
    mode = sys.argv[1]
    assert mode in ("api", "protected")
    report = measure(mode == "protected")
    name = ROOT / "benchmarks" / f"phase5-{mode}-{time.time_ns()}.json"
    with name.open("x", encoding="utf8") as f:
        json.dump(report, f)
    print(name.name, hashlib.sha256(name.read_bytes()).hexdigest(), report)
