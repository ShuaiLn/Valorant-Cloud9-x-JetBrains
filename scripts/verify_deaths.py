"""Verify protected browser processing and original full-series comparison."""

import json
from pathlib import Path

from scripts.package import sources
from scripts.recovery import ROOT
from scripts.revision import digest, sha
from scripts.validate import require


def verify(name="deaths"):
    pinned = json.loads(Path(f"docs/phase-4-{name}.json").read_bytes())
    files = {p.as_posix(): sha(p) for p in sources()}
    require(pinned["inputs"] == digest(json.dumps(files, sort_keys=True).encode()), "Changed build")
    samples = {}
    for filename, checksum in pinned["evidence"].items():
        p = ROOT / "benchmarks" / filename
        require(filename == p.name and sha(p) == checksum, "Changed capture")
        samples[filename.split("-")[1]] = json.loads(p.read_bytes())
    loaded = ROOT / "benchmarks" / "deaths-preview-1797230110644746200.json"
    require(
        sha(loaded) == "31d7311bc60f7bc10f06e4a09a17587d03da01accc92f973b9660ec917c7859b"
        and json.loads(loaded.read_bytes())["digest"] == samples["local"]["independent"],
        "Changed concurrent-load observation",
    )
    for env in ("api", "protected"):
        r = samples[env]
        if env == "protected":
            require(r["protected"] in (302, 307, 401, 403), "Protection")
        require(
            len(r["runs"]) == 3
            and all(
                v["rss"] < 10**9
                and v["wallMs"] < 2000
                and v["bytes"] < 1024
                and (env == "api" or v["processMs"] > 0)
                for v in r["runs"]
            ),
            "Access cost",
        )
    for env in ("local", "preview"):
        r = samples[env]
        require(
            r["events"] == r["summary"]["full"] == 5389
            and r["inspected"] == 61
            and r["pages"] == 78
            and r["summary"]["gaps"] == 841
            and r["plays"] >= 6,
            "Incomplete device match",
        )
        require(
            r["empty"]
            and not r["errors"]
            and not r["violations"]
            and r["initialEvents"] == 1
            and r["initialRequests"] == 6
            and r["eventsRead"] == 2
            and r["external"] == 7,
            "Delivery or deletion",
        )
        require(
            r["modes"] == 6
            and r["medianMs"] < 100
            and r["maxBytes"] <= 524288
            and r["summary"]["size"] <= 96 * 1024 * 1024
            and r["reuseMs"] < 2000
            and max(r["memory"]) < 850 * 1024 * 1024,
            "Browser budget",
        )
        require(
            r["killCount"] == 440 and len(r["costs"]) == 20 and sorted(r["costs"])[18] < 500,
            "Kill index or selection p95",
        )
        reference = samples["local"]
        require(
            r["evidence"]["recurring"] >= 1
            and r["evidence"]["recurring"] == reference["evidence"]["recurring"]
            and len(r["evidence"]["labels"]) >= 20
            and r["evidence"]["labels"][:20] == reference["evidence"]["labels"][:20],
            "Trade assessment or recurrence mismatch",
        )
        player = r["profiles"][0]
        require(
            r["profiles"] == reference["profiles"]
            and 0 < player["observed"] <= player["requested"]
            and player["cellCount"] > 1
            and player["casts"] > 0
            and player["markCount"] == player["casts"] + player["held"] + player["uses"],
            "Cached map mismatch",
        )
        require(r["digest"] == samples["local"]["independent"], "Independent historical mismatch")
    print("Verified private on-device match and protected access", pinned["build"])
    return samples


if __name__ == "__main__":
    verify()
