"""Verify bounded 4C / 4D coverage against the matching recovery tree."""

import json
import statistics
from collections import Counter
from pathlib import Path

from scripts.package import sources
from scripts.recovery import ROOT
from scripts.revision import digest, sha
from scripts.validate import require


def verify():
    pinned = json.loads(Path("docs/phase-4-profiles.json").read_bytes())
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
        for key in ("utility", "operator", "equipment"):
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
    from analytics.profiles import context, operator, project, utility

    p = Planner(idx)
    d = p.materialize(sid, ["gear", "facts", "frames", "utility", "quality", "results"])
    total = Counter()
    for key, frames in d["frames"].items():
        use, items, kit, covered, unclassified = project(
            frames,
            d["facts"][key],
            d["gear"][key],
            [r for r in d["utility"] if r[0][4] == key],
            context(idx, sid, key),
        )
        u = utility(use, kit)
        o = operator(items, covered)
        total.update(o["actions"])
        total.update({k: u[k] for k in ["casts", "matched", "priorFrames", "positions"]})
        total.update(
            {
                "kit": len(kit),
                "agent": sum(bool(r["agent"]) for r in use),
                "observed": len(covered),
                "unknown": unclassified,
                "teams": sum(r["eligible"] for r in o["teams"]),
                "carriers": len({r["actor"] for r in items if r["kind"] == "Possession"}),
                "changes": sum(
                    len(
                        {
                            r["actor"]
                            for r in items
                            if r["kind"] == "Possession" and r["team"] == t["team"] and r["roundId"] == n
                        }
                    )
                    > 1
                    for t in o["teams"]
                    for n in t["rounds"]
                ),
            }
        )
        independent = set()
        for n, rounds in frames.items():
            for f in rounds:
                for pid, team, _, record in orjson.loads(f[-1]):
                    if any(
                        str(item.get("name", "")).lower() == "operator" and item.get("quantity") == 1
                        for item in (record.get("inventory") or {}).get("items") or []
                    ):
                        independent.add((team, int(n)))
        assert independent == {(r["team"], r["roundId"]) for r in items if r["kind"] == "Possession"}
        assert {r["eventId"] for r in use} == {r[0][-1] for r in d["utility"] if r[0][4] == key}
    print(total)
    assert (
        total["casts"] == total["matched"] == 2192
        and total["Possession"] == 29
        and total["teams"] == 12
        and total["Use"] == 7
        and total["changes"] == 2
    )


if __name__ == "__main__":
    verify()
    local()
