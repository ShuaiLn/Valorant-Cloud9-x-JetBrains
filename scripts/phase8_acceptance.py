"""Offline P8.1 evidence review. No provider calls, training, deployment or status changes."""

import json
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from backend.forecast import TASKS, VERSION, validated_score
from scripts.package import sources
from scripts.recovery import ROOT
from scripts.revision import ASSURANCE, digest, sha
from scripts.validate import require


def measured(rows, hosted, replay):
    cells = {(p, n, m) for p in (0, 1) for n in (1, 3, 5, 10) for m in ("cold", "warm", "incremental")}
    require(len(rows) == 24 and {(r["pair"], r["n"], r["mode"]) for r in rows} == cells, "Matrix drift")
    for pair, n in sorted({(p, size) for p, size, _ in cells}):
        group = [r for r in rows if (r["pair"], r["n"]) == (pair, n)]
        actual = [9, 10] if (pair, n) == (1, 10) else [n, n]
        require(len({r["digest"] for r in group}) == 1, "Inconsistent workload")
        for r in group:
            require(
                r["actual"] == actual
                and r["digest"]
                and 0 < r["rss_bytes"] < 850 * 2**20
                and r["cpu_s"] > 0
                and 0 < r["maxStep"] < 45,
                "Unverified workload",
            )
    ledger = hosted["end"]
    require(
        ledger["reported_cpu"] is None
        and ledger["reserve"] == 4320
        and (ledger["accounted"], ledger["held"]) == (2.508048, 0)
        and hosted["revoked"] is True
        and "overview" in hosted["api"],
        "Wrong Preview scope",
    )
    evaluations = replay["verification"]
    require(
        {k: r["strata"] for k, r in evaluations.items()}
        == {"map": 26, "match": 18, "round": 25, "recovery": 25, "opening": 25}
        and all(r["release"] is False and r["batchUsPerRow"] > 0 for r in evaluations.values()),
        "Study evidence drift",
    )


def review(replay, hosted, registry):
    require(replay["release"] is False and registry["release"] is False, "Unexpected release")
    require(
        set(registry["cards"]) == TASKS.keys()
        and registry["version"] == VERSION
        and set(registry["models"]) == {"map", "round", "recovery"},
        "Registry drift",
    )
    decisions = replay["decisions"]
    require(set(decisions) == {"grid1-participant", "grid1-judge", "visitor"}, "Audience drift")
    for cards in decisions.values():
        require(cards.keys() == TASKS.keys() and len(cards) == 47, "Task drift")
        for task, decision in cards.items():
            c = registry["cards"][task]
            require(
                decision["release"] is False
                and decision["reason"]
                and c["task"] == task
                and c["validation"] == "Withheld"
                and c["prediction"] is None
                and validated_score(registry, task, {}, 0) is None,
                "Unreviewed task",
            )
    sim = hosted["simulation"]
    require(
        (sim["cards"], sim["draws"], sim["runs"], sim["pairedReadiness"]) == (47, 128, 2, 1)
        and len(sim["seconds"]) == 2
        and all(0 < s < 60 for s in sim["seconds"]),
        "Hosted scope drift",
    )
    require(
        {k: v["ready"] for k, v in replay["timing"].items()} == {"64": 19, "256": 71, "1024": 296},
        "Timing drift",
    )


def staged_inputs(part, expected):
    """Read only a complete delivery with the exact name and content digest."""
    with ZipFile(part) as bundle:
        files = bundle.namelist()
        require(
            len(files) == 105
            and set(files) == {p.as_posix() for p in sources()}
            and bundle.testzip() is None,
            "Delivery inventory",
        )
        stamp = digest(
            b"".join(
                name.encode() + b"\0" + bytes.fromhex(digest(bundle.read(name)))
                for name in sorted(files)
            )
        )
        require(stamp == expected, "Candidate mismatch")
    return stamp


def interrupted(bundle, expected):
    """Truncate the real candidate on disposable storage before the promotion boundary."""
    from zipfile import BadZipFile

    with TemporaryDirectory(dir=ROOT / "temporary") as folder:
        part = Path(folder) / "upload.part"
        data = bundle.read_bytes()
        end = len(data) // 2
        part.write_bytes(data[:end])
        try:
            staged_inputs(part, expected)
        except BadZipFile:
            pass
        else:
            raise ValueError("Accepted a partial deployment")
        with part.open("ab") as stream:
            stream.write(data[end:])
        require(sha(part) == sha(bundle), "Resumption drift")
        return staged_inputs(part, expected)


def evidence():
    from analytics.cohort import load
    from scripts.phase8_amendment import BASE_HASH

    require(sha(ASSURANCE) == BASE_HASH, "Original evidence index drift")
    reg = json.loads(ASSURANCE.read_bytes())
    captures = reg["captures"]
    store = ROOT / "benchmarks"

    def path(prefix):
        (name,) = [k for k in captures if k.startswith(prefix)]
        require(Path(name).name == name and sha(store / name) == captures[name], "Capture mismatch")
        return store / name

    rows = [json.loads(line) for line in path("phase8-capacity-").read_bytes().splitlines()]
    hosted = json.loads(path("hosted-phase8-1").read_bytes())
    replay = json.loads(path("phase8-replay-").read_bytes())
    measured(rows, hosted, replay)
    print("8C/D verified 24 local rows, Preview subset, five evaluations and 119 strata.")
    review(replay, hosted, load("phase7-registry"))
    print("8G verified 47 held tasks across three audiences, protected holds and manual timing.")
    rollback = json.loads(path("hosted-phase8-rollback-").read_bytes())
    require(
        rollback["revoked"]
        and rollback["identical"]
        and rollback["state"] == "COMPLETED"
        and rollback["steps"] == 4
        and rollback["cards"] == 47,
        "Rollback drift",
    )
    interrupted(path("phase8-preview-inputs.zip"), reg["preview"]["digest"])
    print("8F verified protected rollback record and offline interrupted staging. O2 still blocked.")


if __name__ == "__main__":
    evidence()
