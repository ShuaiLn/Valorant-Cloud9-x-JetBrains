"""Retrospective game events. Positive deltas retain their own source action."""

from collections import Counter, defaultdict

import orjson

from .frames import change
from .stream import KILLS

VERSION = "facts-1"
OBJECTIVE = {
    "pickupBomb": "Pickup",
    "dropBomb": "Drop",
    "transferBomb": "Transfer",
    "beginPlantBomb": "Plant start",
    "stopPlantBomb": "Plant stop",
    "cancelPlantBomb": "Plant cancelled",
    "plantBomb": "Planted",
    "beginDefuseBomb": "Defuse start",
    "reachDefuseBombCheckpoint": "Defuse checkpoint",
    "stopDefuseBomb": "Defuse stop",
    "cancelDefuseBomb": "Defuse cancelled",
    "defuseBomb": "Defused",
    "explodeBomb": "Detonated",
}
TERMINAL = {"Defused", "Detonated"}


def positive(n):
    return n if type(n) is int and n > 0 else None


def capture(a, base, e):
    kind = e["type"]
    actor = e.get("actor") or {}
    target = e.get("target") or {}
    game = (actor.get("stateDelta") or {}).get("game") or {}
    victim = (target.get("stateDelta") or {}).get("game") or {}
    _, _, _, _, gid, number, eid = base
    ledger = a["facts"].setdefault(gid, {}).setdefault(str(number), {})
    if not (
        kind in KILLS
        or "damaged" in kind
        or "assist" in kind.lower()
        or "Bomb" in kind
        or "heal" in kind.lower()
        or kind in ("team-won-round", "player-used-ability")
    ):
        return
    item_totals = game.get("weaponKills") or {}
    items = [k for k, v in item_totals.items() if positive(v)] if isinstance(item_totals, dict) else []
    sources = game.get("damageDealtSources") or []
    amounts = [s for s in sources if isinstance(s, dict) and positive(s.get("damageAmount"))]
    source = None
    amount = positive(victim.get("damageTaken"))
    if len(amounts) == 1 and amount == amounts[0]["damageAmount"]:
        raw = amounts[0].get("source")
        if isinstance(raw, dict):
            source = raw.get("name")
        elif isinstance(raw, str):
            source = raw
    label = kind.removeprefix("player-completed-")
    ledger[eid] = {
        "actor": actor.get("id"),
        "target": target.get("id"),
        "action": kind,
        "damage": amount if "damaged" in kind else None,
        "source": source if "damaged" in kind else None,
        "item": items[0] if len(items) == 1 and kind in KILLS else None,
        "recovery": positive(victim.get("currentHealth")) if "heal" in kind.lower() else None,
        "ability": (target.get("state") or {}).get("name") if kind == "player-used-ability" else None,
        "objective": OBJECTIVE.get(label, "Unclassified objective") if "Bomb" in kind else None,
    }


def objective(rows):
    terminal = None
    planted = None
    attempt = 0
    carrier = None
    result = []
    conflict = False
    for row in rows:
        action = row.get("objective")
        if not action:
            continue
        tick = int(row["tickNs"])
        who = row.get("actor")
        if action == "Pickup":
            if carrier and who != carrier:
                conflict = True
            carrier = who
        if action == "Drop":
            if carrier and carrier != who:
                conflict = True
            carrier = None
        if action == "Transfer":
            carrier = row.get("recipient")
        if action == "Planted":
            if planted is not None or terminal:
                conflict = True
            planted = tick
            carrier = None
        if action == "Defuse start":
            attempt += 1
        if action in TERMINAL:
            if terminal:
                conflict = True
            terminal = action
        if row.get("break") in ("Clock reversal", "Sequence gap", "Invalid input"):
            conflict = True
        result.append(
            {
                **row,
                "attempt": (attempt or None) if action.startswith("Defuse") else None,
                "elapsedAfterPlantMs": (tick - planted) / 1e6
                if planted is not None and tick >= planted
                else None,
                "site": row.get("site"),
                "ground": row.get("ground"),
                "carrierObserved": who if action == "Pickup" else None,
                "progress": row.get("progress"),
                "defuseEngagement": action == "Defuse start" and planted is not None,
            }
        )
    if conflict:
        for row in result:
            row.update(elapsedAfterPlantMs=None, defuseEngagement=None)
    return {
        "rows": result,
        "conflict": conflict,
        "terminal": terminal if not conflict else None,
        "plantTickNs": str(planted) if planted is not None and not conflict else None,
        "retake": None,
        "recall": None,
    }


def values(state, pid, frames, at):
    lane = state.get(pid, {})
    result = {}
    for k in ("currentHealth", "currentArmor", "alive", "team"):
        if k in lane:
            value, i = lane[k]
            tick = frames[i][1]
            if 0 <= at - tick <= 3_000_000_000:
                result[k] = {"value": value, "eventId": frames[i][4], "offsetMs": (tick - at) / 1e6}
    return result


def counts(state):
    if len(state) != 10 or any(l.get("alive", [None])[0] is None for l in state.values()):
        return {}
    teams = Counter(v["team"][0] for v in state.values())
    if sorted(teams.values()) != [5, 5]:
        return {}
    return {
        team: [pid for pid, l in state.items() if l["team"][0] == team and l["alive"][0] is True]
        for team in teams
    }


def reduce_round(frames, facts):
    state = {}
    lives = {}
    rows = []
    chains = defaultdict(list)
    clutches = []
    winner = None
    segment = 0
    invalid = False
    for i, f in enumerate(frames):
        _, tick, seq, ordinal, eid, raw, quantum, kind, full, cut, pause, _, encoded = f
        if cut or pause:
            segment += 1
            state.clear()
            lives.clear()
            if cut in ("Clock reversal", "Sequence gap", "Invalid input"):
                invalid = True
        action = facts.get(eid, {})
        pid = action.get("target")
        before = values(state, pid, frames, tick)
        old = counts(state)
        errors = change(state, lives, orjson.loads(encoded), i, full)
        if errors["conflicts"]:
            invalid = True
        current = counts(state)
        for team, alive in current.items():
            enemies = sum(len(v) for t, v in current.items() if t != team)
            if len(old.get(team, ())) > 1 and len(alive) == 1 and enemies > 0:
                clutches.append(
                    {
                        "team": team,
                        "player": alive[0],
                        "opponents": enemies,
                        "eventId": eid,
                        "segment": segment,
                        "won": None,
                        "censored": True,
                    }
                )
            for clutch in clutches:
                if clutch["team"] == team and len(alive) > 1:
                    clutch["revival"] = True
        if not action:
            continue
        if kind == "team-won-round":
            winner = action["actor"]
            continue
        if kind == "player-used-ability":
            continue
        after = values(state, pid, frames, tick)
        actor = action["actor"]
        a_team = state.get(actor, {}).get("team", [None])[0]
        t_team = state.get(pid, {}).get("team", [None])[0]
        opposed = bool(a_team and t_team and a_team != t_team)
        role = (
            "Spike"
            if action["objective"]
            else "Elimination"
            if kind in KILLS
            else "Damage"
            if "damaged" in kind
            else "Assist"
            if "assist" in kind.lower()
            else "Recovery"
        )
        row = {
            **action,
            "role": role,
            "time": raw,
            "tickNs": str(tick),
            "precisionNs": quantum,
            "eventId": eid,
            "actorTeam": a_team,
            "targetTeam": t_team,
            "opposing": opposed,
            "sequence": seq,
            "ordinal": ordinal,
            "segment": segment,
            "break": cut,
            "before": before,
            "after": after,
            "tradeOf": [],
        }
        rows.append(row)
        if role == "Elimination" and opposed:
            chains[actor, segment].append(row)
            for previous in rows[:-1]:
                delay = tick - int(previous["tickNs"])
                if (
                    previous["role"] == "Elimination"
                    and previous["opposing"]
                    and previous["segment"] == segment
                    and previous["actor"] == pid
                    and previous["targetTeam"] == a_team
                    and previous["target"] != actor
                    and 0 < delay <= 5_000_000_000
                ):
                    row["tradeOf"].append(previous["eventId"])
    for clutch in clutches:
        if not invalid and clutch["segment"] == segment and winner and not clutch.get("revival"):
            clutch.update(won=winner == clutch["team"], censored=False)

    def first(category):
        candidates = [r for r in rows if r["role"] == category and r["opposing"]]
        if (
            not candidates
            or invalid
            or (len(candidates) > 1 and candidates[0]["tickNs"] == candidates[1]["tickNs"])
        ):
            return None
        return candidates[0]["eventId"]

    groups = [
        {"player": pid, "victims": [r["target"] for r in group], "events": [r["eventId"] for r in group]}
        for (pid, _), group in chains.items()
        if len(group) > 1
    ]
    spike = objective(rows)
    if invalid:
        spike.update(conflict=True, terminal=None, plantTickNs=None)
        for r in rows:
            r["tradeOf"] = []
        for r in spike["rows"]:
            r.update(elapsedAfterPlantMs=None, defuseEngagement=None)
    return {
        "combat": [r for r in rows if r["role"] != "Spike"],
        "spike": spike,
        "opening": first("Elimination"),
        "firstContact": first("Damage"),
        "clutches": clutches,
        "multi": groups if not invalid else [],
        "conflict": invalid,
        "winner": winner,
    }
