"""Verify bounded 4E evidence and the hosted veto against the matching recovery tree."""

import json
import statistics
from pathlib import Path

from scripts.package import sources
from scripts.recovery import ROOT
from scripts.revision import digest, sha
from scripts.validate import require


def verify():
    pinned = json.loads(Path("docs/phase-4-replay.json").read_bytes())
    files = {p.as_posix(): sha(p) for p in sources()}
    require(pinned["inputs"] == digest(json.dumps(files, sort_keys=True).encode()), "Changed deployment")
    samples = {}
    for name, h in pinned["evidence"].items():
        path = ROOT / "benchmarks" / name
        require(path.name == name and sha(path) == h, "Capture changed")
        samples[name.split("-")[1]] = json.loads(path.read_bytes())
    for name, value in pinned["consumers"].items():
        path = ROOT / "benchmarks" / name
        require(path.name == name and sha(path) == value, "Consumer capture changed")
        record = json.loads(path.read_bytes())
        require(
            record["errors"] == 0
            and len(record["modes"]) == 6
            and min(v[2] for v in record["modes"]) >= 4.5,
            "Changed consumer",
        )
    remote = samples["preview"]
    require(remote["protected"] in (302, 307, 401, 403), "Missing protection")
    for env in ("local", "preview"):
        r = samples[env]
        require(all(r[k] == remote[k] for k in ("digests", "mask", "version")), "Cohort mismatch")
        for key in ("replay",):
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
            and len(r["samples"]) == 1
            and all(v["renderMs"] < 100 for v in r["samples"]),
            "Browser verdict",
        )
        print(env, r["samples"], r["mem"], r["polls"])

    full = samples["full"]
    ui = samples["traversal"]
    counts = full["counts"]
    require(
        counts["maps"] == ui["mapCount"] == 3
        and counts["rounds"] == ui["inspected"] == 61
        and counts["events"] == ui["events"] == counts["tenLanes"] == 5389,
        "Incomplete private series",
    )
    require(
        full["maxBytes"] <= 524288
        and full["maxMs"] < 2000
        and full["rss"] < 10**9
        and full["pages"] == ui["pages"]
        and full["concurrentReads"] == 4
        and counts["longGaps"] > 0
        and full["peakRound"] > 100
        and ui["plays"] >= 6
        and all(v and 0 < v < 10**9 for v in ui["memory"]),
        "Replay budget or traversal",
    )
    require(
        set(remote["digests"]) == {"replay"} and pinned["hostedFullMatch"] == "BLOCKED",
        "Unexpected hosted claim",
    )
    print("Private series and VCT fallback verified. Full hosted replay BLOCKED.", ui)


if __name__ == "__main__":
    verify()
