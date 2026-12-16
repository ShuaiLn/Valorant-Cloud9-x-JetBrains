"""Portable, deterministic Phase 7 scoring. Training and private artifacts stay local."""

from collections import Counter, defaultdict
from math import exp, fsum, isfinite, log, sqrt
from statistics import mean

VERSION = "prefix-1"
HORIZONS = (1, 3, 5, 10, 20)
TASKS = {
    "round": (
        "7B",
        "First team wins round",
        "before or after elimination, excluding terminal states",
        "round end",
    ),
    "buy": (
        "7C",
        "Full, force, eco, half, pistol or overtime",
        "opening verified inventory and catalog",
        "freeze end",
    ),
    "spend": ("7C", "Combined balance decreases", "ten opening balances before freeze", "freeze end"),
    "recovery": ("7C", "Win following a loss", "previous losses and score at round start", "round end"),
    "map": ("7D", "First team wins map", "prior completed maps at map start", "map end"),
    "match": ("7D", "First team wins series", "earlier completed series only", "series end"),
    "composition": ("7D", "Win with five verified agents", "pregame lineup", "map end"),
    "site": ("7I", "First site, none or ambiguous", "reviewed opening", "round end"),
    "timing": ("7I", "Rush, ordinary or slow", "reviewed opening conditional on execute", "execute"),
    **{
        k: ("7I", k + " observed", "reviewed at-risk state", "round end")
        for k in ("split", "rotation", "fake", "retake", "rush", "defense", "route", "equipment")
    },
    **{
        f"{kind}-{h}": ("7K", kind, "verified same-life prefix", f"{h} s")
        for h in HORIZONS
        for kind in ("region", "joint", "direction", "trajectory")
    },
    **{
        k: ("7L", k, "verified charges, availability and cast clock", "5 s")
        for k in ("caster", "ability", "order", "origin", "landing", "delay", "coordination", "no-use")
    },
    "encounter": ("7P", "First confirmed life ending or neither", "verified pair at interaction", "5 s"),
    "terminal": ("7P", "Scenario to terminal win", "validated full scenario", "round end"),
}


def card(task, series=0, rows=0, reason="No eligible observations"):
    package, target, cut, horizon = TASKS[task]
    return dict(
        task=task,
        package=package,
        target=target,
        cut=cut,
        horizon=horizon,
        version=VERSION,
        level="Historical evidence",
        domain="Pinned local cohort",
        series=series,
        rows=rows,
        adjustment=None,
        parent=None,
        prior=0,
        validation="Withheld",
        reason=reason,
        prediction=None,
        expires="2027-02-03T23:00:00Z",
    )


def distribution(values):
    if (
        not values
        or any(not isfinite(p) or not 0 <= p <= 1 for p in values)
        or abs(fsum(values) - 1) > 1e-6
    ):
        raise ValueError("Invalid distribution")
    return values


def frequencies(labels, context, broader, alpha):
    n = sum(context.values())
    total = sum(broader.values())
    if not n or not total:
        return None
    if alpha not in (0, 1, 5, 10) or not set(context) <= set(labels) or not set(broader) <= set(labels):
        raise ValueError("Invalid support")
    return distribution(
        [(context.get(k, 0) + alpha * broader.get(k, 0) / total) / (n + alpha) for k in labels]
    )


def adapt(parent, prior, distinct, k, compatible):
    if k <= 0 or distinct < 0:
        raise ValueError("Invalid pooling")
    distribution(parent)
    if not compatible or not distinct:
        return parent
    if len(prior) != len(parent):
        raise ValueError("Vocabulary changed")
    return distribution(
        [
            (p * k + q * distinct) / (distinct + k)
            for p, q in zip(parent, distribution(prior), strict=True)
        ]
    )


def split(series):
    """UTC intervals are closed. Transitive overlap and ties cannot cross a split."""
    groups = []
    seen = set()
    for start, end, sid in sorted(series):
        if start > end or sid in seen:
            raise ValueError("Invalid series interval or alias")
        seen.add(sid)
        if not groups or groups[-1][0] < start:
            groups.append([end, []])
        groups[-1][0] = max(groups[-1][0], end)
        groups[-1][1].append(sid)
    if len(groups) < 3:
        return [list(sorted(seen)), [], []]
    offsets = [sum(len(g[1]) for g in groups[:i]) for i in range(len(groups) + 1)]
    a, b = min(
        ((i, j) for i in range(1, len(groups) - 1) for j in range(i + 1, len(groups))),
        key=lambda ij: sum(abs(offsets[i] - len(seen) * q) for i, q in zip(ij, (0.7, 0.85))),
    )
    return [[k for _, ids in groups[i:j] for k in ids] for i, j in ((0, a), (a, b), (b, len(groups)))]


def metrics(labels, probabilities):
    if not labels:
        return None
    bins = [[0, 0.0, 0] for _ in range(10)]
    losses = []
    squares = []
    hits = 0
    for y, probs in zip(labels, probabilities, strict=True):
        distribution(probs)
        losses.append(-log(max(1e-15, probs[y])))
        squares.append(sum((p - (i == y)) ** 2 for i, p in enumerate(probs) if i or len(probs) > 2))
        top = max(range(len(probs)), key=probs.__getitem__)
        hits += top == y
        confidence = probs[top]
        bucket = bins[min(9, int(confidence * 10))]
        bucket[0] += 1
        bucket[1] += confidence
        bucket[2] += int(top == y)
    return dict(
        n=len(labels),
        logLoss=mean(losses),
        brier=mean(squares),
        accuracy=hits / len(labels),
        ece=sum(abs(a - b) for _, a, b in bins) / len(labels),
        bins=bins,
    )


def gates(series, n, result, baselines, *, leak_free, reviewed, domain, calibrated):
    return bool(
        series >= 200
        and n >= 1000
        and leak_free
        and reviewed
        and domain
        and calibrated
        and result
        and result["ece"] <= 0.05
        and baselines
        and all(
            b["n"] == result["n"] > 0 and all(result[k] < b[k] for k in ("logLoss", "brier"))
            for b in baselines
        )
    )


def score(model, x):
    if len(x) != len(model["mean"]) or any(not isfinite(v) for v in x):
        raise ValueError("Unsupported state")
    z = [(v - m) / s for v, m, s in zip(x, model["mean"], model["scale"], strict=True)]
    logits = [
        b + sum(i * j for i, j in zip(z, w, strict=True))
        for w, b in zip(model["coef"], model["bias"], strict=True)
    ]
    if len(logits) == 1:
        logits.insert(0, 0.0)
    weights = [exp((v - max(logits)) / model["temperature"]) for v in logits]
    return distribution([v / sum(weights) for v in weights])


def swing(before, after):
    if before is None or after is None:
        return None
    return distribution(after)[1] - distribution(before)[1]


def transitions(paths):
    counts = defaultdict(Counter)
    for context, path in paths:
        for i, (a, b) in enumerate(zip(path, path[1:])):
            if a is None or b is None:
                continue
            counts[context, (a,)][b] += 1
            if i and path[i - 1] is not None:
                counts[context, (path[i - 1], a)][b] += 1
    return counts


def next_state(counts, context, history, minimum, second=False):
    for depth in [2, 1] if second else [1]:
        if len(history) < depth:
            continue
        c = counts.get((context, tuple(history[-depth:])), {})
        if c and sum(c.values()) >= minimum:
            return {
                "order": depth,
                "support": sum(c.values()),
                "mass": {k: n / sum(c.values()) for k, n in c.items()},
            }
    return None


def sequence(predicted, actual, bin_seconds=1):
    """Rows are (actor, category, seconds, origin, landing). Missing positions remain missing."""
    pairs = []
    used = set()
    taken = set()
    for gap, i, j in sorted(
        (abs(a[2] - b[2]), i, j)
        for i, a in enumerate(predicted)
        for j, b in enumerate(actual)
        if a[:2] == b[:2] and abs(a[2] - b[2]) <= bin_seconds
    ):
        if i in used or j in taken:
            continue
        pairs.append((predicted[i], actual[j], gap))
        used.add(i)
        taken.add(j)
    prev = list(range(len(actual) + 1))
    for i, a in enumerate(predicted):
        nxt = [i + 1]
        for j, b in enumerate(actual):
            nxt.append(min(nxt[-1] + 1, prev[j + 1] + 1, prev[j] + (a[:2] != b[:2])))
        prev = nxt
    n = len(pairs)
    result = dict(
        precision=n / len(predicted) if predicted else None,
        recall=n / len(actual) if actual else None,
        f1=2 * n / (len(predicted) + len(actual)) if predicted or actual else None,
        timing=mean(d for _, _, d in pairs) if n else None,
        exact=not prev[-1],
        edit=prev[-1] / max(1, len(predicted), len(actual)),
        noUseError=bool(predicted) != bool(actual),
    )
    for k, key in ((3, "origin"), (4, "landing")):
        errors = [distance(a[k], b[k]) for a, b, _ in pairs if a[k] is not None and b[k] is not None]
        result[key] = mean(errors) if errors else None
    return result


def distance(a, b):
    return sqrt(sum((x - y) ** 2 for x, y in zip(a, b, strict=True)))


def displacement(path, truth, end):
    errors = {
        t: distance(p, truth[t])
        for t, p in path.items()
        if t <= end and t in truth and truth[t] is not None
    }
    return dict(
        ade=mean(errors.values()) if errors else None,
        fde=errors.get(end),
        matched=len(errors),
        requested=sum(t <= end for t in path),
    )


def ranking(order, relevance, k=5):
    top = order[:k]

    def dcg(values):
        return sum((2**v - 1) / log(i + 2, 2) for i, v in enumerate(values))

    ideal = dcg(sorted(relevance.values(), reverse=True)[:k])
    grades = [relevance[key] for key in top]
    hits = sum(v > 0 for v in grades)
    return dict(
        precision=hits / len(top) if top else None,
        recall=hits / sum(v > 0 for v in relevance.values()) if ideal else None,
        rr=next((1 / (i + 1) for i, v in enumerate(grades) if v > 0), 0),
        ndcg=dcg(grades) / ideal if ideal else None,
    )


def validated_score(registry, task, row, now):
    """Only signed, closed-domain artifacts from the private registry may reach a view."""
    if not registry or registry.get("release") is not True or registry.get("version") != VERSION:
        return None
    from .fusion import digest
    from datetime import datetime

    c = registry.get("cards", {}).get(task, {})
    model = registry.get("models", {}).get(task)
    if (
        not model
        or c.get("task") != task
        or c.get("version") != VERSION
        or row.get("task") != task
        or c.get("validation") != "Validated"
        or c.get("artifact") != digest(model)
        or c.get("signature") != registry.get("signature")
        or not c.get("signature")
    ):
        return None
    try:
        domain = c["domains"].get(digest([row["map"], row["patch"], row["teams"]]))
        if (
            not domain
            or domain["approved"] is not True
            or not domain["interval"]
            or domain["minimum"] < 1
        ):
            return None
        if (
            domain["count"] < domain["minimum"]
            or datetime.fromisoformat(c["expires"]).timestamp() <= now
        ):
            return None
        if not gates(
            c["series"],
            c["rows"],
            c["logistic"],
            c["baselines"],
            reviewed=c["reviewed"] is True,
            calibrated=c["calibrated"] is True,
            domain=True,
            leak_free=c["leakFree"] is True,
        ):
            return None
        return score(model, row["x"])
    except (KeyError, ValueError, TypeError, ArithmeticError):
        return None
