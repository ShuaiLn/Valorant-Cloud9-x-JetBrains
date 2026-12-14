"""Verify bounded 4A / 4J coverage against the matching recovery tree."""

import json
import statistics
from collections import Counter
from pathlib import Path

from scripts.package import sources
from scripts.recovery import ROOT
from scripts.revision import digest, sha
from scripts.validate import require


def verify():
    pinned = json.loads(Path("docs/phase-4-native.json").read_bytes())
    files = {p.as_posix(): sha(p) for p in sources()}
    require(pinned["inputs"] == digest(json.dumps(files, sort_keys=True).encode()), "Changed deployment")
    samples = {}
    for name, h in pinned["evidence"].items():
        path = ROOT / "benchmarks" / name
        require(path.name == name and sha(path) == h, "Capture changed")
        samples[name.split("-")[1]] = json.loads(path.read_bytes())
    remote = samples["preview"]
    require(remote["protected"] in (302, 307, 401, 403), "Missing protection")
    for env in ("local", "preview"):
        r = samples[env]
        require(all(r[k] == remote[k] for k in ("digests", "mask", "version")), "Cohort mismatch")
        for key in ("map", "events"):
            runs = [row for row in r["runs"] if row["name"] == key]
            require(
                len(runs) == 4
                and all(
                    0 < v["bytes"] <= 524288
                    and 0 < v["wallMs"] < 2000
                    and 0 < v["rss"] < 10**9
                    and (env == "local" or v["processMs"] > 0)
                    for v in runs
                ),
                "Read budget",
            )
            wall = [v["wallMs"] for v in runs]
            print(
                env,
                key,
                min(wall),
                statistics.median(wall),
                max(wall),
                round(statistics.mean(v["processMs"] for v in runs), 3),
                max(v["rss"] for v in runs),
                max(v["bytes"] for v in runs),
            )
        print("SQL", r["before"]["db_bytes"], r["after"]["db_bytes"])
    for env in ("edge", "browser"):
        r = samples[env]
        require(
            len(r["modes"]) == 6
            and all(x[2] >= 4.5 for x in r["modes"])
            and r["errors"] == 0
            and r["firstDigest"] == remote["mask"]
            and (r["samples"][0]["points"] > 0) == (env == "edge"),
            "Browser verdict",
        )
        print(env, r["samples"], r["mem"], r["polls"])
    print("VCT round ordering and fallback only. No hosted GRID state or player calibration.")


def local():
    from analytics.components import Planner, read_chunk
    from analytics.frames import VERSION, events, inspect
    from analytics.stream import unpack
    from backend.config import require_starter
    from backend.fusion import digest as canonical
    from backend.history import directory

    require_starter()
    idx = directory()
    key = json.loads(Path("docs/phase-4-metrics.json").read_bytes())["campaign"]
    sample = unpack(ROOT / "processed" / (key + ".pack"))
    sid = next(
        s
        for group in sample["cohorts"].values()
        for s in group
        if s in idx.events and any(g["map"].title() == "Lotus" for g in idx.games[s])
    )
    gid = next(g["game_id"] for g in idx.games[sid] if g["map"].title() == "Lotus")
    path = Planner(idx).path(sid, "frames", canonical([idx.version(sid), VERSION]))
    raw = read_chunk(path)
    require(raw is not None and not raw["meta"]["anomalies"], "Missing or invalid local partition")
    rounds = raw["data"][gid]
    counts = Counter()
    for partition in rounds.values():
        ordered = events(partition)
        require(len({r["eventId"] for r in ordered}) == len(ordered), "Duplicate events")
        for row in ordered:
            counts["total"] += 1
            counts["full"] += int(row["full"])
            counts[row["break"]] += 1
            counts["ten"] += int(row["players"] == 10)
        for i in {0, len(partition) // 2, len(partition) - 1}:
            lanes = inspect(partition, i)
            require(len({r["id"] for r in lanes}) == 10, "Lane mismatch")
            require(
                all(f["offsetMs"] <= 0 for lane in lanes for f in lane["fields"].values()),
                "Future leakage",
            )
    require(
        (
            len(rounds),
            counts["full"],
            counts["total"],
            counts["ten"],
            counts["Observation gap"],
            counts["Clock reversal"],
        )
        == (23, 115, 2137, 2137, 326, 3),
        "Reference changed",
    )
    print("Lotus field states", dict(counts), "Compressed series bytes", path.stat().st_size)


if __name__ == "__main__":
    verify()
    local()
