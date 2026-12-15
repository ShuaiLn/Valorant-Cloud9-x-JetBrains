"""Targeted display diagnostics. Only the reviewed patch decisions leave the private cache."""

import argparse
from collections import Counter
from math import dist
from pathlib import Path
from statistics import median

import orjson

from analytics.components import Planner, read_chunk, write_chunk
from analytics.store import Store, active_budget, lock
from backend.calibration import atlas, references
from backend.config import require_starter
from backend.fusion import digest
from backend.scopes import Budget
from benchmarks.feasibility import PIN, Index, Offline
from benchmarks.geometry_screen import audit, version
from benchmarks.heatmap_inventory import inputs
from benchmarks.phase5_evidence import inventory, run, scan, summarize
from benchmarks.phase5_spatial import evaluate, hypotheses

ROOT = Path("frontend/src")
METHOD = "overlay-start-plant-1"


def changed(name, patch, build, changes):
    lo, hi = sorted([version(patch), version(build)])
    return any(name in maps and lo < version(v) <= hi for v, maps in changes.items())


def plan(idx, valid, missing):
    # Choose by manifest coverage and bytes, never outcomes or favorable residuals.
    keys = {
        sid: {(g["map"], g["patch"]) for g, _ in games.values()} & missing
        for sid, games in valid.items()
    }
    todo = set(missing)
    while todo:
        options = [sid for sid, pairs in keys.items() if pairs & todo]
        if not options:
            break
        sid = min(options, key=lambda s: (-len(keys[s] & todo), idx.events[s]["size"], s))
        yield sid, keys[sid] & todo
        todo -= keys[sid]


def collect(idx, valid, tasks, acquire):
    planner = Planner(idx)
    if acquire:
        idx.store = Store()
    stats = Counter()
    results = {}
    batch = 4
    for offset in range(0, len(tasks), batch):
        budget = Budget(6, lambda: False)
        budget.cap.update(
            cpuSeconds=120,
            elapsedSeconds=300,
            storageBytes=96 * 2**20,
            downloadBytes=24 * 2**20 if acquire else 0,
        )
        token = active_budget.set(budget)
        try:
            for sid, keys in tasks[offset : offset + batch]:
                require_starter()
                key = digest([PIN, METHOD, idx.version(sid), valid[sid]])
                path = planner.path(sid, "overlay-screen", key)
                with lock(path.with_suffix(".batch")):
                    rows = read_chunk(path)
                    if rows is None:
                        if not acquire and not idx.store.path(idx.events[sid]).exists():
                            stats["missing"] += 1
                            continue
                        block = scan(idx, sid, valid[sid], planner, stats, spatial_only=True)
                        _, groups, _ = summarize({sid: block}, valid)
                        rows = {"data": {"/".join(k): v for k, v in groups.items()}}
                        write_chunk(idx.store, path, rows)
                    else:
                        stats["partitionHits"] += 1
                    for name, patch in keys:
                        samples = rows["data"].get(name + "/" + patch)
                        if samples:
                            results[name, patch] = samples
                    budget.check()
        finally:
            active_budget.reset(token)
    print("Series checked", len(tasks), dict(stats), flush=True)
    print("Transfers", dict(idx.store.stats))
    return results


def investigate(anchors, records, maps):
    # A site label need not equal a plant XY. Compare all signed alternatives
    # without fitting or granting any transform on this diagnostic.
    checks = Counter()
    for (name, patch), rows in anchors.items():
        record = records[name + "/" + patch]
        axes = record["orientationDiscrepancies"]
        if axes[0] < min(axes[1:]):
            continue
        basis = atlas(record["catalog"], maps[name])
        sites = [p["point"] for p in basis["landmarks"] if p["label"] in ("A Site", "B Site", "C Site")]
        plants = [
            [min(dist(point, s) for s in sites) for point in hypotheses(xy, maps[name])]
            for _, _, samples in rows
            for xy in samples
        ]
        scores = [median(col) for col in zip(*plants)]
        checks[name, "conflicts"] += 1
        checks[name, "plantPrefersCatalog"] += int(scores[0] < min(scores[1:]))
    print("Conflicting start screens", dict(checks))


def main(acquire=False, plan_only=False):
    groups, archived = inputs()
    pins = orjson.loads((ROOT / "overlay-catalog.json").read_bytes())
    changes = orjson.loads((ROOT / "map-changes.json").read_bytes())
    missing = {
        (name, patch)
        for name, patches in groups.items()
        for patch in patches
        if name + "/" + patch not in archived and not changed(name, patch, pins["version"], changes)
    }
    idx = Index(rev=PIN, store=Offline())
    valid, _, _ = inventory(idx)
    tasks = list(plan(idx, valid, missing))
    print(
        "Eligible gaps",
        len(missing),
        "series",
        len(tasks),
        "bytes",
        sum(idx.events[s]["size"] for s, _ in tasks),
        flush=True,
    )
    if plan_only:
        return
    anchors = collect(idx, valid, tasks, acquire)
    print("Screen inputs", len(anchors), "unresolved", sorted(missing - anchors.keys()))
    build, maps = references()
    if build != pins["version"] or anchors.keys() != missing:
        raise ValueError("Incomplete input or different catalog build")
    evidence = {
        name + "/" + patch: evaluate(build, maps[name], patch, rows)
        for (name, patch), rows in sorted(anchors.items())
    }
    if digest(evidence) != "f80aa7ecafcda3d4b3ba890b039e2daa28afa56c68ca3bc30dbb67cd82df65ff":
        raise ValueError("New spatial diagnostics differ from the reviewed sample")
    records = archived | evidence
    totals = audit((groups, records))
    if totals["indexed"] != 210 or totals["screened"] != 171 or totals["approximate"] != 145:
        raise ValueError("Reassess historical coverage")
    original, roster, stats, _ = run(50)
    if stats["partitionHits"] != 50:
        raise ValueError("Expected the archived support partitions")
    _, baseline, _ = summarize(original, roster)
    investigate(baseline | anchors, records, maps)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--acquire", action="store_true")
    parser.add_argument("--plan", action="store_true")
    args = parser.parse_args()
    main(args.acquire, args.plan)
