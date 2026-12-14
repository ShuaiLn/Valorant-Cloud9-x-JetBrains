"""Verify bounded 4L coverage against the matching recovery tree."""

import json
import statistics
from collections import Counter
from pathlib import Path

from scripts.package import sources
from scripts.recovery import ROOT
from scripts.revision import digest, sha
from scripts.validate import require


def verify():
    pinned = json.loads(Path("docs/phase-4-lifecycle.json").read_bytes())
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
        for key in ("lifecycle", "interactions"):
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
            and len(r["samples"]) == 2
            and all(v["renderMs"] < 100 for v in r["samples"]),
            "Browser verdict",
        )
        print(env, r["samples"], r["mem"], r["polls"])
    print("VCT unavailable-layer denials and fallback only. No hosted GRID state or player calibration.")


def local():
    import json
    from pathlib import Path

    import orjson

    from analytics.stream import unpack
    from backend.config import require_starter
    from backend.history import directory

    require_starter()
    idx = directory()
    manifest = json.loads(Path("docs/phase-4-metrics.json").read_bytes())
    campaign = unpack(idx.store.root / "processed" / (manifest["campaign"] + ".pack"))
    sid = next(
        s
        for group in campaign["cohorts"].values()
        for s in group
        if s in idx.events and any(g["map"].title() == "Lotus" for g in idx.games[s])
    )
    next(g["game_id"] for g in idx.games[sid] if g["map"].title() == "Lotus")
    from analytics.components import Planner
    from analytics.profiles import context, project

    p = Planner(idx)
    d = p.materialize(sid, ["gear", "facts", "frames", "utility", "quality", "results"])
    total = Counter()
    for key, frames in d["frames"].items():
        use, *_ = project(
            frames,
            d["facts"][key],
            d["gear"][key],
            [r for r in d["utility"] if r[0][4] == key],
            context(idx, sid, key),
        )

        from analytics.lifecycle import observations

        assert {r["eventId"] for r in use} == {r[0][-1] for r in d["utility"] if r[0][4] == key}
        for n, rows in frames.items():
            calls = [r for r in use if str(r["roundId"]) == n]
            if not calls:
                continue
            total["rounds"] += 1
            total["casts"] += len(calls)
            cast = calls[0]
            result = observations(cast, rows)
            (event,) = [f for f in rows if f[4] == cast["eventId"]]
            assert result["stages"][0]["tickNs"] == str(event[1])
            assert result["censored"] and not result["links"] and not result["shapes"]
            assert len(result["participants"]) == len(orjson.loads(event[-1]))
            total["present"] += len(result["participants"])
            total["readings"] += bool(result["readings"])
            total["unlinked"] += result["unlinked"]
    print(total)
    assert total["casts"] == 2192 and total["rounds"] > 0 and total["present"] > 0


if __name__ == "__main__":
    verify()
    local()
