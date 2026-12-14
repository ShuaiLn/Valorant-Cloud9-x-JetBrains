"""Count eligible records independently from two already cached GRID files. No event output."""

import hashlib
import io
import json
import time
from collections import Counter, defaultdict

from scripts.recovery import ROOT
from scripts.validate import require


def reference():
    import orjson
    import zstandard

    from analytics.index import Index
    from backend.config import require_starter
    from benchmarks.feasibility import PIN, Offline
    from benchmarks.phase5_scout import reference as losses

    require_starter()
    idx = Index(rev=PIN, store=Offline())
    sids = idx.candidates("Cloud9")[:2]
    totals = []
    rosters = defaultdict(set)
    for sid in sids:
        games = {r["game_id"] for r in idx.games[sid]}
        lanes = defaultdict(dict)
        teams = set()
        for p in idx.roster(sid):
            if p["participation_status"] == "active":
                g, t, i = p["game_id"], p["team_id"], p["player_id"]
                lanes[g][i] = t
                teams.add(t)
                rosters[t, g].add((i, p["character_name"]))
        require(len(teams) == 2 and all(len(lanes[g]) == 10 for g in games), "Roster gap")
        counts = {t: Counter() for t in teams}
        distinct = defaultdict(set)
        for t in teams:
            for g in games:
                require(len({a for _, a in rosters[t, g]}) == 5, "Composition gap")
                distinct[t].add(tuple(sorted(rosters[t, g])))
            counts[t]["lineups"] = len(distinct[t])
            counts[t]["maps"] = len(games)
            counts[t]["players"] = len({i for g in games for i, _ in rosters[t, g]})
        with (
            idx.store.path(idx.events[sid]).open("rb") as f,
            zstandard.ZstdDecompressor().stream_reader(f) as stream,
        ):
            for line in io.BufferedReader(stream):
                for e in orjson.loads(line)["events"]:
                    gs = e.get("seriesState", {}).get("games")
                    if not gs or gs[-1]["id"] not in games:
                        continue
                    g = gs[-1]["id"]
                    kind = e["type"]
                    actor = (e.get("actor") or {}).get("id")
                    team = lanes[g].get(actor)
                    if kind == "team-won-round":
                        counts[actor]["wins"] += 1
                        for t in teams:
                            counts[t]["rounds"] += 1
                    elif kind == "player-used-ability":
                        counts[team]["casts"] += 1
                        for t in teams - {team}:
                            counts[t]["triggers"] += 1
                    elif (
                        kind == "player-killed-player"
                        and team
                        and lanes[g].get(e["target"]["id"]) in teams - {team}
                    ):
                        for t in teams:
                            counts[t]["triggers"] += 1
        totals.append(counts)
    (common,) = set(totals[0]) & set(totals[1])
    both = totals[0][common] + totals[1][common]
    both["lineups"] = len({tuple(sorted(players)) for (t, g), players in rosters.items() if t == common})
    both["players"] = len({i for (t, g), players in rosters.items() if t == common for i, _ in players})
    both["meetings"] = totals[1][common]["rounds"]
    return {
        "first": sorted(totals[0].values(), key=lambda x: x["wins"]),
        "combined": both,
        "recovery": sorted(losses()[2]),
    }


if __name__ == "__main__":
    result = reference()
    dest = ROOT / "benchmarks" / f"scouting-reference-{time.time_ns()}.json"
    with dest.open("x") as out:
        json.dump(result, out)
    print(dest.name, hashlib.sha256(dest.read_bytes()).hexdigest(), result)
