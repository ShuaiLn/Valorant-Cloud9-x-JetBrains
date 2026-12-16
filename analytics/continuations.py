"""Train and score exact-lag templates only from rights-cleared, covered prefixes.

A template is a single synchronized observed continuation. Independent player
modes never become a joint forecast. The query is a prefix without targets.
"""

from collections import Counter, defaultdict
from math import fsum
from statistics import mean

from backend.forecast import HORIZONS, distribution, displacement
from backend.simulation import transition


def domain(prefix):
    fields = ("map", "layout", "patch", "side", "phase", "economy", "history", "roles", "agents")
    if any(prefix.get(k) is None for k in fields):
        return None
    if len(prefix["roles"]) != 5 or len(prefix["agents"]) != 5:
        return None
    return tuple(tuple(prefix[k]) if isinstance(prefix[k], list) else prefix[k] for k in fields)


def windows(prefix, trajectory, horizon):
    """No interpolation, bridging a gap or target after a life change."""
    if horizon not in HORIZONS or prefix["remaining"] < horizon:
        return None
    if not prefix.get("calibrated") or not prefix.get("covered"):
        return None
    players = prefix["actors"]
    if len(players) != 5 or len(set(players)) != 5:
        return None
    ticks = {}
    for tick, observations in trajectory:
        if tick <= 0 or tick > horizon:
            continue
        if tick in ticks or set(observations) != set(players):
            return None
        values = []
        for actor in players:
            obs = observations[actor]
            if (
                not obs.get("verified")
                or obs.get("gap")
                or not obs.get("alive")
                or obs.get("life") is None
                or obs["life"] != prefix["lives"].get(actor)
                or not obs.get("region")
            ):
                return None
            values.append(obs["region"])
        ticks[tick] = tuple(values)
    if horizon not in ticks:
        return None
    return tuple(sorted(ticks.items()))


def confirmed_landing(prefix, event, elapsed, horizon):
    """Only a directly linked final stage can supply a placement target."""
    stage = event.get("placement")
    if not isinstance(stage, dict) or not prefix.get("calibrated") or not prefix.get("followup"):
        return None
    if (
        stage.get("kind") != "landing"
        or stage.get("verified") is not True
        or not event.get("castId")
        or stage.get("castId") != event["castId"]
        or not stage.get("eventId")
        or stage.get("eventId") == event["castId"]
        or any(
            not prefix.get(k) or stage.get(k) != prefix[k] for k in ("map", "layout", "patch", "floor")
        )
        or stage.get("ability") != event["ability"]
        or stage.get("slot") != event["slot"]
        or type(stage.get("elapsed")) not in (float, int)
        or not elapsed <= stage["elapsed"] <= min(prefix["remaining"], horizon)
        or stage.get("ambiguous") is not False
    ):
        return None
    region = stage.get("region")
    if not isinstance(region, str) or region not in prefix.get("registeredRegions", ()):
        return None
    return region


def placement_modes(prediction):
    """Retain unknown and no-use mass. Do not impute a landing from a caster position."""
    if not prediction:
        return None
    modes = prediction["modes"]
    distribution([p for _, p in modes])
    mass = Counter()
    unavailable = unused = 0.0
    for events, p in modes:
        if not events:
            unused += p
        elif events[0][4] is None:
            unavailable += p
        else:
            mass[events[0][4]] += p
    return dict(
        regions=dict(mass),
        unknown=unavailable,
        noUse=unused,
        support=prediction["support"],
        series=prediction["series"],
        release=False,
    )


def casts(prefix, events, horizon):
    """Ordered releases, unknown landing is distinct from origin. Empty = verified no use."""
    if not prefix.get("followup") or not prefix.get("inventory") or prefix["remaining"] < horizon:
        return None
    charges = dict(prefix["inventory"])
    last = 0
    result = []
    for e in events:
        t = e["elapsed"]
        if t > horizon:
            continue
        slot = e["slot"]
        key = (slot, e["ability"])
        if (
            not e.get("verified")
            or not e.get("alive")
            or not e.get("ready")
            or t <= last
            or charges.get(key, 0) < 1
            or not 0 <= slot < 5
        ):
            return None
        last = t
        charges[key] -= 1
        result.append(
            (
                slot,
                e["ability"],
                t,
                e.get("origin"),
                confirmed_landing(prefix, e, t, horizon),
                e.get("delay"),
            )
        )
    return tuple(result)


class Templates:
    def __init__(self, training, locked, cut):
        self.training = set(training)
        if self.training & set(locked):
            raise ValueError("Training overlap")
        self.cut = cut
        self.index = defaultdict(list)
        self.seen = set()

    def add(self, prefix, kind, horizon, target):
        if (
            prefix["series"] not in self.training
            or not prefix["permitted"]
            or prefix["available"] > self.cut
        ):
            raise ValueError("Ineligible prefix")
        if prefix["cut"] >= prefix["end"] or prefix["end"] > prefix["available"]:
            raise ValueError("Chronology")
        uid = (prefix["series"], prefix["id"], kind, horizon)
        if uid in self.seen:
            raise ValueError("Duplicate prefix")
        self.seen.add(uid)
        ctx = domain(prefix)
        if ctx is None or target is None:
            return
        self.index[ctx, kind, horizon].append((prefix["series"], target))

    def predict(self, prefix, kind, horizon, minimum):
        if prefix["cut"] <= self.cut or prefix["series"] in self.training:
            raise ValueError("In-sample forecast")
        if not prefix["permitted"] or prefix["remaining"] < horizon or minimum < 1:
            return None
        rows = self.index.get((domain(prefix), kind, horizon), [])
        series = len(set(sid for sid, _ in rows))
        if series < minimum:
            return None
        counts = Counter(t for _, t in rows)
        ranked = sorted(counts, key=lambda k: (-counts[k], repr(k)))
        mass = distribution([counts[k] / len(rows) for k in ranked])
        return dict(series=series, support=len(rows), modes=list(zip(ranked, mass, strict=True)))


def legal_modes(state, modes, rules, horizon):
    """Drop whole invalid joint assignments. Preserve excluded support before conditioning."""
    distribution([p for _, p in modes])
    good = []
    for path, p in modes:
        cur = state
        try:
            for step in path:
                cur = transition(cur, step, rules, horizon)
        except (ValueError, KeyError):
            continue
        good.append((path, p))
    total = fsum(p for _, p in good)
    return dict(
        removed=max(0, 1 - total), conditional=[(path, p / total) for path, p in good] if total else []
    )


def utility_heads(modes):
    distribution([p for _, p in modes])
    buckets = defaultdict(Counter)
    for events, p in modes:
        if not events:
            buckets["order"][()] += p
            continue
        buckets["order"][tuple(x[:2] for x in events)] += p
        for key, value in zip(
            ("caster", "ability", "second", "origin", "landing", "delay"), events[0], strict=True
        ):
            buckets[key][value] += p
        if len(events) > 1:
            buckets["coordination"][(events[1][0] != events[0][0], events[1][2] - events[0][2])] += p
    return {k: dict(v) for k, v in buckets.items()}


def movement_errors(modes, truth, horizon, k=3):
    """All five members must have the same observed endpoint for a joint result."""
    distribution([p for _, p in modes])
    scores = []
    if len(truth) != 5 or any(not row.get(horizon) for row in truth):
        return None
    for mode, p in modes:
        per = [displacement(path, actual, horizon) for path, actual in zip(mode, truth, strict=True)]
        if any(
            m["fde"] is None
            or m["matched"] != sum(t <= horizon and actual[t] is not None for t in actual)
            for m, actual in zip(per, truth, strict=True)
        ):
            return None
        scores.append((p, mean(m["ade"] for m in per), mean(m["fde"] for m in per)))
    top = sorted(scores, key=lambda x: -x[0])[:k]
    return dict(
        weightedADE=fsum(p * a for p, a, _ in scores),
        weightedFDE=fsum(p * f for p, _, f in scores),
        minADE=min(a for _, a, _ in top),
        minFDE=min(f for _, _, f in top),
        mass=fsum(p for p, _, _ in top),
    )
