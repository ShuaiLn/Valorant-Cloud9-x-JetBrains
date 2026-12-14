"""Verify scoped grants and both economy captures offline on the matching restoration."""

import json
from pathlib import Path

from scripts.package import sources
from scripts.recovery import ROOT
from scripts.revision import digest, sha
from scripts.validate import require


def verify():
    pinned = json.loads(Path("docs/phase-5-economy.json").read_bytes())
    files = {p.as_posix(): sha(p) for p in sources()}
    require(
        pinned["inputs"] == digest(json.dumps(files, sort_keys=True).encode()), "Different application"
    )
    records = {}
    for filename, checksum in pinned["evidence"].items():
        path = ROOT / "benchmarks" / filename
        require(path.name == filename and sha(path) == checksum, "Changed capture")
        records[filename.split("-")[1]] = json.loads(path.read_bytes())
    for env in ("local", "preview"):
        r = records[env]
        require(
            r["points"] == 1830
            and r["rounds"] == 61
            and r["moves"] == 180
            and r["events"] == 5389
            and r["sha"] == records["local"]["sha"],
            "Ledger mismatch",
        )
        require(
            r["source"] == 6
            and r["files"] == 1
            and not r["violations"]
            and not r["errors"]
            and r["usage"] <= 96 * 1024**2
            and r["download"] <= 32 * 1024**2
            and r["bytes"] <= 524288
            and len(r["latencies"]) == 3
            and max(r["latencies"]) < 500,
            "Device scope or budget",
        )
    require(records["protected"]["protected"] in (302, 307, 401, 403), "Preview protection")
    for env in ("api", "protected"):
        r = records[env]
        require(
            r["revoked"] == 401
            and len(r["runs"]) == 3
            and all(
                v["bytes"] < 1024
                and v["rss"] < 10**9
                and v["wallMs"] < 2000
                and (env == "api" or v["cpuMs"] > 0)
                for v in r["runs"]
            ),
            "Grant or timing",
        )
    print("Verified scoped access and economy", pinned["build"])


if __name__ == "__main__":
    verify()
