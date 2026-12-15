"""Private support screen for the five-series, exact-lineup contrast. Offline by default."""

import argparse
import time
from collections import Counter, defaultdict
from statistics import median

import orjson
import psutil

from analytics.components import Planner, dependencies, read_chunk, write_chunk
from analytics.store import Store, active_budget, lock, read, save
from analytics.stream import initial, lines, normalize, position
from backend.config import require_starter
from backend.fusion import digest
from backend.scopes import Budget
from benchmarks.feasibility import PIN, Index, Offline

METHOD = "5G-support-v1"


def inventory(idx):
    pools = defaultdict(set)
    valid = {}
    for sid, games in idx.games.items():
        if not games or sid not in idx.events:
            continue
        roster = idx.roster(sid)
        for g in games:
            people = [
                r
                for r in roster
                if r["game_id"] == g["game_id"] and r["participation_status"] == "active"
            ]
            teams = [g["team1_id"], g["team2_id"]]
            if (
                len(set(teams)) != 2
                or not g["patch"]
                or not g["map"]
                or len(people) != 10
                or len({p["player_id"] for p in people}) != 10
                or any(not p["character_name"] or not p["player_id"] for p in people)
                or any(sum(p["team_id"] == t for p in people) != 5 for t in teams)
            ):
                continue
            valid.setdefault(sid, {})[g["game_id"]] = g, people
            for team in teams:
                lineup = tuple(
                    sorted((r["player_id"], r["character_name"]) for r in people if r["team_id"] == team)
                )
                pools[team, g["map"], g["patch"], lineup].add(sid)
    candidates = set().union(*(s for s in pools.values() if len(s) >= 5))
    return valid, candidates, sum(len(s) >= 5 for s in pools.values())


def scan(idx, sid, games, planner, stats, *, spatial_only=False):
    # A supplement frame is always a caster sample, never landing or pre-decision proof.
    old = None if spatial_only else read_chunk(planner.path(sid, "utility", dependencies(idx, sid)))
    if spatial_only:
        linked, extra = set(), None
    elif old and old["meta"].get("supplement") == idx.supplements.get(sid, {}).get("sha"):
        linked = {(base[4], base[6], actor) for base, actor, _, ref in old["data"] if ref}
        extra = old["meta"]["extra_casts"]
        stats["utilityHits"] += 1
    else:
        from analytics.stream import supplemental

        supp, extra = supplemental(idx, sid)
        linked = {k for k, v in supp.items() if v}
        stats["supplementPasses"] += int(extra is not None)
    output = {}
    a = initial()
    a["frameHashes"] = {}
    stats["eventPasses"] += 1
    stats["eventBytes"] += idx.events[sid]["size"]
    with lines(idx, idx.events[sid]) as stream:
        for n, line in enumerate(stream):
            if n % 256 == 0:
                active_budget.get().check()
            row = orjson.loads(line)
            if row.get("seriesId") != sid:
                raise ValueError("Mismatched series")
            for _, ms, e in normalize(a, row):
                state = e.get("seriesState") or {}
                g = (state.get("games") or [{}])[-1]
                gid = g.get("id")
                if gid not in games or state.get("valid") is False:
                    continue
                game, _people = games[gid]
                if a["session"] != int(game["session"]):
                    continue
                if a["map"] != gid:
                    a.update(map=gid, round=None)
                for seg in g.get("segments") or []:
                    if seg["type"] == "round":
                        a["round"] = seg["sequenceNumber"]
                num = a["round"]
                if not num:
                    continue
                block = output.setdefault(gid, {"rounds": {}, "patch": set()})
                patch = (g.get("titleVersion") or {}).get("name")
                if patch:
                    block["patch"].add(patch)
                r = block["rounds"].setdefault(
                    str(num),
                    {
                        "start": [],
                        "freeze": [],
                        "end": [],
                        "casts": [],
                        "plants": [],
                        "items": [],
                        "counts": Counter(),
                    },
                )
                counts = r["counts"]
                kind = e["type"]
                teams = g.get("teams") or []
                players = {p["id"]: p for t in teams for p in t.get("players") or []}
                actor = (e.get("actor") or {}).get("id")
                xy = position(players.get(actor, {}).get("position"))
                counts["events"] += 1
                counts["purchases"] += int(kind == "player-purchased-item")
                counts["sales"] += int(kind == "player-sold-item")
                counts["positions"] += sum(
                    position(p.get("position")) is not None for p in players.values()
                )
                counts["z"] += sum("z" in (p.get("position") or {}) for p in players.values())
                if kind == "game-started-round":
                    r["start"].append(ms)
                    for t in teams:
                        pts = [position(p.get("position")) for p in t.get("players") or []]
                        if len(pts) == 5 and all(pts) and t.get("side") in ("attacker", "defender"):
                            r.setdefault("spawns", []).append(
                                [t["side"], [median(x) for x in zip(*pts)]]
                            )
                if kind == "round-ended-freezetime":
                    r["freeze"].append([ms, {t["id"]: t.get("side") for t in teams}])
                    if e.get("includesFullState") is True:
                        for p in players.values():
                            for it in (p.get("inventory") or {}).get("items") or []:
                                if not it.get("deleted") and it.get("quantity") != 0:
                                    r["items"].append(it.get("name"))
                            counts["chargeSnapshots"] += sum(
                                type(v.get("charges")) is int and type(v.get("ready")) is bool
                                for v in p.get("abilities") or []
                            )
                if kind == "team-won-round":
                    r["end"].append([ms, actor])
                if kind == "player-completed-plantBomb" and xy:
                    r["plants"].append(xy)
                if spatial_only:
                    continue
                if kind == "player-used-ability":
                    target = (e.get("target") or {}).get("state") or {}
                    counts["explicitLandingFields"] += int("landingPosition" in target)
                    counts["explicitSiteFields"] += int("site" in target or "site" in g)
                    r["casts"].append(
                        [actor, target.get("name"), ms, xy is not None, (gid, e["id"], actor) in linked]
                    )
    for b in output.values():
        b["patch"] = sorted(b["patch"])
    return {"data": output, "meta": {"anomalies": a["anomalies"], "extra": extra}}


def expand(idx, valid, ids):
    # Freeze three complete repeated lineups before reading outcomes. No replenishment
    # based on observed wins. An interrupted transfer resumes the same private plan.
    path = idx.store.root / "checkpoints" / (digest([PIN, METHOD, "50"]) + ".cursor")
    with lock(path):
        saved = read(path, {})
        if not saved:
            groups = defaultdict(set)
            for sid, maps in valid.items():
                for g, people in maps.values():
                    for j in (1, 2):
                        lineup = tuple(
                            sorted(
                                (p["player_id"], p["character_name"])
                                for p in people
                                if p["team_id"] == g[f"team{j}_id"]
                            )
                        )
                        groups[g["patch"], g["map"], lineup].add(sid)
            added = set()
            for patch, name in [("11.00", "haven"), ("12.04", "haven"), ("12.09", "breeze")]:
                options = [
                    s
                    for (p, m, _), s in groups.items()
                    if (p, m) == (patch, name) and len(s) >= 5 and s - set(ids)
                ]
                added.update(min(options, key=lambda s: (len(s - set(ids)), sorted(s))) - set(ids))
            if len(ids) != 36 or len(added) != 14:
                raise ValueError("Unexpected baseline")
            saved = {"revision": PIN, "initial": ids, "extra": sorted(added)}
            save(path, saved)
        if (
            saved["revision"] != PIN
            or len(saved["extra"]) != 14
            or len(set(saved["initial"] + saved["extra"])) != 50
        ):
            raise ValueError("Unexpected scope")
        return saved["initial"] + saved["extra"]


def run(limit, acquire=False):
    require_starter()
    if limit not in (25, 36, 50):
        raise ValueError("Unsupported evidence batch")
    idx = Index(rev=PIN, store=Offline())
    valid, candidates, pools = inventory(idx)
    pl = Planner(idx)

    def cached(s):
        return pl.path(s, "utility", dependencies(idx, s)).exists()

    ids = sorted(
        (s for s in valid if idx.store.path(idx.events[s]).exists()),
        key=lambda s: (not cached(s), s not in candidates, s),
    )[:limit]
    plan = idx.store.root / "checkpoints" / (digest([PIN, METHOD, "50"]) + ".cursor")
    if plan.exists():
        ids = expand(idx, valid, ids)[:limit]
    if acquire:
        if limit != 50:
            raise ValueError("Only the frozen 50-series campaign is authorized")
        ids = expand(idx, valid, ids)
        if any(s not in candidates for s in ids[36:]):
            raise ValueError("Unqualified expansion")
        idx.store = Store()
    if len(ids) != limit or any(s not in valid for s in ids):
        raise ValueError("Missing eligible campaign members")
    stats = Counter()
    series = {}
    for i in range(0, len(ids), 12):
        b = Budget(6, lambda: False)
        b.cap.update(
            cpuSeconds=120,
            elapsedSeconds=300,
            storageBytes=96 * 2**20,
            downloadBytes=24 * 2**20 if acquire and i >= 36 else 0,
        )
        token = active_budget.set(b)
        try:
            for sid in ids[i : i + 12]:
                require_starter()
                key = digest([PIN, METHOD, idx.version(sid), valid[sid]])
                path = pl.path(sid, "phase5-support", key)
                with lock(path.with_suffix(".batch")):
                    part = read_chunk(path)
                    if part is None:
                        part = scan(idx, sid, valid[sid], pl, stats)
                        write_chunk(idx.store, path, part)
                    else:
                        stats["partitionHits"] += 1
                    series[sid] = part
                    stats["partitionBytes"] += path.stat().st_size
                    b.check()
        finally:
            active_budget.reset(token)
    stats.update(idx.store.stats)
    return (
        series,
        valid,
        stats,
        {
            "index": len(idx.series),
            "eligible": len(valid),
            "pools": pools,
            "candidates": len(candidates),
            "inspectedCandidates": len(candidates.intersection(ids)),
        },
    )


def summarize(series, valid):
    c = Counter()
    groups = defaultdict(set)
    items = Counter()
    strata = defaultdict(Counter)
    anchors = defaultdict(list)
    for sid, part in series.items():
        c["extraSupplementRows"] += part["meta"]["extra"] or 0
        c.update(part["meta"]["anomalies"])
        for gid, block in part["data"].items():
            game, people = valid[sid][gid]
            roster = {p["player_id"]: (p["team_id"], p["character_name"]) for p in people}
            name, patch = game["map"], game["patch"]
            c["games"] += 1
            if block["patch"] != [patch]:
                c["unconfirmedPatch"] += 1
                continue
            groups["maps"].add(name)
            groups["patches"].add(patch)
            groups["mapPatches"].add((name, patch))
            for r in block["rounds"].values():
                c["rounds"] += 1
                if any(len(r[k]) != 1 for k in ("start", "freeze", "end")):
                    c["boundaryGaps"] += 1
                    continue
                freeze, sides = r["freeze"][0]
                end, winner = r["end"][0]
                if not r["start"][0] <= freeze < end or winner not in sides:
                    c["invalidClockOrWinner"] += 1
                    continue
                c["completeRounds"] += 1
                c.update(r["counts"])
                items.update((patch, item) for item in r["items"])
                c["plants"] += len(r["plants"])
                anchors[name, patch].append((sid, r.get("spawns", []), r["plants"]))
                seen = set()
                for actor, ability, ms, xy, linked in r["casts"]:
                    c["casts"] += 1
                    c["casterXY"] += xy
                    c["linkedSupplement"] += linked
                    if actor not in roster or not ability:
                        c["unknownIdentity"] += 1
                        continue
                    team, agent = roster[actor]
                    side = sides.get(team)
                    if side not in ("attacker", "defender"):
                        c["unknownSide"] += 1
                        continue
                    if not freeze <= ms < end:
                        c["outsideLiveWindow"] += 1
                        continue
                    groups["teams"].add(team)
                    groups["agents"].add(agent)
                    groups["abilities"].add((agent, ability))
                    groups["opponents"].update(t for t in sides if t != team)
                    c[side] += 1
                    scope = (
                        team,
                        name,
                        patch,
                        side,
                        agent,
                        ability,
                        tuple(sorted((p, a) for p, (t, a) in roster.items() if t == team)),
                    )
                    if scope in seen:
                        continue
                    seen.add(scope)
                    strata[scope][sid] += 1
                    c["castTeamAbilityRounds"] += 1
                    c["wonCastTeamAbilityRounds"] += int(team == winner)
    c.update({k: len(v) for k, v in groups.items()})
    c["strata"] = len(strata)
    c["fiveSeriesStrata"] = sum(len(v) >= 5 for v in strata.values())
    c["fiveSeriesAndTwentyRounds"] = sum(len(v) >= 5 and sum(v.values()) >= 20 for v in strata.values())
    c["maxSeries"] = max(map(len, strata.values()), default=0)
    c["liveCasts"] = c["attacker"] + c["defender"]
    # Bounds only. Cross-checking freeze-end snapshots, event positions or price
    # intervals cannot establish an exhaustive buy ledger or a verified floor.
    # Stop before sampling either arm if these required inputs are absent.
    if not (c["purchases"] or c["sales"] or c["explicitSiteFields"]):
        c["excludedBeforeMatching"] = c["liveCasts"]
    return dict(c), anchors, items


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("limit", type=int)
    parser.add_argument("--acquire", action="store_true")
    args = parser.parse_args()
    start = time.perf_counter(), time.process_time()
    series, valid, stats, sizing = run(args.limit, args.acquire)
    counts, anchors, items = summarize(series, valid)
    print(len(series), sizing, stats, counts, sorted({str(n) for p, n in items}))
    print(
        "wall, cpu, working set",
        time.perf_counter() - start[0],
        time.process_time() - start[1],
        psutil.Process().memory_info().rss,
    )
