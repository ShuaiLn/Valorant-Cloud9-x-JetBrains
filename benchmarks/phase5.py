"""Run only the scoped access and round economy checks. Never print credentials or source data."""

import hashlib
import io
import json
import os
import subprocess
import sys
import time
from contextlib import contextmanager

import httpx
import psutil

from scripts.preview import ORIGIN, ROOT, load_preview, protection


def reference():
    import orjson
    import zstandard

    from benchmarks.deaths import reference_input

    idx, sid, path = reference_input()
    maps = {g["game_id"] for g in idx.games[sid]}
    points, moves, wins = [], 0, 0
    phases = {"game-started-round", "round-ended-freezetime", "team-won-round"}
    with open(path, "rb") as f, zstandard.ZstdDecompressor().stream_reader(f) as stream:
        for line in io.BufferedReader(stream):
            for event in orjson.loads(line)["events"]:
                games = event.get("seriesState", {}).get("games")
                if not games or games[-1]["id"] not in maps:
                    continue
                kind = event["type"]
                if kind in ("player-pickedUp-item", "player-dropped-item"):
                    moves += 1
                if kind not in phases:
                    continue
                wins += int(kind == "team-won-round")
                for team in games[-1]["teams"]:
                    for player in team["players"]:
                        points.append(
                            [
                                event["id"],
                                player["id"],
                                player.get("money"),
                                player.get("loadoutValue"),
                                player.get("currentArmor"),
                            ]
                        )
    raw = json.dumps(sorted(points), separators=(",", ":")).encode()
    return {
        "series": sid,
        "points": len(points),
        "rounds": wins,
        "moves": moves,
        "sha": hashlib.sha256(raw).hexdigest(),
    }


@contextmanager
def services(local):
    if not local:
        yield
        return
    procs = []
    try:
        for args, cwd in (
            ([sys.executable, "-B", "main.py"], "."),
            (["node", "node_modules/vite/bin/vite.js", "--strictPort"], "frontend"),
        ):
            procs.append(
                psutil.Popen(
                    args, cwd=cwd, creationflags=subprocess.CREATE_NO_WINDOW, stdout=subprocess.DEVNULL
                )
            )
        for _ in range(90):
            if any(p.poll() is not None for p in procs):
                raise RuntimeError("Local service failed")
            try:
                if httpx.get(
                    "http://127.0.0.1:5173/api/v1/health", trust_env=False, timeout=2
                ).is_success:
                    break
            except httpx.HTTPError:
                pass
            time.sleep(0.25)
        else:
            raise TimeoutError("Local health")
        yield
    finally:
        for p in procs:
            if p.is_running():
                for child in p.children(recursive=True):
                    child.terminate()
                p.terminate()
                p.wait(10)


def browser(local, ref):
    if not local:
        load_preview()
    from backend.auth import issue, transaction
    from backend.config import settings

    assert settings.local == local and (local or settings.origin == ORIGIN)
    owners = []
    try:
        data = {
            "origin": settings.origin,
            "protection": None if local else protection(),
            "series": ref["series"],
        }
        for audience in ("visitor", "judge"):
            owner, code = issue(1, "Temporary Phase 5 access check", audience)
            data[audience] = code
            owners.append(owner)
        allowed = {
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
        }
        with services(local):
            p = psutil.Popen(
                ["node", "frontend/phase5.mjs"],
                env={k: v for k, v in os.environ.items() if k.upper() in allowed},
                stdin=subprocess.PIPE,
                stdout=subprocess.PIPE,
            )
            p.stdin.write(json.dumps(data).encode())
            p.stdin.close()
            start, peak, cpu = time.monotonic(), 0, {}
            while p.poll() is None:
                if time.monotonic() - start > 150:
                    p.kill()
                    raise TimeoutError("Browser")
                rss = 0
                for child in [p, *p.children(recursive=True)]:
                    try:
                        times = child.cpu_times()
                        cpu[child.pid] = times.system + times.user
                        rss += child.memory_info().rss
                    except psutil.Error:
                        pass
                peak = max(peak, rss)
                time.sleep(0.25)
            if p.returncode:
                raise RuntimeError("Targeted browser check failed")
            result = json.loads(p.stdout.read())
        for key in ("points", "sha", "moves", "rounds"):
            assert result[key] == ref[key], "Independent comparison failed for " + key
        return dict(result, treeRss=peak, treeCpu=round(sum(cpu.values()), 3))
    finally:
        with transaction() as db:
            for owner in owners:
                db.execute("UPDATE private.codes SET revoked=true,expires=now() WHERE id=%s", (owner,))
                db.execute("DELETE FROM private.sessions WHERE owner=%s", (owner,))
                if local:
                    db.execute("DELETE FROM private.codes WHERE id=%s", (owner,))


if __name__ == "__main__":
    mode = sys.argv[1]
    assert mode in ("local", "preview")
    # Keep Preview configuration and the private reference reader in separate processes.
    ref = json.loads(
        subprocess.check_output(
            [
                sys.executable,
                "-B",
                "-c",
                "from benchmarks.phase5 import reference,json;print(json.dumps(reference()))",
            ]
        )
    )
    report = browser(mode == "local", ref)
    name = ROOT / "benchmarks" / f"phase5-{mode}-{time.time_ns()}.json"
    with name.open("x", encoding="utf8") as f:
        json.dump(report, f)
    print(name.name, hashlib.sha256(name.read_bytes()).hexdigest(), report)
