"""Explicit local sender and separate protected Preview reader for Phase 1E."""

import json
import os
import sys
import time
from datetime import UTC, datetime

from scripts.preview import ROOT, load_preview


def deliver():
    from backend import cache, sync
    from backend.auth import transaction
    from backend.config import settings

    assert settings.local
    os.environ["SYNC_ENABLED"] = "1"
    with transaction() as db:
        source = db.execute("SELECT revision,payload FROM private.sample").fetchone()
        items = [cache.summary(x) for x in source["payload"]]
        sync.enqueue(db, source["revision"], items)
    counters = sync.drain()
    assert counters["accepted"] == counters["claimed"], counters
    compare, headers = sync.envelope(
        "compare",
        [{k: v for k, v in sync.packet(source["revision"], x).items() if k != "result"} for x in items],
    )
    assert len(sync.send(compare, headers)["accepted"]) == len(items)
    return {
        **counters,
        "comparison_bytes": len(compare),
        "version": source["revision"],
        "matched": len(items),
    }


def verify():
    load_preview()
    from backend.cache import summary
    from backend.fusion import digest
    from benchmarks.hosted import client
    from scripts.reference import sample

    # Use the independently pinned local snapshot. Only the protected HTTP service reads Supabase.
    local = sample()
    source = {"payload": local["matches"], "revision": local["version"]}
    with client() as c:
        assert c.get("/api/v1/sync/status").status_code == 401
        assert c.post("/api/v1/internal/sync/results", content=b"{}").status_code == 403
        assert (
            c.post(
                "/api/v1/auth/access-code", json={"code": os.environ["MATCH_PREVIEW_CODE"]}
            ).status_code
            == 200
        )
        response = c.get("/api/v1/sync/status")
        assert response.status_code == 200 and response.json()["configured"]
        size = len(response.content)
        for row in source["payload"]:
            r = c.get("/api/v1/sync/results/" + row["id"])
            assert r.status_code == 200 and r.json()["payload"] == summary(row)
            assert digest(r.json()["payload"]) == r.json()["content_hash"]
            assert r.json()["version"] == local["version"]
            size += len(r.content)
        assert c.post("/api/v1/auth/logout").status_code == 200
    return {
        "version": source["revision"],
        "verified": len(source["payload"]),
        "bytes_read": size,
        "region": response.headers["x-vercel-id"].split("::")[:2],
    }


if __name__ == "__main__":
    start = time.monotonic()
    mode = sys.argv[1]
    result = {"deliver": deliver, "verify": verify}[mode]()
    result.update(
        mode=mode, wall_s=round(time.monotonic() - start, 5), utc=datetime.now(UTC).isoformat()
    )
    print(json.dumps(result))
    with (ROOT / "benchmarks" / "sync-preview.jsonl").open("a", encoding="utf8") as f:
        f.write(json.dumps(result) + "\n")
