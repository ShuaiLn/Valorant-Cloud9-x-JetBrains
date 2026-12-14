"""Spawn real local services. Probe the frontend proxy and release both processes."""

import json
import subprocess
import sys
import time
from pathlib import Path

import httpx
import psutil

from backend.config import settings


def measure():
    assert settings.local
    started = time.perf_counter()
    children = []
    try:
        for args, cwd in (
            ([sys.executable, "-B", "main.py"], "."),
            (["node", "node_modules/vite/bin/vite.js"], "frontend"),
        ):
            children.append(psutil.Popen(args, cwd=cwd, creationflags=subprocess.CREATE_NO_WINDOW))
        with httpx.Client(base_url=settings.origin, trust_env=False, timeout=2) as client:
            for _ in range(160):
                if any(p.poll() is not None for p in children):
                    raise RuntimeError("Service failed to start")
                try:
                    page = client.get("/")
                    res = client.get("/api/v1/health")
                    if page.is_success and res.is_success and res.json() == {"status": "ready"}:
                        break
                except httpx.HTTPError:
                    pass
                time.sleep(0.125)
            else:
                raise TimeoutError("Local health timeout")
            result = {
                "wall": time.perf_counter() - started,
                "body_bytes": len(page.content) + len(res.content),
            }
            for name, p in zip(("api", "vite"), children):
                tree = [p, *p.children(recursive=True)]
                result[name] = {
                    "cpu": sum(c.user + c.system for c in (q.cpu_times() for q in tree)),
                    "peak_sum_bytes": sum(q.memory_info().peak_wset for q in tree),
                    "rss_bytes": sum(q.memory_info().rss for q in tree),
                }
            result["dist_bytes"] = sum(
                p.stat().st_size for p in Path("frontend/dist").rglob("*") if p.is_file()
            )
            result["runtime_packages"] = sum(
                "==" in l
                for l in Path("requirements.txt").read_text().splitlines()
                if not l.startswith(" ")
            )
            result["npm_packages"] = (
                len(json.loads(Path("frontend/package-lock.json").read_bytes())["packages"]) - 1
            )
            print(json.dumps(result))
    finally:
        for p in children:
            if p.is_running():
                for sub in p.children(recursive=True):
                    sub.terminate()
                p.terminate()
                p.wait(10)


if __name__ == "__main__":
    measure()
