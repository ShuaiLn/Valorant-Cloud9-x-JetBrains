"""Read-only compatibility audit. No event decoding, acquisition or position export."""

from collections import Counter
from pathlib import Path

import orjson

from benchmarks.feasibility import PIN
from benchmarks.heatmap_inventory import inputs


def version(v):
    major, minor = v.split(".")[:2]
    return int(major), int(minor)


def audit(combined=None):
    groups, records = combined if combined is not None else inputs()
    changes = orjson.loads(Path("frontend/src/map-changes.json").read_bytes())
    catalog = orjson.loads(Path("frontend/src/overlay-catalog.json").read_bytes())
    pins = {p["name"]: p for p in catalog["maps"]}
    builds = {r["catalog"] for r in records.values()}
    if len(builds) != 1:
        raise ValueError("Inspect catalog scope")
    build = builds.pop()
    if (
        catalog["source"] != "GRID Starter"
        or catalog["version"] != build
        or catalog["revision"] != PIN
        or len(pins) != len(catalog["maps"])
        or pins.keys() != groups.keys()
    ):
        raise ValueError("Display catalog identity mismatch")
    totals = Counter()
    print("Catalog", build, "· combined screens" if combined else "· archived screens only")
    for name, patches in sorted(groups.items()):
        stats = Counter(indexed=len(patches))
        signatures = set()
        conflicts = []
        eligible = []
        pin = pins[name]
        for patch in sorted(patches, key=version):
            a, b = sorted((version(build), version(patch)))
            changed = any(name in maps and a < version(v) <= b for v, maps in changes.items())
            stats["changed"] += int(changed)
            row = records.get(name + "/" + patch)
            if not row:
                stats["untested"] += 1
                continue
            if row["patch"] != patch or row["source"] != "GRID Starter":
                raise ValueError("Historical identity mismatch")
            if (
                row["floor"]
                or row["verifiedHistoricalUnits"]
                or row["independentPairedError"] is not None
                or row["overlay"]
            ):
                raise ValueError("Review new evidence independently")
            stats["screened"] += 1
            stats["testedAcrossChange"] += int(changed)
            signatures.add(
                (row["uuid"], row["catalogAxes"], *row["catalogScale"], *row["catalogOrigin"])
            )
            axes, scales = row["orientationDiscrepancies"], row["decimalScaleDiscrepancies"]
            if (
                not row["metadata"]
                or row["controls"] < 3
                or not row["holdouts"]
                or row["arithmetic"] > row["catalogTolerance"]
                or row["inverse"] * max(map(abs, row["catalogScale"])) > row["catalogTolerance"]
                or len(axes) != 8
                or len(scales) != 5
            ):
                raise ValueError("Missing catalog or comparison evidence")
            stats["outside"] += row["outside"]
            stats["unitFactorPreferred"] += int(scales[2] < min(scales[:2] + scales[3:]))
            if (
                row["catalogAxes"] != "Horizontal +Y, vertical −X"
                or row["uuid"] != pin["uuid"]
                or row["catalogScale"] + row["catalogOrigin"] != pin["transform"]
                or not row["spawns"]
                or not row["plants"]
                or row["outside"]
                or not scales[2] < min(scales[:2] + scales[3:])
            ):
                raise ValueError("Reassess display evidence")
            if axes[0] < min(axes[1:]):
                stats["axesPreferred"] += 1
                if not changed:
                    eligible.append(patch)
            else:
                conflicts.append(patch)

        def screen_scope(values, map_name=name):
            return [v for v in values if combined is not None or map_name + "/" + v in records]

        if (
            eligible != screen_scope(pin["patches"])
            or conflicts != screen_scope(pin["conflicts"])
            or bool(eligible) != bool(pin["sha256"])
            or (eligible and len(bytes.fromhex(pin["sha256"])) != 32)
            or len(bytes.fromhex(pin["geometry"])) != 32
        ):
            raise ValueError("Display inventory differs from historical screens")
        stats["approximate"] = len(eligible)
        stats["raw"] = len(patches) - len(eligible)
        if len(signatures) != 1:
            raise ValueError("No unique catalog basis for map")
        print(
            name,
            stats["indexed"],
            stats["changed"],
            stats["screened"],
            stats["axesPreferred"],
            conflicts,
            "opt-in",
            len(eligible),
        )
        totals.update(stats)
    if totals["screened"] != len(records):
        raise ValueError("Unmatched evidence")
    print(dict(totals))
    return totals


if __name__ == "__main__":
    audit()
