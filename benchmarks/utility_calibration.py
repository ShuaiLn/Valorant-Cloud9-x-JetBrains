"""Calibrate recorded-ability transitions using development series only. Separate test reservation."""

from collections import Counter, defaultdict
from hashlib import sha256
from pathlib import Path
from time import perf_counter, process_time

import numpy as np
import psutil

from analytics.ability_sample import NAME
from analytics.ability_study import batches, estimate
from analytics.cohort import ROOT, authorize, load, save
from analytics.prefixes import INPUT, SHARD
from analytics.store import lock
from backend.fusion import digest
from benchmarks.expanded import REG


def probabilities(base, factor, power, temperature):
    logits = (np.log(base) + power * np.log(factor)) / temperature
    q = np.exp(logits - logits.max(axis=1, keepdims=True))
    return q / q.sum(axis=1, keepdims=True)


def stats(y, p):
    if not np.isfinite(p).all() or (p < 0).any() or not np.allclose(p.sum(axis=1), 1, atol=1e-8, rtol=0):
        raise ValueError("Invalid prediction")
    j = np.arange(len(y))
    true = p[j, y]
    label = p.argmax(axis=1)
    confidence = p[j, label]
    hit = label == y
    bucket = np.minimum((10 * confidence).astype(int), 9)
    top3 = np.argpartition(-p, 2, axis=1)[:, :3]
    return np.concatenate(
        [
            [
                len(y),
                -np.log(np.maximum(true, 1e-15)).sum(),
                np.sum(1 - 2 * true + np.sum(p * p, axis=1)),
                hit.sum(),
                np.any(top3 == y[:, None], axis=1).sum(),
            ],
            *[np.bincount(bucket, weights=w, minlength=10) for w in (None, confidence, hit)],
        ]
    )


def summary(s):
    bins = s[5:].reshape(3, 10)
    return dict(
        n=int(s[0]),
        logLoss=float(s[1] / s[0]),
        brier=float(s[2] / s[0]),
        accuracy=float(s[3] / s[0]),
        top3=float(s[4] / s[0]),
        ece=float(np.abs(bins[1] - bins[2]).sum() / s[0]),
        bins=bins.T.tolist(),
    )


def choose(model, dev):
    sums = defaultdict(lambda: np.zeros(35))
    for _, _, y, base, factor in batches(model, dev):
        for a in (0.5, 0.75, 1, 1.25):
            for temp in (1, 1.2, 1.4, 1.6):
                sums[a, temp] += stats(y, probabilities(base, factor, a, temp))
        sums[0, 1] += stats(y, base)
    scores = {k: summary(v) for k, v in sums.items()}
    baseline = scores[0, 1]
    candidates = [
        k
        for k, v in scores.items()
        if k != (0, 1) and v["ece"] <= 0.05 and all(v[m] < baseline[m] for m in ("brier", "logLoss"))
    ]
    winner = min(
        candidates or [k for k in sums if k != (0, 1)],
        key=lambda k: (
            scores[k]["logLoss"] + 4 * scores[k]["brier"] + 10 * max(0, scores[k]["ece"] - 0.05)
        ),
    )
    return dict(
        power=winner[0],
        temperature=winner[1],
        selected=scores[winner],
        simple=baseline,
        eligible=len(candidates),
    )


def test(model, tuned, series):
    result = defaultdict(list)
    timing = []
    predictions = 0
    tracking = 0
    unknown = 0
    counts = Counter()
    correct = Counter()
    for sid, rows, y, base, factor in batches(model, series):
        start = perf_counter()
        prob = probabilities(base, factor, tuned["power"], tuned["temperature"])
        tracking += perf_counter() - start
        predictions += len(y)
        counts.update(y.tolist())
        correct.update(y[y == prob.argmax(axis=1)].tolist())
        unknown += int((y == len(model["vocab"])).sum())
        for name, p in (
            ("candidate", prob),
            ("simple", base),
            ("prior", np.tile(model["prior"], (len(y), 1))),
            ("uncalibrated", estimate(base, factor, 1)),
        ):
            result[name].append(stats(y, p))
        for _, _, _, delay, prev in rows:
            if prev in model["time"]:
                lo, mid, hi = model["time"][prev]
                timing.append((abs(delay - mid), abs(delay - model["median"]), int(lo <= delay <= hi)))
    out = {k: summary(np.sum(v, axis=0)) for k, v in result.items()}
    rng = np.random.default_rng(7105)
    k = len(result["candidate"])
    idx = rng.integers(0, k, size=(500, k))

    def samples(key):
        values = np.array(result[key])[idx].sum(axis=1)
        return values[:, 1:4] / values[:, 0:1]

    ci = np.quantile(samples("candidate") - samples("simple"), [0.025, 0.975], axis=0)
    return dict(
        results=out,
        series=k,
        intervals=ci.tolist(),
        unseen=unknown,
        delayN=len(timing),
        classwise=[(counts[i], correct[i]) for i in range(len(model["vocab"]) + 1)],
        delay=np.mean(timing, axis=0).tolist(),
        inferenceBatchUs=tracking * 1e6 / predictions,
        release=False,
    )


def run():
    authorize()
    if (ROOT / (NAME + ".pack")).exists():
        return load(NAME)
    data = load(INPUT)
    train, dev, test_ids = data["split"]
    reserved = load(NAME + "-reservation")
    assert set(reserved) <= set(test_ids) - set(data["events"])
    assert not set(reserved) & set(load("phase7-input")["sources"])
    train_ids = set(train) & set(data["events"])
    dev_ids = set(dev) & set(data["events"])
    assert not train_ids & dev_ids and not set(reserved) & (train_ids | dev_ids)
    start = perf_counter()
    cpu = process_time()
    parent = load(REG + "-frozen")
    assert digest(data) == parent["signature"]["inputs"]
    model = parent["cast"]
    key = NAME + "-frozen"
    pin = sha256(Path(__file__).read_bytes()).hexdigest()
    if (ROOT / (key + ".pack")).exists():
        params = load(key)
        assert (
            params["parent"] == digest(parent) and params["code"] == pin and params["test"] == reserved
        )
    else:
        val = [(s, load(SHARD + s)["sequences"]) for s in sorted(dev_ids)]
        tuned = choose(model, val)
        params = dict(
            parent=digest(parent),
            code=pin,
            tuned=tuned,
            test=reserved,
            train=sorted(train_ids),
            development=sorted(dev_ids),
        )
        save(key, params)

    def holdout():
        for sid, source in reserved.items():
            ds = load(NAME + "-" + sid)
            assert ds["source"] == source
            yield sid, ds["sequences"]

    result = test(model, params["tuned"], holdout())
    result.update(
        power=params["tuned"]["power"],
        temperature=params["tuned"]["temperature"],
        elapsed=perf_counter() - start,
        cpu=process_time() - cpu,
        peak=psutil.Process().memory_info().peak_wset,
        validationCandidates=params["tuned"]["eligible"],
        signature=digest(params),
    )
    save(NAME, result)
    return result


if __name__ == "__main__":
    with lock(ROOT / (NAME + "-model")):
        r = run()
        for k, v in r["results"].items():
            print(k, {key: round(x, 6) for key, x in v.items() if key != "bins"})
        print({k: v for k, v in r.items() if k not in ("results", "classwise", "signature")})
