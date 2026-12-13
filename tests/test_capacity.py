"""Validate aggregate measurements without requiring a warm private source directory."""

import json
import math
from pathlib import Path

from benchmarks.report import CPU, TARGETS
from benchmarks.transfer import PAIRS, PIN, SIZES


def test_measured_matrix():
    report = json.loads(Path("docs/capacity.json").read_bytes())
    assert report["revision"] == PIN
    rows = report["local"]
    assert [(x["pair"], x["n"]) for x in rows] == [
        (" / ".join(pair), n) for pair in PAIRS for n in SIZES
    ]
    assert len({x["id"] for x in rows}) == 8
    for row in rows:
        n = row["n"]
        partial = row["pair"] == " / ".join(PAIRS[1]) and n == 10
        assert row["observed"] == ([9, 10] if partial else [n, n])
        assert row["complete"] is not partial
        assert row["distinct"] == row["passes"] == {1: 2, 3: 5, 5: 9, 10: 18}[n]
        assert row["incremental_hits"] == {1: 0, 3: 2, 5: 5, 10: 9}[n]
        assert row["incremental_misses"] + row["incremental_hits"] == row["distinct"]
        assert row["repetitions"] == len(row["cold_cpu"]) == len(row["cold_wall"]) >= 3
        avg = sum(row["cold_cpu"]) / row["repetitions"]
        assert avg == row["mean_cpu"] and row["projected_capacity"] == math.floor(CPU / avg)
        assert row["cpu_projection"] == [round(avg * t, 3) for t in TARGETS]
        assert row["coverage"]["ten"] <= row["coverage"]["kills"]
        assert row["local_within_limits"] == (
            avg <= 100.8 and row["max_step_s"] < 60 and row["rss_bytes"] < 1_000_000_000
        )
