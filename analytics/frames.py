"""Private native-clock partitions for the shared historical event pass."""

import re
from datetime import UTC, datetime
from decimal import Decimal

import orjson

from .stream import position

VERSION = "native-1"
FIELDS: tuple[str, ...] = (
    "name",
    "character",
    "roles",
    "participationStatus",
    "alive",
    "position",
    "orientation",
    "currentHealth",
    "currentArmor",
    "money",
    "loadoutValue",
    "inventory",
    "abilities",
    "statusEffects",
)
COLLECTIONS = ("inventory", "abilities", "statusEffects")
EPOCH = datetime(1970, 1, 1, tzinfo=UTC)


def native(value):
    match = re.fullmatch(
        r"(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d)(?:\.(\d{1,9}))?(Z|[+-]\d\d:\d\d)", value or ""
    )
    if not match:
        raise ValueError("Unsupported clock precision")
    stamp = datetime.fromisoformat(match[1] + match[3]) - EPOCH
    digits = match[2] or ""
    return (stamp.days * 86400 + stamp.seconds) * 10**9 + int(digits.ljust(9, "0")), 10 ** (
        9 - len(digits)
    )


def capture(a, base, teams, event, raw, game):
    session, _, sequence, ordinal, gid, number, eid = base
    try:
        tick, quantum = native(raw)
    except (ValueError, OverflowError):
        from .stream import note

        note(a, "malformed_clock")
        return
    series = a["frames"].setdefault(gid, {})
    frame = series.setdefault(str(number), [])
    state = []
    for team in teams:
        for player in team.get("players") or []:
            state.append(
                [
                    player.get("id"),
                    team.get("id"),
                    team.get("side"),
                    {k: player[k] for k in (*FIELDS, "deleted") if k in player},
                ]
            )
    previous = a.get("framePrevious")
    boundary = None
    if previous:
        old_session, old_tick, old_seq, old_game, old_number, old_interruption = previous
        if (session, gid, number) != (old_session, old_game, old_number):
            boundary = "New segment"
        elif a.get("interruptions", 0) != old_interruption:
            boundary = "Invalid input"
        elif tick < old_tick:
            boundary = "Clock reversal"
        elif sequence > old_seq + 1:
            boundary = "Sequence gap"
        elif tick - old_tick > 3 * 10**9:
            boundary = "Observation gap"
    a["framePrevious"] = [session, tick, sequence, gid, number, a.get("interruptions", 0)]
    # Keep nested records serialized in the partition until their round is requested.
    frame.append(
        [
            session,
            tick,
            sequence,
            ordinal,
            eid,
            raw,
            quantum,
            event["type"],
            event.get("includesFullState") is True,
            boundary,
            game.get("paused"),
            (game.get("clock") or {}).get("currentSeconds"),
            orjson.dumps(state).decode(),
        ]
    )


def scalar(key, value):
    if key == "position":
        return position(value)
    if key == "alive" and type(value) is not bool:
        return None
    if key in ("currentHealth", "currentArmor", "money", "loadoutValue") and (
        type(value) is not int or value < 0
    ):
        return None
    if key == "character":
        return value.get("name") if isinstance(value, dict) else None
    return value


def update_items(old, changes, stamp):
    if not isinstance(changes, list):
        return None
    result = dict(old or {})
    for item in changes:
        if not isinstance(item, dict) or not isinstance(item.get("id"), str):
            return None
        key = item["id"]
        if item.get("deleted") is True or item.get("quantity") == 0:
            result.pop(key, None)
            continue
        if "quantity" in item and (type(item["quantity"]) is not int or item["quantity"] < 0):
            return None
        row = dict(result.get(key, {}))
        for name in (
            "name",
            "quantity",
            "charges",
            "equipped",
            "stashed",
            "ready",
            "cooldown",
            "duration",
        ):
            if name in item:
                row[name] = [item[name], stamp]
        result[key] = row
    return result


def change(state, life, players, index, full):
    if full:
        state.clear()
    seen = set()
    conflicts = missing = deleted = 0
    for pid, team, side, patch in players:
        if not pid or not team:
            missing += 1
            continue
        if pid in seen:
            conflicts += 1
            state.pop(pid, None)
            continue
        seen.add(pid)
        if patch.get("deleted"):
            deleted += 1
            state.pop(pid, None)
            life.pop(pid, None)
            continue
        lane = state.setdefault(pid, {})
        old_team, old_life, alive = life.get(pid, (team, 0, None))
        if old_team != team:
            lane.clear()
            old_life, alive = 0, None
        if full and "alive" not in patch:
            alive = None
        if "alive" in patch:
            value = scalar("alive", patch["alive"])
            if value is True and alive is not True:
                old_life += 1
                for label in FIELDS[5:]:
                    lane.pop(label, None)
            alive = value
        life[pid] = team, old_life, alive
        lane["team"] = [team, index]
        if side is not None:
            lane["side"] = [side, index]
        lane["life"] = [old_life if alive is True else None, index]
        for key in FIELDS:
            if key not in patch:
                continue
            v = patch[key]
            if key in COLLECTIONS:
                if key == "inventory" and isinstance(v, dict):
                    if "items" not in v and not full:
                        continue
                    v = v.get("items")
                v = update_items(lane.get(key, [None])[0], v, index)
            else:
                v = scalar(key, v)
            lane[key] = [v, index]
    return {"missingIdentity": missing, "conflicts": conflicts, "deletions": deleted}


def field(value, source, at, frames):
    row = frames[source]
    delta = row[1] - at[1]
    seconds = abs(delta)
    status = (
        "Unknown"
        if value is None
        else "Exact"
        if source == at[-1]
        else "Coincident"
        if not delta
        else "Nearby"
        if seconds <= 10**9
        else "Faded"
        if seconds <= 3 * 10**9
        else "Unknown"
    )
    return {
        "value": value if status != "Unknown" else None,
        "at": row[4],
        "offsetMs": float(Decimal(delta) / 1000000),
        "precisionNs": row[6],
        "status": status,
    }


def inspect(frames, index):
    state = {}
    life = {}
    for n, row in enumerate(frames[: index + 1]):
        if row[9] or row[10] or n and frames[n - 1][10]:
            state.clear()
            life.clear()
        change(state, life, orjson.loads(row[-1]), n, row[8])
    at = [*frames[index][:-1], index]
    lanes = []
    for pid, lane in state.items():
        out = {}
        for name, (value, source) in lane.items():
            if name in COLLECTIONS and value is not None:
                value = {
                    key: {k: field(v, i, at, frames) for k, (v, i) in entries.items()}
                    for key, entries in value.items()
                }
            out[name] = field(value, source, at, frames)
        lanes.append({"id": pid, "fields": out})
    return lanes


def events(frames):
    # Fold transitions in feed order. Chronological sorting is for presentation only.
    state = {}
    lives = {}
    freeze = None
    paused = False
    rows = []
    for i, f in enumerate(frames):
        session, tick, seq, ordinal, eid, raw, quantum, kind, full, boundary, pause, clock, encoded = f
        if boundary or pause or paused:
            state.clear()
            lives.clear()
        if pause or boundary in ("Clock reversal", "Invalid input", "Sequence gap"):
            freeze = None
        paused = bool(pause)
        if kind == "round-ended-freezetime" and not pause:
            freeze = tick
        errors = change(state, lives, orjson.loads(encoded), i, full)
        rows.append(
            {
                "session": session,
                "tickNs": str(tick),
                "sequence": seq,
                "ordinal": ordinal,
                "eventId": eid,
                "time": raw,
                "precisionNs": quantum,
                "clock": "UTC",
                "type": kind,
                "causalIndex": i,
                "players": len(state),
                "missingSlots": max(0, 10 - len(state)),
                "full": full,
                "break": boundary,
                "paused": pause,
                "clockSeconds": clock,
                "elapsedMs": (tick - freeze) / 1e6 if freeze is not None and tick >= freeze else None,
                "remainingMs": None,
                "alignmentErrorMs": None,
                "errors": errors,
                "order": "Conflicting"
                if boundary == "Clock reversal" or errors["conflicts"]
                else "Bounded"
                if (i and frames[i - 1][1] == tick) or (i + 1 < len(frames) and frames[i + 1][1] == tick)
                else "Unknown"
                if boundary
                else "Verified",
            }
        )
    return sorted(
        rows, key=lambda r: (r["session"], int(r["tickNs"]), r["sequence"], r["ordinal"], r["eventId"])
    )
