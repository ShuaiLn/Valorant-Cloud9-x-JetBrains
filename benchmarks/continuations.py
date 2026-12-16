"""Separate research task. Predict the next recorded cast token, conditional on one being observed.
Never infer charge availability, absence, landing, effect, intent or joint movement from the token stream.
"""

from collections import Counter, defaultdict
from statistics import mean, median, quantiles
import time
import psutil

from analytics.cohort import ROOT, authorize, load, save, GRID_REVISION, Offline, Index, Planner
from analytics.store import lock
from backend.forecast import frequencies, metrics
from backend.fusion import digest

TASK = dict(
    version="cast-pair-1",
    cut="after an isolated timestamp",
    target="next strictly later observed ability",
    unit="ordered adjacent pair in the same round",
    horizon="next event conditional on a recorded cast",
    clock="ms",
    context="previous ability",
    vocab="training labels plus unseen",
    release=False,
)


def pairs(data):
    index = Index(store=Offline(), rev=GRID_REVISION)
    planner = Planner(index)
    parts = []
    excluded = 0
    for sid in sorted(data["sources"]):
        if index.version(sid) != data["sources"][sid]:
            raise ValueError("Input drift")
        rows = planner.materialize(sid, ["utility"])
        if rows["cache"]["event_passes"]:
            raise ValueError("Unregistered pass")
        by_round = defaultdict(list)
        for key, actor, ability, _ in rows["utility"]:
            by_round[tuple(key[4:6])].append((key[1], actor, ability, key[6]))
        for (game, number), casts in by_round.items():
            count = Counter(c[0] for c in casts)
            for a, b in zip(casts, casts[1:]):
                if not all(a + b) or count[a[0]] > 1 or count[b[0]] > 1 or a[0] >= b[0]:
                    excluded += 1
                    continue
                parts.append((sid, a[2], b[2], (b[0] - a[0]) / 1000, a[3], b[3]))
    if len({(p[0], p[4]) for p in parts}) != len(parts):
        raise ValueError("Duplicate cast prefix")
    return parts, excluded


def train(rows):
    prior = Counter()
    conditional = defaultdict(Counter)
    delays = defaultdict(list)
    for _, x, y, delay, *_ in rows:
        prior[y] += 1
        conditional[x][y] += 1
        delays[x].append(delay)
    return dict(
        vocab=sorted(prior) + ["unseen"],
        prior=dict(prior),
        context={k: dict(c) for k, c in conditional.items()},
        timing={
            k: [
                median(v),
                quantiles(v, n=10, method="inclusive")[0],
                quantiles(v, n=10, method="inclusive")[-1],
            ]
            for k, v in delays.items()
            if len(v) >= 10
        },
        median=median(r[3] for r in rows),
    )


def evaluate(model, rows, alpha):
    labels = model["vocab"]
    prior = model["prior"]
    baseline = frequencies(labels, prior, prior, 0)
    mass = {key: frequencies(labels, ctx, prior, alpha) for key, ctx in model["context"].items()}
    truth = []
    pred = []
    timing = []
    unknown = 0
    for _, x, y, seconds, *_ in rows:
        if x not in mass:
            continue
        unknown += y not in prior
        truth.append(labels.index(y) if y in prior else len(labels) - 1)
        pred.append(mass[x])
        if x in model["timing"]:
            point, lo, hi = model["timing"][x]
            timing.append(
                [abs(seconds - point), abs(seconds - model["median"]), float(lo <= seconds <= hi)]
            )
    return dict(
        n=len(truth),
        abstained=len(rows) - len(truth),
        unseen=unknown,
        context=metrics(truth, pred),
        baseline=metrics(truth, [baseline] * len(pred)),
        timingN=len(timing),
        timing=[mean(v) for v in zip(*timing)],
    )


def run():
    authorize()
    with lock(ROOT / "phase7-cast-fit"):
        data = load("phase7-input")
        signature = digest([TASK, data["sources"], data["split"]])
        if (ROOT / "phase7-casts.pack").exists():
            result = load("phase7-casts")
            if result["signature"] != signature:
                raise ValueError("New holdout required")
            return result
        start = time.perf_counter()
        cpu = time.process_time()
        rows, excluded = pairs(data)
        train_rows, dev, test = ([r for r in rows if r[0] in part] for part in data["split"])
        model = train(train_rows)
        selected = min((0, 1, 5, 10), key=lambda a: evaluate(model, dev, a)["context"]["logLoss"])
        result = dict(
            signature=signature,
            task=TASK,
            model=model,
            excluded=excluded,
            alpha=selected,
            split=[len(train_rows), len(dev), len(test)],
            test=evaluate(model, test, selected),
            perSeries=[
                evaluate(model, [r for r in test if r[0] == sid], selected) for sid in data["split"][-1]
            ],
            cpu=time.process_time() - cpu,
            elapsed=time.perf_counter() - start,
            peak=psutil.Process().memory_info().peak_wset,
        )
        save("phase7-casts", result)
        return result


if __name__ == "__main__":
    data = run()
    print({k: v for k, v in data.items() if k not in ("model", "perSeries", "task")})
