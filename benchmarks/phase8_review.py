"""Read-only independent replay of existing signed evaluation and bounded manual timing."""

import json
import random
import sys
import time
from collections import defaultdict

import numpy as np

from analytics.cohort import authorize, load
from backend.config import settings
from backend.forecast import TASKS
from backend.lab import cards
from benchmarks.expanded import INPUT, REG, experiments
from benchmarks.integration import offline
from benchmarks.phase7_audit import rehearsal


def probabilities(model, x):
    # Fold scaling and temperature into the linear equation, evaluate in double precision.
    weight = np.asarray(model["coef"][0]) / model["scale"]
    logits = (x @ weight + model["bias"][0] - weight @ model["mean"]) / model["temperature"]
    return 1 / (1 + np.exp(-np.clip(logits, -60, 60)))


def compare(y, p, ref):
    assert len(y) == ref["n"] and np.isfinite(p).all()
    correct = (p > 0.5) == y
    confidence = np.maximum(p, 1 - p)
    group = np.minimum((confidence * 10).astype(int), 9)
    bins = np.column_stack(
        [np.bincount(group, weights=w, minlength=10) for w in (None, confidence, correct.astype(float))]
    )
    scores = np.column_stack((-np.log(np.maximum(np.where(y, p, 1 - p), 1e-15)), (p - y) ** 2, correct))
    np.testing.assert_allclose(bins, ref["bins"], atol=1e-9, rtol=1e-12)
    expected = [ref[k] for k in ("logLoss", "brier", "accuracy", "ece")]
    observed = [*scores.mean(axis=0), np.abs(bins[:, 1] - bins[:, 2]).sum() / len(y)]
    np.testing.assert_allclose(observed, expected, atol=1e-11, rtol=0)
    return scores


def replay(train, valid, rows, model, ref):
    folds = [{r[0] for r in fold} for fold in (train, valid, rows)]
    assert len(set.union(*folds)) == sum(map(len, folds)) == ref["series"]
    assert list(map(len, folds)) == ref["foldSeries"] and ref["release"] is False
    teams = {t for r in train for t in r[6:8]}
    patches = {r[4] for r in train}
    x = np.asarray([r[-2] for r in rows], dtype=float)
    y = np.asarray([r[-1] for r in rows], dtype=int)
    start = time.perf_counter()
    p = probabilities(model["model"], x)
    micros = 1e6 * (time.perf_counter() - start) / len(rows)
    scores = compare(y, p, ref["metrics"])
    compare(y, probabilities(model["baseline"], x[:, model["simpleFeatures"]]), ref["simple"])
    compare(y, np.full(len(y), model["frequency"]), ref["frequency"])
    groups = defaultdict(list)
    clusters = {}
    for i, r in enumerate(rows):
        timestamp = r[2][0] if isinstance(r[2], list) else r[2]
        for key in (
            "map/" + r[5],
            "patch/" + r[4],
            time.strftime("months/%Y-%m", time.gmtime(timestamp / 1000)),
            "newTeam/" + str(any(t not in teams for t in r[6:8])),
            "newPatch/" + str(r[4] not in patches),
            "cold/" + str(r[8]),
        ):
            groups[key].append(i)
        clusters.setdefault(r[0], np.zeros(4))[:] += [1, *scores[i]]
    assert groups.keys() == ref["subgroups"].keys()
    for key, idx in groups.items():
        compare(y[idx], p[idx], ref["subgroups"][key])
    rng = random.Random(7103)
    sums = np.stack(list(clusters.values()))
    indices = np.asarray(rng.choices(range(len(sums)), k=len(sums) * 500)).reshape(500, -1)
    ensemble = sums[indices].sum(axis=1)
    limits = np.percentile(ensemble[:, 1:] / ensemble[:, :1], [2.5, 97.5], axis=0)
    np.testing.assert_allclose(limits, ref["uncertainty"], atol=1e-11, rtol=0)
    return {
        "series": len(clusters),
        "test": len(y),
        "strata": len(groups),
        "batchUsPerRow": micros,
        "numericalScreen": ref["numeric"],
        "release": False,
    }


def check():
    sys.addaudithook(offline)
    authorize()
    frozen, report = load(REG + "-frozen"), load(REG)
    assert frozen["signature"] == report["signature"] and not report["release"]
    groups = experiments(load(INPUT))[0]
    result = {}
    for task, ref in report["results"].items():
        result[task] = replay(*groups[task], frozen["models"][task], ref)
        print(task, result[task], flush=True)
    audiences = {}
    for audience in ("grid1-participant", "grid1-judge", "visitor"):
        rows = cards({"tag": audience})
        assert len(rows) == len(TASKS) == 47 and {r["task"] for r in rows} == TASKS.keys()
        assert all(
            r["prediction"] is None and r["validation"] == "Withheld" and r["reason"] for r in rows
        )
        if audience != "grid1-participant":
            assert not any(r["series"] or r["rows"] for r in rows)
        audiences[audience] = {r["task"]: {"reason": r["reason"], "release": False} for r in rows}
    timing = rehearsal()
    print(
        "Withheld",
        len(TASKS),
        "tasks per audience. Manual timing",
        [(n, r["ready"], round(r["medianMs"], 2)) for n, r in timing.items()],
    )
    authorize()
    path = settings.root / "benchmarks" / f"phase8-replay-{time.time_ns()}.json"
    with path.open("x") as f:
        json.dump(
            {"verification": result, "decisions": audiences, "timing": timing, "release": False}, f
        )
    print(path.name)


if __name__ == "__main__":
    check()
