"""Transfer the existing damped motion model onto observed Phase 4 life segments."""

from bisect import bisect_left
from collections import Counter, defaultdict
from math import hypot
from time import perf_counter, process_time

import orjson

from analytics.cohort import GRID_REVISION, ROOT, Index, Offline, Planner, authorize, load, save
from analytics.frames import VERSION as FRAME
from analytics.store import lock
from analytics.stream import position
from backend.forecast import HORIZONS
from backend.fusion import digest
from benchmarks.native_study import KEY

NAME = "phase7-life-3"


def lanes(frames):
    """Segment on death, deletion, identity uncertainty, observation gap, pause and clock discontinuity."""
    alive = {}
    tracks = defaultdict(dict)
    epoch = Counter()
    teams = {}
    for _, tick, seq, ordinal, eid, _, _, kind, full, boundary, paused, clock, raw in frames:
        if boundary or paused:
            epoch.update(alive.keys())
            alive.clear()
        if paused:
            continue
        changes = orjson.loads(raw)
        ids = Counter(row[0] for row in changes)
        if full:
            for pid in set(alive) - ids.keys():
                epoch[pid] += 1
                alive.pop(pid)
        for pid, team, side, p in changes:
            if (
                not pid
                or not team
                or ids[pid] > 1
                or p.get("deleted")
                or (full and "alive" not in p)
                or teams.get(pid, team) != team
            ):
                epoch[pid] += 1
                alive.pop(pid, None)
                teams.pop(pid, None)
                continue
            teams[pid] = team
            if "alive" in p:
                if p["alive"] is not True:
                    epoch[pid] += 1
                    alive.pop(pid, None)
                    continue
                alive[pid] = True
            if not alive.get(pid):
                continue
            xy = position(p.get("position"))
            if xy is None:
                continue
            path = tracks[pid, epoch[pid]]
            if path.setdefault(tick, xy) != xy:
                path[tick] = None
    for path in tracks.values():
        lane = []
        for t, xy in sorted(path.items()):
            if xy is None or (lane and t - lane[-1][0] > 3000000000):
                if lane:
                    yield lane
                lane = []
            if xy:
                lane.append((t, *xy))
        if lane:
            yield lane


def errors(lane, h, w):
    # One predeclared past-only anchor. Never optimize the anchor against future coverage.
    t = [a[0] for a in lane]
    for i in range(1, len(t)):
        if t[i] - t[0] < 250000000:
            continue
        if t[i] - t[0] > 2000000000:
            break
        a, x, y = lane[i]
        target = a + h * 10**9
        end = bisect_left(t, target)
        k = min(range(max(i, end - 1), min(len(t), end + 1)), key=lambda j: abs(t[j] - target))
        if k <= i or abs(t[k] - target) > 250000000:
            return None
        f, u, v = lane[0]
        measures = []
        for j in range(i + 1, k + 1):
            stamp, ex, ey = lane[j]
            scale = (stamp - a) / (a - f)
            measures.append(
                [hypot(ex - x - z * scale * (x - u), ey - y - z * scale * (y - v)) for z in (w, 0, 1)]
            )
        return [abs(t[k] - target) / 1e6, *measures[-1], *[sum(d) / len(d) for d in zip(*measures)]]
    return None


def run():
    authorize()
    if (ROOT / (NAME + ".pack")).exists():
        return load(NAME)
    old = load("phase7-input")
    model = load(KEY + "-frozen")
    idx = Index(store=Offline(), rev=GRID_REVISION)
    p = Planner(idx)
    result = defaultdict(list)
    base = Counter()
    byround = Counter()
    for sid in old["split"][0]:
        if not p.path(sid, "frames", digest([idx.version(sid), FRAME])).exists():
            continue
        assert (
            idx.version(sid) == old["sources"][sid]
            and sid not in load("phase7-population-2")["versions"]
        )
        data = p.materialize(sid, ["frames"])
        assert data["cache"]["hit"] and not data["cache"]["event_passes"]
        base["series"] += 1
        for gid, game in data["frames"].items():
            for r, frames in game.items():
                base["rounds"] += 1
                for lane in lanes(frames):
                    base["segments"] += 1
                    for h in HORIZONS:
                        row = errors(lane, h, model["weights"][str(h)])
                        if row:
                            result[str(h)].append(row)
                            byround[sid, gid, r, h] += 1
    out = {
        k: dict(
            n=len(rows),
            rounds=sum(h == int(k) for *_, h in byround),
            means=[sum(x) / len(x) for x in zip(*rows)],
        )
        for k, rows in result.items()
    }
    report = dict(base=dict(base), horizons=out, calibrated=False, release=False, model=digest(model))
    save(NAME, report)
    return report


if __name__ == "__main__":
    start = perf_counter()
    cpu = process_time()
    with lock(ROOT / (NAME + "-lock")):
        print(run())
    print("cpu", process_time() - cpu, "elapsed", perf_counter() - start)
