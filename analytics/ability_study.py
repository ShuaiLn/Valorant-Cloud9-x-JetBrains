"""Next recorded ability diagnostics. Unknown tokens have a positive prior, not a false zero."""

from collections import Counter, defaultdict
from time import perf_counter

import numpy as np

from backend.forecast import metrics


def pairs(series):
    # A missing or tied event breaks adjacency. Do not bridge a gap.
    for sid, sequences in series:
        for gid, n, patch, map_name, seq in sequences:
            for a, b in zip(seq, seq[1:]):
                if a and b and a[0] < b[0]:
                    yield sid, gid, a[1], b[1], (b[0] - a[0]) / 1000, patch, map_name


def fit_casts(train):
    vocab = sorted(
        {t for _, games in train for *_, seq in games for row in seq if row for t in [row[1]]}
    )
    index = {v: i for i, v in enumerate(vocab)}
    k = len(index) + 1
    prior = np.ones(k) / 2
    context = np.zeros((k, k))
    timing = defaultdict(list)
    for _, _, prev, target, delay, _, _ in pairs(train):
        prior[index[target]] += 1
        context[index[prev], index[target]] += 1
        timing[prev].append(delay)
    prior /= prior.sum()
    table = (context + 10 * prior) / (context.sum(axis=1, keepdims=True) + 10)
    return dict(
        vocab=vocab,
        prior=prior.tolist(),
        transitions=table.tolist(),
        time={x: np.quantile(y, [0.1, 0.5, 0.9]).tolist() for x, y in timing.items() if len(y) >= 10},
        median=float(np.median([s for lane in timing.values() for s in lane])),
    )


def batches(model, series):
    lookup = {v: i for i, v in enumerate(model["vocab"])}
    k = len(lookup)
    prior = np.array(model["prior"])
    table = np.array(model["transitions"])
    for sid, games in series:
        rows = []
        for gid, n, patch, map_name, seq in games:
            for j, token in enumerate(seq):
                if not token:
                    continue
                a = lookup.get(token[1], k)
                if j + 1 == len(seq) or not (b := seq[j + 1]) or b[0] <= token[0]:
                    continue
                rows.append((gid, a, lookup.get(b[1], k), (b[0] - token[0]) / 1000, token[1]))
        if not rows:
            continue
        # Reconstruct running counts before each prediction, never the map total.
        running = defaultdict(lambda: np.zeros(k + 1))
        prefixes = []
        for gid, n, patch, map_name, seq in games:
            for j, token in enumerate(seq):
                if not token:
                    continue
                running[gid][lookup.get(token[1], k)] += 1
                if j + 1 < len(seq) and seq[j + 1] and seq[j + 1][0] > token[0]:
                    prefixes.append(running[gid].copy())
        prior_mass = np.array(prefixes)
        x = np.array([r[1] for r in rows])
        y = np.array([r[2] for r in rows])
        empirical = table[x]
        # Empirical-Bayes shrinkage of a map's observed ability mix towards training usage.
        propensity = (prior_mass + 75 * prior) / (prior_mass.sum(axis=1, keepdims=True) + 75)
        factor = np.clip(propensity / prior, 0.01, 20)
        factor[:, -1] = 1
        yield sid, rows, y, empirical, factor


def estimate(base, factor, power):
    q = base * factor**power
    return q / q.sum(axis=1, keepdims=True)


def tune_casts(train, val):
    model = fit_casts(train)
    losses = Counter()
    for _, _, y, base, factor in batches(model, val):
        for power in (0, 0.35, 0.7, 1):
            p = estimate(base, factor, power)
            losses[power] -= float(np.log(p[np.arange(len(y)), y]).sum())
    model["power"] = min(losses, key=losses.get)
    return model


def test_casts(model, test):
    start = perf_counter()
    per_series = {}
    prior = np.array(model["prior"])
    stats = {key: Counter() for key in ("metrics", "simple", "frequency")}
    totals = {key: np.zeros((10, 3)) for key in stats}
    delays = []
    unknown = 0
    for sid, rows, y, base, factor in batches(model, test):
        unknown += int((y == len(prior) - 1).sum())
        prob = estimate(base, factor, model["power"])
        for name, p in (("metrics", prob), ("simple", base), ("frequency", np.tile(prior, (len(y), 1)))):
            m = metrics(y.tolist(), p.tolist())
            totals[name] += m.pop("bins")
            stats[name]["n"] += len(y)
            for key in ("accuracy", "logLoss", "brier"):
                stats[name][key] += m[key] * len(y)
            if name == "metrics":
                per_series[sid] = m
        for _, _, _, delay, prev in rows:
            if prev in model["time"]:
                lo, mid, hi = model["time"][prev]
                delays.append([abs(delay - mid), abs(delay - model["median"]), float(lo <= delay <= hi)])
    result = {}
    for name, values in stats.items():
        bins = totals[name]
        n = values.pop("n")
        result[name] = dict(
            n=n,
            bins=bins.tolist(),
            ece=float(abs(bins[:, 1] - bins[:, 2]).sum() / n),
            **{key: value / n for key, value in values.items()},
        )
    # Series bootstrap resamples independent series including unseen targets.
    keys = ("logLoss", "brier", "accuracy")
    groups = np.array([[row["n"], *[row[k] * row["n"] for k in keys]] for row in per_series.values()])
    rng = np.random.default_rng(7104)
    totals = groups[rng.integers(0, len(groups), size=(500, len(groups)))].sum(axis=1)
    return dict(
        uncertainty=np.quantile(totals[:, 1:] / totals[:, 0:1], [0.025, 0.975], axis=0).tolist(),
        **result,
        unknown=unknown,
        perSeries=per_series,
        delayN=len(delays),
        delay=np.mean(delays, axis=0).tolist() if delays else None,
        evaluationSeconds=perf_counter() - start,
        release=False,
    )
