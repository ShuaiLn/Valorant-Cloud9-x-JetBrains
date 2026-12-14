"""Compare catalog orientation hypotheses on independent event anchors. No site labels inferred."""

from collections import defaultdict
from math import dist
from statistics import median

from backend.calibration import atlas, references, unit


def hypotheses(point, record):
    x, y = point
    mx, my = record["xMultiplier"], record["yMultiplier"]
    ox, oy = record["xScalarToAdd"], record["yScalarToAdd"]
    # First candidate is the documented catalog convention. Keep the alternative
    # reflections and quarter-turns separate. Never select one by fitting test data.
    for u, v in ((y, x), (x, y)):
        for sx, sy in ((1, 1), (1, -1), (-1, 1), (-1, -1)):
            yield (ox + sx * u * mx, oy + sy * v * my)


def evaluate(version, record, patch, rows):
    basis = atlas(version, record)
    labels = {p["label"]: p["point"] for p in basis["landmarks"]}
    sites = [p for label, p in labels.items() if label in ("A Site", "B Site", "C Site")]
    spawn = defaultdict(list)
    scales = defaultdict(list)
    plant = []
    outside = 0
    for series, starts, plants in rows:
        for side, xy in starts:
            named = labels.get(side.title() + " Side Spawn")
            if not named:
                continue
            variants = list(hypotheses(xy, record))
            outside += int(not unit(variants[0]))
            spawn[series].append([dist(pt, named) for pt in variants])
            # Diagnostic decimal-unit alternatives about the catalog origin.
            # Neither the center of a spawn nor its label is a surveyed landmark.
            scales[series].append(
                [
                    dist(next(hypotheses([v * factor for v in xy], record)), named)
                    for factor in (0.01, 0.1, 1, 10, 100)
                ]
            )
        for xy in plants:
            uv = next(hypotheses(xy, record))
            outside += int(not unit(uv))
            if sites:
                plant.append(min(dist(uv, p) for p in sites))
    medians = [[median(col) for col in zip(*samples)] for samples in spawn.values()]
    scores = [median(col) for col in zip(*medians)] if medians else []
    unit_checks = [[median(col) for col in zip(*samples)] for samples in scales.values()]
    # A spawn centroid and a planter at event time have unknown landmark error.
    # These distances diagnose compatibility only, even at zero distance.
    return {
        "uuid": record["uuid"],
        "catalog": version,
        "patch": patch,
        "source": "GRID Starter",
        "method": "catalog-spawn-plant-v1",
        "catalogAxes": basis["axes"],
        "catalogScale": basis["scale"],
        "catalogOrigin": basis["origin"],
        "catalogTolerance": basis["tolerance"],
        "orientationDiscrepancies": scores,
        "decimalScaleDiscrepancies": [median(col) for col in zip(*unit_checks)],
        "verifiedHistoricalUnits": None,
        "metadata": bool(record.get("displayIcon") and record.get("mapUrl")),
        "samePatch": basis["catalogPatch"] == patch,
        "series": len(spawn),
        "arithmetic": basis["residual"],
        "inverse": basis["inverseResidual"],
        "controls": basis["controls"],
        "holdouts": basis["holdouts"],
        "spawns": sum(map(len, spawn.values())),
        "spawnMedian": scores[0] if scores else None,
        "alternativeMin": min(scores[1:]) if scores else None,
        "plants": len(plant),
        "nearestSiteMedian": median(plant) if plant else None,
        "outside": outside,
        "floor": None,
        "independentPairedError": None,
        "overlay": False,
    }


def audit(anchors):
    version, records = references()
    return {
        name + "/" + patch: evaluate(version, records[name], patch, rows)
        for (name, patch), rows in sorted(anchors.items())
    }


if __name__ == "__main__":
    import time

    import orjson

    from backend.fusion import digest
    from benchmarks.phase5_evidence import run, summarize
    from scripts.price_catalog import SEED, patch_key, projection, tables
    from scripts.recovery import ROOT

    start = time.perf_counter(), time.process_time()
    series, valid, stats, sizing = run(50)
    counts, anchors, items = summarize(series, valid)
    records = audit(anchors)
    facts = projection(tables(SEED))
    coverage = defaultdict(int)
    for (patch, item), count in items.items():
        if item in ("Spike", "Melee"):
            coverage["excluded"] += count
            continue
        key = {
            "lightShield": "light_armor",
            "heavyShield": "heavy_armor",
            "regenShield": "regen_shield",
        }.get(item, (item or "").lower())
        prices = [v for v in facts.get(key, [[]])[-1] if v[0] <= patch_key(patch)]
        if not prices or patch_key(patch) >= 1312:
            coverage["missing"] += count
        elif prices[-1][-1] == "baseline":
            coverage["baseline"] += count
        elif prices[-1][0] == patch_key(patch):
            coverage[prices[-1][-1]] += count
        else:
            coverage["continuity"] += count
    evidence = {
        "series": len(series),
        "sizing": sizing,
        "counts": counts,
        "records": records,
        "coverage": coverage,
    }
    output = ROOT / "benchmarks" / ("phase5-support-" + digest(evidence) + ".json")
    if not output.exists():
        with output.open("xb") as f:
            f.write(orjson.dumps(evidence, option=orjson.OPT_SORT_KEYS))
    print(output.name, stats, coverage)
    for name, v in records.items():
        print(
            name,
            v["spawns"],
            v["plants"],
            *[
                round(v[k], 5) if v[k] is not None else None
                for k in ("spawnMedian", "alternativeMin", "nearestSiteMedian")
            ],
            v["outside"],
        )
    print(
        len(records),
        sum(r["metadata"] for r in records.values()),
        sum(r["samePatch"] for r in records.values()),
        max(r["arithmetic"] for r in records.values()),
        max(r["inverse"] for r in records.values()),
    )
    print("wall, cpu", time.perf_counter() - start[0], time.process_time() - start[1])
