"""Explicit protected Preview verification for the Phase 7 manual workspace only."""

import os
import subprocess
import time
from uuid import uuid4

import httpx

from benchmarks.coach_preview import call
from benchmarks.hosted import client, save
from scripts.preview import ORIGIN, ROOT, load_preview, protection


def preflight():
    load_preview()
    response = httpx.get(ORIGIN, follow_redirects=False, timeout=20)
    assert response.status_code in (401, 302, 307)
    with client() as c:
        assert call(c, "/health")["status"] == "ready"
        assert c.get("/api/v1/auth/session").status_code == 401
    print("Fixed Preview protected, health ready, anonymous application session denied")


def exercise(c, other):
    cards = call(c, "/models/all/validation")
    assert cards and all(x["prediction"] is None and not x["rows"] and not x["series"] for x in cards)
    assert not call(c, "/maps/Practice/navigation")["verified"]
    state = dict(
        team="Blue",
        opponent="Red",
        reference="2026-12-15",
        map="Practice",
        layout="Manual",
        patch="11.00",
        side="attack",
        phase="active",
        remaining=20,
        spike="dropped",
        score=[0, 0],
        context="Coordination drill",
        cue=[1, 2],
        lineup=[
            dict(player=f"P{n}", role="Practice", agent="Unknown", charges={"Call": 1})
            for n in range(10)
        ],
        reservations=[dict(slot=1, ability="Call", delay=1, jitter=1)] * 2,
    )
    v = call(c, "/scenarios", {"snapshot": state})
    route = "/scenarios/" + v["root"] + "/versions"
    assert other.get("/api/v1" + route + "/" + v["version"]).status_code == 404
    assert not call(c, "/scenarios/" + v["version"] + "/neighbors?tier=4")["examples"]
    assert call(c, "/predictions", dict(version=v["version"], task="round"))["prediction"] is None
    state["reservations"][1] = dict(state["reservations"][1], slot=2)
    alt = call(c, route, dict(parent=v["version"], snapshot=state))
    ids = []
    times = []
    for version, expected in ((v, "Unavailable"), (alt, "Ready")):
        start = time.monotonic()
        params = dict(
            version=version["version"],
            request_key=str(uuid4()),
            budget=64,
            horizon=6,
            seed=42,
            mode="manual-timing",
        )
        job = call(c, "/simulations", params, 202)
        route = "/simulations/" + job["id"]
        assert call(c, "/simulations", params, 202)["id"] == job["id"]
        assert other.get("/api/v1" + route).status_code == 404
        for pause in (2, 4, 8, 15, 20, 30):
            time.sleep(pause)
            result = call(c, route)
            if result["state"] == "COMPLETED":
                break
            if result["state"] not in ("QUEUED", "PROCESSING"):
                raise RuntimeError(result["state"])
        assert result["completed"] == 64 and result["alternatives"][0]["name"] == expected
        assert result["alternatives"][0]["count"] == 64 and result["winProbability"] is None
        assert call(c, route + "/windows?start=0&end=3")["digest"] == result["digest"]
        assert not call(c, route + "/briefing")["export"]
        ids.append(job["id"])
        times.append(round(time.monotonic() - start, 3))
    paired = call(c, "/scenarios/compare", dict(baseline=ids[0], alternative=ids[1]))
    assert paired["ready"]["delta"] == 1 and paired["winProbability"] is None
    return dict(cards=len(cards), runs=2, draws=128, seconds=times, pairedReadiness=1)


def browser(visitor):
    names = "PATH APPDATA LOCALAPPDATA PROGRAMDATA SYSTEMROOT COMSPEC SYSTEMDRIVE USERPROFILE TEMP TMP PATHEXT PROGRAMFILES PROGRAMFILES(X86) WINDIR HOMEDRIVE HOMEPATH".split()
    env = {k: v for k, v in os.environ.items() if k.upper() in names}
    env.update(LAB_SESSION=visitor["code"], MATCH_PREVIEW_PROTECTION=protection())
    run = subprocess.run(
        ["node", "node_modules/@playwright/test/cli.js", "test", "lab.spec.ts", "-c", "coach.config.ts"],
        env=env,
        cwd="frontend",
        capture_output=True,
        timeout=230,
    )
    if run.returncode:
        message = run.stdout + run.stderr
        for key in ("LAB_SESSION", "MATCH_PREVIEW_PROTECTION"):
            message = message.replace(env[key].encode(), b"[private]")
        print(message.decode("utf8", "replace")[-1150:])
        run.check_returncode()


def verify():
    preflight()
    with client() as admin, client() as c, client() as other:
        assert c.get("/api/v1/models/all/validation").status_code == 401
        call(
            admin,
            "/auth/admin",
            dict(password=(ROOT / "administrator-preview.private").read_text().strip()),
        )
        assert not call(admin, "/admin/ai/settings")["enabled"]
        visitors = []
        try:
            for conn in (c, other):
                visitor = call(
                    admin, "/admin/access-codes", dict(label="Phase 7 Preview check", days=1), 201
                )
                visitors.append(visitor)
                call(conn, "/auth/access-code", dict(code=visitor["code"]))
            result = exercise(c, other)
            print(result, flush=True)
            browser(visitors[1])
            result["browser"] = True
        finally:
            for v in reversed(visitors):
                call(admin, "/admin/access-codes/" + v["id"], method="DELETE")
        assert all(conn.get("/api/v1/auth/session").status_code == 401 for conn in (c, other))
        assert not call(admin, "/admin/ai/settings")["enabled"]
        save("phase7", dict(result, revoked=True, generation=False))


if __name__ == "__main__":
    verify()
