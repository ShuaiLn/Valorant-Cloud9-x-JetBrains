"""Locked chronological studies. No fitting or exposure of test results during model selection."""

import platform
import time
from collections import Counter, defaultdict
from hashlib import sha256
from pathlib import Path

import numpy as np
import psutil
import sklearn
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler

from analytics.cohort import GRID_REVISION, ROOT, authorize, load, save
from analytics.prefixes import INPUT, SHARD, VERSION
from analytics.store import lock
from backend.forecast import gates, metrics, score
from backend.fusion import digest
from benchmarks.forecast import interval

SEED = 7104
REG = "phase7-study-2"
SUMMARY = "phase7-summary-2"
FEATURES = {
    "map": "prior Elo, shrunk win and margin differences, map win and margin differences, same-series score and points margin, maps completed",
    "match": "prior Elo, shrunk win and margin differences",
    "round": "score margin, alive difference, value difference, post event",
    "recovery": "loss streak, margin, round number, second, third, reset, overtime, three plus losses",
    "opening": "recovery plus opening cash difference, minimum difference, own cash and range",
    "spend": "combined opening cash, round, absolute score margin",
}
SIMPLE = {
    "map": [0],
    "match": [0],
    "recovery": [0, 1, 2],
    "opening": list(range(8)),
    "round": [1],
    "spend": [0],
}


def fit(x, y, c):
    scale = StandardScaler().fit(x)
    model = LogisticRegression(C=c, random_state=SEED, max_iter=300).fit(scale.transform(x), y)
    return dict(
        mean=scale.mean_.tolist(),
        scale=scale.scale_.tolist(),
        coef=model.coef_.tolist(),
        bias=model.intercept_.tolist(),
        temperature=1.0,
        C=c,
    )


def project(model, x):
    logit = ((x - model["mean"]) / model["scale"]) @ np.array(model["coef"][0]) + model["bias"][0]
    return 1 / (1 + np.exp(-np.clip(logit / model["temperature"], -60, 60)))


def loss(y, p):
    return float(-np.log(np.maximum(np.where(y, p, 1 - p), 1e-15)).mean())


def binary(y, p):
    return metrics(y.tolist(), np.column_stack([1 - p, p]).tolist())


def calibrate(x, y, v, w):
    candidates = []
    for c in (0.01, 0.2):
        model = fit(x, y, c)
        for temperature in (1.0, 1.3, 2.0, 4.0):
            candidate = dict(model, temperature=temperature)
            candidates.append((loss(w, project(candidate, v)), candidate))
    return min(candidates, key=lambda item: item[0])[1]


def matrix(rows):
    return np.array([r[-2] for r in rows], dtype=float), np.array([r[-1] for r in rows], dtype=int)


def reliability(y, p):
    ans = []
    for i in range(10):
        mask = np.minimum((10 * p).astype(int), 9) == i
        ans.append(
            [int(mask.sum()), float(p[mask].mean()), float(y[mask].mean())]
            if mask.any()
            else [0, None, None]
        )
    return ans


def train(task, groups):
    train, dev, _ = groups
    x, y = matrix(train)
    v, w = matrix(dev)
    cols = SIMPLE[task]
    if not train or not dev or len(set(y)) < 2 or not groups[2]:
        return None
    # Expanding training-only backtests, preserving series boundaries.
    ids = list(dict.fromkeys(row[0] for row in train))
    rolling = []
    dates = {s: (start, end) for start, end, s in load(INPUT)["dates"]}
    for frac in (0.5, 0.75):
        subset = set(ids[: int(len(ids) * frac)])
        stop = set(ids[: int(len(ids) * (frac + 0.25))]) - subset
        cutoff = min(dates[s][0] for s in stop)
        subset = {s for s in subset if dates[s][1] + 86400000 < cutoff}
        mask = np.array([row[0] in subset for row in train])
        check = np.array([row[0] in stop for row in train])
        if len(set(y[mask])) < 2 or not check.any():
            continue
        rolling.append(
            dict(
                fraction=frac,
                n=int(check.sum()),
                logLoss=loss(y[check], project(fit(x[mask], y[mask], 0.2), x[check])),
            )
        )
    model = calibrate(x, y, v, w)
    simple = calibrate(x[:, cols], y, v[:, cols], w)
    return dict(
        model=model,
        baseline=simple,
        frequency=float(y.mean()),
        simpleFeatures=cols,
        rolling=rolling,
        dev=binary(w, project(model, v)),
        features=FEATURES[task],
    )


def evaluate(task, groups, model):
    train, _, test = groups
    x, y = matrix(test)
    candidate = model["model"]
    start = time.perf_counter()
    pred = [score(candidate, r[-2]) for r in test]
    elapsed = time.perf_counter() - start
    p = np.array([a[1] for a in pred])
    assert np.allclose(p, project(candidate, x), atol=1e-12, rtol=0)
    baseline = project(model["baseline"], x[:, model["simpleFeatures"]])
    result = binary(y, p)
    prior = binary(y, np.full(len(y), model["frequency"]))
    simpler = binary(y, baseline)
    old = {t for r in train for t in r[6:8]}
    patches = {r[4] for r in train}
    slices = defaultdict(list)
    for i, r in enumerate(test):
        for key in (
            "map/" + r[5],
            "patch/" + r[4],
            "months/"
            + time.strftime("%Y-%m", time.gmtime((r[2][0] if isinstance(r[2], list) else r[2]) / 1000)),
            "newTeam/" + str(bool(set(r[6:8]) - old)),
            "newPatch/" + str(r[4] not in patches),
            "cold/" + str(r[8]),
        ):
            slices[key].append(i)
    detail = {k: binary(y[ids], p[ids]) for k, ids in slices.items()}
    ci = interval([dict(series=r[0], y=r[-1]) for r in test], pred)
    n = sum(len(g) for g in groups)
    count = len({r[0] for g in groups for r in g})
    assert not gates(
        count,
        n,
        result,
        [prior, simpler],
        leak_free=False,
        reviewed=False,
        domain=False,
        calibrated=False,
    )
    return dict(
        n=n,
        series=count,
        split=list(map(len, groups)),
        foldSeries=[len({r[0] for r in g}) for g in groups],
        metrics=result,
        frequency=prior,
        simple=simpler,
        uncertainty=ci,
        latencyUs=1e6 * elapsed / len(y),
        classwise=[reliability(1 - y, 1 - p), reliability(y, p)],
        subgroups=detail,
        abstained=0,
        release=False,
        numeric=(
            count >= 200
            and n >= 1000
            and result["ece"] <= 0.05
            and all(result[k] < min(prior[k], simpler[k]) for k in ("brier", "logLoss"))
        ),
    )


def experiments(data):
    grouped = {k: [[], [], []] for k in FEATURES}
    positions = [defaultdict(Counter) for _ in range(3)]
    sequences = [[], [], []]
    folds = {s: i for i, group in enumerate(data["split"]) for s in group}
    for r in data["rows"]:
        grouped[r[1]][folds[r[0]]].append(r)
    for sid in sorted(
        set(data["events"]) & folds.keys(), key=lambda s: next(t for t, _, i in data["dates"] if i == s)
    ):
        part = load(SHARD + sid)
        assert part["source"] == data["sources"][sid] and part["version"] == VERSION
        fold = folds[sid]
        for r in part["rows"]:
            assert r[0] == sid
            grouped[r[1]][fold].append(r)
        for h, c in part["motion"].items():
            positions[fold][h].update(c)
        sequences[fold].append((sid, part["sequences"]))
    for task, groups in grouped.items():
        keys = [(r[0], r[3]) for g in groups for r in g]
        assert len(keys) == len(set(keys)), task
        assert all(np.isfinite(v) for g in groups for r in g for v in r[-2])
    return grouped, sequences, [{k: dict(v) for k, v in d.items()} for d in positions]


def run():
    from analytics.ability_study import pairs, test_casts, tune_casts

    authorize()
    if (ROOT / (REG + ".pack")).exists():
        return load(REG)
    start = time.perf_counter()
    cpu = time.process_time()
    data = load(INPUT)
    assert data["version"] == VERSION
    assert len(sum(data["split"], [])) == len(set(sum(data["split"], [])))
    grouped, seq, positions = experiments(data)
    intervals = {s: (a, b) for a, b, s in data["dates"]}
    for earlier, later in zip(data["split"], data["split"][1:]):
        assert max(intervals[s][1] for s in earlier) + 86400000 < min(intervals[s][0] for s in later)
    if set(sum(data["split"], [])) & set(load("phase7-input")["sources"]):
        raise ValueError("Contaminated cohort")
    code = [
        "analytics/population.py",
        "analytics/prefixes.py",
        "analytics/ability_study.py",
        "benchmarks/expanded.py",
        "analytics/cohort.py",
        "backend/forecast.py",
    ]
    signature = dict(
        code={file: sha256(Path(file).read_bytes()).hexdigest() for file in code},
        seed=SEED,
        inputs=digest(data),
        shards={
            s: sha256((ROOT / (SHARD + s + ".pack")).read_bytes()).hexdigest() for s in data["events"]
        },
        revision=GRID_REVISION,
        version=VERSION,
        python=platform.python_version(),
        numpy=np.__version__,
        sklearn=sklearn.__version__,
        permissions="starter+starter_abilities / hackathon-predictive-training / local",
        expires="2027-02-03T23:00:00Z",
        release=False,
    )
    frozen = REG + "-frozen"
    if (ROOT / (frozen + ".pack")).exists():
        built = load(frozen)
        if signature != built["signature"]:
            raise ValueError("Reserved holdout. Refusing refit")
    else:
        models = {task: train(task, groups) for task, groups in grouped.items()}
        cast = tune_casts(*seq[:2])
        built = dict(signature=signature, models=models, cast=cast)
        save(frozen, built)
    results = {}
    for task, model in built["models"].items():
        if model and grouped[task][2]:
            results[task] = evaluate(task, grouped[task], model)
    cast = test_casts(built["cast"], seq[2])
    cast["split"] = [sum(1 for _ in pairs(fold)) for fold in seq]
    cast["series"] = [len({r[0] for r in pairs(fold)}) for fold in seq]
    report = dict(
        absent={
            k: dict(
                reason="Single training class or missing fold",
                rows=sum(map(len, g)),
                series=len({r[0] for group in g for r in group}),
            )
            for k, g in grouped.items()
            if k not in results
        },
        results=results,
        cast=cast,
        motion=positions,
        counts=data["counts"],
        signature=signature,
        cpu=round(time.process_time() - cpu, 4),
        elapsed=round(time.perf_counter() - start, 4),
        peak=psutil.Process().memory_info().peak_wset,
        power=built["cast"]["power"],
        release=False,
    )
    save(REG, report)
    return report


def audit(report):
    built = load(REG + "-frozen")
    assert built["signature"] == report["signature"] and not report["release"]
    for f, pin in report["signature"]["code"].items():
        if sha256(Path(f).read_bytes()).hexdigest() != pin:
            raise ValueError("Model source drift")
    assert digest(load(INPUT)) == report["signature"]["inputs"]
    print("resources", report["cpu"], report["elapsed"], report["peak"], "cast power", report["power"])
    cards = {
        k: item
        for k, item in report["absent"].items()
        if k in {"round", "recovery", "map", "match", "spend"}
    }
    for task, d in {**report["results"], "nextToken": report["cast"]}.items():
        print(
            task,
            d.get("foldSeries", d["series"]),
            d["split"],
            *[
                tuple(round(d[k][m], 5) for m in ("logLoss", "brier", "ece", "accuracy"))
                for k in ("metrics", "frequency", "simple")
            ],
            round(d.get("latencyUs", 0), 2),
            d.get("numeric"),
        )
        if task in ("round", "recovery", "map", "match", "spend"):
            reason = "Experimental only. "
            if d["series"] < 200 or d["n"] < 1000:
                reason += "Insufficient independent series or observations"
            elif not d["numeric"]:
                reason += "Calibration or baseline requirements unmet"
            else:
                reason += "Independent review and domain validation pending"
            cards[task] = dict(series=d["series"], rows=d["n"], reason=reason)
    print(
        "Timing", report["cast"]["delay"], report["cast"]["delayN"], "unseen", report["cast"]["unknown"]
    )
    print("Coverage", report["counts"], report["motion"][-1])
    if not (ROOT / (SUMMARY + ".pack")).exists():
        save(SUMMARY, dict(revision=GRID_REVISION, version=VERSION, release=False, cards=cards))
    assert load(SUMMARY)["cards"] == cards


if __name__ == "__main__":
    with lock(ROOT / "phase7-study"):
        audit(run())
