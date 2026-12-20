"""Reconcile additional match outcomes and audit the sealed study without changing its folds."""

from collections import Counter
from datetime import UTC, datetime
from time import perf_counter, process_time

from analytics.cohort import (
    GRID_REVISION,
    ROOT,
    SUMMARY,
    T5,
    authorize,
    load,
    ms,
    save,
    settings,
    unpack,
)
from analytics.components import Planner
from analytics.index import Index
from analytics.population import PLAN, eligible
from analytics.prefixes import INPUT
from analytics.store import lock
from backend.fusion import digest
from benchmarks.feasibility import Offline, report

RESERVE = "phase7-reserve-3"
RECORD = "phase7-overview-3"


def outcome(games, observed):
    teams = {games[0]["team1_id"], games[0]["team2_id"]}
    wins = Counter()
    last = 0
    for game in games:
        gid = game["game_id"]
        m = observed["maps"].get(gid)
        if not m or not m["verified"] or m["winner"] != game["winner_team_id"]:
            return None
        if ms(game["started_at"]) <= last:
            return None
        last = ms(game["started_at"]) - 1
        points = Counter()
        for n, (number, winner, t) in enumerate(m["rounds"], 1):
            if number != n or t <= last or winner not in teams:
                return None
            points[winner] += 1
            last = t
        if any(points[game[f"team{i}_id"]] != int(game[f"team{i}_score"]) for i in (1, 2)):
            return None
        wins[m["winner"]] += 1
    winner = observed["winner"]
    if winner not in teams or wins[winner] * 2 <= len(games) or winner != games[-1]["winner_team_id"]:
        return None
    return dict(winner=winner, lastRound=last)


def collect():
    authorize()
    if (ROOT / (RESERVE + ".pack")).exists():
        return load(RESERVE)
    index = Index(rev=GRID_REVISION)
    p = Planner(index)
    d = load(INPUT)
    groups = d["split"]
    ids = set(d["sources"]) - set(sum(groups, []))
    assert not ids.intersection(load("phase7-input")["sources"])
    assert len(ids) == 13 and sum(index.events[s]["size"] for s in ids) < 24 * 2**20
    cpu = process_time()
    start = perf_counter()
    entries = {}
    passes = 0
    for sid in sorted(ids):
        authorize()
        if d["sources"][sid] != index.version(sid):
            raise ValueError("Input version changed")
        raw = p.materialize(sid, ["results"], deadline=perf_counter() + 38)
        passes += raw["cache"]["event_passes"]
        value = outcome(index.games[sid], raw["results"])
        if value:
            boundaries = [min(a for a, _, s in d["dates"] if s in fold) for fold in groups[1:]]
            boundary = min(t for t in boundaries if t > ms(index.games[sid][0]["started_at"]))
            entries[sid] = dict(
                **value,
                source=index.version(sid),
                boundary=boundary,
                overlap=value["lastRound"] >= boundary,
            )
    records = dict(
        prior=digest(d),
        verified=entries,
        checked=len(ids),
        passes=passes,
        bytes=index.store.stats["source_bytes"],
        elapsed=perf_counter() - start,
        cpu=process_time() - cpu,
    )
    save(RESERVE, records)
    return records


def independently_check(index, d):
    ids = set(sum(d["split"], []))
    labels = {(r[0], r[1], r[3]): r for r in d["rows"]}
    if len(labels) != len(d["rows"]):
        raise ValueError("Duplicate map or series")
    used = set()
    counters = Counter()
    for sid in sorted(ids):
        games = index.games[sid]
        if index.version(sid) != d["sources"][sid]:
            raise ValueError("Source drift")
        votes = Counter()
        for g in games:
            row = labels[sid, "map", g["game_id"]]
            teams = {g[f"team{j}_id"]: int(g[f"team{j}_score"]) for j in (1, 2)}
            assert len(teams) == 2 and set(row[6:8]) == teams.keys()
            assert row[2] == ms(g["started_at"]) and row[-1] == int(teams[row[6]] > teams[row[7]])
            assert g["game_id"] not in used
            used.add(g["game_id"])
            votes[max(teams, key=teams.get)] += 1
            counters["maps"] += 1
        row = labels[sid, "match", sid]
        assert row[-1] == int(votes[row[6]] > votes[row[7]]) and row[2] == ms(games[0]["started_at"])
        counters["matches"] += 1
    return dict(counters)


def audit(reserve):
    authorize()
    if (ROOT / (RECORD + ".pack")).exists():
        return load(RECORD)
    d = load(INPUT)
    obj = load(PLAN)
    original = load("phase7-input")
    assert reserve["prior"] == digest(d) and obj["versions"] == d["sources"]
    index = Index(store=Offline(), rev=GRID_REVISION)
    assert set(eligible(index, original["sources"])) == set(d["sources"])
    assert not set(d["sources"]) & set(original["sources"])
    assert len({index.events[s]["sha"] for s in d["sources"]}) == len(d["sources"])
    dates = {sid: (a, b) for a, b, sid in d["dates"]}
    spans = [[min(dates[s][0] for s in g), max(dates[s][1] for s in g)] for g in d["split"]]
    assert spans[0][1] < spans[1][0] and spans[1][1] < spans[2][0]

    def iso(t):
        return datetime.fromtimestamp(t / 1000, tz=UTC).date().isoformat()

    campaign = unpack(settings.root / "processed" / (T5 + ".pack"))
    r = report(campaign["parts"])
    assert digest(r) == SUMMARY and campaign["revision"] == GRID_REVISION
    signed = load("phase7-study-2")
    flags = {
        k: dict(
            series=item["series"],
            observations=item["n"],
            folds=item["foldSeries"],
            partitions=item["split"],
            missingSeries=max(0, 200 - item["series"]),
            missingExamples=max(0, 1000 - item["n"]),
        )
        for k, item in signed["results"].items()
    }
    data = dict(
        input=digest(d),
        rev=GRID_REVISION,
        release=False,
        task=flags,
        counts=independently_check(index, d),
        interval=[iso(spans[0][0]), iso(spans[-1][1])],
        spans=spans,
        eventDates=[
            iso(min(dates[s][0] for s in set(d["events"]) & set(d["split"][0]))),
            iso(max(dates[s][1] for s in set(d["events"]) & set(d["split"][2]))),
        ],
        duplicates=len(index.games) - len({index.events[s]["sha"] for s in index.games}),
        missing=len(index.series) - len(index.all_games),
        invalid=len(index.all_games) - len(index.games),
        reserve=len(reserve["verified"]),
        population=len(d["sources"]),
        excluded=len(original["sources"]),
        files={
            k: v["sha"]
            for k, v in index.files.items()
            if k in ("val/series.csv", "meta/games.csv", "meta/rosters.csv")
        },
        priorT5=r,
        summary=digest(load("phase7-summary-2")),
    )
    save(RECORD, data)
    return data


def describe(summary):
    authorize()
    try:
        record = load(RECORD)
    except FileNotFoundError:
        return summary
    if record["rev"] != GRID_REVISION or record["release"] or record["summary"] != digest(summary):
        raise ValueError("Stale coverage")
    for task, item in summary["cards"].items():
        event = task not in ("map", "match")
        dates = record["eventDates" if event else "interval"]
        source = "Verified round scores" if event else "Session-valid map index"
        labels = f"GRID Starter · {source} · cohort {dates[0]} to {dates[1]} UTC. "
        if task == "match":
            labels += f"{record['reserve']} additional outcomes reserved outside these folds. "
        if task == "opening":
            labels += "Requires ten observed balances. "
        if task == "spend":
            labels += "Missing pairs excluded. "
        item["reason"] = labels + item["reason"]
    return summary


if __name__ == "__main__":
    with lock(ROOT / "phase7-coverage"):
        reserve = collect()
        print(
            "Boundary",
            {k: v for k, v in reserve.items() if k not in ("prior", "verified")},
            len(reserve["verified"]),
            sum(x["overlap"] for x in reserve["verified"].values()),
            flush=True,
        )
        d = audit(reserve)
        print(d["counts"], d["interval"], d["eventDates"], d["priorT5"]["synchrony"])
