"""Observed position samples and exposure-normalized estimates. No interpolation."""

from collections import Counter, defaultdict
from math import floor

import orjson

from .stream import position

NS = 1_000_000_000


def select(frames, player=None, team=None, phase=None, step_ms=1000, transform=None, basis=None):
    if step_ms not in (500, 1000):
        raise ValueError("Unsupported bin")
    if not frames:
        return [], {}
    step = step_ms * 1_000_000
    starts = [f[1] for f in frames if f[7] == "round-ended-freezetime"]
    start = starts[0] if len(starts) == 1 else None
    end = next((f[1] for f in frames if f[7] == "team-won-round"), None)
    origin = start if start is not None else frames[0][1]
    plant = next((f[1] for f in frames if f[7] == "player-completed-plantBomb"), None)
    valid = (
        start is not None
        and end is not None
        and 0 < end - start <= 3_600 * NS
        and not any(f[9] in ("Clock reversal", "Sequence gap", "Invalid input") or f[10] for f in frames)
    )
    result: list[dict] = []
    last: dict[str, dict] = {}
    lives = {}
    generations = Counter()
    roster = set()
    stops = defaultdict(list)
    openings = {}
    seen_sources = {}
    source_conflicts = set()
    for f in frames:
        tick = f[1]
        if f[9] or f[10]:
            last.clear()
            lives.clear()
        if f[8]:
            lives.clear()
        label = (
            "Unknown"
            if not valid
            else "Freeze"
            if tick < start
            else "After round"
            if tick >= end
            else "Post-plant"
            if plant is not None and tick >= plant
            else "Active"
        )
        players = orjson.loads(f[-1])
        counts = Counter(p[0] for p in players)
        if f[8]:
            for absent in set(last) - counts.keys():
                last.pop(absent, None)
                stops[absent].append(tick)
        for pid, tid, _, patch in players:
            if not pid or not tid or player and pid != player or team and team != tid:
                continue
            roster.add(pid)
            if counts[pid] > 1 or patch.get("deleted"):
                stops[pid].append(tick)
                last.pop(pid, None)
                lives.pop(pid, None)
                continue
            if "alive" in patch and patch["alive"] is not True:
                stops[pid].append(tick)
            if "alive" in patch:
                lives[pid] = patch["alive"] is True
            xy = position(patch.get("position"))
            if not lives.get(pid) or f[10] or "position" in patch and xy is None:
                last.pop(pid, None)
                continue
            if xy is None:
                continue
            if valid and start <= tick < end and pid not in openings:
                openings[pid] = {
                    "eventId": f[4],
                    "offsetMs": (tick - start) / 1e6,
                    "opening": tick - start <= NS,
                }
            identity = pid, tick
            if seen_sources.setdefault(identity, xy) != xy:
                source_conflicts.add(identity)
            if phase and label != phase:
                last.pop(pid, None)
                continue
            previous = last.get(pid)
            linked = bool(
                previous and previous["team"] == tid and 0 < tick - int(previous["tickNs"]) <= 3 * NS
            )
            if not linked:
                generations[pid] += 1
            point = transform.project(xy, basis) if transform else None
            row = {
                "id": pid,
                "team": tid,
                "eventId": f[4],
                "time": f[5],
                "tickNs": str(tick),
                "ordinal": f[3],
                "xy": xy,
                "point": point,
                "phase": label,
                "segment": generations[pid],
                "orientation": patch.get("orientation"),
                "offsetMs": (tick - origin) / 1e6 if valid else None,
                "linked": linked and point is not None and previous["point"] is not None,
                "break": None if linked else f[9] or "Start or discontinuity",
                "action": f[7],
            }
            result.append(row)
            last[pid] = row
    if source_conflicts:
        result = [r for r in result if (r["id"], int(r["tickNs"])) not in source_conflicts]
        for r in result:
            r.update(linked=False)
        for pid, _ in source_conflicts:
            openings.pop(pid, None)
    bins = defaultdict(list)
    eligible = set()
    if valid and start is not None and end is not None:
        for row in result:
            tick = int(row["tickNs"])
            if start <= tick < end:
                n = (tick - start) // step
                eligible.add(row["id"])
                bins[n, row["id"]].append(row)
    selected = []
    for (n, pid), points in bins.items():
        if start is None or end is None:
            continue
        length = min(step, end - start - n * step)
        center = start + n * step + length // 2
        best = min(
            points, key=lambda p: (abs(int(p["tickNs"]) - center), int(p["tickNs"]), p["ordinal"])
        )
        stop = min((t for t in stops[pid] if t > int(best["tickNs"])), default=end)
        weight = min(length, stop - (start + n * step))
        if weight > 0:
            selected.append((best, weight))
    requested = (
        (end - start) * len(roster)
        if start is not None and end is not None and valid and roster and not phase
        else None
    )
    return result, {
        "bins": selected,
        "openings": openings,
        "conflicts": len(source_conflicts),
        "emptyBins": ((end - start + step - 1) // step) * len(roster) - len(selected)
        if requested
        else None,
        "requestedNs": requested,
        "eligible": len(eligible),
        "valid": valid,
    }


def density(parts):
    cells = Counter()
    raw_cells = Counter()
    marks = []
    raw = 0
    requested = 0
    unknown = False
    for part in parts:
        if part.get("requestedNs") is None:
            unknown = True
        else:
            requested += part["requestedNs"]
        for row, weight in part.get("bins", []):
            raw += weight
            marks.append([row["id"], row.get("offsetMs"), round(weight / 1e6, 6)])
            if row.get("xy"):
                x, y = row["xy"]
                raw_cells[floor(x / 500), floor(y / 500)] += weight
            if row["point"] is None:
                continue
            x, y = row["point"]
            cells[min(19, floor(x * 20)), min(19, floor(y * 20))] += weight
    total = sum(cells.values())
    return {
        "grid": 20,
        "anchors": marks,
        "rawUnit": 500,
        "rawCells": [
            {"x": x * 500, "y": y * 500, "seconds": v / NS, "fraction": v / raw}
            for (x, y), v in sorted(raw_cells.items())
        ],
        "bands": [0, 0.01, 0.05, 0.1, 0.25],
        "observedSeconds": raw / NS,
        "mappedSeconds": total / NS,
        "requestedSeconds": None if unknown else requested / NS,
        "cells": [
            {"x": x, "y": y, "seconds": w / NS, "fraction": w / total}
            for (x, y), w in sorted(cells.items())
        ],
    }
