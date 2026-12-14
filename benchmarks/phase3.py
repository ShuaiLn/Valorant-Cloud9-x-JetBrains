"""Run the protected Phase 3 checks without transferring credentials between applications."""

import hashlib
import json
import subprocess
import sys
import time

import httpx

from benchmarks.hosted import client, save, signed
from benchmarks.phase2_preview import login
from scripts.preview import ORIGIN, ROOT, load_preview

REQUEST = {"teams": ["vct:LOUD", "vct:Team Vitality"], "n": 5, "modules": ["Results"]}


def fingerprint(data):
    return hashlib.sha256(json.dumps(data["teams"], sort_keys=True).encode()).hexdigest()


def local():
    from backend.auth import issue, transaction
    from backend.dashboard import dashboard
    from backend.scopes import Selection, resolve

    owner = issue()[0]
    try:
        scope = resolve(Selection(**REQUEST), owner)
        print(fingerprint(dashboard(scope["id"], owner)))
    finally:
        with transaction() as db:
            db.execute("DELETE FROM private.codes WHERE id=%s", (owner,))


def run(cito=False):
    expected = subprocess.check_output(
        [sys.executable, "-B", "-m", "benchmarks.phase3", "local"], text=True
    ).strip()
    load_preview()
    stats = {}
    stats["protected"] = httpx.get(
        ORIGIN + "/api/v1/health", follow_redirects=False, timeout=20
    ).status_code
    assert stats["protected"] in (401, 403, 302, 307)
    with client() as admin:
        r = admin.post(
            "/api/v1/auth/admin",
            json={
                "password": (ROOT / "administrator-preview.private").read_text(encoding="ascii").strip()
            },
        )
        assert r.status_code == 200, r.status_code
        resources = admin.get("/api/v1/admin/resources").json()
        assert resources["reserve"] == 4320
        stats["reserve"] = resources["reserve"]
        if cito:
            url = "/api/v1/admin/integrations/cito/test"
            r = admin.post(url, json={})
            assert r.status_code == 200, r.status_code
            stats["cito_authenticated"] = r.json()["available"]
            stats["cito_cached"] = r.json().get("cached", False)
            again = admin.post(url, json={}).json()
            stats["deduplicated"] = again.get("cached", False)
            print(
                "Cito authenticated",
                stats["cito_authenticated"],
                "first cached",
                stats["cito_cached"],
                "repeat cached",
                stats["deduplicated"],
                flush=True,
            )
            assert stats["cito_authenticated"] and stats["deduplicated"]
        assert admin.post("/api/v1/auth/logout", json={}).status_code == 200
    with client() as visitor:
        login(visitor)
        assert visitor.post("/api/v1/admin/integrations/cito/test", json={}).status_code == 401
        sid = visitor.post("/api/v1/scopes/resolve", json=REQUEST).json()["id"]
        start = time.perf_counter()
        res = visitor.get("/api/v1/analysis/" + sid + "/overview")
        stats.update(seconds=round(time.perf_counter() - start, 3), size=len(res.content))
        assert res.status_code == 200, res.status_code
        stats["same_evidence"] = fingerprint(res.json()) == expected
        assert stats["same_evidence"]
        for path in ("sync/status", "cache/status", "sources/status"):
            assert visitor.get("/api/v1/" + path).status_code == 200
        path = "/api/v1/matches/vct-378829/vods/discover"
        stats["official_links"] = len(visitor.post(path, json={}).json()["videos"])
        assert stats["official_links"] == 6
        inventory = visitor.post(
            "/api/v1/internal/preview/measure?inventory=true", headers=signed("inventory.")
        ).json()
        assert inventory["dependency_inside"] and not inventory["restricted"]
        stats["package"] = inventory.get("unpacked_bytes")
        stats["region"] = inventory.get("region")
        assert stats["region"] == "sfo1" and stats["package"] < 250 * 2**20
        visitor.post("/api/v1/auth/logout", json={})
    print(stats)
    save("phase3", stats)


if __name__ == "__main__":
    if "local" in sys.argv:
        local()
    else:
        run("--cito" in sys.argv)
