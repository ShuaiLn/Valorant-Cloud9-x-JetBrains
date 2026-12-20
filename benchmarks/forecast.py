"""One locked CPU comparison. Only aggregate, non-source diagnostics leave D:."""

# ruff: noqa: E402
# Limit CPU threads before the native numeric libraries are imported.
import os

for key in ("OPENBLAS_NUM_THREADS", "MKL_NUM_THREADS", "OMP_NUM_THREADS"):
    os.environ[key] = "1"
from collections import Counter, defaultdict
from datetime import UTC, datetime
import platform
import random
import time
import orjson
import psutil
import numpy as np
import sklearn
from sklearn.cluster import KMeans, DBSCAN
from sklearn.metrics import adjusted_rand_score, silhouette_score
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import GradientBoostingClassifier
from sklearn.preprocessing import StandardScaler

from analytics.cohort import ROOT, load, save, authorize, FEATURES
from analytics.store import lock
from backend.forecast import TASKS, VERSION, metrics, score, card, gates, frequencies
from backend.fusion import digest

SEED = 7103


def inputs(data):
    return digest([data["sources"], data["rows"], data["split"], FEATURES, TASKS, SEED, VERSION])


def fit(rows):
    scale = StandardScaler()
    X = scale.fit_transform([r["x"] for r in rows])
    model = LogisticRegression(C=1, random_state=SEED, max_iter=300).fit(X, [r["y"] for r in rows])
    return dict(
        mean=scale.mean_.tolist(),
        scale=scale.scale_.tolist(),
        coef=model.coef_.tolist(),
        bias=model.intercept_.tolist(),
        temperature=1.0,
    )


def infer(model, xs):
    return [score(model, x) for x in xs]


def report(rows, probs):
    result = metrics([r["y"] for r in rows], probs)
    return result


def interval(rows, predictions):
    groups = defaultdict(list)
    for r, p in zip(rows, predictions, strict=True):
        groups[r["series"]].append((r["y"], p))
    if len(groups) < 2:
        return None
    rng = random.Random(SEED)
    values = list(groups.values())
    rep = []
    totals = []
    for group in values:
        m = metrics(*zip(*group))
        totals.append([m["n"], *[m[k] * m["n"] for k in ("logLoss", "brier", "accuracy")]])
    for _ in range(500):
        n, *v = map(sum, zip(*rng.choices(totals, k=len(totals))))
        rep.append([x / n for x in v])
    return np.quantile(rep, [0.025, 0.975], axis=0).tolist()


def empirical(train, test):
    global_counts = Counter(r["y"] for r in train)
    contexts = defaultdict(Counter)
    for r in train:
        contexts[r["map"]][r["y"]] += 1
    result = []
    for alpha in (0, 1, 5, 10):
        probs = [frequencies([0, 1], contexts[r["map"]], global_counts, alpha) for r in test]
        subset = [(r, p) for r, p in zip(test, probs) if p]
        result.append((alpha, report(*zip(*subset)) if subset else None))
    return result


def diagnostic(task, rows, parts):
    train, val, test = ([r for r in rows if r["series"] in s] for s in parts)
    n = len({r["series"] for r in rows})
    result = card(task, n, len(rows), "Fewer than 200 independent series")
    result["split"] = [len(train), len(val), len(test)]
    if len({r["y"] for r in train}) < 2 or not val or not test:
        if rows:
            result["reason"] = "Missing fold or single training class"
        return result, {}
    if any(len(r["x"]) != len(FEATURES[task]) for r in rows):
        raise ValueError("Feature drift")
    if sum(map(len, (train, val, test))) != len(rows):
        raise ValueError("Split mismatch")
    valx = [r["x"] for r in val]
    start = time.process_time()
    model = fit(train)
    model["temperature"] = min(
        (0.75, 1.0, 1.5, 2.0),
        key=lambda t: report(val, infer(dict(model, temperature=t), valx))["logLoss"],
    )
    result["fitCPU"] = time.process_time() - start
    trainx = [r["x"] for r in train]
    trainy = [r["y"] for r in train]
    tree = GradientBoostingClassifier(n_estimators=24, max_depth=2, random_state=SEED)
    start = time.process_time()
    tree.fit(trainx, trainy)
    result["treeCPU"] = time.process_time() - start
    contexts = empirical(train, val)
    best = (
        min((v["logLoss"], alpha) for alpha, v in contexts if v) if any(v for _, v in contexts) else None
    )
    rolling = []
    for i in range(max(1, len(parts[0]) - 3), len(parts[0])):
        earlier = [r for r in train if r["series"] in parts[0][:i]]
        later = [r for r in train if r["series"] == parts[0][i]]
        if later and len({r["y"] for r in earlier}) == 2:
            rolling.append(report(later, infer(fit(earlier), [r["x"] for r in later])))
    testx = [r["x"] for r in test]
    freq = sum(trainy) / len(trainy)
    baseline = report(test, [[1 - freq, freq]] * len(test))
    elapsed = []
    for _ in range(5):
        start = time.perf_counter()
        pred = infer(model, testx)
        elapsed.append(1e6 * (time.perf_counter() - start) / len(test))
    tree_pred = tree.predict_proba(testx).tolist()
    result.update(
        logistic=report(test, pred),
        baseline=baseline,
        tree=report(test, tree_pred),
        interval=interval(test, pred),
        temperature=model["temperature"],
        rolling=rolling,
        micros=np.median(elapsed).item(),
        bytes=len(orjson.dumps(model)),
        subgroups={},
        masked={},
        adaptation={},
        alpha=best[1] if best else None,
        context=dict(empirical(train, test))[best[1]] if best else None,
    )
    for field in ("map", "patch", "teams", "series"):
        groups = defaultdict(list)
        for row, p in zip(test, pred):
            groups[str(row[field])].append((row, p))
        result["subgroups"][field] = {k: report(*zip(*v)) for k, v in groups.items()}
    for percent in (10, 30, 50):
        rng = random.Random(SEED)
        subset = [
            (r, p) for r, p in zip(test, pred) if all(rng.randrange(100) >= percent for _ in r["x"])
        ]
        result["masked"][str(percent)] = report(*zip(*subset)) if subset else None
    unseen = [(r, p) for r, p in zip(test, pred) if r["patch"] not in {t["patch"] for t in train}]
    result["newPatch"] = report(*zip(*unseen)) if unseen else None
    result["leaveTeamOut"] = []
    for team in sorted(set(t for r in test for t in r["teams"])):
        group = [r for r in train if team not in r["teams"]]
        hold = [r for r in test if team in r["teams"]]
        if len({r["y"] for r in group}) == 2:
            result["leaveTeamOut"].append(report(hold, infer(fit(group), [r["x"] for r in hold])))
    result["eligible"] = gates(
        n,
        len(rows),
        result["logistic"],
        [baseline],
        leak_free=True,
        reviewed=False,
        domain=False,
        calibrated=False,
    )
    return result, model


def cluster(data):
    def features(s):
        return [
            [r["casts"] / r["rounds"], r["eliminations"] / r["rounds"]]
            for r in data["styles"]
            if r["series"] in s
        ]

    train = features(data["split"][0])
    test = features(data["split"][2])
    scale = StandardScaler()
    x = scale.fit_transform(train)
    xt = scale.transform(test)
    k = KMeans(n_clusters=2, n_init=10, random_state=SEED).fit(x)
    db = DBSCAN(eps=0.75, min_samples=3).fit(x)
    stability = []
    for sid in data["split"][0]:
        sub = scale.transform(features(set(data["split"][0]) - {sid}))
        other = KMeans(n_clusters=2, n_init=10, random_state=SEED).fit(sub)
        stability.append(adjusted_rand_score(k.predict(xt), other.predict(xt)))
    return dict(
        train=len(x),
        test=len(xt),
        silhouette=silhouette_score(x, k.labels_),
        meanARI=float(np.mean(stability)),
        noise=float(np.mean(db.labels_ == -1)),
        clusters=len(set(db.labels_) - {-1}),
        axes=["casts per round", "eliminations per round"],
    )


def run():
    authorize()
    with lock(ROOT / "phase7-fit"):
        data = load("phase7-input")
        if (ROOT / "phase7-registry.pack").exists():
            old = load("phase7-registry")
            if old["signature"] != inputs(data):
                raise ValueError("Reserve a new untouched holdout")
            return old
        started = time.perf_counter()
        cpu = time.process_time()
        result = dict(
            signature=inputs(data),
            version=VERSION,
            date=datetime.now(UTC).isoformat(),
            python=platform.python_version(),
            sklearn=sklearn.__version__,
            numpy=np.__version__,
            seed=SEED,
            split=list(map(len, data["split"])),
            cards={},
            models={},
            style=cluster(data),
            release=False,
        )
        for task in TASKS:
            rows = [r for r in data["rows"] if r["task"] == task]
            c, m = diagnostic(task, rows, data["split"])
            result["cards"][task] = c
            if m:
                result["models"][task] = m
        result.update(
            cpu=time.process_time() - cpu,
            elapsed=time.perf_counter() - started,
            peak=psutil.Process().memory_info().peak_wset,
        )
        save("phase7-registry", result)
        return result


if __name__ == "__main__":
    registry = run()
    print({k: v for k, v in registry.items() if k not in ("cards", "models")})
    for t, c in registry["cards"].items():
        if c["rows"]:
            print(
                t,
                {k: c.get(k) for k in ("split", "micros", "bytes", "interval", "fitCPU", "treeCPU")},
                [
                    {k: round(v, 6) for k, v in c.get(m, {}).items() if k != "bins"}
                    for m in ("baseline", "logistic", "tree")
                ],
            )
