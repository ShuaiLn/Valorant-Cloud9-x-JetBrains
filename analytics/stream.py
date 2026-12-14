"""Project-specific GRID adapter. Keep uncompressed source bytes in memory only."""

import os
import threading
import time
from collections import Counter
from contextlib import contextmanager
from datetime import datetime
from hashlib import sha256
from io import BufferedReader
from math import isfinite

import orjson
import zstandard as zstd

from .schema import decode
from .store import active_budget, lock, require_starter

ALGORITHM = "slice-2"
MODULES = ("results", "players", "economy", "utility", "positions", "kills")
DEPENDENCIES = {
    "frames": {"time"},
    "facts": {"time"},
    "gear": {"time"},
    "quality": {"time", "supplement"},
    "kills": {"state", "time"},
    "positions": {"time"},
    "utility": {"time", "supplement"},
    "economy": {"state"},
    "players": {"state"},
    "results": set(),
}
KILLS = {"player-killed-player", "player-selfkilled-player", "player-teamkilled-player"}
PROCESSORS = threading.BoundedSemaphore(2)


def plan(modules):
    if not modules or not set(modules) <= set(DEPENDENCIES):
        raise ValueError("Unknown component")
    return set(modules).union(*(DEPENDENCIES[k] for k in modules))


def pack(path, obj):
    buf = zstd.ZstdCompressor(level=1).compress(orjson.dumps(obj))
    tmp = path.with_name(path.name + ".tmp-" + os.urandom(5).hex())
    if budget := active_budget.get():
        budget.charge(storage=len(buf) + 32)
    tmp.write_bytes(sha256(buf).digest() + buf)
    tmp.replace(path)


def unpack(path):
    raw = path.read_bytes()
    if raw[:32] != sha256(raw[32:]).digest():
        raise ValueError("Invalid artifact hash")
    return orjson.loads(zstd.ZstdDecompressor().decompress(raw[32:], max_output_size=256 * 2**20))


@contextmanager
def lines(index, blob):
    with (
        index.store.acquire(index.rev, blob) as path,
        path.open("rb") as f,
        zstd.ZstdDecompressor(max_window_size=64 * 2**20).stream_reader(f) as stream,
        BufferedReader(stream, 131072) as src,
    ):
        yield src


def timestamp(value):
    if not isinstance(value, str):
        return None
    try:
        dt = datetime.fromisoformat(value)
        if dt.tzinfo:
            return round(dt.timestamp() * 1000)
    except (ValueError, OverflowError):
        pass
    return None


def position(value):
    if not isinstance(value, dict):
        return None
    x, y = value.get("x"), value.get("y")
    if type(x) in (int, float) and type(y) in (int, float) and isfinite(x) and isfinite(y):
        return [x, y]
    return None


def replace_items(previous, items, full):
    out = {} if full else dict(previous or {})
    if not isinstance(items, list):
        return None
    for item in items:
        if not isinstance(item, dict) or not item.get("id"):
            continue
        key = item["id"]
        if item.get("deleted") or item.get("quantity") == 0:
            out.pop(key, None)
        else:
            entry = out.setdefault(key, {}).copy()
            for k in ("name", "charges", "ready", "quantity", "equipped"):
                if k in item:
                    entry[k] = item[k]
            out[key] = entry
    return out


def update(state, teams, ms, full=False):
    if full:
        state.clear()
    for team in teams:
        for p in team.get("players") or ():
            id = p.get("id")
            if not id:
                continue
            if p.get("deleted"):
                state.pop(id, None)
                continue
            target = state.setdefault(id, {"id": id, "team": team["id"], "observed": {}})
            observed = target["observed"]
            if "name" in p:
                target["name"] = p["name"]
            if "character" in p:
                target["agent"] = (p["character"] or {}).get("name")
            for field in ("alive", "currentHealth", "currentArmor", "money", "loadoutValue"):
                if field in p:
                    target[field] = p[field]
                    observed[field] = ms
            if "position" in p:
                target["position"] = position(p["position"])
                observed["position"] = ms
            if "inventory" in p:
                items = p["inventory"]
                target["inventory"] = replace_items(
                    target.get("inventory"), items.get("items") if items else None, full
                )
                observed["inventory"] = ms
            if "abilities" in p:
                target["abilities"] = replace_items(target.get("abilities"), p["abilities"], full)
                observed["abilities"] = ms


def snapshot(state, ms):
    result = []
    for p in state.values():
        observed = p["observed"].copy()
        offset = observed.get("position")
        diff = offset - ms if offset is not None else None
        result.append(
            {
                **p,
                "observed": observed,
                "offset_ms": diff,
                "position": p.get("position") if diff is not None and abs(diff) <= 3000 else None,
            }
        )
    return result


def supplemental(index, sid):
    if sid not in index.supplements:
        return {}, None
    extra = 0
    casts = {}
    with lines(index, index.supplements[sid]) as stream:
        for line in stream:
            r = orjson.loads(line)
            if r["series_id"] != sid:
                raise ValueError("Mismatched supplement")
            if not r["in_grid"]:
                extra += 1
                continue
            key = (r["game_id"], r["grid_event_id"], r["player_id"])
            if key in casts:
                casts[key] = None
            else:
                frame = r.get("frame_before") or {}
                casts[key] = {
                    "ability": r["ability"],
                    "caster": position(frame.get("position")),
                    "offset_ms": frame.get("offset_ms"),
                    "quality": r.get("quality"),
                }
    return casts, extra


def initial():
    return {
        "session": 0,
        "sequence": -1,
        "seen": {},
        "map": None,
        "round": None,
        "state": {},
        "anomalies": {},
        "results": {"maps": {}, "winner": None},
        "players": {},
        "economy": [],
        "positions": [],
        "utility": [],
        "kills": [],
        "count": 0,
        "lines": 0,
    }


def note(a, key):
    if "frames" in a and key in {"gap", "out_of_order", "malformed", "malformed_clock", "conflict"}:
        a["interruptions"] = a.get("interruptions", 0) + 1
    a["anomalies"][key] = a["anomalies"].get(key, 0) + 1


def normalize(a, row):
    seq = row.get("sequenceNumber")
    events = row.get("events")
    ms = timestamp(row.get("occurredAt"))
    if type(seq) != int or not isinstance(events, list) or ms is None:
        note(a, "malformed")
        return
    if any(e.get("type") == "grid-started-feed" and e.get("id") not in a["seen"] for e in events):
        a.update(session=a["session"] + 1, sequence=-1, state={}, map=None, round=None)
    if seq < a["sequence"]:
        note(a, "out_of_order")
        return
    if a["sequence"] >= 0 and seq > a["sequence"] + 1:
        a["state"].clear()
        note(a, "gap")
    a["sequence"] = seq
    for ordinal, e in enumerate(events):
        eid = e.get("id")
        if not eid or not e.get("type"):
            note(a, "malformed")
            continue
        if "frameHashes" in a:
            fingerprint = sha256(
                orjson.dumps([row["occurredAt"], seq, e], option=orjson.OPT_SORT_KEYS)
            ).hexdigest()
            if a["frameHashes"].setdefault(eid, fingerprint) != fingerprint:
                note(a, "conflict")
        if eid in a["seen"]:
            note(a, "duplicate")
            continue
        a["ordinal"] = ordinal
        a["seen"][eid] = True
        yield ordinal, ms, e


def consume(a, modules, valid, casts, row):
    for ordinal, ms, e in normalize(a, row):
        kind = e["type"]
        a["count"] += 1
        actor = (e.get("actor") or {}).get("id")
        target = (e.get("target") or {}).get("id")
        st = e.get("seriesState") or {}
        if kind == "team-won-series" and any(k[0] == a["session"] for k in valid):
            a["results"]["winner"] = actor
        games = st.get("games") or []
        if not games:
            continue
        g = games[-1]
        gid = g.get("id")
        if (a["session"], gid) not in valid or st.get("valid") is False:
            note(a, "ineligible")
            continue
        if gid != a["map"]:
            a.update(map=gid, round=None, state={})
        rounds = [r for r in g.get("segments") or [] if r.get("type") == "round"]
        if rounds:
            number = rounds[-1].get("sequenceNumber")
            if number != a["round"]:
                a["round"] = number
                a["state"].clear()
        number = a["round"]
        teams = g.get("teams") or []
        if "results" in modules:
            result = a["results"]["maps"].setdefault(gid, {"rounds": [], "winner": None})
            if kind == "team-won-round" and number and actor:
                result["rounds"].append([number, actor, ms])
            if kind == "team-won-game":
                result["winner"] = actor
        if "players" in modules and kind in KILLS:
            stats = a["players"].setdefault(gid, {})
            if actor and kind == "player-killed-player":
                stats.setdefault(actor, [0, 0])[0] += 1
            if target:
                stats.setdefault(target, [0, 0])[1] += 1
        if kind in KILLS and "kills" in modules:
            before = snapshot(a["state"], ms)
        if "state" in modules:
            update(a["state"], teams, ms, e.get("includesFullState", False))
        if not number:
            continue
        base = [a["session"], ms, a["sequence"], ordinal, gid, number, e["id"]]
        if "gear" in modules:
            from .profiles import collect

            collect(a, base, e)
        if "facts" in modules:
            from .timeline import capture as facts

            facts(a, base, e)
        if "frames" in modules:
            from .frames import capture

            capture(a, base, teams, e, row["occurredAt"], g)
        if "quality" in modules:
            from .quality import observe

            observe(a, base, teams, e, row["occurredAt"], casts)
        if kind in KILLS and "kills" in modules:
            a["kills"].append(
                {
                    "key": base,
                    "actor": actor,
                    "target": target,
                    "kind": kind,
                    "before": before,
                    "after": snapshot(a["state"], ms),
                }
            )
        if "utility" in modules and kind == "player-used-ability":
            ref = casts.get((gid, e["id"], actor))
            a["utility"].append(
                [base, actor, ((e.get("target") or {}).get("state") or {}).get("name"), ref]
            )
        if "economy" in modules and kind in {
            "game-started-round",
            "round-ended-freezetime",
            "team-won-round",
        }:
            a["economy"].append(
                [
                    base,
                    kind,
                    [
                        [p["id"], p.get("money"), p.get("loadoutValue")]
                        for t in teams
                        for p in t.get("players") or []
                        if "money" in p or "loadoutValue" in p
                    ],
                ]
            )
        if "positions" in modules:
            points = [
                [p["id"], pos]
                for t in teams
                for p in t.get("players") or []
                if (pos := position(p.get("position"))) is not None
            ]
            if points:
                a["positions"].append([base, points])


class Interrupted(Exception):
    pass


def extract(
    index, sid, modules=MODULES, checkpoint=None, interrupt=0, stats=None, map_id=None, deadline=None
):
    require_starter()
    active = plan(modules)
    valid = {
        (int(g["session"]), g["game_id"]): g
        for g in index.games.get(sid, ())
        if not map_id or map_id == g["game_id"]
    }
    casts, extra = supplemental(index, sid) if "supplement" in active else ({}, None)
    a = initial()
    signature = [index.version(sid), ALGORITHM, sorted(modules), map_id]
    if "quality" in active:
        from .quality import VERSION

        a["quality"] = {}
        signature.append(VERSION)
    if "gear" in active:
        from .profiles import VERSION as GEAR_VERSION

        a.update(gear={}, frameHashes={})
        signature.append(GEAR_VERSION)
    if "facts" in active:
        from .timeline import VERSION as FACT_VERSION

        a.update(facts={}, frameHashes={})
        signature.append(FACT_VERSION)
    if "frames" in active:
        from .frames import VERSION as FRAME_VERSION

        a.update(frames={}, frameHashes={})
        signature.append(FRAME_VERSION)
    if checkpoint and checkpoint.exists():
        saved = unpack(checkpoint)
        if saved["signature"] == signature:
            a = saved["accumulators"]
    if stats is None:
        stats = {}
    stats.update(
        event_passes=1,
        supplement_passes=int("supplement" in active and extra is not None),
        skipped_lines=0,
    )
    last = time.monotonic()
    with lines(index, index.events[sid]) as stream:
        if a["lines"]:
            cpu = time.process_time()
            for _ in range(a["lines"]):
                next(stream)
            stats.update(
                skipped_lines=a["lines"],
                repeat_cpu=time.process_time() - cpu,
                repeat_wall=time.monotonic() - last,
            )
        for line in stream:
            if a["lines"] % 256 == 0 and (budget := active_budget.get()):
                budget.check()
            a["lines"] += 1
            try:
                row = decode(line)
            except ValueError:
                note(a, "malformed")
                continue
            if row.get("seriesId") != sid:
                raise ValueError("Wrong series")
            consume(a, active, valid, casts, row)
            expired = deadline is not None and time.monotonic() >= deadline
            if checkpoint and (a["lines"] == interrupt or time.monotonic() - last >= 40 or expired):
                pack(checkpoint, {"signature": signature, "accumulators": a})
                last = time.monotonic()
                if a["lines"] == interrupt or expired:
                    raise Interrupted()
    out = {k: a[k] for k in modules}
    if "results" in modules:
        if map_id:
            out["results"]["winner"] = None
        for (_, gid), g in valid.items():
            result = out["results"]["maps"].get(gid)
            expected = {g[f"team{j}_id"]: int(g[f"team{j}_score"]) for j in (1, 2)}
            if not result:
                note(a, "missing_map")
                continue
            r = result["rounds"]
            scores = Counter(x[1] for x in r)
            result["verified"] = bool(
                result["winner"] == g["winner_team_id"]
                and len({x[0] for x in r}) == len(r)
                and scores == Counter(expected)
            )
            if not result["verified"]:
                note(a, "score_conflict")
            result.update(
                name=g["map"],
                patch=g["patch"],
                teams=[
                    {
                        "id": g[f"team{j}_id"],
                        "name": g[f"team{j}_name"],
                        "score": scores[g[f"team{j}_id"]],
                    }
                    for j in (1, 2)
                ],
            )
    out.update(
        series=sid,
        version=signature[0],
        algorithm=ALGORITHM,
        events=a["count"],
        lines=a["lines"],
        anomalies=a["anomalies"],
        extra_casts=extra,
    )
    if checkpoint:
        checkpoint.unlink(missing_ok=True)
    return out


def cache_key(index, sid, audience="local", modules=MODULES, filters=None):
    return sha256(
        orjson.dumps(
            [
                index.version(sid),
                sid,
                "all",
                sorted(modules),
                ALGORITHM,
                filters or {},
                "no-model",
                "policy-1",
                audience,
            ],
            option=orjson.OPT_SORT_KEYS,
        )
    ).hexdigest()


def analyze(index, sid, audience="local", stats=None, root=None):
    require_starter()
    key = cache_key(index, sid, audience)
    path = (root or index.store.root / "processed") / (key + ".pack")
    cp = index.store.root / "checkpoints" / (key + ".cp")
    if stats is None:
        stats = {}
    with lock(path):
        if path.exists():
            try:
                out = unpack(path)
                path.touch()
                stats.update(hit=True, event_passes=0)
                return out
            except (ValueError, zstd.ZstdError):
                path.unlink()
        with PROCESSORS:
            stats["hit"] = False
            out = extract(index, sid, checkpoint=cp, stats=stats)
            with lock(path.parent / ".promotion"):
                pack(path, out)
                try:
                    index.store.trim("processed", protect=[path])
                except OSError:
                    path.unlink()
            return out
