"""Create a signed, local, disposable practice index exclusively from normalized caches."""

from collections import Counter, defaultdict
from hashlib import sha256
from time import perf_counter, process_time
from pathlib import Path
import psutil
from analytics.cohort import ROOT, GRID_REVISION, Offline, Index, Planner, load, save, authorize
from analytics.population import staged
from analytics.practice import REG, KEY, signature, series_rows, neighbors
from analytics.prefixes import INPUT, SHARD
from analytics.observed_routes import graph, page
from analytics.store import lock
from backend.fusion import digest
from statistics import median


def require(condition):
    if not condition:
        raise ValueError("Practice input or contract drift")


def build():
    authorize()
    if (ROOT / (KEY + ".pack")).exists() and load(KEY)["code"] == signature():
        return load(KEY)["stats"]
    start = perf_counter()
    cpu = process_time()
    data = load(INPUT)
    model = load(REG + "-frozen")
    sig = model["signature"]
    require(
        sig["inputs"] == digest(data)
        and sig["revision"] == GRID_REVISION
        and sig == load(REG)["signature"]
    )
    for f, h in sig["code"].items():
        require(sha256(Path(f).read_bytes()).hexdigest() == h)
    train, dev, test = data["split"]
    reserve = load("phase7-reserve-3")
    require(
        reserve["prior"] == digest(data)
        and set(reserve["verified"]) == set(data["sources"]) - set(train + dev + test)
    )
    until = max(b for a, b, s in data["dates"] if s in train)
    require(until < min(a for a, b, s in data["dates"] if s in dev))
    idx = Index(store=Offline(), rev=GRID_REVISION)
    planner = Planner(idx)
    hashes = {}

    def store(name, obj):
        save(KEY + "-" + name, obj)
        hashes[name] = digest(obj)

    # Only map exposure counts include the sealed population. No outcomes or player records from it.
    counts = Counter()
    team = defaultdict(Counter)
    for sid, rev in data["sources"].items():
        require(idx.version(sid) == rev)
        for g in idx.games[sid]:
            counts[g["map"]] += 1
            if sid in test:
                continue
            for slot in (1, 2):
                name = g[f"team{slot}_id"]
                k = (name, g["map"])
                team[k]["n"] += 1
                team[k]["wins"] += int(g[f"team{slot}_id"] == g["winner_team_id"])
    rows = []
    refs = {}
    for sid in dev:
        if sid not in data["events"]:
            continue
        require(sid not in test and staged(idx, sid))
        require(sig["shards"][sid] == sha256((ROOT / (SHARD + sid + ".pack")).read_bytes()).hexdigest())
        part = load(SHARD + sid)
        require(part["source"] == data["sources"][sid] and part["version"] == data["version"])
        raw = planner.materialize(sid, ["kills", "results", "utility"])
        require(raw["cache"]["hit"] and not raw["cache"]["event_passes"])
        sample = []
        for row in series_rows(sid, idx.games[sid], part, raw, model["models"], until, data["rows"]):
            row["ref"] = len(rows)
            row["exposure"] = counts[row["map"]]
            for side in row["teams"]:
                side["history"] = dict(team[side["identity"], row["map"]])
            sample.append(row)
            rows.append(row)
        if sample:
            for row in sample:
                peers = [r for r in sample if r["game"] == row["game"]]
                for side in row["teams"]:
                    members = set(side["ids"])
                    same = [r for r in peers if any(set(x["ids"]) == members for x in r["teams"])]
                    events = [
                        r["events"][0] for r in same if r["events"][0]["kind"] == "player-killed-player"
                    ]
                    covered = [r["utility"] for r in same if r["utility"]]
                    casts = [sum(c["player"] in members for c in u["recorded"]) for u in covered]
                    side["style"] = dict(
                        covered=len(same),
                        first=sum(e["player"] in members for e in events),
                        actions=len(events),
                        sequences=len(casts),
                        median=median(casts) if casts else None,
                    )
            store("series-" + sid, sample)
    require(len(rows) > 0)
    print("rounds", len(rows), flush=True)
    public = []
    markers = []
    ranking = []
    for r in rows:
        markers.append(
            {
                k: r[k]
                for k in (
                    "sid",
                    "ref",
                    "map",
                    "patch",
                    "roster",
                    "agents",
                    "margin",
                    "alive",
                    "value",
                    "tick",
                    "end",
                )
            }
        )
        public.append(
            dict(
                ref=r["ref"],
                map=r["map"],
                patch=r["patch"],
                team=r["teams"][0]["team"],
                number=r["number"],
                tick=r["tick"],
                casts=bool(r["utility"] and r["utility"]["prior"]),
            )
        )
        for e in r["events"]:
            ranking.append(
                {**{k: e[k] for k in ("id", "points", "multi", "valueChange", "delta")}, "ref": r["ref"]}
            )
    candidates = defaultdict(list)
    for r in markers:
        candidates[r["map"]].append(r)
    links = [neighbors(r, candidates[r["map"]]) for r in markers]
    store("index", links)
    store("catalog", public)
    ranking = sorted(ranking, key=lambda e: (-e["points"], e["id"]))[:20]
    store("rank", ranking)
    for m in set(r["map"] for r in rows):
        group = [r for r in rows if r["map"] == m]
        patterns = defaultdict(list)
        for r in group:
            patterns[r["patch"]].append(r)
        for patch, items in patterns.items():
            distribution = Counter()
            delays = defaultdict(list)
            for r in items:
                seq = r["utility"]
                if seq:
                    for cast in seq["recorded"]:
                        distribution[cast["ability"]] += 1
                        delays[cast["ability"]].append(cast["ms"])
            refs[m + "/" + patch] = dict(
                n=len(items),
                swing=sum(abs(r["events"][0]["delta"]) >= 0.1 for r in items),
                multi=sum(any(e["multi"] >= 2 for e in r["events"]) for r in items),
                total=distribution.total(),
                frequencies=[[k, v, median(delays[k])] for k, v in distribution.most_common(12)],
            )
    store("patterns", refs)
    routes = graph(idx, planner)
    groups = []
    for i, g in enumerate(routes["groups"]):
        a = page(g)
        if not a:
            continue
        groups.append(dict(id=i, map=g["map"], patch=g["patch"], side=g["side"], n=len(g["rows"])))
        store("graph-" + str(i), g)
    require(groups)
    stats = dict(
        eligible=len(data["sources"]),
        prior=len(reserve["verified"]),
        series=len(set(r["sid"] for r in rows)),
        rounds=len(rows),
        events=sum(len(r["events"]) for r in rows),
        recovery=sum(bool(r["recovery"]) for r in rows),
        maps=sum(r["mapEstimate"] is not None for r in rows),
        links=sum(bool(x) for x in links),
        copies=sum(r["casts"] for r in public),
        groups=len(groups),
        tags=dict(Counter(t for g in routes["groups"] for r in g["rows"] for t in r["tags"])),
        edges=sum(len(r["routes"]) for g in routes["groups"] for r in g["rows"]),
        cpu=process_time() - cpu,
        seconds=perf_counter() - start,
        peak=psutil.Process().memory_info().peak_wset,
    )
    save(
        KEY,
        dict(
            revision=GRID_REVISION,
            code=signature(),
            release=False,
            hashes=hashes,
            keys=[[r["sid"], r["game"], r["number"]] for r in rows],
            stats=stats,
            groups=groups,
            checks=routes["checks"],
            model=digest(model),
            trainedUntil=until,
        ),
    )
    return stats


if __name__ == "__main__":
    with lock(ROOT / (KEY + "-job")):
        print(build())
