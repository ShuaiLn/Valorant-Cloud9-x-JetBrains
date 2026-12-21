"""Private, event-bound historical replay over the existing native and facts partitions."""

import hashlib
import threading
from time import monotonic

import orjson

from backend.config import require_starter, settings
from backend.fusion import digest

from . import frames, timeline
from .components import Planner, read_chunk
from .movement import Life

VERSION = "replay-2"
FIELDS = ("alive", "position", "currentHealth", "currentArmor", "side", "money", "orientation")
LIMIT = 32 * 1024 * 1024
_lock = threading.Lock()
_cache = {}
INVALID = {"malformed", "malformed_clock", "out_of_order", "conflict", "score_conflict", "missing_map"}


def stamp(paths):
    def content(path):
        try:
            with path.open("rb") as f:
                return hashlib.file_digest(f, "sha256").hexdigest()
        except FileNotFoundError:
            return None

    return tuple(content(p) for p in paths)


def load(idx, owner, match, source):
    """One bounded local working set. Reauthorize first. Never cache a permission decision."""
    require_starter()
    if not settings.local or idx.rev != source or match not in idx.events:
        return None
    planner = Planner(idx)
    version = idx.version(match)
    paths = [
        planner.path(match, name, digest([version, v]))
        for name, v in (("frames", frames.VERSION), ("facts", timeline.VERSION))
    ]
    with _lock:
        fingerprint = stamp(paths)
        key = (str(owner), source, match, version, fingerprint)
        if _cache.get("key") == key and monotonic() < _cache["expires"]:
            return _cache["value"]
        _cache.clear()
        if not fingerprint[0]:
            return None
        native, actions = (read_chunk(p) for p in paths)
        if (
            not native
            or INVALID.intersection(native["meta"]["anomalies"])
            or fingerprint != stamp(paths)
        ):
            return None
        valid = bool(actions) and not INVALID.intersection(actions["meta"]["anomalies"])
        value = native["data"], actions["data"] if valid else {}, fingerprint
        size = sum(len(orjson.dumps(rows)) for groups in value[:2] for rows in groups.values())
        if size <= LIMIT:
            _cache.update(key=key, value=value, expires=monotonic() + 60, size=size)
        return value


def project_round(active, map_id, number, binding):
    """Reuse one ordered projection only after load has rechecked the content and owner."""
    with _lock:
        key = (map_id, number, binding, VERSION)
        current = _cache.get("value") is active and monotonic() < _cache["expires"]
        if current and _cache.get("projection_key") == key:
            return _cache["projection"]
        if current:
            _cache.pop("projection", None)
            _cache.pop("projection_key", None)
        rows = active[0][map_id][number]
        data = build(rows, active[1].get(map_id, {}).get(number), framing=True)
        if current and _cache["size"] + len(orjson.dumps(data)) <= LIMIT:
            _cache.update(projection_key=key, projection=data)
        return data


def measured(pair, at, rows):
    if pair is None:
        return None
    value, index = pair
    r = frames.field(value, index, at, rows)
    if r["status"] == "Unknown":
        return None
    return [r["value"], r["offsetMs"], r["status"], index, r["precisionNs"]]


def marker(lane: dict, at, rows) -> list | None:
    inventory = lane.get("inventory")
    items = inventory[0] if inventory else None
    if not isinstance(items, dict):
        return None
    for item in items.values():
        name = measured(item.get("name"), at, rows)
        qty = measured(item.get("quantity"), at, rows)
        if name and str(name[0]).casefold() == "operator" and qty and qty[0] == 1 and qty[3] == name[3]:
            return name
    return None


def camera(points, bounds, *, insets=False):
    """Same distinct-location outer fence as spatial.framing, for native pages."""
    if not points:
        return None
    k = len(points) // 10
    if not k:
        return {"fit": bounds, "full": bounds, "outside": 0}
    axes = [sorted(values) for values in zip(*points)]
    margin = 2 * max(1, *(axis[-1 - k] - axis[k] for axis in axes))
    core = [
        p
        for p in points
        if all(axis[k] - margin <= v <= axis[-1 - k] + margin for axis, v in zip(axes, p))
    ]
    fit = [[op(axis) for axis in zip(*core)] for op in (min, max)]
    result = {"fit": fit, "full": bounds, "outside": len(points) - len(core)}
    if insets:
        # Same marginal bounds as spatial.framing. Camera and evidence stay intact.
        result["insets"] = [
            [[a[i] for a in axes], [a[-1 - i] for a in axes]] for i in range(1, min(8, k) + 1)
        ]
    return result


def build(rows, actions, *, framing=False):
    events = frames.events(rows)
    chronology = {row["causalIndex"]: row for row in events}
    ledger = timeline.reduce_round(rows, actions or {})
    annotations = {r["eventId"]: r for r in ledger["combat"] + ledger["spike"]["rows"]}
    state = {}
    lives = {}
    support = Life()
    last = None
    low: list[float | None] = [None, None]
    high: list[float | None] = [None, None]
    points = set()
    for i, f in enumerate(rows):
        if f[9] or f[10] or i and rows[i - 1][10]:
            state.clear()
            lives.clear()
            last = None
        players = orjson.loads(f[-1])
        frames.change(state, lives, players, i, f[8])
        support.begin(f)
        entry = chronology[i]
        event = annotations.get(f[4], {})
        fact = (actions or {}).get(f[4], {})
        entry["action"] = {k: v for k, v in fact.items() if v is not None and k != "action"}
        entry["role"] = "Cast" if f[7] == "player-used-ability" else event.get("role")
        victim = fact.get("target") if entry["role"] == "Elimination" else None
        for pid, _, _, patch in players:
            support.observe(pid, patch, i, f[1], pid == victim)
        entry["lifeSupport"] = {pid: support.read(pid, i, f[1])[:2] for pid in state}
        if event.get("role") == "Spike":
            last = {"eventId": f[4], "time": f[5], "action": event["objective"], "actor": event["actor"]}
        entry["lastSpikeEvent"] = last
        entry["objectiveConflict"] = ledger["spike"]["conflict"]
        at = [*f[:-1], i]
        lanes = {}
        for pid, lane in state.items():
            fields = {name: measured(lane.get(name), at, rows) for name in FIELDS}
            fields["loadoutValue"] = measured(lane.get("loadoutValue"), at, rows)
            fields["possession"] = marker(lane, at, rows)
            position = fields["position"]
            if position and position[2] == "Exact":
                if framing:
                    points.add(tuple(position[0]))
                for axis, x in enumerate(position[0]):
                    a, b = low[axis], high[axis]
                    low[axis] = x if a is None else min(a, x)
                    high[axis] = x if b is None else max(b, x)
            lanes[pid] = fields
        entry["lanes"] = lanes
    bounds = [low, high] if low[0] is not None else None
    return {
        "events": events,
        "bounds": bounds,
        **({"frame": camera(points, bounds, insets=True)} if framing else {}),
        "hasFacts": actions is not None,
    }


def roster(idx, match, gid):
    from .profiles import context

    return [
        {
            "id": pid,
            "name": r.get("player_name"),
            "team": r.get("team_name"),
            "teamId": r.get("team_id"),
            "agent": r.get("character_name"),
        }
        for pid, r in context(idx, match, gid).items()
    ]
