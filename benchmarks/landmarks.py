"""Offline independent landmark check on a pinned, privately inspected catalog icon."""

import hashlib
from pathlib import Path

from backend.calibration import atlas, catalog
from backend.config import settings

ICON_SHA256 = "d533af2a6fbc09f12579b2d33438a610d5846db61e56842ad3038087155851c2"
# Read visually from the three differently shaded areas before projecting any callout.
# Bounds measure approximate alignment only. Never use them as site polygons.
EXTENTS = {"A Site": (854, 271, 952, 390), "B Site": (429, 391, 569, 471), "C Site": (56, 421, 168, 520)}
PIXEL_ERROR = 1


def check(data):
    residuals = {}
    for label, (left, top, right, bottom) in EXTENTS.items():
        x, y = next(p["point"] for p in data["landmarks"] if p["label"] == label)
        x, y = 1024 * x, 1024 * y
        residuals[label] = round(max(0, left - x, x - right, top - y, y - bottom), 2)
    return residuals


def run():
    version, records = catalog()
    assert version == "13.11.00.6022148"
    icon = Path(settings.root) / "temporary" / ("lotus-catalog-" + version + ".png")
    assert hashlib.sha256(icon.read_bytes()).hexdigest() == ICON_SHA256
    data = atlas(version, next(r for r in records if r["displayName"] == "Lotus"))
    errors = check(data)
    print(
        "Reference",
        version,
        data["controls"],
        data["holdouts"],
        data["residual"],
        data["inverseResidual"],
        errors,
    )
    assert max(errors.values()) <= PIXEL_ERROR


if __name__ == "__main__":
    run()
