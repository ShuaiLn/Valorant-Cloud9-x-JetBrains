"""Separate, previously uninspected utility holdout from the same pinned population."""

from collections import Counter
from hashlib import sha256
from time import perf_counter, process_time

from analytics.cohort import GRID_REVISION, ROOT, Index, Planner, authorize, load, ms, save
from analytics.population import plan
from analytics.prefixes import INPUT
from analytics.store import lock

NAME = "phase7-ability-3"
BUDGET = 48 * 2**20


def sequences(games, data):
    verified = {}
    for g in games:
        gid = g["game_id"]
        game = data["results"]["maps"].get(gid)
        if not game or not game.get("verified"):
            continue
        rounds = game["rounds"]
        if [r[0] for r in rounds] != list(range(1, len(rounds) + 1)):
            continue
        begin = ms(g["started_at"])
        if any(
            left >= right
            for left, right in zip([begin] + [r[-1] for r in rounds], [r[-1] for r in rounds])
        ):
            continue
        last = begin - 1
        for n, _, end in rounds:
            verified[gid, n] = [last, end, g["patch"], g["map"], []]
            last = end
    for key, player, ability, _ in data["utility"]:
        if (row := verified.get(tuple(key[4:6]))) is not None:
            row[-1].append((key[1], player or "", ability or "", key[6] or ""))
    out = []
    for (gid, n), (last, end, patch, map_name, casts) in verified.items():
        if not casts:
            continue
        counts = Counter(c[0] for c in casts)
        seq = [
            [tick, ability]
            if last < tick < end and player and ability and eid and counts[tick] == 1
            else None
            for tick, player, ability, eid in sorted(casts)
        ]
        out.append([gid, n, patch, map_name, seq])
    return out


def reserve():
    authorize()
    index = Index(rev=GRID_REVISION)
    obj = plan(index)
    inputs = load(INPUT)
    locked = set(obj["events"]) | set(load("phase7-input")["sources"])
    train, dev, test = inputs["split"]
    universe = sorted(set(test) - locked, key=lambda s: sha256(("7105/" + s).encode()).digest())
    chosen = [sid for sid in universe if sid in index.supplements][:36]
    assert not set(chosen) & (locked | set(train) | set(dev)) and len(chosen) == 36
    record = {sid: obj["versions"][sid] for sid in chosen}
    if (ROOT / (NAME + "-reservation.pack")).exists():
        assert load(NAME + "-reservation") == record
    else:
        save(NAME + "-reservation", record)
    needed = sum(
        b["size"] for sid in chosen for b in index.blobs(sid) if not index.store.path(b).exists()
    )
    if needed > BUDGET:
        raise ValueError("Source ceiling")
    planner = Planner(index)
    start = perf_counter()
    cpu = process_time()
    count = 0
    for sid in chosen:
        key = NAME + "-" + sid
        if (ROOT / (key + ".pack")).exists():
            continue
        authorize()
        d = planner.materialize(sid, ["utility", "results"], deadline=perf_counter() + 38)
        save(key, dict(source=record[sid], sequences=sequences(index.games[sid], d)))
        count += 1
        if count % 12 == 0:
            print(
                "Staged",
                count,
                "source",
                index.store.stats["source_bytes"],
                "CPU",
                round(process_time() - cpu, 2),
                "elapsed",
                round(perf_counter() - start, 2),
                flush=True,
            )


if __name__ == "__main__":
    with lock(ROOT / (NAME + "-acquisition")):
        reserve()
