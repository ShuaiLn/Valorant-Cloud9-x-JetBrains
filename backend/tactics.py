"""Versioned observation predicates and past-only, tier-separated comparisons."""

from collections import Counter, defaultdict
from statistics import mean
from math import isfinite

BLOCKS = (
    (25, ("team", "opponent", "roster", "agents", "roles")),
    (15, ("map", "patch", "side", "phase")),
    (15, ("alive", "armor", "health", "charges")),
    (15, ("buy", "credits", "items")),
    (15, ("initial", "regions")),
    (15, ("score", "margin", "remaining", "outcomes", "spike", "context")),
)
SCALES = {"armor": 250, "health": 500, "credits": 45000, "remaining": 100, "margin": 13, "score": 13}
STRICT = ("map", "layout", "rules", "side", "phase", "spike")


def similarity(a, b, key):
    x, y = a.get(key), b.get(key)
    if x is None or y is None:
        return None
    if isinstance(x, (list, tuple, set)) and key != "outcomes":
        left, right = Counter(x), Counter(y)
        return sum((left & right).values()) / sum((left | right).values()) if x or y else 1.0
    if key in SCALES:
        return 1 - min(1, abs(x - y) / SCALES[key])
    return float(x == y)


def compare(a, b):
    parts = {}
    missing = []
    coverage = total = 0
    for w, keys in BLOCKS:
        for key in keys:
            sim = similarity(a, b, key)
            if sim is None:
                missing.append(key)
                continue
            coverage += w / len(keys)
            total += sim * w / len(keys)
            parts[key] = round(1 - sim, 5)
    return dict(weight=round(coverage, 6), score=round(total / 100, 8), distances=parts, missing=missing)


def tier(q, c):
    if c["team"] != q["team"]:
        return 4
    if not c.get("roster") or not q.get("roster") or set(c["roster"]) != set(q["roster"]):
        return 3
    return 1 if c["opponent"] == q["opponent"] else 2


def search(q, rows, level, reviewed=False, compatible=()):
    """The public fallback exposes exact historical filters only, never unvalidated scores."""

    def clock(value):
        return type(value) in (int, float) and isfinite(value) and value >= 0

    def usable(s, *, manual=False):
        # A hypothetical edit only has its decision cut. A recorded candidate needs both clocks.
        stamp = s.get("stamp", s.get("cut") if manual else None)
        return (
            all(s.get(k) for k in (*STRICT, "patch", "series", "team", "opponent"))
            and s["team"] != s["opponent"]
            and clock(s.get("remaining"))
            and clock(s.get("cut"))
            and clock(stamp)
            and stamp <= s["cut"]
        )

    if level not in (1, 2, 3, 4) or not usable(q, manual=True):
        return dict(
            tier=level,
            examples=[],
            sparse=True,
            series=0,
            truncated=False,
            mode="Historical filters",
            reason="Missing or invalid query prefix",
        )
    candidates = {}
    for c in rows:
        if (
            c.get("permitted") is not True
            or not usable(c)
            or not all(clock(c.get(k)) for k in ("available", "end"))
            or c["series"] == q["series"]
            or max(c["end"], c["available"]) >= q["cut"]
        ):
            continue
        if c["cut"] > c["end"] or not c.get("game") or c.get("round") is None or tier(q, c) != level:
            continue
        if any(not q.get(k) or q[k] != c.get(k) for k in STRICT):
            continue
        if not q.get("patch") or c.get("patch") not in (q["patch"], *compatible):
            continue
        gap = abs(q["remaining"] - c["remaining"])
        if gap > 2:
            continue
        uid = (c["series"], c["game"], c["round"])
        order = (c["patch"] != q["patch"], gap, uid, c["cut"])
        if uid not in candidates or order < candidates[uid][0]:
            candidates[uid] = (order, c)
    shortlist = sorted(candidates.values(), key=lambda item: item[0])[:200]
    ranked = []
    for order, c in shortlist:
        item = {k: c[k] for k in ("series", "game", "round", "cut", "patch")}
        if reviewed:
            scores = compare(q, c)
            if scores["weight"] < 70 or scores["score"] < 0.6:
                continue
            item.update(scores)
        ranked.append(
            ((order[0], -item.get("score", 0), -item.get("weight", 0), -c["end"], order[2]), item)
        )
    result = []
    count = Counter()
    for _, item in sorted(ranked, key=lambda x: x[0]):
        if count[item["series"]] >= 3:
            continue
        count[item["series"]] += 1
        result.append(item)
        if len(result) == 20:
            break
    return dict(
        tier=level,
        examples=result,
        sparse=len(count) < 5,
        series=len(count),
        truncated=len(candidates) > 200,
        mode="Similarity" if reviewed else "Historical filters",
    )


def classify(events, covered=False, opening=False, plant=None):
    """Accept only certified zone annotations. Times are elapsed active seconds."""

    def clock(t):
        return type(t) in (int, float) and isfinite(t) and t >= 0

    if any(not clock(e.get("time")) for e in events) or (plant is not None and not clock(plant)):
        return dict(
            primary="unknown",
            timing=None,
            tags=[],
            changes=[],
            covered=False,
            boundaries=len(events),
            candidates=[],
        )
    ordered = sorted(events, key=lambda e: e["time"])
    simultaneous = Counter((e.get("actor"), e["time"]) for e in ordered)
    actions = []
    boundaries = 0
    complete = bool(covered)
    interrupted = False
    for e in ordered:
        actor = e.get("actor")
        valid = (
            actor is not None
            and actor != ""
            and e.get("verified") is True
            and e.get("alive") is True
            and not e.get("ambiguous")
            and simultaneous[actor, e["time"]] == 1
            and e.get("kind")
        )
        if e.get("gap") or not valid:
            interrupted = True
            boundaries += 1
            complete = False
        if not valid:
            continue
        if e["kind"] in ("pressure", "cross") and (
            type(e.get("attacking")) is not bool or not e.get("site") or not e.get("edge")
        ):
            complete = False
        actions.append(dict(e, gap=interrupted))
        interrupted = False
    tags = set()
    executes = []
    changes = []
    pressures = defaultdict(list)
    seen = {}
    for i, e in enumerate(actions):
        t = e["time"]
        actor = e["actor"]
        site = e.get("site")
        kind = e["kind"]
        if e.get("gap"):
            seen.clear()
            pressures.clear()
            complete = False
        if e.get("continuous") and actor in seen and e.get("region") and e.get("life") is not None:
            prev = seen[actor]
            if (
                prev.get("life") == e["life"]
                and prev.get("region")
                and prev["region"] != e["region"]
                and prev["time"] < t
            ):
                label = (
                    "rotation" if prev.get("site") and site and prev["site"] != site else "reposition"
                )
                tags.add(label)
                changes.append([actor, label, prev["region"], e["region"], t - prev["time"]])
        seen[actor] = e
        if e.get("attacking") and site and kind in ("cross", "pressure") and e.get("edge"):
            pressures[site].append(e)
            group = [a for a in pressures[site] if t - a["time"] <= 8]
            if len({a["actor"] for a in group}) >= 3 and any(a["kind"] == "cross" for a in group):
                executes.append((t, site))
                tags.add("execute")
                if any(
                    a["edge"] != b["edge"] and a["actor"] != b["actor"] for a in group for b in group
                ):
                    tags.add("split")
                if any(
                    a.get("opposing")
                    and a["opposing"] == b["edge"]
                    and a["edge"] != b["edge"]
                    and a.get("region")
                    and a["region"] == b.get("region")
                    and a["actor"] != b["actor"]
                    and a.get("contested")
                    and b.get("contested")
                    and abs(a["time"] - b["time"]) <= 5
                    for a in group
                    for b in group
                ):
                    tags.add("pincer")
        if kind == "rear" and e.get("contested"):
            tags.add("flank")
        if kind == "forward" and t <= 20 and e.get("attacking") is False:
            tags.add("aggressive")
        if (
            kind == "reentry"
            and plant is not None
            and t > plant
            and e.get("attempt")
            and e.get("attacking") is False
        ):
            tags.add("retake")
        if kind == "formation" and plant is not None and t > plant and e.get("attacking"):
            tags.add("post-plant")
        if e.get("continuous") and not e.get("gap"):
            seconds = e.get("span", 0)
            if not clock(seconds) or seconds > t:
                complete = False
                continue
            if kind == "mid" and seconds >= 5 and e.get("teammates", 0) >= 2:
                tags.add("mid control")
            if (
                kind == "hold"
                and site
                and e.get("attacking") is False
                and seconds >= 8
                and e.get("defenders", 0) >= 2
            ):
                tags.add("hold")
            if (
                kind == "isolated"
                and e.get("attacking") is True
                and e.get("nonadjacent") is True
                and seconds >= 10
                and e.get("converging", 0) >= 3
            ):
                tags.add("lurk-like")
            if kind == "fallback" and e.get("leftContest") is True and seconds >= 5 and e.get("quiet"):
                tags.add("disengagement")
                if e.get("survivedLoss") and e.get("retained"):
                    tags.add("save-like")
    if opening and complete:
        if len(
            {e["lane"] for e in actions if e.get("attacking") and e["time"] <= 15 and e.get("lane")}
        ) >= 3 and not any(t <= 15 for t, _ in executes):
            tags.add("default-like")
        if any(
            e.get("attacking") is False
            and e.get("allBehind")
            and e.get("span", 0) >= 20
            and e.get("continuous")
            and e["time"] == 20
            for e in actions
        ):
            tags.add("passive")
    if complete:
        completions = executes + [
            (e["time"], e["site"]) for e in actions if e["kind"] == "plant" and e.get("site")
        ]
        for t, site in completions:
            for other, group in pressures.items():
                if (
                    other != site
                    and sum(0 < t - a["time"] <= 30 for a in group) >= 2
                    and not any(s == other and u <= t for u, s in completions)
                ):
                    tags.add("fake-like")
    primary = "none" if complete and opening else "unknown"
    timing = None
    sites = set()
    if executes and complete and opening:
        first = executes[0][0]
        sites = {s for t, s in executes if t == first}
        primary = next(iter(sites)) if len(sites) == 1 else "ambiguous"
        if len(sites) == 1:
            timing = "rush" if first <= 20 else "slow" if first > 60 else "ordinary"
    return dict(
        primary=primary,
        timing=timing,
        tags=sorted(tags),
        changes=changes,
        covered=complete,
        boundaries=boundaries,
        candidates=sorted(sites),
    )


def label_scores(counts):
    """Report support even when a class is never predicted."""

    def score(tp, predicted, actual):
        return dict(
            truePositive=tp,
            predicted=predicted,
            support=actual,
            precision=tp / predicted if predicted else None,
            recall=tp / actual if actual else None,
            f1=2 * tp / (actual + predicted) if actual + predicted else None,
        )

    detail = {name: score(*v) for name, v in sorted(counts.items())}
    supported = [s["f1"] for s in detail.values() if s["support"]]
    micro = score(*(sum(v[i] for v in counts.values()) for i in range(3)))
    return dict(classes=detail, macro=mean(supported) if supported else None, micro=micro)


def classification(truth, ranked):
    matrix = defaultdict(Counter)
    hits = top = abstained = excluded = 0
    counts = defaultdict(lambda: [0, 0, 0])
    for y, p in zip(truth, ranked, strict=True):
        if y in (None, "unknown", "ambiguous"):
            excluded += 1
            continue
        if len(set(p)) != len(p):
            raise ValueError("Duplicate ranked label")
        best = p[0] if p and p[0] not in (None, "unknown", "ambiguous") else "unknown"
        matrix[y][best] += 1
        counts[y][2] += 1
        if best != "unknown":
            counts[best][1] += 1
            counts[y][0] += best == y
            hits += best == y
            top += y in p[:3]
        else:
            abstained += 1
    n = len(truth) - excluded
    return dict(
        confusion=dict(matrix),
        **label_scores(counts),
        eligible=n,
        excluded=excluded,
        abstained=abstained,
        coverage=(n - abstained) / n if n else None,
        top1=hits / n if n else None,
        top3=top / n if n else None,
    )


def reviewed_labels(records):
    """Compare paired, blinded label sheets. Never infer a negative from an unreviewed tag."""
    disagreements = []
    truth, ranked = [], []
    seen = set()
    counts = defaultdict(lambda: [0, 0, 0])
    skipped = eligible = abstained = 0
    for record in records:
        key = record["sample"]
        a, b = record["reviews"]
        if (
            not key
            or key in seen
            or a["reviewer"] == b["reviewer"]
            or not all(
                r["reviewer"]
                and r.get("blinded") is True
                and r["sample"] == key
                and r["vocabulary"] == record["vocabulary"]
                and r["cut"] == record["cut"]
                for r in (a, b)
            )
        ):
            raise ValueError("Unpaired or duplicate review")
        seen.add(key)
        agree = a["site"] == b["site"]
        if not agree:
            disagreements.append([key, "site", a["site"], b["site"]])
        truth.append(a["site"] if agree else None)
        ranked.append(record["ranked"])
        for tag in sorted(a["tags"].keys() | b["tags"].keys() | record["tags"].keys()):
            x, y = a["tags"].get(tag), b["tags"].get(tag)
            guess = record["tags"].get(tag)
            if type(x) is not bool or type(y) is not bool or x != y:
                if x != y:
                    disagreements.append([key, tag, x, y])
                skipped += 1
                continue
            eligible += 1
            abstained += type(guess) is not bool
            counts[tag][0] += x and guess is True
            counts[tag][1] += guess is True
            counts[tag][2] += x
    return dict(
        exclusive=classification(truth, ranked),
        overlap=dict(**label_scores(counts), eligible=eligible, abstained=abstained),
        disagreements=disagreements,
        unscoredTags=skipped,
        release=False,
    )
