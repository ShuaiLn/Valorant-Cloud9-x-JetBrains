"""Shared local prefix extraction. All study artifacts use the project grant and signed packs."""

from collections import Counter, defaultdict
from hashlib import sha256
from math import hypot
from time import perf_counter, process_time

import psutil

from analytics.cohort import (
    GRID_REVISION,
    ROOT,
    Index,
    Offline,
    Planner,
    authorize,
    evidence,
    load,
    ms,
    save,
)
from analytics.population import MODULES, plan, staged
from analytics.store import lock
from backend.forecast import HORIZONS, split

VERSION = "prefix-2"
SHARD = "phase7-shard-2-"
INPUT = "phase7-expanded-2"


def orientation(sid, game):
    return sorted(
        [game["team1_id"], game["team2_id"]], key=lambda t: sha256((sid + "/" + t).encode()).digest()
    )


def differential(g, team):
    points = int(g["team1_score"]) - int(g["team2_score"])
    return points if team == g["team1_id"] else -points


def history(index, partitions):
    """Freeze between-series priors at train end. A next map witnesses a previous map's completion."""
    released = []
    for sid in partitions[0]:
        games = index.games[sid]
        for g, nxt in zip(games, games[1:]):
            released.append((ms(nxt["started_at"]), g["game_id"], sid, g))
    released.sort()
    out = []
    skill = Counter()
    wins = Counter()
    margin = Counter()
    seen = Counter()
    offset = 0
    for sid in sorted(sum(partitions, []), key=lambda s: ms(index.games[s][0]["started_at"])):
        games = index.games[sid]
        cut = ms(games[0]["started_at"])
        while offset < len(released) and released[offset][0] < cut:
            _, _, old, g = released[offset]
            assert old != sid
            a, b = orientation(old, g)
            surprise = int(g["winner_team_id"] == a) - 1 / (1 + 10 ** ((skill[b] - skill[a]) / 400))
            for sign, team in ((1, a), (-1, b)):
                skill[team] += 32 * sign * surprise
                for k in (team, (team, g["map"])):
                    wins[k] += int(g["winner_team_id"] == team) - 0.5
                    margin[k] += differential(g, team)
                    seen[k] += 1
            offset += 1
        a, b = orientation(sid, games[0])

        def diff(values, map_name=None):
            i, j = ((a, map_name), (b, map_name)) if map_name else (a, b)
            return values[i] / (seen[i] + 5) - values[j] / (seen[j] + 5)

        prior = [skill[a] - skill[b], diff(wins), diff(margin)]
        cold = not seen[a] or not seen[b]
        score = points = 0
        for n, g in enumerate(games):
            y = int(g["winner_team_id"] == a)
            out.append(
                [
                    sid,
                    "map",
                    ms(g["started_at"]),
                    g["game_id"],
                    g["patch"],
                    g["map"],
                    a,
                    b,
                    cold,
                    prior + [diff(wins, g["map"]), diff(margin, g["map"]), score, points, n],
                    y,
                ]
            )
            score += 2 * y - 1
            points += differential(g, a)
        out.append([sid, "match", cut, sid, games[0]["patch"], "", a, b, cold, prior, int(score > 0)])
    return out


def tracks(points, casts, kills, start, end):
    # Only exact recorded positions at known live timestamps. No interpolation or map registration.
    alive = set()
    for k in kills:
        for p in k["after"]:
            at = k["key"][1]
            if p.get("alive") is True and p["observed"].get("alive") == at:
                alive.add((p["id"], at))
    raw = defaultdict(set)
    for key, players in points:
        if start <= key[1] < end:
            for player, pos in players:
                raw[player, key[1]].add(tuple(pos))
    origins = sum(len(raw.get((actor, tick), ())) == 1 for tick, actor, _, _ in casts)
    paths = defaultdict(dict)
    for (player, tick), values in raw.items():
        if len(values) == 1 and (player, tick) in alive:
            paths[player][tick] = next(iter(values))
    sums = defaultdict(Counter)
    for player, path in paths.items():
        ticks = sorted(path)
        deaths = [k["key"][1] for k in kills if k["target"] == player]
        for j, t in enumerate(ticks):
            if not j or t - ticks[j - 1] > 3000:
                continue
            prev = ticks[j - 1]
            x, y = path[t]
            u, v = path[prev]
            for h in HORIZONS:
                until = t + 1000 * h
                if until >= end:
                    continue
                sums[str(h)]["atRisk"] += 1
                if until not in path or any(prev <= d <= until for d in deaths):
                    continue
                ex, ey = path[until]
                scale = (until - t) / (t - prev)
                row = sums[str(h)]
                row["n"] += 1
                row["persistence"] += hypot(ex - x, ey - y)
                row["velocity"] += hypot(ex - x - scale * (x - u), ey - y - scale * (y - v))
    return origins, {h: dict(c) for h, c in sums.items()}


def extract(sid, games, data):
    groups = defaultdict(lambda: defaultdict(list))
    for k in data["kills"]:
        groups[tuple(k["key"][4:6])]["kills"].append(k)
    for field in ("economy", "utility", "positions"):
        for row in data[field]:
            groups[tuple(row[0][4:6])][field].append(row)
    features = []
    sequences = []
    counts = Counter()
    motion = defaultdict(Counter)
    finish = 0
    valid = []
    for g in games:
        gid = g["game_id"]
        result = data["results"]["maps"].get(gid)
        if not result or not result.get("verified"):
            continue
        rounds = result["rounds"]
        if [r[0] for r in rounds] != list(range(1, len(rounds) + 1)):
            continue
        begin = ms(g["started_at"])
        if any(
            left >= right
            for left, right in zip([begin] + [r[-1] for r in rounds], [r[-1] for r in rounds])
        ):
            continue
        valid.append(g)
        finish = max(finish, rounds[-1][-1])
        a, b = orientation(sid, g)
        last = begin - 1
        streak = margin = 0
        loser = None
        membership = {}
        for n, winner, end in rounds:
            group = groups[gid, n]
            opening = [
                r for r in group["economy"] if r[1] == "game-started-round" and last < r[0][1] < end
            ]
            if loser:
                sign = 1 if loser == a else -1
                phase = (n - 1) % 12 + 1
                x = [
                    streak,
                    margin * sign,
                    n,
                    int(phase == 2 and n <= 24),
                    int(phase == 3 and n <= 24),
                    int(n == 13),
                    int(n > 24),
                    int(streak >= 3),
                ]
                common = [
                    sid,
                    "recovery",
                    last + 1,
                    f"{gid}/{n}",
                    g["patch"],
                    g["map"],
                    loser,
                    b if loser == a else a,
                    False,
                ]
                features.append(common + [x, int(winner == loser)])
                if len(opening) == 1:
                    key, _, players = opening[0]
                    cash = {p: m for p, m, _ in players}
                    if (
                        len(cash) == len(players) == 10
                        and all(type(v) is int and 0 <= v <= 9000 for v in cash.values())
                        and Counter(membership.get(p) for p in cash) == Counter({a: 5, b: 5})
                    ):
                        own = [v for p, v in cash.items() if membership[p] == loser]
                        other = [v for p, v in cash.items() if membership[p] != loser]
                        z = [sum(own) - sum(other), min(own) - min(other), sum(own), max(own) - min(own)]
                        features.append(
                            [sid, "opening", key[1], *common[3:], x + z, int(winner == loser)]
                        )
            for k in group["kills"]:
                if last < k["key"][1] < end:
                    for p in k["after"]:
                        pid = p["id"]
                        if membership.setdefault(pid, p["team"]) != p["team"]:
                            membership[pid] = None
            casts = sorted(
                (key[1], actor or "", ability or "", key[6] or "")
                for key, actor, ability, _ in group["utility"]
            )
            counts["castEvents"] += len(casts)
            counts["rounds"] += 1
            multiplicity = Counter(c[0] for c in casts)
            seq = []
            for tick, actor, ability, eid in casts:
                ok = last < tick < end and actor and ability and eid and multiplicity[tick] == 1
                seq.append([tick, ability] if ok else None)
            if seq:
                sequences.append([gid, n, g["patch"], g["map"], seq])
            origin, stats = tracks(group["positions"], casts, group["kills"], last + 1, end)
            counts["coincidentPosition"] += origin
            for h, c in stats.items():
                motion[h].update(c)
            margin += 1 if winner == a else -1
            loss = b if winner == a else a
            streak = streak + 1 if loss == loser else 1
            loser, last = loss, end
    # Reuse the approved before/after masks, with only score-verified maps admitted.
    rows, _, _, _ = evidence(sid, valid, data)
    for r in rows:
        if r["task"] in ("round", "spend"):
            features.append(
                [
                    sid,
                    r["task"],
                    r["cut"],
                    r["id"],
                    r["patch"],
                    r["map"],
                    *r["teams"],
                    False,
                    r["x"],
                    r["y"],
                ]
            )
    return dict(
        rows=features,
        sequences=sequences,
        counts=dict(counts),
        motion={k: dict(v) for k, v in motion.items()},
        end=finish,
    )


def prepare():
    authorize()
    if (ROOT / (INPUT + ".pack")).exists():
        return load(INPUT)
    idx = Index(store=Offline(), rev=GRID_REVISION)
    obj = plan(idx)
    p = Planner(idx)
    start = perf_counter()
    cpu = process_time()
    dates = []
    counts = Counter()
    missing = []
    for sid, version in obj["versions"].items():
        games = idx.games[sid]
        last = ms(games[-1]["started_at"])
        if sid in obj["events"]:
            if not (ROOT / (SHARD + sid + ".pack")).exists():
                if not staged(idx, sid):
                    missing.append(sid)
                    continue
                data = p.materialize(sid, MODULES)
                assert data["cache"]["hit"] and not data["cache"]["event_passes"]
                part = extract(sid, games, data)
                save(SHARD + sid, dict(part, source=version, version=VERSION))
            part = load(SHARD + sid)
            assert part["source"] == version and part["version"] == VERSION
            counts.update(part["counts"])
            last = max(last, part["end"])
        dates.append([ms(games[0]["started_at"]), last, sid])
    print(
        "Pending",
        len(missing),
        "staged",
        len(obj["events"]) - len(missing),
        dict(counts),
        "elapsed",
        round(perf_counter() - start, 2),
        "CPU",
        round(process_time() - cpu, 2),
        "peak",
        psutil.Process().memory_info().peak_wset,
        flush=True,
    )
    if missing:
        return None
    parts = split(dates)
    # Keep a full day clear before each boundary when the exact final event is not observed.
    ends = {s: end for _, end, s in dates}
    starts = {s: begin for begin, _, s in dates}
    for i in (0, 1):
        limit = min(starts[s] for s in parts[i + 1])
        parts[i] = [s for s in parts[i] if ends[s] + 86400000 < limit]
    assert not set(load("phase7-input")["sources"]).intersection(sum(parts, []))
    bundle = dict(
        version=VERSION,
        dates=dates,
        split=parts,
        events=obj["events"],
        sources=obj["versions"],
        counts=dict(counts),
        rows=history(idx, parts),
    )
    save(INPUT, bundle)
    print(
        "Groups",
        [len(g) for g in parts],
        "event coverage",
        [len(set(g) & set(obj["events"])) for g in parts],
    )
    return bundle


if __name__ == "__main__":
    with lock(ROOT / "phase7-prefix"):
        prepare()
