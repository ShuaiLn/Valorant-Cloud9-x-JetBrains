"""Offline one-pass diagnostics on training and development groups only. No release path."""

from collections import Counter, defaultdict
from hashlib import sha256
from pathlib import Path
from statistics import median_low
from time import perf_counter, process_time

import numpy as np
import psutil

from analytics.ability_sample import NAME
from analytics.cohort import ROOT, GRID_REVISION, Index, Offline, authorize, load, save
from analytics.prefixes import INPUT, SHARD, VERSION
from analytics.rollout import Rollout, evaluate_suffix, recorded
from analytics.store import lock
from backend.fusion import digest
from benchmarks.expanded import REG, binary, matrix, project

KEY = "phase7-continuation-4"
FIELDS = ("exact", "edit", "orderedF1", "pairF1", "lengthMAE")
NAMES = ("firstOrder", "previous", "profile")


def signature():
    return {
        p: sha256(Path(p).read_bytes()).hexdigest()
        for p in (
            "analytics/rollout.py",
            "benchmarks/continuation_review.py",
            "benchmarks/expanded.py",
            "analytics/prefixes.py",
            "analytics/ability_study.py",
        )
    }


def effect(series):
    """Paired estimate, 95% percentile interval resampling entire independent series."""
    sums = np.array([np.sum(x) for x in series.values()])
    size = np.array([len(x) for x in series.values()])
    draw = np.random.default_rng(7107).integers(len(size), size=(1000, len(size)))
    sampled = sums[draw].sum(axis=1) / size[draw].sum(axis=1)
    return [float(sums.sum() / size.sum()), *np.quantile(sampled, [0.025, 0.975]).tolist()]


def review_sequences(data, frozen):
    manifest = load(NAME + "-frozen")
    train, dev, test = data["split"]
    groups = [manifest["train"], manifest["development"]]
    for group, allowed in zip(groups, (train, dev), strict=True):
        assert set(group) == set(allowed).intersection(data["events"])
        assert not set(group).intersection(test) and len(group) == len(set(group))

    def sequences(sid):
        shard = load(SHARD + sid)
        assert shard["source"] == data["sources"][sid] and shard["version"] == VERSION
        return shard["sequences"]

    lengths = [len(x) for s in groups[0] for _, x in recorded(sequences(s)) if x]
    dec = Rollout(frozen["cast"], median_low(lengths))
    totals = Counter()
    per_series = defaultdict(list)
    context = []
    latency = 0.0
    for sid in groups[1]:
        stream = dec.stream(sequences(sid))
        start = perf_counter()
        for item in stream:
            latency += perf_counter() - start
            if item is None:
                totals["censored"] += 1
            else:
                first, obs, proposals, history = item
                totals["chains"] += 1
                totals["targets"] += len(obs)
                totals["noHistory"] += not history
                totals["unknown"] += obs.count(dec.size)
                scores = [evaluate_suffix(first, obs, p, dec.size) for p in proposals]
                per_series[sid].append(scores)
                if history:
                    context.append(scores)
            start = perf_counter()
    assert len(per_series) == len(groups[1])

    def summarize(arr):
        return {
            name: dict(zip(FIELDS, v, strict=True))
            for name, v in zip(NAMES, np.mean(arr, axis=0).tolist(), strict=True)
        }

    paired = {
        name: {
            field: effect({sid: [v[2][j] - v[i][j] for v in rows] for sid, rows in per_series.items()})
            for j, field in enumerate(FIELDS)
        }
        for i, name in enumerate(NAMES[:2])
    }
    return dict(
        folds=list(map(len, groups)),
        trainingChains=len(lengths),
        median=dec.length,
        counts=dict(totals),
        average=summarize(sum(per_series.values(), [])),
        withHistory=summarize(context),
        paired=paired,
        decodeUs=latency * 1e6 / totals["chains"],
    )


def mirrored(model, x):
    """The label is the win of the first team. Only the number of completed maps is unsigned."""
    if x.shape[1] != 8:
        raise ValueError("Wrong map features")
    swapped = x.copy()
    swapped[:, :7] *= -1
    return (project(model, x) + 1 - project(model, swapped)) / 2


def review_maps(data, frozen):
    idx = Index(store=Offline(), rev=GRID_REVISION)
    train, dev, _ = map(set, data["split"])
    prior = [r for r in data["rows"] if r[0] in train and r[1] == "map"]
    rows = [r for r in data["rows"] if r[0] in dev and r[1] == "map"]
    parent = frozen["models"]["map"]["model"]
    x, y = matrix(rows)
    base = project(parent, x)
    candidate = mirrored(parent, x)
    patches = {r[4] for r in prior}
    teams = {t for r in prior for t in r[6:8]}
    domains = defaultdict(list)
    for i, r in enumerate(rows):
        g = next(g for g in idx.games[r[0]] if g["game_id"] == r[3])
        assert set(r[6:8]) == {g["team1_id"], g["team2_id"]}
        side = g["team1_side" if r[6] == g["team1_id"] else "team2_side"]
        for name in (
            "all",
            "side/" + side,
            "map/" + r[5],
            "first" if r[9][-1] == 0 else "later",
            "seen teams" if set(r[6:8]) <= teams else "unseen team",
            "seen patch" if r[4] in patches else "unseen patch",
        ):
            domains[name].append(i)
    result = {}
    for group, ids in domains.items():
        values = defaultdict(list)
        for i in ids:
            values[rows[i][0]].append((candidate[i] - y[i]) ** 2 - (base[i] - y[i]) ** 2)
        result[group] = dict(
            parent=binary(y[ids], base[ids]),
            symmetric=binary(y[ids], candidate[ids]),
            series=len(values),
            brierDelta=effect(values),
        )
    return result


def run():
    authorize()
    code = signature()
    if (ROOT / (KEY + ".pack")).exists():
        report = load(KEY)
        assert report["code"] == code and report["release"] is False
        return report
    start, cpu = perf_counter(), process_time()
    data, frozen = load(INPUT), load(REG + "-frozen")
    assert data["version"] == VERSION and frozen["signature"]["inputs"] == digest(data)
    assert len(sum(data["split"], [])) == len(set(sum(data["split"], [])))
    bounds = {s: (a, b) for a, b, s in data["dates"]}
    for left, right in zip(data["split"], data["split"][1:]):
        assert max(bounds[s][1] for s in left) < min(bounds[s][0] for s in right)
    report = dict(
        code=code,
        inputs=digest(data),
        parent=digest(frozen),
        release=False,
        scope="development",
        sequences=review_sequences(data, frozen),
        maps=review_maps(data, frozen),
        cpu=process_time() - cpu,
        elapsed=perf_counter() - start,
        peak=psutil.Process().memory_info().peak_wset,
    )
    save(KEY, report)
    return report


if __name__ == "__main__":
    with lock(ROOT / (KEY + "-job")):
        r = run()
        print(r["sequences"])
        for name, group in r["maps"].items():
            print(
                name,
                group["series"],
                group["parent"]["n"],
                [
                    [round(group[v][k], 5) for k in ("logLoss", "brier", "ece")]
                    for v in ("parent", "symmetric")
                ],
                [round(x, 5) for x in group["brierDelta"]],
            )
        print(r["elapsed"], r["cpu"], r["peak"])
