"""Observed source-plane routes with explicit life and clock breaks."""

from collections import Counter, defaultdict
from math import floor
from statistics import median

import orjson

from analytics.stream import position
from analytics.frames import VERSION as FRAME
from backend.fusion import digest
from analytics.cohort import load
from analytics.practice import HORIZONS


def cell(x, y):
    return f"{floor(x / 1000)},{floor(y / 1000)}"


def tracks(frames):
    active = {}
    sides = {}
    paths = defaultdict(list)
    sequences = []

    def close(pid):
        if paths.get(pid):
            sequences.append(paths.pop(pid))
        active.pop(pid, None)

    for _, tick, _, _, eid, _, _, kind, full, boundary, paused, _, raw in frames:
        if boundary or paused:
            for p in list(active):
                close(p)
        if paused:
            continue
        changes = orjson.loads(raw)
        ids = Counter(p[0] for p in changes)
        if full:
            for p in set(active) - ids.keys():
                close(p)
        for pid, team, side, fields in changes:
            if side and team:
                if team in sides and sides[team] != side:
                    return []
                sides[team] = side
            side = sides.get(team)
            if (
                not pid
                or not team
                or not side
                or ids[pid] > 1
                or fields.get("deleted")
                or (full and "alive" not in fields)
            ):
                close(pid)
                continue
            identity = (team, side, pid)
            if active.get(pid, identity) != identity:
                close(pid)
            if "alive" in fields:
                if fields["alive"] is not True:
                    close(pid)
                    continue
                active[pid] = identity
            if pid not in active:
                continue
            xy = position(fields.get("position"))
            if xy is None:
                continue
            lane = paths[pid]
            if lane and (tick <= lane[-1][0] or tick - lane[-1][0] > 3_000_000_000):
                if tick == lane[-1][0] and tuple(xy) == lane[-1][1:3]:
                    continue
                if tick == lane[-1][0]:
                    lane.pop()
                close(pid)
                continue
            lane.append((tick, *xy, eid, *identity))
    return sequences + [lane for lane in paths.values() if lane]


def anchor(lane, weights):
    t0, x0, y0 = lane[0][:3]
    for t, x, y, eid, *_ in lane[1:]:
        if t - t0 < 250_000_000:
            continue
        if t - t0 > 2_000_000_000:
            break
        predictions = []
        for h in HORIZONS:
            k = weights[str(h)] * h * 1e9 / (t - t0)
            predictions.append([h, round(x + k * (x - x0), 1), round(y + k * (y - y0), 1)])
        return dict(event=eid, origin=[x, y], estimates=predictions)
    return None


def summarize(frames, weights):
    """Group by same side and team within a single round. No inferred connecting edges."""
    summary = defaultdict(
        lambda: dict(routes=[], holds=set(), moves=set(), players=set(), visits=defaultdict(list))
    )
    starts = [i for i, f in enumerate(frames) if f[7] == "round-ended-freezetime"]
    ends = [i for i, f in enumerate(frames) if f[7] == "team-won-round"]
    if len(starts) != 1 or len(ends) != 1 or ends[0] <= starts[0]:
        return
    frames = frames[starts[0] : ends[0]]
    epochs = {}
    num = 0
    for f in frames:
        if f[9] or f[10]:
            num += 1
        epochs[f[4]] = num
    for lane in tracks(frames):
        _, _, _, _, team, side, pid = lane[0]
        s = summary[team, side]
        points = []
        for t, x, y, eid, *_ in lane:
            key = cell(x, y)
            if not points or key != points[-1][0]:
                points.append((key, t, eid))
            if t - points[-1][1] >= 2e9:
                s["holds"].add(pid)
        if len(lane) < 2:
            continue
        s["players"].add(pid)
        if len(points) < 2:
            continue
        if len(set(k for k, *_ in points)) >= 3:
            s["moves"].add(pid)
        for k, t, event in points[1:]:
            s["visits"][k, epochs[event]].append((t, pid))
        for i, ((a, t, eid), (b, end, other)) in enumerate(zip(points, points[1:])):
            # Entry-to-entry duration includes dwell. Require a distinct recorded pair.
            s["routes"].append(
                dict(
                    player=pid,
                    source=a,
                    target=b,
                    seconds=round((end - t) / 1e9, 6),
                    start=eid,
                    end=other,
                    forecast=anchor(lane, weights) if i == 0 else None,
                )
            )
    plants = [r[4] for r in frames if r[7] == "player-completed-plantBomb" and not r[10]]
    for (team, side), s in summary.items():
        if not s["players"]:
            continue
        tags = []
        if s["moves"]:
            tags.append("Rotation proxy")
        if s["holds"]:
            tags.append("Defensive hold" if side.lower().startswith("def") else "Position held")
        joined = any(
            any(
                a != b and abs(x - y) <= 2e9
                for i, (x, a) in enumerate(values)
                for y, b in values[i + 1 :]
            )
            for values in s["visits"].values()
        )
        if joined:
            tags.append("Converging teammates")
        attack = side.lower().startswith("att")
        if attack and s["routes"]:
            tags.append("Attacking movement")
        if attack and len(plants) == 1:
            tags.append("Plant observed")
        yield dict(
            team=team,
            side=side,
            tags=tags,
            players=len(s["players"]),
            movers=len(s["moves"]),
            holds=len(s["holds"]),
            plant=plants[0] if attack and len(plants) == 1 else None,
            routes=s["routes"],
        )


def graph(idx, planner):
    old = load("phase7-input")
    model = load("phase7-native-1-frozen")
    checks = load("phase7-life-3")
    if digest(model) != checks["model"]:
        raise ValueError("Trajectory model drift")
    groups = defaultdict(list)
    series = rounds = 0
    for sid in old["split"][0]:
        if not planner.path(sid, "frames", digest([idx.version(sid), FRAME])).exists():
            continue
        if idx.version(sid) != old["sources"][sid]:
            raise ValueError("Revision drift")
        d = planner.materialize(sid, ["frames"])
        if d["cache"]["event_passes"] or not d["cache"]["hit"]:
            raise ValueError("Unexpected event pass")
        series += 1
        for g in idx.games[sid]:
            gid = g["game_id"]
            teams = {g[f"team{i}_id"]: g[f"team{i}_name"] for i in (1, 2)}
            for n, frames in d["frames"].get(gid, {}).items():
                rounds += 1
                if not g["map"] or not g["patch"]:
                    continue
                for row in summarize(frames, model["weights"]):
                    if row["team"] in teams:
                        row.update(sid=sid, game=gid, number=int(n), name=teams[row["team"]])
                        groups[g["map"], g["patch"], row["side"]].append(row)
    if (series, rounds) != (checks["base"]["series"], checks["base"]["rounds"]):
        raise ValueError("Coverage mismatch")
    return dict(
        checks=checks,
        groups=[dict(map=m, patch=p, side=s, rows=v) for (m, p, s), v in sorted(groups.items())],
    )


def page(group, source=None):
    """Two or more observations are necessary for a distribution. Singletons remain observations."""
    edges = defaultdict(list)
    patterns = defaultdict(list)
    for r in group["rows"]:
        patterns[r["name"]].append(r)
        for step in r["routes"]:
            edges[step["source"], step["target"]].append((r, step))
    starts = Counter()
    for (start, _), rows in edges.items():
        starts[start] += len(rows)
    if not starts:
        return None
    source = source or starts.most_common(1)[0][0]
    if source not in starts:
        raise KeyError("Unknown start")
    outgoing = []
    for (a, b), rows in edges.items():
        if a != source:
            continue
        r, s = next(((r, s) for r, s in rows if s["forecast"]), rows[0])
        times = sorted(t["seconds"] for _, t in rows)
        outgoing.append(
            dict(
                target=b,
                count=len(rows),
                rounds=len({(r["sid"], r["game"], r["number"]) for r, _ in rows}),
                median=median(times),
                times=times[:512] if len(times) <= 512 else [],
                event=s,
                example={k: r[k] for k in ("sid", "game", "number", "name", "tags", "plant")},
            )
        )
    stats = []
    for name, rows in patterns.items():
        stats.append(
            dict(
                team=name,
                n=len(rows),
                players=sum(r["players"] for r in rows),
                moves=sum(r["movers"] for r in rows),
                holds=sum(r["holds"] for r in rows),
                tags=dict(Counter(t for r in rows for t in r["tags"])),
            )
        )
    return dict(
        starts=sorted(starts),
        source=source,
        total=starts[source],
        edges=sorted(outgoing, key=lambda e: (-e["count"], e["target"])),
        teams=stats,
    )
