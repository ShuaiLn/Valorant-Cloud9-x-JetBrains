"""Read one private series through every window. Emit counts and costs only."""

import itertools
import json
import statistics
import time
from collections import Counter
from concurrent.futures import ThreadPoolExecutor

import orjson
import psutil
from fastapi.testclient import TestClient

from analytics.components import Planner
from analytics.stream import position
from backend.app import app
from backend.auth import issue, transaction
from backend.config import require_starter, settings
from backend.history import directory
from scripts.recovery import ROOT


def run():
    require_starter()
    idx = directory()
    team = idx.resolve("Cloud9")
    match = idx.candidates("Cloud9")[0]
    source = Planner(idx).materialize(match, ["frames", "facts", "quality", "results"])
    c = TestClient(app, base_url="https://localhost/api/v1/", headers={"Origin": settings.origin})
    uid, code = issue()
    try:
        assert c.post("auth/access-code", json={"code": code}).status_code == 200
        scope = c.post("scopes/resolve", json={"teams": [team], "modules": ["Results"], "n": 1}).json()[
            "id"
        ]
        report = c.get(f"analysis/{scope}/quality").json()
        assert match == report["matchId"]
        maps = {m["mapId"]: m for m in report["maps"]}
        assert set(maps) == set(source["frames"])
        path = f"matches/{match}/replay/windows"
        cost = []
        sizes = []
        rss = []
        counts = Counter()
        peak = 0
        started = time.perf_counter()
        cpu = time.process_time()
        for gid, parts in source["frames"].items():
            counts["maps"] += 1
            assert set(map(int, parts)) == set(maps[gid]["rounds"])
            identities = {
                p["player_id"]
                for p in idx.roster(match)
                if p["game_id"] == gid and p["participation_status"] == "active"
            }
            assert len(identities) == 10
            for n, rows in parts.items():
                counts["rounds"] += 1
                expected = sorted(rows, key=lambda r: (r[0], r[1], r[2], r[3], r[4]))
                counts["longGaps"] += sum(
                    b[1] - a[1] > 3_000_000_000 for a, b in itertools.pairwise(expected)
                )
                params = {
                    "scopeId": scope,
                    "team": report["team"],
                    "module": report["module"],
                    "mapId": gid,
                    "roundId": n,
                }
                if len(rows) > peak:
                    peak = len(rows)
                    dense = dict(params)
                index = 0
                while True:
                    start = time.perf_counter()
                    r = c.get(path, params=params)
                    cost.append((time.perf_counter() - start) * 1000)
                    sizes.append(len(r.content))
                    assert r.status_code == 200 and sizes[-1] <= 524288
                    page = r.json()
                    assert (
                        page["total"] == len(rows)
                        and page["start"] == index
                        and 0 < len(page["events"]) <= 100
                    )
                    assert {p["id"] for p in page["participants"]} == identities
                    for row in page["events"]:
                        raw = expected[index]
                        assert (row["eventId"], row["tickNs"], row["precisionNs"]) == (
                            raw[4],
                            str(raw[1]),
                            raw[6],
                        )
                        counts["events"] += 1
                        counts["tenLanes"] += int(
                            len(row["lanes"]) == 10 and set(row["lanes"]) == identities
                        )
                        if row["role"]:
                            counts[row["role"]] += 1
                        for pid, _, _, player in orjson.loads(raw[-1]):
                            if player.get("deleted"):
                                continue
                            xy = position(player.get("position"))
                            if xy:
                                assert row["lanes"][pid]["position"][:3] == [xy, 0, "Exact"]
                                counts["positions"] += 1
                        index += 1
                    rss.append(psutil.Process().memory_info().rss)
                    if not page["nextCursor"]:
                        break
                    params["cursor"] = page["nextCursor"]
                assert index == len(rows)

        def seek(start):
            result = c.get(path, params={**dense, "start": start, "limit": 3})
            assert result.status_code == 200
            page = result.json()
            assert page["start"] == start
            return page["events"]

        with ThreadPoolExecutor(2) as pool:
            reads = list(pool.map(seek, [peak - 1, 0, peak - 1, 0]))
        assert reads[0] == reads[2] and reads[1] == reads[3]
        return {
            "version": report["sourceVersions"][1],
            "counts": dict(counts),
            "peakRound": peak,
            "concurrentReads": len(reads),
            "pages": len(cost),
            "totalBytes": sum(sizes),
            "maxBytes": max(sizes),
            "medianMs": round(statistics.median(cost), 2),
            "maxMs": round(max(cost), 2),
            "elapsed": round(time.perf_counter() - started, 3),
            "cpu": round(time.process_time() - cpu, 3),
            "rss": max(rss),
        }
    finally:
        c.close()
        with transaction() as db:
            db.execute("DELETE FROM private.codes WHERE id=%s", (uid,))


if __name__ == "__main__":
    stats = run()
    path = ROOT / "benchmarks" / f"replay-full-{time.time_ns()}.json"
    with path.open("x") as out:
        json.dump(stats, out)
    print({k: v for k, v in stats.items() if k != "version"})
