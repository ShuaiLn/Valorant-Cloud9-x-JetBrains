"""Exercise real GRID observation windows through authenticated local HTTP handlers."""

import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from tempfile import TemporaryDirectory

from fastapi.testclient import TestClient

from analytics.index import Index
from analytics.store import save
from analytics.stream import analyze as run_analysis
from backend import history
from backend.app import app
from backend.auth import issue, transaction
from backend.config import settings
from backend.metrics import measurement
from benchmarks.runtime import describe
from benchmarks.transfer import PIN


def run():
    assert settings.local
    index = Index(rev=PIN)
    sid = index.candidates("Cloud9")[0]
    codes = [issue(1), issue(1)]
    clients = []
    report = {"pin": PIN}
    original = history.analyze
    try:
        with TemporaryDirectory(dir=settings.root / "processed") as folder:
            traces = []

            def trace(idx, series):
                detail = {}
                result = run_analysis(idx, series, root=Path(folder), stats=detail)
                traces.append(detail)
                return result

            history.analyze = trace
            history._directory = index
            history._expires = time.monotonic() + 600
            for owner, code in codes:
                c = TestClient(app, headers={"origin": settings.origin}, base_url="https://127.0.0.1")
                assert c.post("/api/v1/auth/access-code", json={"code": code}).status_code == 200
                clients.append(c)
            with measurement() as concurrency, ThreadPoolExecutor(2) as pool:
                responses = list(pool.map(lambda c: c.get(f"/api/v1/matches/{sid}"), clients))
            assert all(r.status_code == 200 for r in responses)
            assert responses[0].json() == responses[1].json()
            assert sum(x["event_passes"] for x in traces) == 1 and sum(x["hit"] for x in traces) == 1
            report["concurrent_two_codes"] = {**concurrency, "requests": 2, "hits": 1, "passes": 1}
            counts = len(traces)
            urls = {
                "snapshot": "/api/v1/kills/{}/{}" + "/snapshot",
                "replay": "/api/v1/matches/{}/replay?index={}&radius=10",
                "match": "/api/v1/matches/{}",
            }
            for label, pattern in urls.items():
                latencies, sizes = [], []
                with measurement() as m:
                    for j in range(20):
                        start = time.perf_counter()
                        r = clients[j % 2].get(pattern.format(sid, j * 10))
                        latencies.append(time.perf_counter() - start)
                        sizes.append(len(r.content))
                        assert r.status_code == 200 and sizes[-1] <= 524288
                        if label == "replay":
                            page = r.json()
                            assert page["observations"] and all(
                                abs(row["ms"] - page["center"]) <= 10000 for row in page["observations"]
                            )
                        if label == "snapshot":
                            assert len(r.json()["after"]) == 10
                report[label] = {**m, "latency_s": describe(latencies), "body_bytes": describe(sizes)}
                print(label, report[label], flush=True)
            assert all(t["hit"] for t in traces[counts:])
            report["cache_hits"] = len(traces) - counts
            save(settings.root / "benchmarks/navigation.json", report)
            print("duplicate", report["concurrent_two_codes"])
    finally:
        history.analyze = original
        for c in clients:
            c.close()
        with transaction() as db:
            for owner, _ in codes:
                db.execute("DELETE FROM private.codes WHERE id=%s", (owner,))


if __name__ == "__main__":
    run()
