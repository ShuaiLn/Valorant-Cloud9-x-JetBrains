"""Historical round-level comparisons, with separate observation classes."""

from collections import Counter, defaultdict
from math import floor
from statistics import median

import orjson

from .stream import position

VERSION = "kit-1"
ITEM_ACTIONS = {
    "player-pickedUp-item": "Pickup",
    "player-dropped-item": "Drop",
    "player-purchased-item": "Purchase",
    "player-sold-item": "Sale",
    "player-transferred-item": "Transfer",
    "player-equipped-item": "Selection",
}


def collect(a, event_key, event):
    _, _, _, _, game, n, eid = event_key
    actions = a["gear"].setdefault(game, {}).setdefault(str(n), {})
    if event["type"] not in ITEM_ACTIONS:
        return
    actor = event.get("actor") or {}
    target = event.get("target") or {}
    value = (target.get("state") or {}).get("name")
    delta = ((actor.get("stateDelta") or {}).get("game") or {}).get("inventory") or {}
    if not value and isinstance(delta, dict):
        options = {
            i["name"]
            for i in delta.get("items") or []
            if i.get("id") == target.get("id") and i.get("name")
        }
        value = next(iter(options)) if len(options) == 1 else None
    actions[eid] = {
        "kind": ITEM_ACTIONS[event["type"]],
        "item": value,
        "actor": actor.get("id"),
        "instance": target.get("id"),
        "recipient": None,
    }


def context(idx, sid, gid):
    return {
        p["player_id"]: p
        for p in idx.roster(sid)
        if p["game_id"] == gid and p["participation_status"] == "active"
    }


def base(row, n, pid, roster, players, start, plant, winner):
    person = roster.get(pid, {})
    side, p = players.get(pid, (None, {}))
    elapsed = (row[1] - start) / 1e6 if start is not None else None
    team = person.get("team_id")
    return {
        "eventId": row[4],
        "time": row[5],
        "tickNs": str(row[1]),
        "precisionNs": row[6],
        "roundId": int(n),
        "actor": pid,
        "player": person.get("player_name"),
        "agent": person.get("character_name"),
        "side": side,
        "team": team,
        "won": team == winner if team and winner else None,
        "elapsedMs": elapsed,
        "phase": "Unknown"
        if elapsed is None
        else "Freeze"
        if elapsed < 0
        else "Post-plant"
        if plant is not None and row[1] >= plant
        else "Active",
        "credits": p.get("money"),
        "loadout": p.get("loadoutValue"),
        "position": position(p.get("position")),
        "evidence": "Event state",
        "break": row[9],
    }


def clock(frames, actions):
    starts = [f[1] for f in frames if f[7] == "round-ended-freezetime"]
    uncertain = any(f[9] in ("Clock reversal", "Sequence gap", "Invalid input") or f[10] for f in frames)
    plants = [r[1] for r in frames if r[7] == "player-completed-plantBomb"]
    winner = next((r.get("actor") for r in actions.values() if r["action"] == "team-won-round"), None)
    return (
        starts[0] if len(starts) == 1 and not uncertain else None,
        plants[0] if len(plants) == 1 and not uncertain else None,
        winner,
    )


def project(parts, facts, gear, casts, roster):
    use = []
    items = []
    kit = set()
    observed = set()
    teams = defaultdict(set)
    for pid, p in roster.items():
        teams[p["team_id"]].add(pid)
    grouped = defaultdict(list)
    for row in casts:
        grouped[row[0][-1]].append(row)
    unresolved = 0
    for n, frames in parts.items():
        actions = facts.get(n, {})
        equipment = gear.get(n, {})
        timing = clock(frames, actions)
        for row in frames:
            key = row[4]
            people = orjson.loads(row[-1])
            freq = Counter(p[0] for p in people)
            players = {
                pid: (side, p)
                for pid, team, side, p in people
                if freq[pid] == 1
                and pid in roster
                and team == roster[pid]["team_id"]
                and not p.get("deleted")
            }
            if row[8]:
                for t, ids in teams.items():
                    if len(ids) == 5 and all(
                        isinstance(
                            (players.get(p, (None, {}))[1].get("inventory") or {}).get("items"), list
                        )
                        for p in ids
                    ):
                        observed.add((t, int(n)))
            for pid, (_, p) in players.items():
                if row[8]:
                    for a in p.get("abilities") or []:
                        if a.get("name"):
                            kit.add((pid, a["name"], int(n)))
                for entry in (p.get("inventory") or {}).get("items") or []:
                    qty = entry.get("quantity")
                    if (
                        (entry.get("name") or "").casefold() != "operator"
                        or type(qty) is not int
                        or qty < 1
                        or entry.get("deleted")
                    ):
                        continue
                    items.append(
                        {
                            **base(row, n, pid, roster, players, *timing),
                            "kind": "Possession",
                            "instance": entry.get("id"),
                            "active": None,
                            "durationMs": None,
                            "item": "Operator",
                            "recipient": None,
                        }
                    )
            if key in equipment:
                e = equipment[key]
                unresolved += int(e["item"] is None)
                if (e.get("item") or "").casefold() == "operator":
                    items.append(
                        {
                            **base(row, n, e["actor"], roster, players, *timing),
                            **e,
                            "active": True if e["kind"] == "Selection" else None,
                            "durationMs": None,
                        }
                    )
            action = actions.get(key, {})
            if (action.get("item") or action.get("source") or "").casefold() == "operator":
                items.append(
                    {
                        **base(row, n, action["actor"], roster, players, *timing),
                        "kind": "Use",
                        "item": "Operator",
                        "use": action["action"],
                        "damage": action.get("damage"),
                        "target": action.get("target"),
                        "instance": None,
                        "active": None,
                        "durationMs": None,
                        "recipient": None,
                    }
                )
            if row[7] != "player-used-ability":
                continue
            pid = action.get("actor")
            name = action.get("ability")
            refs = grouped[key]
            unique = len(refs) == 1 and refs[0][1] == pid and refs[0][2] == name
            frame: dict = (refs[0][3] if unique else None) or {}
            matched = bool(frame and frame.get("ability") == name)
            ability = next(
                (
                    r
                    for r in players.get(pid, (None, {}))[1].get("abilities") or []
                    if r.get("name") == name
                ),
                {},
            )
            use.append(
                {
                    **base(row, n, pid, roster, players, *timing),
                    "ability": name,
                    "category": None,
                    "chargeObservation": ability.get("charges"),
                    "readyObservation": ability.get("ready"),
                    "matched": matched,
                    "prior": frame.get("caster") if matched else None,
                    "priorOffsetMs": frame.get("offset_ms") if matched else None,
                    "link": "Matched"
                    if matched
                    else "Conflict"
                    if frame or len(refs) > 1
                    else "Unmatched",
                    "castOrigin": None,
                    "landing": None,
                    "activation": None,
                    "expiry": None,
                    "coincident": [],
                }
            )
    by_round = defaultdict(list)
    for e in use:
        if e["team"] and e["elapsedMs"] is not None:
            by_round[e["team"], e["roundId"]].append(e)
    for group in by_round.values():
        for i, row in enumerate(group):
            for prev in reversed(group[:i]):
                if int(row["tickNs"]) - int(prev["tickNs"]) > 2_000_000_000:
                    break
                if prev["actor"] != row["actor"]:
                    row["coincident"].append(prev["eventId"])
                    prev["coincident"].append(row["eventId"])
    return use, items, kit, observed, unresolved


def sample_grid(rows, field, label, unit=200):
    if unit not in (50, 100, 200, 300, 400, 500):
        raise ValueError("Unsupported cell")
    cells = defaultdict(list)
    for row in rows:
        xy = row.get(field)
        if xy is None:
            continue
        x, y = xy
        cells[floor(x / unit) * unit, floor(y / unit) * unit].append(row)
    total = sum(len(cell) for cell in cells.values())
    return {
        "label": label,
        "unit": unit,
        "sample": total,
        "missing": len(rows) - total,
        "cells": [
            {
                "x": x,
                "y": y,
                "n": len(group),
                "share": len(group) / total,
                "rounds": sorted({r["roundId"] for r in group}),
                "example": group[0]["eventId"],
            }
            for (x, y), group in sorted(cells.items(), key=lambda pair: (-len(pair[1]), pair[0]))
        ],
    }


def uses(rr):
    outcomes = {r["roundId"]: r["won"] for r in rr if r["won"] is not None}
    return {
        "samples": len(rr),
        "rounds": len({r["roundId"] for r in rr}),
        "known": len(outcomes),
        "wins": sum(outcomes.values()),
        "damage": sum(r["damage"] for r in rr if r.get("damage") is not None)
        if any(r.get("damage") is not None for r in rr)
        else None,
        "eliminations": sum(r.get("use") == "player-killed-player" for r in rr),
    }


def utility(rows, kit, unit=200):
    groups = []
    for pid, name in sorted({(r["actor"], r["ability"]) for r in rows if r["actor"] and r["ability"]}):
        rr = [r for r in rows if r["actor"] == pid and r["ability"] == name]
        eligible = {n for p, a, n in kit if p == pid and a == name}
        included = [r for r in rr if r["roundId"] in eligible]
        delays = sorted(r["elapsedMs"] for r in rr if r["elapsedMs"] is not None)
        h = len(delays) // 2
        groups.append(
            {
                "player": rr[0]["player"],
                "agent": rr[0]["agent"],
                "ability": name,
                "team": rr[0]["team"],
                "casts": len(rr),
                "rounds": sorted({r["roundId"] for r in rr}),
                "kitRounds": len(eligible),
                "castsPerKitRound": len(included) / len(eligible) if eligible else None,
                "roundShare": len({r["roundId"] for r in included}) / len(eligible)
                if eligible
                else None,
                "q1Ms": median(delays[:h]) if h else None,
                "medianMs": median(delays) if delays else None,
                "q3Ms": median(delays[-h:]) if h else None,
                "delayCount": len(delays),
                "observedWins": sum(r["won"] is True for r in rr),
                "knownResults": sum(r["won"] is not None for r in rr),
            }
        )
    return {
        "casts": len(rows),
        "matched": sum(r["matched"] for r in rows),
        "grids": [
            sample_grid(rows, "position", "Event-state XY", unit),
            sample_grid(rows, "prior", "Supplement prior frame", unit),
            sample_grid(rows, "landing", "Verified landing", unit),
        ],
        "simultaneousWindowMs": 2000,
        "positions": sum(r["position"] is not None for r in rows),
        "priorFrames": sum(r["prior"] is not None for r in rows),
        "placements": 0,
        "categories": None,
        "groups": groups,
        "effectiveness": None,
        "chargeCoverage": None,
    }


def operator(rows, observed, unit=200):
    teams = []
    for team in sorted({r["team"] for r in rows if r["team"]} | {t for t, n in observed}):
        rr = [r for r in rows if r["team"] == team]
        covered = {n for t, n in observed if t == team}
        possession = {r["roundId"] for r in rr if r["kind"] == "Possession"}
        teams.append(
            {
                "team": team,
                "rounds": sorted(possession),
                "covered": len(covered),
                "eligible": len(covered & possession),
                "share": len(covered & possession) / len(covered) if covered else None,
                "uncovered": len(possession - covered),
            }
        )
    carriers = []
    for pid in sorted({r["actor"] for r in rows if r["actor"]}):
        rr = [r for r in rows if r["actor"] == pid]
        held = [r for r in rr if r["kind"] == "Possession"]
        used = [r for r in rr if r["kind"] == "Use"]
        rounds = {r["roundId"] for r in held}
        outcomes = {r["roundId"]: r["won"] for r in held if r["won"] is not None}
        carriers.append(
            {
                "player": rr[0]["player"],
                "agent": rr[0]["agent"],
                "rounds": sorted(rounds),
                "actions": dict(Counter(r["kind"] for r in rr)),
                "useEvents": len(used),
                "usageOutcomes": uses(used),
                "firstAcquisition": next(
                    (
                        r["eventId"]
                        for r in rr
                        if r["kind"] in ("Purchase", "Pickup") and r.get("eventId")
                    ),
                    None,
                ),
                "sides": dict(Counter(r["side"] or "Unknown" for r in held)),
                "phases": dict(Counter(r["phase"] for r in held)),
                "wins": sum(outcomes.values()),
                "knownResults": len(outcomes),
                "durationMs": None,
                "retention": None,
                "activeIntervals": None,
                "economicExposure": None,
            }
        )
    return {
        "teams": teams,
        "participants": carriers,
        "actions": dict(Counter(r["kind"] for r in rows)),
        "locations": sum(r.get("position") is not None for r in rows),
        "grids": [
            sample_grid(
                [r for r in rows if r["kind"] == label], "position", label + " event-state XY", unit
            )
            for label in ("Possession", "Selection", "Use")
        ],
        "selectionDurationMs": None,
    }
