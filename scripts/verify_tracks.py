"""Verify bounded 4B / 4K coverage against the matching recovery tree."""

import json
import statistics
from collections import Counter
from pathlib import Path

from scripts.package import sources
from scripts.recovery import ROOT
from scripts.revision import digest, sha
from scripts.validate import require


def verify():
    pinned = json.loads(Path("docs/phase-4-tracks.json").read_bytes())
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
        for key in ("movement", "heatmaps", "combat", "spike"):
            runs = [row for row in r["runs"] if row["name"] == key]
            require(
                len(runs) == 3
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
            and len(r["samples"]) == 4
            and all(v["renderMs"] < 100 for v in r["samples"]),
            "Browser verdict",
        )
        print(env, r["samples"], r["mem"], r["polls"])
    print("VCT unavailable-layer denials and fallback only. No hosted GRID state or player calibration.")


def local():
    from backend.config import require_starter

    require_starter()
    import json
    from pathlib import Path

    from analytics.stream import unpack
    from backend.history import directory

    idx = directory()
    manifest = json.loads(Path("docs/phase-4-metrics.json").read_bytes())
    campaign = unpack(idx.store.root / "processed" / (manifest["campaign"] + ".pack"))
    sid = next(
        s
        for group in campaign["cohorts"].values()
        for s in group
        if s in idx.events and any(g["map"].title() == "Lotus" for g in idx.games[s])
    )
    gid = next(g["game_id"] for g in idx.games[sid] if g["map"].title() == "Lotus")
    peak = max((m for part in campaign["parts"] for m in part["maps"]), key=lambda m: m["stats"]["rows"])
    print("densest", peak["map"], peak["stats"]["rows"], peak["stats"]["rounds"])
    from time import perf_counter, process_time

    from psutil import Process

    from analytics.components import Planner
    from analytics.movement import density, select
    from analytics.timeline import VERSION, reduce_round
    from backend.fusion import digest

    t = perf_counter()
    cpu = process_time()
    stats = {}
    p = Planner(idx)
    d = p.materialize(sid, ["facts", "frames", "results", "kills"], stats=stats)
    print(
        "cost",
        round(perf_counter() - t, 3),
        round(process_time() - cpu, 3),
        Process().memory_info().rss,
        stats["event_passes"],
        p.path(sid, "facts", digest([idx.version(sid), VERSION])).stat().st_size,
        d["anomalies"],
    )
    counts = Counter()
    for game, rounds in d["frames"].items():
        for n, frames in rounds.items():
            f = d["facts"][game].get(n, {})
            k = reduce_round(frames, f)
            rows = k["combat"]
            counts.update(r["role"] for r in rows)
            counts.update(r["objective"] for r in k["spike"]["rows"])
            counts["damageAmount"] += sum(r["damage"] is not None for r in rows)
            counts["damagedAttributed"] += sum(r["source"] is not None for r in rows)
            if game != gid:
                continue
            for step in (500, 1000):
                obs, bins = select(frames, step_ms=step)
                counts[f"position{step}"] += len(obs)
                counts[f"count{step}"] += len(bins["bins"])
                counts[f"observed{step}"] += density([bins])["observedSeconds"]
    require(
        len(d["kills"]) == counts["Elimination"] == 440
        and counts["Planted"] == 43
        and counts["damageAmount"] == 1848,
        "Action drift",
    )
    print(len(d["kills"]), counts)
    s = next(
        k
        for group in campaign["cohorts"].values()
        for k in group
        if any(g["game_id"] == peak["game"] for g in idx.games[k])
    )
    bench = p.materialize(s, ["frames", "results"])
    frames = bench["frames"][peak["game"]]
    # Independent bin assignment for the densest real round, with earlier-tick tie breaks.
    dense = frames["5"]
    origin = next(f[1] for f in dense if f[7] == "round-ended-freezetime")
    finish = next(f[1] for f in dense if f[7] == "team-won-round")
    for step in (1000, 500):
        series, part = select(dense, step_ms=step)
        width = step * 1000000
        expected = {}
        for sample in series:
            tick = int(sample["tickNs"])
            if not origin <= tick < finish:
                continue
            bin_index = (tick - origin) // width
            start = origin + bin_index * width
            distance = abs(2 * tick - start - min(finish, start + width))
            key = sample["id"], bin_index
            rank = (distance, tick, sample["ordinal"])
            if key not in expected or rank < expected[key][0]:
                expected[key] = rank, sample
        require(
            sorted((s["id"], s["eventId"]) for s, w in part["bins"])
            == sorted((s["id"], s["eventId"]) for rank, s in expected.values()),
            "Bin audit",
        )
        print("Independent peak-round bins", step, len(expected))
    for step in (1000, 500):
        parts = []
        n = 0
        t = perf_counter()
        for v in frames.values():
            rows, part = select(v, step_ms=step)
            parts.append(part)
            n += len(rows)
        den = density(parts)
        require(
            abs(sum(x["fraction"] for x in den["rawCells"]) - 1) < 1e-10 and n == 11947,
            "Movement mismatch",
        )
        print(
            step,
            n,
            len(den["rawCells"]),
            den["observedSeconds"],
            sum(x["fraction"] for x in den["rawCells"]),
            round(perf_counter() - t, 4),
        )
    print(
        "Peak round",
        max(((len(select(v)[0]), int(k)) for k, v in frames.items() if select(v)[1]["valid"])),
    )


if __name__ == "__main__":
    verify()
    local()
