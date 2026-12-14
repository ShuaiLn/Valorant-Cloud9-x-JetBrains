"""Clock-bound in-game ability stages, separate from unlinked player status observations."""

from collections import Counter
from math import dist, isfinite

import orjson

VERSION = "stages-1"
STAGES = (
    "Acquisition",
    "Recharge",
    "Availability",
    "Cast",
    "Origin",
    "Direction",
    "Target",
    "Projectile",
    "Deployment",
    "Landing",
    "Activation",
    "Effect",
    "Deactivation",
    "Destruction",
    "Cancellation",
    "Expiration",
)
EDGES = {"Player", "Effect", "Destruction", "Cancellation", "Damage", "Assist", "Status"}


def numeric(n):
    return type(n) in (int, float) and isfinite(n)


def point(xy):
    return isinstance(xy, (list, tuple)) and len(xy) == 2 and all(numeric(n) for n in xy)


def distance(a, b):
    if not a.get("basis") or not a.get("floor") or not a.get("unit") or not a.get("tickNs"):
        return None
    if any(a.get(k) != b.get(k) for k in ("basis", "floor", "unit", "tickNs")):
        return None
    if not all(point(r.get("xy")) and numeric(r.get("error")) and r["error"] >= 0 for r in (a, b)):
        return None
    d = dist(a["xy"], b["xy"])
    error = a["error"] + b["error"]
    return {"value": d, "lower": max(0, d - error), "upper": d + error, "unit": a["unit"], "offsetMs": 0}


def footprint(record):
    shape = record.get("shape")
    evidence = record.get("evidence")
    if not record.get("basis") or not record.get("floor") or not record.get("environmentVerified"):
        return None
    if evidence not in {"Observed boundary", "Verified mechanics", "Estimated envelope"}:
        return None
    if evidence == "Estimated envelope" and not (record.get("validation") and record.get("uncertainty")):
        return None
    if not point(record.get("anchor")):
        return None
    if shape in ("Sector", "Segment") and (
        not point(record.get("direction")) or not any(record["direction"])
    ):
        return None
    if shape in ("Sector", "Circle") and not (numeric(record.get("radius")) and record["radius"] > 0):
        return None
    if shape == "Sector" and not (numeric(record.get("sweep")) and 0 < record["sweep"] <= 360):
        return None
    if shape == "Segment" and not point(record.get("endPoint")):
        return None
    if shape in ("Polygon", "Volume") and (
        len(record.get("vertices") or []) < 3 or not all(point(p) for p in record["vertices"])
    ):
        return None
    if shape == "Volume" and not (numeric(record.get("height")) and record["height"] > 0):
        return None
    if shape not in ("Point", "Circle", "Sector", "Segment", "Polygon", "Volume"):
        return None
    return record


def union(intervals: list[tuple[int, int]]) -> float | None:
    if not intervals:
        return None
    duration = 0
    end = None
    for a, b in sorted(intervals):
        if b < a:
            return None
        duration += max(0, b - max(a, end if end is not None else a))
        if end is None or b > end:
            end = b
    return duration / 1e6


def reduce_effects(cast, stages=(), edges=()):
    key = cast["eventId"]
    tick = int(cast["tickNs"])
    accepted = [{"eventId": key, "tickNs": str(tick), "time": cast["time"], "stage": "Cast"}]
    intervals = []
    slices = []
    seen = set()
    rejected = 0
    missing_end = False
    for r in stages:
        if (
            r.get("castId") != key
            or r.get("stage") not in STAGES
            or r.get("stage") == "Cast"
            or not r.get("eventId")
            or r["eventId"] in seen
            or r.get("verified") is not True
            or not str(r.get("tickNs")).isdigit()
        ):
            rejected += 1
            continue
        start = int(r["tickNs"])
        if start < tick and r["stage"] not in ("Acquisition", "Recharge", "Availability"):
            rejected += 1
            continue
        seen.add(r["eventId"])
        accepted.append(
            {k: r.get(k) for k in ("stage", "eventId", "tickNs", "time", "point", "direction")}
        )
        if r["stage"] == "Effect":
            last = r.get("endNs")
            if not str(last).isdigit() or int(last) < start:
                missing_end = True
                continue
            intervals.append((start, int(last)))
            shape = footprint(r)
            if shape:
                slices.append(shape)
    accepted.sort(key=lambda x: int(x["tickNs"]))
    activation = next((int(r["tickNs"]) for r in accepted if r["stage"] == "Activation"), None)
    slices.sort(key=lambda r: int(r["tickNs"]))
    shapes = {s["eventId"]: s for s in slices}
    links = []
    linked = set()
    for r in edges:
        identity = (r.get("eventId"), r.get("kind"), r.get("target"))
        area = shapes.get(r.get("sliceId"))
        if (
            r.get("castId") != key
            or not r.get("eventId")
            or r.get("kind") not in EDGES
            or not str(r.get("tickNs")).isdigit()
            or int(r["tickNs"]) < tick
            or not r.get("target")
            or identity in linked
        ):
            rejected += 1
            continue
        if r.get("direct") is True and r.get("sourceId"):
            label = "Actual"
        elif (
            r.get("boundedOverlap") is True
            and area is not None
            and int(area["tickNs"]) <= int(r["tickNs"]) < int(area["endNs"])
            and area["basis"] == r.get("basis")
            and area["floor"] == r.get("floor")
        ):
            label = "Geometrically possible"
        elif r.get("validation") and r.get("uncertainty"):
            label = "Statistical estimate"
        else:
            rejected += 1
            continue
        edge = {
            k: r.get(k)
            for k in ("kind", "eventId", "target", "tickNs", "sourceId", "validation", "uncertainty")
        }
        edge["class"] = label
        edge["distance"] = distance(r.get("subject") or {}, r.get("effect") or {})
        if label == "Actual" and r["kind"] == "Status":
            edge["status"] = {
                k: r.get(k)
                for k in ("name", "startNs", "endNs", "intensity", "stack", "release", "location")
            }
            a, b = r.get("startNs"), r.get("endNs")
            edge["status"]["durationMs"] = (
                (int(b) - int(a)) / 1e6
                if str(a).isdigit() and str(b).isdigit() and int(b) >= int(a) >= tick
                else None
            )
        linked.add(identity)
        links.append(edge)
    links.sort(key=lambda e: int(e["tickNs"]))
    return {
        "stages": accepted,
        "missingStages": [k for k in STAGES if not any(a["stage"] == k for a in accepted)],
        "delayMs": (activation - tick) / 1e6 if activation is not None else None,
        "durationMs": union(intervals) if not missing_end else None,
        "verifiedMs": union(intervals),
        "censored": missing_end or not intervals,
        "shapes": slices,
        "links": links,
        "actual": sum(r["class"] == "Actual" for r in links),
        "rejected": rejected,
    }


def observations(cast, frames):
    """Adjacent state is context. An actor status list never supplies a causal link."""
    states = []
    readings = []
    status = Counter()
    for f in frames:
        snapshot = []
        for pid, team, _, p in orjson.loads(f[-1]):
            if f[4] == cast["eventId"]:
                statuses = p.get("statusEffects")
                count = len(statuses) if isinstance(statuses, list) else None
                snapshot.append(
                    {"player": pid, "team": team, "statusCount": count, "alive": p.get("alive")}
                )
                if count:
                    status["unlinked"] += count
            if pid == cast["actor"]:
                for a in p.get("abilities") or []:
                    if a.get("name") == cast.get("ability"):
                        reading = {k: a.get(k) for k in ("charges", "ready", "cooldown")}
                        if f[4] == cast["eventId"] or not readings or reading != readings[-1]["values"]:
                            readings.append(
                                {
                                    "eventId": f[4],
                                    "time": f[5],
                                    "tickNs": str(f[1]),
                                    "values": reading,
                                    "break": f[9],
                                }
                            )
        if snapshot:
            states = snapshot
    return {
        **reduce_effects(cast),
        "readings": readings,
        "participants": states,
        "unlinked": status["unlinked"],
    }
