"""Verify protected browser processing and original full-series comparison."""

import json
from pathlib import Path

from scripts.package import sources
from scripts.recovery import ROOT
from scripts.revision import digest, sha
from scripts.validate import require


def verify(name="device"):
    pinned = json.loads(Path(f"docs/phase-4-{name}.json").read_bytes())
    files = {p.as_posix(): sha(p) for p in sources()}
    require(pinned["inputs"] == digest(json.dumps(files, sort_keys=True).encode()), "Changed build")
    samples = {}
    for filename, checksum in pinned["evidence"].items():
        p = ROOT / "benchmarks" / filename
        require(filename == p.name and sha(p) == checksum, "Changed capture")
        samples[filename.split("-")[1]] = json.loads(p.read_bytes())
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
            and r["eventsRead"] == 1
            and r["external"] == 6,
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
        require(r["digest"] == samples["local"]["independent"], "Independent historical mismatch")
    print("Verified private on-device match and protected access", pinned["build"])
    return samples


if __name__ == "__main__":
    verify()
