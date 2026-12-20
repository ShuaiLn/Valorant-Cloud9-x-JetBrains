"""Native-coordinate diagnostics. A caster position is never an ability landing point.
No overlay, transport or inference use. No conversion between maps, patches or floors.
"""

from bisect import bisect_left, bisect_right
from collections import Counter, defaultdict
from itertools import pairwise
from time import perf_counter, process_time

import numpy as np

from analytics.cohort import GRID_REVISION, ROOT, Index, Offline, Planner, authorize, load, save
from analytics.population import plan, staged
from analytics.prefixes import INPUT
from analytics.store import lock
from backend.forecast import HORIZONS
from backend.fusion import digest

KEY = "phase7-native-1"
TOLERANCE = 250


def spatial_rows(data):
    frames = defaultdict(dict)
    ambiguous = set()
    for key, points in data["positions"]:
        k = tuple(key)
        xy = dict(points)
        if len(points) != len(xy) or k in frames[k[4], k[5]]:
            ambiguous.add(k)
        frames[k[4], k[5]][k] = xy
    casts = defaultdict(list)
    for key, actor, ability, ref in data["utility"]:
        casts[key[4], key[5]].append((tuple(key), actor, ability))
    deaths = defaultdict(list)
    for k in data["kills"]:
        key = k["key"]
        deaths[key[4], key[5], k["target"]].append(key[1])
    utility = []
    motion = []
    counts = Counter()
    for (gid, n), events in casts.items():
        game = data["results"]["maps"].get(gid)
        if not game or not game["verified"]:
            continue
        stop = next((row[2] for row in game["rounds"] if row[0] == n), None)
        if stop is None:
            continue
        domain = game["name"] + "/" + game["patch"]
        frame = frames[gid, n]
        stamps = Counter(k[1] for k, _, _ in events)
        timeline = defaultdict(dict)
        for key, pts in frame.items():
            if key in ambiguous or key[1] >= stop:
                continue
            for actor, p in pts.items():
                lane = timeline[actor]
                if lane.setdefault(key[1], p) != p:
                    lane[key[1]] = None
        seq = []
        for key, actor, ability in sorted(events, key=lambda e: e[0][1]):
            t = key[1]
            xy = frame.get(key, {}).get(actor)
            usable = (
                actor
                and ability
                and xy
                and key not in ambiguous
                and stamps[t] == 1
                and t < stop
                and timeline[actor].get(t) == xy
            )
            seq.append((t, actor, xy) if usable else None)
        for a, b in pairwise(seq):
            if a and b and a[0] < b[0]:
                utility.append([domain, *a[2], *b[2]])
        # One predeclared anchor per player per round. Exclude any recorded intervening death.
        anchored = set()
        for event in seq:
            if not event:
                continue
            t, actor, (x, y) = event
            if actor in anchored:
                continue
            lane = timeline[actor]
            ticks = sorted(k for k, v in lane.items() if v is not None)
            j = bisect_right(ticks, t - 250) - 1
            if j < 0 or t - ticks[j] > 2000:
                continue
            prev = ticks[j]
            u, v = lane[prev]
            anchored.add(actor)
            for h in HORIZONS:
                target = t + 1000 * h
                if target >= stop:
                    continue
                counts[str(h)] += 1
                k = bisect_left(ticks, target)
                nearest = min(ticks[max(0, k - 1) : k + 1], key=lambda z: abs(z - target))
                if abs(nearest - target) > TOLERANCE or any(
                    prev <= d <= nearest for d in deaths[gid, n, actor]
                ):
                    continue
                ex, ey = lane[nearest]
                lag = (nearest - t) / (t - prev)
                motion.append([h, nearest - target, ex - x, ey - y, (x - u) * lag, (y - v) * lag])
    return dict(utility=utility, motion=motion, counts=dict(counts))


def cache():
    authorize()
    idx = Index(store=Offline(), rev=GRID_REVISION)
    obj = plan(idx)
    p = Planner(idx)
    done = 0
    for sid in obj["events"]:
        key = KEY + "-" + sid
        if (ROOT / (key + ".pack")).exists():
            continue
        if not staged(idx, sid):
            continue
        data = p.materialize(sid, ["results", "utility", "positions", "kills"])
        assert data["cache"]["hit"] and not data["cache"]["event_passes"]
        save(key, dict(spatial_rows(data), source=obj["versions"][sid]))
        done += 1
    print("New native partitions", done, flush=True)


def bundle(index, fold):
    casts = defaultdict(list)
    movement = defaultdict(list)
    counts = Counter()
    for sid in fold:
        if sid not in index["events"]:
            continue
        part = load(KEY + "-" + sid)
        assert part["source"] == index["sources"][sid]
        for domain, *row in part["utility"]:
            casts[domain].append(row)
        for h, *row in part["motion"]:
            movement[h].append(row)
        counts.update(part["counts"])
    return casts, movement, counts


def displacement(rows, w):
    x = np.asarray(rows)
    return np.linalg.norm(x[:, 1:3] - w * x[:, 3:5], axis=1)


def report(index):
    authorize()
    if (ROOT / (KEY + ".pack")).exists():
        return load(KEY)
    train, dev = [bundle(index, f) for f in index["split"][:2]]
    weights = {}
    for h in HORIZONS:
        if not train[1][h] or not dev[1][h]:
            continue
        grid = (0, 0.05, 0.15, 0.3, 0.6, 1)
        weights[str(h)] = min(grid, key=lambda v: float(np.mean(displacement(dev[1][h], v))))
    # Compare persistence to per-domain training centers and shrunk source-coordinate predictions.
    centers = {k: np.median(v, axis=0)[2:].tolist() for k, v in train[0].items() if len(v) >= 100}

    def errors(casts, weight):
        for k, rows in casts.items():
            if k in centers:
                x = np.asarray(rows)
                yield from np.linalg.norm(
                    x[:, 2:] - ((1 - weight) * x[:, :2] + weight * np.array(centers[k])), axis=1
                )

    grid = (0, 0.1, 0.25, 0.5, 0.75, 1)
    losses = {w: list(errors(dev[0], w)) for w in grid}
    factor = min(grid, key=lambda w: np.mean(losses[w])) if losses[0] else None
    params = dict(
        input=digest(index), weights=weights, centers=centers, factor=factor, tolerance=TOLERANCE
    )
    key = KEY + "-frozen"
    if (ROOT / (key + ".pack")).exists():
        assert load(key) == params
    else:
        save(key, params)
    utility, motion, counts = bundle(index, index["split"][2])
    out = {}
    for h, w in weights.items():
        rows = motion[int(h)]
        if not rows:
            continue
        err = displacement(rows, w)
        out[h] = dict(
            n=len(rows),
            eligible=counts[h],
            weight=w,
            meanOffset=float(np.mean(abs(np.array(rows)[:, 0]))),
            endpoint=float(err.mean()),
            q90=float(np.quantile(err, 0.9)),
            static=float(displacement(rows, 0).mean()),
            linear=float(displacement(rows, 1).mean()),
        )
    placement = dict(total=sum(map(len, utility.values())), supported=0, landing=None, weight=factor)
    if factor is not None:
        for k, w in (("movement", factor), ("center", 1), ("previous", 0)):
            distances = list(errors(utility, w))
            if distances:
                placement.update({k: float(np.mean(distances)), "supported": len(distances)})
    result = dict(placement=placement, movement=out, release=False, verifiedLife=False, calibrated=False)
    save(KEY, result)
    return result


if __name__ == "__main__":
    start = perf_counter()
    cpu = process_time()
    with lock(ROOT / (KEY + ".lockfile")):
        if not (ROOT / (KEY + ".pack")).exists():
            cache()
        if (ROOT / (INPUT + ".pack")).exists():
            print(report(load(INPUT)))
    print("Wall", round(perf_counter() - start, 2), "cpu", round(process_time() - cpu, 2))
