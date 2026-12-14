"""Measure actual per-map capabilities from verified historical observations."""

from fastapi import HTTPException
from psycopg.types.json import Jsonb

from backend.auth import transaction
from backend.fusion import digest, instant, norm, resolve
from backend.history import directory
from backend.scopes import StopSearch, describe, within

from .components import Planner
from .store import SourceError, active_budget, lock


def historical(q, team):
    idx = directory()
    try:
        tid = idx.resolve(team)
    except ValueError:
        raise HTTPException(404, "Unknown or ambiguous team") from None
    rows = []
    roles = {}
    if q.role:
        from backend.providers import Assets, Unavailable

        try:
            roles = {
                norm(a["displayName"]): norm((a.get("role") or {}).get("displayName", ""))
                for a in Assets().catalog()["agents"]
            }
        except Unavailable:
            raise HTTPException(409, "Agent role catalog unavailable") from None
    for sid in idx.candidates(tid):
        r = idx.record(sid)
        row = {
            "id": sid,
            "source": "GRID Starter",
            "historical": True,
            "version": idx.rev,
            "start": instant(r["start"]),
            "event": r["event"],
            "names": [t["name"] for t in r["teams"]],
            "mapNames": [g["map"] for g in idx.games[sid]],
        }
        if not within(q, row):
            continue
        games = []
        for game in idx.games[sid]:
            gid = game["game_id"]
            if (
                q.game
                and q.game != gid
                or q.patch
                and game["patch"] != q.patch
                or q.map_name
                and norm(q.map_name) != norm(game["map"])
            ):
                continue
            if (
                q.side
                and game["team1_side" if game["team1_id"] == tid else "team2_side"]
                != {"attack": "attacker", "defense": "defender"}[q.side]
            ):
                continue
            if q.composition:
                agents = {
                    norm(p["character_name"])
                    for p in idx.roster(sid)
                    if p["team_id"] == tid
                    and p["game_id"] == gid
                    and p["participation_status"] == "active"
                    and p["character_name"]
                }
                if not {norm(x) for x in q.composition.split(",")} <= agents:
                    continue
            if (q.player or q.agent or q.role) and not any(
                p["team_id"] == tid
                and p["game_id"] == gid
                and p["participation_status"] == "active"
                and (
                    not q.player
                    or q.player == p["player_id"]
                    or norm(q.player) == norm(p["player_name"])
                )
                and (not q.role or roles.get(norm(p["character_name"] or "")) == norm(q.role))
                and (not q.agent or norm(q.agent) == norm(p["character_name"]))
                for p in idx.roster(sid)
            ):
                continue
            games.append(gid)
        if games:
            rows.append(
                {
                    **row,
                    "games": games,
                    "full": not any(
                        (
                            q.game,
                            q.map_name,
                            q.player,
                            q.agent,
                            q.patch,
                            q.role,
                            q.side,
                            q.ability,
                            q.equipment,
                            q.composition,
                        )
                    ),
                    **(
                        {"observations": [tid, q.ability, q.equipment, q.player, q.agent, q.role, roles]}
                        if q.ability or q.equipment
                        else {}
                    ),
                }
            )
    return sorted(rows, key=lambda r: (r["start"], r["id"]), reverse=True)


def complete(good, total):
    return "Available" if total and good == total else "Partial" if good else "Missing"


def map_features(game, data, roster):
    result = data["results"]["maps"].get(game, {})
    rounds = {x[0] for x in result.get("rounds", [])}
    valid = result.get("verified")
    players = {
        p["player_id"] for p in roster if p["game_id"] == game and p["participation_status"] == "active"
    }
    positions = [(k, pts) for k, pts in data["positions"] if k[4] == game]
    observed = {k[5] for k, pts in positions if len({p[0] for p in pts}) == 10}
    kills = [k for k in data["kills"] if k["key"][4] == game]
    economy = {
        k[5]
        for k, event, records in data["economy"]
        if k[4] == game
        and event == "round-ended-freezetime"
        and len({p[0] for p in records if p[1] is not None and p[2] is not None}) == 10
    }
    utility = [row for row in data["utility"] if row[0][4] == game]
    inv = {p["id"] for k in kills for p in k["after"] if p.get("inventory")}
    snapshots = sum(
        len(k["after"]) == 10 and all(p.get("position") is not None for p in k["after"]) for k in kills
    )
    metrics = {
        "results": "Available" if valid else "Conflicting",
        "rounds": "Available" if valid and rounds else "Partial",
        "agents": complete(
            len(
                {
                    p["player_id"]
                    for p in roster
                    if p["game_id"] == game and p["character_name"] and p["player_id"] in players
                }
            ),
            10,
        ),
        "players": complete(len(players & data["players"].get(game, {}).keys()), 10),
        "positions": complete(len(rounds & observed), len(rounds)),
        "kills": "Available" if kills else "Unknown",
        "snapshots": complete(snapshots, len(kills)),
        "economy": complete(len(rounds & economy), len(rounds)),
        "utility": "Available" if utility else "Unknown",
        "supplement": complete(sum(x[3] is not None for x in utility), len(utility)),
        "inventory": complete(len(inv), 10),
    }
    if not valid or set(data["anomalies"]) & {"gap", "malformed", "out_of_order"}:
        metrics = {k: "Partial" if v == "Available" else v for k, v in metrics.items()}
    return metrics


def inspect_match(row, budget, cached):
    idx = directory()
    sid = row["id"]
    if idx.rev != row["version"]:
        raise StopSearch("Source changed")
    if sid not in idx.events:
        if row.get("observations"):
            return {"filterMiss": True}
        return describe({"results": "Available", "kills": "Missing"}, "Partial")
    from analytics.feeds import FILE

    stamp = FILE.stat().st_mtime_ns if FILE.exists() else None
    key = digest(["coverage-1", row, idx.version(sid), stamp])
    with lock(idx.store.root / "metadata" / (key + ".probe")):
        with transaction() as db:
            hit = db.execute(
                "SELECT record FROM private.coverage_records WHERE key=%s", (key,)
            ).fetchone()
        if hit or cached:
            return hit["record"] if hit else None
        budget.check()
        token = active_budget.set(budget)
        try:
            evidence = resolve(idx, sid)
            data = Planner(idx).materialize(sid)
        except (OSError, SourceError):
            raise StopSearch("Source unavailable") from None
        finally:
            active_budget.reset(token)
        games = row["games"]
        if row.get("observations"):
            team, ability, equipment, player, agent, role, roles = row["observations"]

            def matches(gid):
                ids = {
                    p["player_id"]
                    for p in idx.roster(sid)
                    if p["team_id"] == team
                    and p["game_id"] == gid
                    and p["participation_status"] == "active"
                    and (
                        not player or player == p["player_id"] or norm(player) == norm(p["player_name"])
                    )
                    and (not role or roles.get(norm(p["character_name"] or "")) == norm(role))
                    and (not agent or norm(agent) == norm(p["character_name"] or ""))
                }
                if ability and not any(
                    k[4] == gid
                    and actor in ids
                    and norm(ability) == norm(name or (ref or {}).get("ability") or "")
                    for k, actor, name, ref in data["utility"]
                ):
                    return False
                return not equipment or any(
                    norm(equipment) == norm(item.get("name") or "")
                    for kill in data["kills"]
                    if kill["key"][4] == gid
                    for p in kill["after"]
                    if p["id"] in ids
                    for item in (p.get("inventory") or {}).values()
                )

            games = [gid for gid in games if matches(gid)]
        maps = {gid: map_features(gid, data, idx.roster(sid)) for gid in games}
        if not maps:
            with transaction() as db:
                db.execute(
                    "INSERT INTO private.coverage_records(key,record) VALUES (%s,%s) ON CONFLICT DO NOTHING",
                    (key, Jsonb({"filterMiss": True})),
                )
            return {"filterMiss": True}
        features = {}
        for feature in next(iter(maps.values())):
            states = {m[feature] for m in maps.values()}
            features[feature] = (
                next(iter(states))
                if len(states) == 1
                else "Conflicting"
                if "Conflicting" in states
                else "Partial"
            )
        if row["full"] and len(idx.all_games[sid]) != len(idx.games[sid]):
            features = {k: "Partial" if v == "Available" else v for k, v in features.items()}
        if set(evidence["conflicts"]) & {"score", "map_scores"}:
            features.update(results="Conflicting", rounds="Conflicting")
        if "patch" in evidence["conflicts"]:
            features["patch"] = "Conflicting"
        if sid not in idx.supplements:
            features["supplement"] = "Missing"
        record = {
            **describe(
                features,
                "Complete" if all(m["results"] == "Available" for m in maps.values()) else "Partial",
                "Local only",
            ),
            "maps": maps,
            **({"filteredGames": games} if row.get("observations") else {}),
            "evidenceVersion": evidence["version"],
            "algorithm": data["algorithm"],
            "sourceVersion": idx.rev,
            "result": "/api/v1/matches/" + sid,
            "conflicts": list(evidence["conflicts"]),
        }
        if evidence.get("referenceStatus") == "Unavailable":
            return {**record, "referenceStatus": "Unavailable"}
        with transaction() as db:
            db.execute(
                "INSERT INTO private.coverage_records(key,record) VALUES (%s,%s) ON CONFLICT DO NOTHING",
                (key, Jsonb(record)),
            )
        return record
