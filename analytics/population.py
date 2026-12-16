"""Pinned, cache-first Phase 7 task cohorts. Off by default, workstation only."""

from collections import Counter
from hashlib import sha256
from time import monotonic, process_time

from analytics.cohort import GRID_REVISION, ROOT, Index, Offline, Planner, authorize, load, ms, save
from analytics.components import dependencies, occupancy
from analytics.store import SourceError, lock
from analytics.stream import Interrupted

PLAN = "phase7-population-2"
LIMIT = 224
MODULES = ["results", "economy", "utility", "kills", "positions"]


def eligible(index, reserved):
    seen = Counter(index.events[s]["sha"] for s in index.games if s in index.events)
    for sid, games in index.games.items():
        if (
            sid in reserved
            or sid not in index.events
            or seen[index.events[sid]["sha"]] != 1
            or len(games) != len(index.all_games[sid])
            or not games
        ):
            continue
        teams = {games[0]["team1_id"], games[0]["team2_id"]}
        last = 0
        wins = Counter()
        for n, g in enumerate(games, 1):
            score = {g[f"team{i}_id"]: int(g[f"team{i}_score"]) for i in (1, 2)}
            tick = ms(g["started_at"])
            if (
                len(teams) != 2
                or not all(teams)
                or score.keys() != teams
                or tick <= last
                or int(g["game_number"]) != n
                or not g["patch"]
                or not g["map"]
                or g["winner_team_id"] != max(score, key=score.get)
                or max(score.values()) <= min(score.values())
            ):
                break
            last = tick
            wins[g["winner_team_id"]] += 1
        else:
            if (
                wins[games[-1]["winner_team_id"]] in (2, 3)
                and wins[games[-1]["winner_team_id"]] > len(games) / 2
            ):
                yield sid


def plan(index):
    authorize()
    if (ROOT / (PLAN + ".pack")).exists():
        obj = load(PLAN)
        if obj["rev"] != GRID_REVISION or any(index.version(s) != v for s, v in obj["versions"].items()):
            raise ValueError("Snapshot drift")
        return obj
    reserved = set(load("phase7-input")["sources"])
    ids = sorted(eligible(index, reserved), key=lambda s: (ms(index.games[s][0]["started_at"]), s))
    candidates = [s for s in ids if s in index.supplements]
    cached = [s for s in candidates if index.store.path(index.events[s]).exists()]
    # Prioritize cached streams. Fill equal chronological strata without labels or team identities.
    pool = [s for s in candidates if s not in cached]
    n = min(max(0, LIMIT - len(cached)), len(pool))
    sample = [
        min(
            pool[i * len(pool) // n : (i + 1) * len(pool) // n],
            key=lambda s: sha256(("7104/" + s).encode()).digest(),
        )
        for i in range(n)
    ]
    selected = cached[:LIMIT] + sample
    needed = sum(b["size"] for s in selected for b in index.blobs(s) if not index.store.path(b).exists())
    if needed > 192 * 2**20:
        raise ValueError("Acquisition ceiling")
    obj = dict(
        rev=GRID_REVISION,
        seed=7104,
        versions={s: index.version(s) for s in ids},
        events=selected,
        cached=len(cached),
        needed=needed,
        reserved=len(reserved),
    )
    save(PLAN, obj)
    return obj


def staged(index, sid):
    p = Planner(index)
    return all(p.path(sid, m, dependencies(index, sid)).exists() for m in MODULES)


def acquire(batches=1, online=False):
    authorize()
    index = Index(rev=GRID_REVISION, store=None if online else Offline())
    p = Planner(index)
    with lock(ROOT / (PLAN + ".campaign")):
        obj = plan(index)
        print(
            "eligible, selected, cached, bytes",
            len(obj["versions"]),
            len(obj["events"]),
            obj["cached"],
            obj["needed"],
            flush=True,
        )
        todo = [s for s in obj["events"] if not staged(index, s)]
        for _ in range(batches):
            if not todo:
                break
            before = occupancy()
            if any(
                before[k]["capacity"] - before[k]["bytes"] < 96 * 2**20
                for k in ("processed", "compressed")
            ):
                raise ValueError("Insufficient cache headroom")
            cpu, start = process_time(), monotonic()
            count = Counter()
            for sid in todo[:12]:
                authorize()
                if not online and not all(index.store.path(b).exists() for b in index.blobs(sid)):
                    continue
                if process_time() - cpu > 95 or monotonic() - start > 250:
                    break
                try:
                    data = p.materialize(sid, MODULES, deadline=monotonic() + 38)
                except (SourceError, Interrupted) as exc:
                    print("Source or checkpoint stop", type(exc).__name__, flush=True)
                    return
                count.update(
                    {k: data["cache"][k] for k in ("reused", "event_passes", "supplement_passes")}
                )
                todo.remove(sid)
                del data
            after = occupancy()
            print(
                len(todo),
                "left",
                dict(count),
                "cpu",
                round(process_time() - cpu, 3),
                "wall",
                round(monotonic() - start, 3),
                "bytes",
                index.store.stats["source_bytes"],
                "processed",
                after["processed"]["bytes"],
                flush=True,
            )
            if not count or after["processed"]["bytes"] - before["processed"]["bytes"] > 96 * 2**20:
                break


if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser()
    parser.add_argument("--acquire", action="store_true")
    parser.add_argument("--batches", type=int, choices=range(1, 20), default=1)
    args = parser.parse_args()
    acquire(args.batches, args.acquire)
