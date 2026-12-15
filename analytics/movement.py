"""Observed position samples and exposure-normalized estimates. No interpolation."""

from collections import Counter, defaultdict
from itertools import pairwise
from math import floor

import orjson

from .stream import position

NS = 1_000_000_000


class Life:
    """Causal evidence only. State codes match device-tactics and Replay."""

    def __init__(self):
        self.support = {}
        self.dead = {}
        self.previous = None

    def begin(self, f):
        if (
            f[8]
            or f[9]
            or f[10]
            or self.previous is None
            or not 0 <= f[1] - self.previous[1] <= 3 * NS
            or self.previous[10]
            or self.previous[0] != f[0]
        ):
            self.support.clear()
            self.dead.clear()
        self.previous = f

    def observe(self, pid, patch, i, tick, death=False):
        flag = patch.get("alive")
        hp = patch.get("currentHealth")
        if death or flag is False:
            self.support.pop(pid, None)
            self.dead[pid] = tick
        elif (
            patch.get("deleted")
            or "alive" in patch
            and type(flag) is not bool
            or "currentHealth" in patch
            and (type(hp) is not int or hp <= 0)
        ):
            self.support.pop(pid, None)
        elif flag is True or hp is not None and pid not in self.dead:
            last = self.support.get(pid)
            start = last[2] if last and tick <= last[1] + 3 * NS else tick
            self.support[pid] = (flag is True, tick, start, i)
            self.dead.pop(pid, None)
        return self.read(pid, i, tick)

    def read(self, pid, i, tick):
        last = self.support.get(pid)
        if last and tick - last[1] <= 3 * NS:
            flag, seen, start, source = last
            code = (2 if source == i else 1) if flag else (3 if source == i else 4)
            return code, source, start, seen + 3 * NS
        dead = pid in self.dead and tick - self.dead[pid] <= 3 * NS
        return (-1 if dead else 0), None, None, None


def select(frames, player=None, team=None, phase=None, step_ms=1000, transform=None, basis=None):
    if step_ms not in (100, 250, 500, 1000):
        raise ValueError("Unsupported bin")
    if not frames:
        return [], {}
    step = step_ms * 1_000_000
    freezes = [f[1] for f in frames if f[7] == "round-started-freezetime"]
    starts = [f[1] for f in frames if f[7] == "round-ended-freezetime"]
    start = starts[0] if len(starts) == 1 else None
    end = next((f[1] for f in frames if f[7] == "team-won-round"), None)
    origin = start if start is not None else frames[0][1]
    plants = [f[1] for f in frames if f[7] == "player-completed-plantBomb"]
    valid = (
        start is not None
        and end is not None
        and sum(f[7] == "team-won-round" for f in frames) == 1
        and all(f[0] == frames[0][0] for f in frames)
        and all(a[1] <= b[1] for a, b in pairwise(frames))
        and 0 < end - start <= 3_600 * NS
        and not any(f[9] in ("Clock reversal", "Sequence gap", "Invalid input") or f[10] for f in frames)
    )
    phase_known = valid and (not plants or len(plants) == 1 and start <= plants[0] < end)
    plant = plants[0] if plants and phase_known else None
    result: list[dict] = []
    last: dict[str, dict] = {}
    lives = Life()
    support = {}
    generations = Counter()
    roster = set()
    stops = defaultdict(list)
    openings = {}
    seen_sources = {}
    seen_states = {}
    source_conflicts = set()
    for i, f in enumerate(frames):
        lives.begin(f)
        tick = f[1]
        if f[9] or f[10]:
            last.clear()

        label = (
            "Unknown"
            if not valid
            else "Freeze"
            if tick < start
            else "After round"
            if tick >= end
            else "Unknown"
            if not phase_known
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
                lives.observe(pid, {"deleted": True}, i, tick)
                continue
            code, source, begin, until = lives.observe(pid, patch, i, tick)
            if code <= 0:
                stops[pid].append(tick)
            xy = position(patch.get("position"))
            identity = pid, tick
            if (code and seen_states.setdefault(identity, code) * code < 0) or (
                code == 0 and seen_states.get(identity, 0) > 0
            ):
                source_conflicts.add(identity)
            if xy and seen_sources.setdefault(identity, xy) != xy:
                source_conflicts.add(identity)
            if code <= 0 or f[10] or "position" in patch and xy is None:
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
            support[pid, f[4]] = begin, until
            row = {
                "lifeSupport": [code, source],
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
    intervals = []
    if valid and start is not None and end is not None:
        if phase == "Freeze" and len(freezes) == 1 and 0 < start - freezes[0] <= 3600 * NS:
            intervals.append((freezes[0], start))
        if phase is None or phase == "Active" and phase_known:
            intervals.append((start, plant if plant is not None else end))
        if phase in (None, "Post-plant") and plant is not None:
            intervals.append((plant, end))
        for row in result:
            tick = int(row["tickNs"])
            for begin, finish in intervals:
                if begin <= tick < finish:
                    base = begin + (tick - begin) // step * step
                    eligible.add(row["id"])
                    bins[base, min(finish, base + step), row["id"]].append(row)
    selected = []
    for (base, finish, pid), points in bins.items():
        best = min(
            points,
            key=lambda p: (abs(2 * int(p["tickNs"]) - base - finish), int(p["tickNs"]), p["ordinal"]),
        )
        stop = min((t for t in stops[pid] if t > int(best["tickNs"])), default=finish)
        begin, until = support[pid, best["eventId"]]
        weight = min(finish, stop, until) - max(begin, base)
        if weight > 0:
            selected.append((best, weight))
    requested = sum(b - a for a, b in intervals) * len(roster) if intervals and roster else None
    expected = sum((b - a + step - 1) // step for a, b in intervals) * len(roster)
    return result, {
        "bins": selected,
        "openings": openings,
        "conflicts": len(source_conflicts),
        "emptyBins": expected - len(selected) if requested else None,
        "requestedNs": requested,
        "eligible": len(eligible),
        "valid": valid,
    }


def density(parts, unit=200):
    if unit not in (50, 100, 200, 300, 400, 500):
        raise ValueError("Unsupported cell")
    cells = Counter()
    raw_cells = Counter()
    recovered = Counter()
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
                key = floor(x / unit), floor(y / unit)
                raw_cells[key] += weight
                if row.get("lifeSupport", [2])[0] != 2:
                    recovered[key] += weight
            if row["point"] is None:
                continue
            x, y = row["point"]
            cells[min(19, floor(x * 20)), min(19, floor(y * 20))] += weight
    total = sum(cells.values())
    return {
        "grid": 20,
        "anchors": marks,
        "rawUnit": unit,
        "rawCells": [
            {
                "x": x * unit,
                "y": y * unit,
                "reconstructed": recovered[x, y] / NS,
                "seconds": v / NS,
                "fraction": v / raw,
            }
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
