"""Verify the integrated device release candidate offline on the matching restoration."""

import json
from pathlib import Path

from scripts.package import sources
from scripts.recovery import ROOT
from scripts.revision import digest, sha
from scripts.validate import require


def verify():
    manifest = json.loads(Path("docs/phase-5-scouting.json").read_bytes())
    files = {p.as_posix(): sha(p) for p in sources()}
    require(
        manifest["inputs"] == digest(json.dumps(files, sort_keys=True).encode()), "Different application"
    )
    old = json.loads(Path("docs/phase-5-economy.json").read_bytes())
    records = {}
    for name, hash_ in manifest["evidence"].items():
        path = ROOT / "benchmarks" / name
        require(Path(name).name == name and sha(path) == hash_, "Changed capture")
        if name.startswith("phase5-"):
            require(old["evidence"].get(name) == hash_, "Changed prior access evidence")
        records[name.split("-")[1]] = json.loads(path.read_bytes())
    for role in ["api", "protected"]:
        require(records[role]["revoked"] == 401, "Prior revocation check")
    require(records["protected"]["protected"] in (302, 307, 401, 403), "Missing protection")
    reference = records["reference"]
    for mode in ("local", "preview"):
        run = records[mode]
        require(
            run["source"] == 7
            and run["files"] == 2
            and not run["violations"]
            and not run["errors"]
            and run["modes"] == 36
            and run["access"] == [200] * 5,
            "Scope or UI mismatch",
        )
        require(
            max(run["sizes"]) < 1024
            and run["usage"] <= 96 * 1024**2
            and run["download"] <= 32 * 1024**2,
            "Device budget",
        )
        if mode == "preview":
            require(
                len(run["cpu"]) == 5 and min(run["cpu"]) > 0 and 0 < max(run["rss"]) < 10**9,
                "Missing resource signals",
            )
        samples = run["samples"]
        require(
            len(samples) == 4
            and max(r["bytes"] for r in samples) <= 524288
            and max(r["ms"] for r in samples) < 500,
            "Report budget",
        )
        require(
            run["digest"]
            == records["local"]["digest"]
            == digest(
                json.dumps(
                    [{k: v for k, v in r.items() if k != "ms"} for r in samples], separators=(",", ":")
                ).encode()
            ),
            "Numeric parity",
        )
        require(sorted(run["recovery"]) == reference["recovery"], "Censored recovery")
        a, b = samples[:2]
        for actual, want in zip(
            [*sorted([a, b], key=lambda v: v["wins"]), samples[-1]],
            [*reference["first"], reference["combined"]],
            strict=True,
        ):
            require(want.items() <= actual.items(), "Independent count mismatch")
            require(
                actual["matched"] == 0
                and actual["patterns"] > 0
                and 0 < actual["followed"] <= actual["triggers"]
                and actual["findings"] == 8 + 7 * actual["players"],
                "Missing scope or unsupported match",
            )
        require(
            [a[k] + b[k] for k in ("held", "op", "uses", "casts")] == [29, 12, 7, 2192],
            "Historical tactical evidence",
        )
        require(
            samples[-1]["series"] == 2 and samples[-1]["other"] == 48 and samples[-1]["rounds"] == 109,
            "Independent series",
        )
    print(
        "Verified local and protected samples, source totals, access, budgets and parity",
        manifest["build"],
    )


if __name__ == "__main__":
    verify()
