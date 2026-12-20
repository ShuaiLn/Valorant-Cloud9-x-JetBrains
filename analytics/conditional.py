"""Local research methods. No parameters, labels or model bytes accepted from clients."""

from collections import Counter
from statistics import mean

from backend.forecast import adapt, frequencies, metrics


def purchase(players, patch, catalog, *, pistol, overtime):
    """5B category thresholds. Exact legal spend and five references are required."""
    if not patch or catalog.get("patch") != patch or not catalog.get("version") or len(players) != 5:
        return None
    if type(pistol) is not bool or type(overtime) is not bool or (pistol and overtime):
        return None
    if len({p.get("id") for p in players}) != 5:
        return None
    for p in players:
        if not all(p.get(k) for k in ("id", "role", "legal")) or type(p.get("full")) is not bool:
            return None
        if any(type(p.get(k)) is not int or p[k] < 0 for k in ("credits", "spent", "reference")):
            return None
        if not p["reference"] or p["spent"] > p["credits"]:
            return None
    if overtime:
        return "Overtime"
    if pistol:
        return "Pistol"
    if sum(p["full"] for p in players) >= 4:
        return "Full Buy"
    spent, credits, reference = (sum(p[k] for p in players) for k in ("spent", "credits", "reference"))
    return (
        "Eco"
        if spent * 5 <= reference
        else "Force Buy"
        if credits and spent * 10 >= credits * 7
        else "Half Buy"
    )


def past(rows, q):
    """Use one version of a round and no unavailable correction."""
    eligible = {}
    for r in rows:
        if (
            not r["permitted"]
            or r["series"] == q["series"]
            or max(r["end"], r["available"]) >= q["cut"]
            or any(r[k] != q[k] for k in ("patch", "layout", "map", "side"))
        ):
            continue
        uid = (r["series"], r["round"])
        if uid not in eligible or eligible[uid]["available"] < r["available"]:
            eligible[uid] = r
    return list(eligible.values())


def context(rows, q, fields):
    return [r for r in rows if all(q.get(k) is not None and q[k] == r.get(k) for k in fields)]


def conditional(rows, q, labels, fields, alpha, k=None, player=False):
    eligible = past(rows, q)
    broader = Counter(r["target"] for r in eligible)
    subset = context(eligible, q, fields)
    parent = frequencies(labels, Counter(r["target"] for r in subset), broader, alpha)
    if parent is None:
        return None
    support = [len({r["series"] for r in subset})]
    levels = ["reference"]
    for keys in (("team", "lineup"), ("player", "role")):
        if k is None or "player" in keys and not player:
            break
        subset = context(subset, q, keys)
        n = len({r["series"] for r in subset})
        if not n:
            break
        local = frequencies(labels, Counter(r["target"] for r in subset), broader, 0)
        parent = adapt(parent, local, n, k, True)
        support.append(n)
        levels.append(keys[0])
    return dict(mass=parent, counts=support, levels=levels)


def select_smoothing(train, development, labels, fields):
    if {r["series"] for r in train} & {r["series"] for r in development}:
        raise ValueError("Overlapping folds")
    results = []
    for alpha in (0, 1, 5, 10):
        rows = [
            (labels.index(q["target"]), conditional(train, q, labels, fields, alpha))
            for q in development
        ]
        covered = [(y, p["mass"]) for y, p in rows if p]
        if covered:
            m = metrics(*zip(*covered))
            results.append((m["logLoss"], m["brier"], alpha))
    return min(results)[2] if results else None


def rank_alternatives(rows, q, candidates, kind):
    """Observed evidence by compatible roster. No uplift or optimality assertion."""
    eligible = context(past(rows, q), q, ("team", "lineup", "economy"))
    ranked = []
    for key, cost in candidates.items():
        if cost is None or cost < 0 or cost > q["credits"]:
            continue
        sample = [r for r in eligible if r.get(kind) == key and type(r.get("won")) is bool]
        if not sample:
            continue
        ranked.append(
            dict(
                choice=key,
                rounds=len(sample),
                series=len({r["series"] for r in sample}),
                wins=sum(r["won"] for r in sample),
                cost=cost,
            )
        )
    return sorted(ranked, key=lambda r: (-r["series"], -r["rounds"], r["cost"], r["choice"]))


def prior_form(rows, team, cut, series, limit=5):
    matches = {}
    for r in rows:
        if (
            not r["permitted"]
            or r["series"] == series
            or r["team"] != team
            or max(r["available"], r["end"]) >= cut
            or type(r.get("won")) is not bool
        ):
            continue
        if r["series"] not in matches or matches[r["series"]]["available"] < r["available"]:
            matches[r["series"]] = r
    history = sorted(matches.values(), key=lambda r: (-r["end"], r["series"]))[:limit]
    return (mean(int(r["won"]) for r in history), len(history)) if history else None


def match_features(rows, q):
    a, b = [prior_form(rows, t, q["cut"], q["series"]) for t in (q["team"], q["opponent"])]
    if not a or not b:
        return None
    return [a[0] - b[0], a[1], b[1]]
