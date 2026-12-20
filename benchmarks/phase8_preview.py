"""One protected candidate only. Use the HTTP interface, never a direct hosted login."""

import json
import os
import re
import subprocess
import sys
import time
from contextlib import ExitStack, contextmanager

from benchmarks.coach_preview import call
from benchmarks.hosted import client, save
from benchmarks.lab_preview import exercise, preflight
from benchmarks.phase3 import REQUEST, fingerprint
from scripts.preview import ORIGIN, ROOT, protection


@contextmanager
def visitors(admin, count, audience="visitor"):
    with ExitStack() as stack:
        users = []
        try:
            for _ in range(count):
                code = call(
                    admin,
                    "/admin/access-codes",
                    {"label": "Phase 8 test", "days": 1, "audience": audience},
                    201,
                )
                conn = stack.enter_context(client())
                users.append((conn, code))
                call(conn, "/auth/access-code", {"code": code["code"]})
            yield users
        finally:
            failures = 0
            for conn, code in reversed(users):
                try:
                    call(admin, "/admin/access-codes/" + code["id"], method="DELETE")
                    if conn.get("/api/v1/auth/session").status_code != 401:
                        failures += 1
                except Exception:  # noqa: BLE001 - Continue all code revocations and suppress private details.
                    failures += 1
            if failures:
                raise RuntimeError("Check temporary code revocation in Preview")
            print("Revoked and checked", len(users), flush=True)


def browser(users, suites):
    names = [
        "PATH",
        "APPDATA",
        "LOCALAPPDATA",
        "PROGRAMDATA",
        "SYSTEMROOT",
        "COMSPEC",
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
    ]
    env = {k: v for k, v in os.environ.items() if k.upper() in names}
    env["MATCH_PREVIEW_PROTECTION"] = protection()
    if "coach" in suites:
        env["COACH_ADMIN"] = (ROOT / "administrator-preview.private").read_text().strip()
    for suite, (_, code) in zip(suites, users, strict=True):
        env[suite.upper() + "_SESSION"] = code["code"]
    proc = subprocess.run(
        [
            "node",
            "node_modules/@playwright/test/cli.js",
            "test",
            "-c",
            "coach.config.ts",
            *(s + ".spec.ts" for s in suites),
        ],
        env=env,
        cwd="frontend",
        capture_output=True,
        check=False,
        timeout=540,
    )
    data = proc.stdout + proc.stderr
    for k, value in env.items():
        if k.endswith(("_ADMIN", "_SESSION", "_PROTECTION")):
            data = data.replace(value.encode(), b"[private]")
    for line in data.decode("utf8", "replace").splitlines():
        if re.search(
            r"(?:^\s*(ok|x) \d|[0-9]+ (passed|failed)|^Acknowledgment|^A4 |^Letter |Error:|Timeout:|spec.ts:\d+:\d+\s*$)",
            line,
        ):
            print(line[:170], flush=True)
    return proc.returncode == 0


def measure(c, other):
    scope = call(c, "/scopes/resolve", REQUEST)["id"]
    assert other.get("/api/v1/scopes/" + scope).status_code == 404
    assert c.get("/api/v1/teams").status_code == 404
    assert c.post("/api/v1/practice", json={"view": "overview"}).status_code == 404
    assert not call(c, "/device/access")["enabled"]
    assert c.get("/api/v1/admin/resources").status_code == 401
    assert not call(c, "/analysis/" + scope + "/predictions")["predictions"]
    series = {}
    for key, path in (
        ("overview", "/analysis/" + scope + "/overview"),
        ("directory", "/scopes/teams"),
        ("quality", "/analysis/" + scope + "/quality"),
    ):
        samples = []
        for _ in range(11):
            start = time.perf_counter()
            r = c.get("/api/v1" + path)
            elapsed = time.perf_counter() - start
            assert r.status_code == 200 and "no-store" in r.headers["cache-control"]
            cpu = re.search(r"process;dur=([\d.]+)", r.headers.get("server-timing", ""))
            samples.append([round(1000 * elapsed, 2), len(r.content), float(cpu[1]) if cpu else None])
            if key == "overview":
                stamp = fingerprint(r.json())
                assert stamp == series.setdefault("comparison", stamp)
        series[key] = samples
        print(
            key,
            "first ms, bytes, CPU ms",
            samples[0],
            "warm maximum ms",
            max(samples[1:])[0],
            flush=True,
        )
    return series


def device(code, hosted=True):
    rows = json.loads((ROOT / "benchmarks/scope-sampling.json").read_bytes())
    sample = rows[0]
    group = next(
        r
        for r in rows
        if r["patch"] == "12.04"
        and len({s["sid"] for s in rows if s["team"] == r["team"] and s["patch"] == r["patch"]}) >= 2
    )
    pair = list(
        dict.fromkeys(
            r["sid"] for r in rows if r["team"] == group["team"] and r["patch"] == group["patch"]
        )
    )[:2]
    cfg = {
        "series": sample["sid"],
        "team": sample["team"],
        "judge": code,
        "other": group["team"],
        "pair": pair,
        "origin": ORIGIN if hosted else "http://127.0.0.1:5173",
        "deployed": hosted,
        "protection": protection() if hosted else None,
    }
    env = {
        k: v
        for k, v in os.environ.items()
        if k.upper()
        in [
            "PATH",
            "SYSTEMROOT",
            "APPDATA",
            "LOCALAPPDATA",
            "PROGRAMDATA",
            "USERPROFILE",
            "TEMP",
            "TMP",
            "HOMEPATH",
            "HOMEDRIVE",
        ]
    }
    p = subprocess.run(
        ["node", "frontend/scope-check.mjs"],
        input=json.dumps(cfg).encode(),
        capture_output=True,
        check=False,
        env=env,
        timeout=240,
    )
    if p.returncode:
        msg = p.stderr.decode("utf8", "replace")
        stages = re.findall(r"Check stopped ([A-Za-z ]+) (?:Error|TimeoutError)", msg)
        print("Device stage", stages, re.findall(r"(?:github.com|githubusercontent.com) (\d+)", msg))
        print("Blocked categories", re.findall(r"Blocked route (/api/v1/[a-z-]+|external)", msg)[:10])
        print("Counters", re.findall(r"(?:errors|files|violations|maxBytes): \d+", msg))
        raise RuntimeError("Device exercise incomplete")
    result = json.loads(p.stdout)
    print(result, flush=True)
    return result


def run(suites):
    if not suites or not set(suites) <= {"api", "integration", "lab", "coach", "metrics", "device"}:
        raise ValueError("Choose an explicit candidate check")
    preflight()
    result = {"generation": False, "suites": suites}
    with client() as admin:
        call(
            admin,
            "/auth/admin",
            {"password": (ROOT / "administrator-preview.private").read_text().strip()},
        )
        try:
            assert not call(admin, "/admin/ai/settings")["enabled"]

            def resources():
                usage = call(admin, "/admin/resources")
                assert (
                    usage["environment"] == "Preview" and usage["level"] == usage["storage"] == "Normal"
                )
                return {
                    k: usage[k]
                    for k in ("remaining", "accounted", "held", "reserve", "database", "reported_cpu")
                }

            result["start"] = resources()
            if suites == ["device"]:
                with visitors(admin, 1, "judge") as users:
                    result["device"] = device(users[0][1]["code"])
                save("phase8-device", dict(result, revoked=True))
                return
            ui = [s for s in suites if s not in {"api", "metrics"}]
            with visitors(admin, len(ui) + (2 if len(ui) < len(suites) else 0)) as users:
                if "metrics" in suites:
                    result["api"] = measure(users[-1][0], users[-2][0])
                if "api" in suites:
                    result["simulation"] = exercise(users[-1][0], users[-2][0])
                    print(result["simulation"], flush=True)
                if ui:
                    result["browser"] = browser(users[: len(ui)], ui)
            result["revoked"] = True
            result["end"] = resources()
            assert not call(admin, "/admin/ai/settings")["enabled"]
            print(json.dumps(result["end"]))
            save("phase8", result)
            assert result.get("browser", True)
        finally:
            call(admin, "/auth/logout", {})


if __name__ == "__main__":
    run(sys.argv[1:])
