"""Deterministic comparison over one frozen module sample per team."""

from collections import Counter, defaultdict
from uuid import UUID

from fastapi import APIRouter, HTTPException

from .fusion import digest
from .scopes import Owner, load_scope, sample

router = APIRouter()
RATES = ("Series", "Maps", "Rounds", "Attack", "Defense")


def rate(wins, total):
    return {"wins": wins, "total": total, "percent": round(100 * wins / total, 1) if total else None}


def regular_side(first, number):
    if number not in range(1, 25) or first not in ("attacker", "defender"):
        return None
    return "Attack" if (first == "attacker") == (number <= 12) else "Defense"


def project(entry, team, vct):
    """Return (participant IDs, series result, map facts, player observations)."""
    sid = entry["id"]
    games = []
    players = []
    if entry["source"] == "VCT Reference":
        item = vct.get(sid)
        if not item or item["version"] != entry["version"]:
            raise ValueError
        ids = ["vct:" + n for n in item["teams"]]
        own = ids.index(team)
        maps = defaultdict(list)
        for gid, name, num, winner, side, _ in item["rounds"]:
            if entry.get("mapIds") and str(gid) not in entry["mapIds"]:
                continue
            won = winner == own
            role = None
            if side in ("attack", "defense"):
                role = "Attack" if (side == "attack") == won else "Defense"
            maps[gid, name].append((num, won, role))
        for (gid, name), rounds in maps.items():
            scores = Counter(r[1] for r in rounds)
            if len({r[0] for r in rounds}) != len(rounds) or scores[True] == scores[False]:
                continue
            games.append((name, scores[True] > scores[False], rounds, []))
        wins = sum(g[1] for g in games)
        complete = len(games) == len({r[0] for r in item["rounds"]})
        series = wins * 2 > len(games) if complete and wins * 2 != len(games) else None
        return ids, series, games, players
    if entry["source"] != "GRID Starter":
        from .history import recent

        row = next(m for m in recent()["matches"] if digest(m) == entry["version"])
        ids = entry["teamIds"]
        own = ids.index(team)
        scores = [t["score"] for t in row["teams"]]
        for p in row["teams"][own]["players"]:
            if p["id"] and p["name"] and None not in (p["kills"], p["deaths"]):
                players.append((str(p["id"]), p["name"], p["kills"], p["deaths"]))
        won = scores[own] > scores[1 - own] if None not in scores and scores[0] != scores[1] else None
        return ids, won, games, players
    from analytics.components import Planner

    from .history import directory

    idx = directory()
    if idx.rev != entry["version"] or sid not in idx.events:
        raise ValueError
    ids = [t["id"] for t in idx.record(sid)["teams"]]
    tid = idx.resolve(team)
    data = Planner(idx).materialize(sid, ["results", "players", "economy"])
    if set(data["anomalies"]) & {"gap", "malformed", "out_of_order"}:
        raise ValueError
    roster = idx.roster(sid)
    for g in idx.games[sid]:
        gid = g["game_id"]
        result = data["results"]["maps"].get(gid, {})
        if gid not in entry["games"] or not result.get("verified"):
            continue
        first = g["team1_side" if tid == g["team1_id"] else "team2_side"]
        rounds = [(n, w == tid, regular_side(first, n)) for n, w, _ in result["rounds"]]
        active = {
            p["player_id"]: p["player_name"]
            for p in roster
            if p["game_id"] == gid and p["team_id"] == tid and p["participation_status"] == "active"
        }
        for pid, values in data["players"].get(gid, {}).items():
            if pid in active:
                players.append((pid, active[pid], *values))
        loads = {}
        for key, event, rows in data["economy"]:
            if key[4] == gid and event == "round-ended-freezetime":
                values = {pid: value for pid, _, value in rows if pid in active and value is not None}
                if len(values) == 5:
                    loads[key[5]] = sum(values.values())
        games.append(
            (g["map"], result["winner"] == tid, rounds, [loads[n] for n, _, _ in rounds if n in loads])
        )
    series = data["results"].get("winner")
    return (
        ids,
        series == tid if series in ids and len(games) == len(idx.all_games[sid]) else None,
        games,
        players,
    )


def summarize(team, selected, vct, opponent=None):
    wins = Counter()
    totals = Counter()
    by_map = defaultdict(list)
    people = {}
    evidence = []
    meetings = []

    def add(key, won):
        if won is not None:
            totals[key] += 1
            wins[key] += int(won)

    for m in selected:
        row = {k: m.get(k) for k in ("id", "date", "source", "version", "event", "names", "evidence")}
        row.update(maps=[], result="Insufficient Data")
        evidence.append(row)
        if (
            set(m["coverage"].get("conflicts", [])) & {"score", "map_scores"}
            or m["coverage"]["features"].get("results") == "Conflicting"
        ):
            row["result"] = "Conflicting Evidence"
            continue
        try:
            ids, series, games, players = project(m, team, vct)
        except (ValueError, StopIteration, KeyError, OSError):
            continue
        add("Series", series)
        if series is not None:
            row["result"] = "Win" if series else "Loss"
            if opponent in ids:
                meetings.append(row)
        for name, won, rounds, loads in games:
            add("Maps", won)
            by_map[name].append(won)
            for _, w, side in rounds:
                add("Rounds", w)
                if side:
                    add(side, w)
            totals["Loadout"] += len(loads)
            wins["Loadout"] += sum(loads)
            row["maps"].append(
                {"name": name, "won": won, "rounds": rate(sum(r[1] for r in rounds), len(rounds))}
            )
        for pid, name, k, d in players:
            p = people.setdefault(pid, {"name": name, "kills": 0, "deaths": 0, "units": 0})
            p["kills"] += k
            p["deaths"] += d
            p["units"] += 1
    for p in people.values():
        p["kd"] = round(p["kills"] / p["deaths"], 2) if p["deaths"] else None
    return {
        "team": team,
        "rates": {k: rate(wins[k], totals[k]) for k in RATES},
        "maps": {name: rate(sum(rows), len(rows)) for name, rows in by_map.items()},
        "players": list(people.values()),
        "evidence": evidence,
        "meetings": meetings,
        "loadout": {
            "credits": wins["Loadout"],
            "rounds": totals["Loadout"],
            "mean": round(wins["Loadout"] / totals["Loadout"]) if totals["Loadout"] else None,
        },
    }


@router.get("/analysis/{sid}/overview")
def dashboard(sid: UUID, owner: Owner, module: str | None = None):
    scope = load_scope(sid, owner)["snapshot"]
    req = scope["request"]
    module = module or req["modules"][0]
    if module not in req["modules"]:
        raise HTTPException(422)
    ids = req["teams"]
    ref = {}
    if any(t.startswith("vct:") for t in ids):
        from .cache import permitted

        if not permitted():
            raise HTTPException(403)
        snapshot, _ = sample()
        if snapshot:
            ref = {"vct-" + r["id"]: {**r, "version": snapshot["revision"]} for r in snapshot["payload"]}
    teams = []
    for i, team in enumerate(ids):
        selected = scope["teams"][team]["modules"][module]["selected"]
        teams.append(summarize(team, selected, ref, ids[1 - i] if len(ids) == 2 else None))
    return {"id": str(sid), "module": module, "teams": teams, "algorithm": "scouting-1"}
