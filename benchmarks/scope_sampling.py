"""Check live-window sampling against the authorized offline Haven inputs."""

import itertools
from collections import defaultdict
from datetime import datetime
from statistics import median

import orjson

from analytics.stream import lines, position
from backend.config import require_starter
from benchmarks.feasibility import PIN, Index, Offline


def scan():
    require_starter()
    idx = Index(rev=PIN, store=Offline())
    found = []
    for sid, games in idx.games.items():
        wanted = {g["game_id"]: g for g in games if g["map"] == "haven"}
        if not wanted or sid not in idx.events or not idx.store.path(idx.events[sid]).exists():
            continue
        parts = defaultdict(list)
        session = number = 0
        with lines(idx, idx.events[sid]) as stream:
            for line in stream:
                row = orjson.loads(line)
                if any(e["type"] == "grid-started-feed" for e in row["events"]):
                    session += 1
                    number = 0
                for e in row["events"]:
                    st = e.get("seriesState") or {}
                    g = (st.get("games") or [{}])[-1]
                    gid = g.get("id")
                    if (
                        gid not in wanted
                        or int(wanted[gid]["session"]) != session
                        or st.get("valid") is False
                    ):
                        continue
                    for seg in g.get("segments", []):
                        if seg["type"] == "round":
                            number = seg["sequenceNumber"]
                    if number:
                        parts[gid, number].append(
                            (
                                round(datetime.fromisoformat(row["occurredAt"]).timestamp() * 1e6),
                                e["type"],
                                row["sequenceNumber"],
                                g.get("paused"),
                                {
                                    p["id"]: (p.get("alive"), position(p.get("position")))
                                    for t in g["teams"]
                                    for p in t["players"]
                                },
                            )
                        )
        for gid, game in wanted.items():
            for p in idx.roster(sid):
                if p["game_id"] != gid or p["participation_status"] != "active":
                    continue
                pid = p["player_id"]
                times = [0.0] * 4
                counts = [0] * 4
                duration = live = xy = alive = unknown = unchanged = conflict = 0
                gaps = []
                for (game_id, n), rows in parts.items():
                    if game_id != gid:
                        continue
                    starts = [t for t, k, *_ in rows if k == "round-ended-freezetime"]
                    ends = [t for t, k, *_ in rows if k == "team-won-round"]
                    if (
                        len(starts) != 1
                        or len(ends) != 1
                        or ends[0] <= starts[0]
                        or any(r[3] for r in rows)
                        or any(b[2] > a[2] + 1 or b[0] < a[0] for a, b in itertools.pairwise(rows))
                    ):
                        continue
                    start, end = starts[0], ends[0]
                    duration += end - start
                    ticks = defaultdict(set)
                    stops = []
                    prev = last = None
                    for t, _, _, _, lanes in rows:
                        if not start <= t < end:
                            continue
                        a, v = lanes.get(pid, (None, None))
                        live += 1
                        xy += int(v is not None)
                        if last is not None:
                            gaps.append(t - last)
                        last = t
                        alive += a is True
                        unknown += a is None
                        if a is False:
                            stops.append(t)
                        if a is True and v is not None:
                            ticks[t].add(tuple(v))
                            unchanged += int(prev == v)
                            prev = v
                    conflict += sum(len(v) > 1 for v in ticks.values())
                    for j, step in enumerate([1000000, 500000, 250000, 100000]):
                        bins = defaultdict(list)
                        for t, v in ticks.items():
                            if len(v) == 1:
                                bins[start + (t - start) // step * step].append(t)
                        for base, ts in bins.items():
                            bound = min(end, base + step)
                            best = min(ts, key=lambda t: abs(2 * t - base - bound))
                            times[j] += (min([bound] + [s for s in stops if s > best]) - base) / 1e6
                            counts[j] += 1
                if gaps:
                    found.append(
                        {
                            "sid": sid,
                            "game": gid,
                            "team": p["team_id"],
                            "player": pid,
                            "patch": game["patch"],
                            "duration": round(duration / 1e6, 4),
                            "live": live,
                            "xy": xy,
                            "alive": alive,
                            "unknown": unknown,
                            "repeated": unchanged,
                            "conflicts": conflict,
                            "median_ms": median(gaps) / 1000,
                            "p95_ms": sorted(gaps)[int(len(gaps) * 0.95)] / 1000,
                            "counts": counts,
                            "seconds": [round(t, 4) for t in times],
                        }
                    )
    return sorted(found, key=lambda x: abs(x["duration"] - 1215.33) + abs(x["seconds"][0] - 53))


if __name__ == "__main__":
    out = scan()
    path = Offline().root / "benchmarks" / "scope-sampling.json"
    path.write_bytes(orjson.dumps(out))
    print(len(out), {k: v for k, v in out[0].items() if k not in {"sid", "game", "team", "player"}})
