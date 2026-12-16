"""Local Phase 7 audit. Verify existing models and study inputs without fitting or acquiring."""

import time
from hashlib import sha256
from pathlib import Path

import numpy as np
import psutil

from analytics.ability_sample import NAME
from analytics.cohort import GRID_REVISION, ROOT, authorize, load, save
from analytics.population import PLAN
from analytics.prefixes import INPUT, SHARD
from analytics.store import lock
from backend.forecast import HORIZONS
from backend.fusion import digest
from backend.simulation import Snapshot, aggregate, chunk
from benchmarks.expanded import REG, SUMMARY, binary, experiments, matrix, project
from benchmarks.native_study import KEY

AUDIT = "phase7-audit-2"


def masked(models, groups):
    out = {}
    for task, model in models.items():
        if not model:
            continue
        rows = groups[task][-1]
        x, y = matrix(rows)
        p = project(model["model"], x)
        baseline = project(model["baseline"], x[:, model["simpleFeatures"]])
        rng = np.random.default_rng(7110)
        field_mask = rng.random(x.shape)
        masks = {str(rate): np.all(field_mask >= rate, axis=1) for rate in (0.1, 0.3, 0.5)}
        if task in {"opening", "recovery"}:
            masks.update(
                reset=np.isin(x[:, 2], [2, 3, 13, 14, 15]),
                overtime=x[:, 2] > 24,
                consecutive=x[:, 0] >= 2,
            )
        if task == "round":
            masks.update(before=x[:, 3] == 0, after=x[:, 3] == 1, lowerValue=x[:, 2] < 0)
        if task == "map":
            masks.update(first=x[:, -1] == 0, later=x[:, -1] > 0)
        train = {t for row in groups[task][0] for t in row[6:8]}
        masks["unseenTeam"] = np.array([bool(set(row[6:8]) - train) for row in rows])
        report = {}
        for name, m in masks.items():
            if not m.any():
                report[name] = dict(covered=0, total=len(y))
                continue
            report[name] = dict(
                covered=int(m.sum()),
                total=len(y),
                series=len({row[0] for row, keep in zip(rows, m) if keep}),
                model=binary(y[m], p[m]),
                simple=binary(y[m], baseline[m]),
            )
        out[task] = dict(full=binary(y, p), slices=report)
    return out


def rehearsal():
    state = Snapshot.model_validate(
        dict(
            team="Blue",
            opponent="Red",
            map="Practice",
            layout="manual",
            reference="2026-12-15",
            patch="11.00",
            side="attack",
            phase="active",
            spike="dropped",
            remaining=20,
            score=[0, 0],
            context="Manual coordination",
            cue=[3, 7],
            lineup=[
                dict(player=f"Slot {i}", role="Unassigned", agent="Unknown", charges={"Practice": 1})
                for i in range(10)
            ],
            reservations=[dict(slot=i, ability="Practice", delay=1, jitter=2) for i in range(1, 4)],
        )
    ).model_dump(mode="json")
    # Exact result for these user-defined delays. Every actor must reserve by second six.
    exact = sum((max(0, min(3, 6 - t)) / 3) ** 3 for t in range(3, 8)) / 5
    out = {}
    for budget in (64, 256, 1024):
        times = []
        for _ in range(5):
            start = time.perf_counter()
            parts = [chunk(state, 7110, i, i + 32, 6) for i in range(0, budget, 32)]
            result = aggregate(parts, budget)
            times.append((time.perf_counter() - start) * 1000)
        restored = aggregate([chunk(state, 7110, i, i + 16, 6) for i in range(0, budget, 16)], budget)
        assert restored == result and result["winProbability"] is None
        ready = next(row for row in result["alternatives"] if row["name"] == "Ready")
        out[str(budget)] = dict(
            ready=ready["count"],
            medianMs=float(np.median(times)),
            reference=exact,
            interval=ready["interval"],
            digest=result["digest"],
        )
    return out


def audit():
    authorize()
    report = load(REG)
    built = load(REG + "-frozen")
    study = load(NAME)
    params = load(NAME + "-frozen")
    data = load(INPUT)
    population = load(PLAN)
    old = set(load("phase7-input")["sources"])
    reserved = load(NAME + "-reservation")
    placement = load(KEY)
    assert report["signature"] == built["signature"] and report["signature"]["revision"] == GRID_REVISION
    assert params["parent"] == digest(built) and study["signature"] == digest(params)
    assert params["code"] == sha256(Path("benchmarks/utility_calibration.py").read_bytes()).hexdigest()
    assert load(KEY + "-frozen")["input"] == digest(data) == built["signature"]["inputs"]
    for file, pin in built["signature"]["code"].items():
        assert sha256(Path(file).read_bytes()).hexdigest() == pin
    assert not any(d["release"] for d in (report, study, placement, built["signature"], load(SUMMARY)))
    assert not placement["calibrated"] and not placement["verifiedLife"]
    assert placement["placement"]["landing"] is None and set(placement["movement"]) == set(
        map(str, HORIZONS)
    )
    folds = list(map(set, data["split"]))
    all_ids = set.union(*folds)
    assert len(all_ids) == sum(map(len, folds)) and not old & set(population["versions"])
    assert set(reserved) <= folds[2] - set(data["events"]) and params["test"] == reserved
    assert all(
        set(params[key]) == fold & set(data["events"])
        for key, fold in zip(("train", "development"), folds[:2])
    )
    assert population["versions"] == data["sources"] and len(set(data["sources"].values())) == len(
        data["sources"]
    )
    assert set(reserved) | set(data["events"]) <= set(data["sources"])
    for sid, pin in built["signature"]["shards"].items():
        assert sha256((ROOT / (SHARD + sid + ".pack")).read_bytes()).hexdigest() == pin
    key = digest([built["signature"], params["code"], digest(study), digest(placement)])
    if (ROOT / (AUDIT + ".pack")).exists():
        results = load(AUDIT)
        assert results["key"] == key
    else:
        start = time.perf_counter()
        cpu = time.process_time()
        grouped, _, _ = experiments(data)
        subgroups = masked(built["models"], grouped)
        for task, d in subgroups.items():
            assert abs(d["full"]["logLoss"] - report["results"][task]["metrics"]["logLoss"]) < 1e-12
        for sid in data["events"]:
            assert load(KEY + "-" + sid)["source"] == data["sources"][sid]
        for sid, source in reserved.items():
            assert load(NAME + "-" + sid)["source"] == data["sources"][sid] == source
        results = dict(
            key=key,
            subgroups=subgroups,
            drill=rehearsal(),
            cpu=time.process_time() - cpu,
            elapsed=time.perf_counter() - start,
            peak=psutil.Process().memory_info().peak_wset,
        )
        save(AUDIT, results)
    print(
        "Signed packs",
        len(list(ROOT.glob("phase7-*.pack"))),
        "bytes",
        sum(p.stat().st_size for p in ROOT.glob("phase7-*.pack")),
    )
    print(
        "Verified",
        len(all_ids),
        "series",
        len(set(data["events"]) & all_ids),
        "event series",
        len(reserved),
        "utility test",
    )
    for k, m in results["subgroups"].items():
        print(k, "complete at 10/30/50%", [m["slices"][q]["covered"] for q in ("0.1", "0.3", "0.5")])
    for k, v in results["drill"].items():
        print(k, v["ready"], round(v["medianMs"], 3), round(v["reference"], 4))
    print("Audit CPU, elapsed, peak", results["cpu"], results["elapsed"], results["peak"])


if __name__ == "__main__":
    with lock(ROOT / (AUDIT + "-lock")):
        audit()
