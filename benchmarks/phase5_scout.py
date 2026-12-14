"""One device traversal per target for the integrated Phase 5 boundary."""

import hashlib
import json
import os
import subprocess
import sys
import time

from benchmarks.phase5 import services
from scripts.preview import ROOT, load_preview, protection


def reference():
    from analytics.components import Planner, dependencies, read_chunk
    from analytics.index import Index
    from backend.config import require_starter
    from benchmarks.feasibility import PIN, Offline

    require_starter()
    idx = Index(store=Offline(), rev=PIN)
    sid, second = idx.candidates("Cloud9")[:2]
    path = Planner(idx).path(sid, "results", dependencies(idx, sid))
    hit = read_chunk(path)
    assert hit
    first = idx.games[sid][0]["game_id"]
    results = hit["data"]["maps"][first]["rounds"]
    winners = [r[1] for r in results]
    assert len(set(winners)) == 2
    expected = []
    for team in set(winners):
        trials = []
        for i in range(1, len(winners)):
            if team in winners[i - 1 : i + 1] or (i > 1 and winners[i - 2] != team):
                continue
            trials.append(winners[i + 1 : i + 4])
        counts = []
        for h in (1, 2, 3):
            wins = sum(team in t[:h] for t in trials)
            n = sum(team in t[:h] or len(t) >= h for t in trials)
            counts.append([f"{wins}/{n}" if n else "Insufficient data", len(trials) - n])
        expected.append(counts)
    return [sid, second, expected]


def run(mode):
    local = mode == "local"
    sid, second, expected = json.loads(
        subprocess.check_output(
            [
                sys.executable,
                "-B",
                "-c",
                "from benchmarks.phase5_scout import reference,json;print(json.dumps(reference()))",
            ]
        )
    )
    if not local:
        load_preview()
    from backend.auth import issue, transaction
    from backend.config import settings

    assert local == settings.local
    env = {
        k: v
        for k, v in os.environ.items()
        if k.upper()
        in [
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
    }
    owner, code = issue(1, "Temporary scouting verification", "judge")
    try:
        data = {
            "origin": settings.origin,
            "series": sid,
            "second": second,
            "judge": code,
            "protection": None if local else protection(),
        }
        with services(local):
            output = subprocess.check_output(
                ["node", "frontend/phase5-scout.mjs"],
                env=env,
                timeout=180,
                input=json.dumps(data).encode(),
            )
        r = json.loads(output)
        assert sorted(r["recovery"]) == sorted(expected), "Independent loss recovery mismatch"
        assert r["modes"] == 36 and r["files"] == 2 and not r["violations"]
        assert max(s["bytes"] for s in r["samples"]) <= 524288
        name = ROOT / "benchmarks" / f"scouting-{mode}-{time.time_ns()}.json"
        with name.open("x") as f:
            json.dump(r, f)
        print(name.name, hashlib.sha256(name.read_bytes()).hexdigest(), r)
    finally:
        with transaction() as db:
            db.execute("UPDATE private.codes SET revoked=true,expires=now() WHERE id=%s", (owner,))
            db.execute("DELETE FROM private.sessions WHERE owner=%s", (owner,))
            if local:
                db.execute("DELETE FROM private.codes WHERE id=%s", (owner,))


if __name__ == "__main__":
    assert sys.argv[1] in ("local", "preview")
    run(sys.argv[1])
