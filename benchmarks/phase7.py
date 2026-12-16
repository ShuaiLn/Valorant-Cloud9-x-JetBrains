"""Offline audit and timing. Never fits, downloads or calls a provider."""

from collections import Counter
from statistics import median
import time

import orjson
import psutil

from analytics.cohort import load, ROOT
from backend.forecast import metrics, score, split
from backend.simulation import Snapshot, aggregate, chunk, paired
from benchmarks.forecast import inputs


def audit():
    start = time.perf_counter()
    data = load("phase7-input")
    reg = load("phase7-registry")
    casts = load("phase7-casts")
    assert inputs(data) == reg["signature"] and split(data["dates"]) == data["split"]
    assert not reg["release"] and not casts["task"]["release"]
    print("Authenticated load ms", round(1000 * (time.perf_counter() - start), 2))
    assert len(set(sum(data["split"], []))) == sum(map(len, data["split"]))
    dates = {sid: (a, b) for a, b, sid in data["dates"]}
    for left, right in zip(data["split"], data["split"][1:]):
        assert max(dates[s][1] for s in left) < min(dates[s][0] for s in right)
    print("Private sizes", [f.stat().st_size for f in sorted(ROOT.glob("phase7-*.pack"))])
    for t, model in reg["models"].items():
        c = reg["cards"][t]
        rows = [r for r in data["rows"] if r["task"] == t and r["series"] in data["split"][2]]
        assert metrics([r["y"] for r in rows], [score(model, r["x"]) for r in rows]) == c["logistic"]
        assert not c["eligible"]
        print(
            t,
            "unseen patch",
            (c["newPatch"] or {}).get("n"),
            "held-out teams",
            len(c["leaveTeamOut"]),
            "mask retained",
            [(v or {}).get("n", 0) for v in c["masked"].values()],
        )
    print("Cohort totals", data["counts"], len(data["styles"]), len(data["events"]))
    print("Cards", len(reg["cards"]), "status", Counter(v["validation"] for v in reg["cards"].values()))
    return data


def bench():
    state = Snapshot.model_validate(
        dict(
            team="Blue",
            opponent="Red",
            map="Practice",
            layout="Manual",
            patch="11.00",
            reference="2026-12-01",
            side="attack",
            phase="active",
            remaining=20,
            spike="dropped",
            score=[0, 0],
            context="Timing exercise",
            cue=[3, 10],
            lineup=[dict(player=f"Slot {i}", role="Unassigned", agent="Unknown") for i in range(1, 11)],
        )
    ).model_dump(mode="json")

    def run(s, budget, width):
        parts = [chunk(s, 7103, i, i + width, 6) for i in range(0, budget, width)]
        return (
            aggregate(parts, budget),
            [x for p in parts for x in p["keys"]],
            max(len(orjson.dumps(p)) for p in parts),
        )

    for n in (64, 256, 1024):
        cpu = []
        wall = []
        for _ in range(7):
            start = time.process_time()
            tick = time.perf_counter()
            result, keys, size = run(state, n, 32)
            cpu.append(time.process_time() - start)
            wall.append(time.perf_counter() - tick)
        assert run(state, n, 16)[0] == result
        alternative, other, _ = run(dict(state, cue=[3, 4]), n, 32)
        assert alternative["winProbability"] is None
        print(
            n,
            Counter(keys),
            paired(keys, other, "Cue"),
            "peak chunk bytes",
            size,
            "draws/s",
            round(n / median(wall)),
            "wall ms",
            round(median(wall) * 1000, 3),
            "cpu ms x7",
            round(sum(cpu) * 1000, 3),
            "result bytes",
            len(orjson.dumps(result)),
        )
    print("Process peak", psutil.Process().memory_info().peak_wset)


if __name__ == "__main__":
    audit()
    bench()
