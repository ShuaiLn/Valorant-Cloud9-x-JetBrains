"""Versioned 2D catalog references. An asset transform never licenses a feed overlay."""

from dataclasses import dataclass
from itertools import combinations
from math import dist, isfinite

from .config import settings
from .providers import Assets, Unavailable

REFERENCE = "Lotus"
VERSION = "spatial1"
# Normalized atlas resolution. At most one part per million for a numeric round trip.
TOLERANCE = 1e-6


def pair(point):
    return (
        isinstance(point, (list, tuple))
        and len(point) == 2
        and all(type(x) in (int, float) and isfinite(x) for x in point)
    )


def unit(point):
    return pair(point) and all(0 <= x <= 1 for x in point)


@dataclass(frozen=True)
class Basis:
    source: str
    map_id: str
    version: str
    patch: str
    floor: str


@dataclass(frozen=True)
class Transform:
    basis: Basis
    coefficients: tuple
    forward_error: float
    inverse_error: float

    def project(self, point, basis):
        if self.basis != basis or not pair(point):
            return None
        a, b, c, d, e, f = self.coefficients
        x, y = point
        xy = (a * x + b * y + c, d * x + e * y + f)
        return xy if unit(xy) else None

    def inverse(self, point):
        if not unit(point):
            return None
        a, b, c, d, e, f = self.coefficients
        x, y = point[0] - c, point[1] - f
        return ((e * x - b * y) / (a * e - b * d), (a * y - d * x) / (a * e - b * d))


def area(a, b, c):
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])


def fit(basis, controls, holdouts, orientation=1, tolerance=TOLERANCE):
    if (
        not all((basis.floor, basis.version, basis.source, basis.map_id, basis.patch))
        or not holdouts
        or len(controls) < 3
    ):
        raise ValueError("Incomplete calibration")
    points = [*controls, *holdouts]
    if not all(pair(x) and unit(y) for x, y in points) or not 0 < tolerance <= 0.01:
        raise ValueError("Invalid control")
    if len({tuple(x) for x, _ in points}) != len(points):
        raise ValueError("Repeated landmark")
    (p, u), (q, v), (r, w) = max(
        combinations(controls, 3), key=lambda group: abs(area(*(point[0] for point in group)))
    )
    determinant = area(p, q, r)
    if abs(determinant) < 1e-10:
        raise ValueError("Collinear landmarks")

    def line(i):
        a = ((v[i] - u[i]) * (r[1] - p[1]) - (w[i] - u[i]) * (q[1] - p[1])) / determinant
        b = ((w[i] - u[i]) * (q[0] - p[0]) - (v[i] - u[i]) * (r[0] - p[0])) / determinant
        return a, b, u[i] - a * p[0] - b * p[1]

    coeff = (*line(0), *line(1))
    a, b, _, d, e, _ = coeff
    if orientation not in (-1, 1) or not (a * e - b * d) * orientation > 1e-16:
        raise ValueError("Unexpected orientation")
    transform = Transform(basis, coeff, 0, 0)
    forward = inverse = 0.0
    for x, y in points:
        target = transform.project(x, basis)
        if not target:
            raise ValueError("Outside reference frame")
        forward = max(forward, dist(y, target))
        inverse = max(inverse, dist(x, transform.inverse(y)))
    if forward > tolerance or inverse * max(abs(a), abs(b), abs(d), abs(e)) > tolerance:
        raise ValueError("Calibration residual")
    return Transform(basis, coeff, forward, inverse)


def catalog():
    if not settings.local:
        raise Unavailable("Local catalog only")
    client = Assets()
    version = client.version()

    def parse(result):
        fields = (
            "uuid",
            "displayName",
            "xMultiplier",
            "yMultiplier",
            "xScalarToAdd",
            "yScalarToAdd",
            "callouts",
        )
        return [{k: item.get(k) for k in fields} for item in result["data"]]

    return version, client.request("/maps", parse, version=version + "-" + VERSION)


def references():
    """Join the two existing daily cache entries without fetching or serving artwork."""
    version, records = catalog()
    client = Assets()
    if version != client.version():
        raise Unavailable("Catalog changed")
    base = client.request(
        "/maps",
        lambda response: [
            {k: m.get(k) for k in ("uuid", "displayName", "displayIcon", "mapUrl")}
            for m in response["data"]
        ],
        version=version,
    )
    by_id = {m["uuid"]: m for m in base}
    if len(by_id) != len(base):
        raise Unavailable("Ambiguous map")
    return version, {
        r["displayName"].casefold(): {**by_id[r["uuid"]], **r}
        for r in records
        if r["uuid"] in by_id
        and by_id[r["uuid"]]["displayName"] == r["displayName"]
        and r.get("callouts")
    }


def atlas(version, record):
    # The catalog uses Y for horizontal and X for vertical. This tests numerical
    # agreement with catalog metadata only. It cannot verify GRID or building floors.
    mx, my, ox, oy = (record[k] for k in ("xMultiplier", "yMultiplier", "xScalarToAdd", "yScalarToAdd"))
    if not pair((mx, my)) or not pair((ox, oy)) or mx <= 0 or my >= 0:
        raise ValueError("Unsupported axes")
    basis = Basis(
        "Valorant-API", record["uuid"], version, ".".join(version.split(".")[:2]), "Catalog plane"
    )
    labels = []
    points = []
    for row in record.get("callouts") or []:
        loc = row.get("location") or {}
        xy = (loc.get("x"), loc.get("y"))
        if not pair(xy):
            continue
        uv = (xy[1] * mx + ox, xy[0] * my + oy)
        if unit(uv) and all(xy != p for p, _ in points):
            points.append((xy, uv))
            labels.append(" ".join(filter(None, (row.get("superRegionName"), row.get("regionName")))))
    excluded = {
        i for i, label in enumerate(labels) if not i % 3 or label in {"A Site", "B Site", "C Site"}
    }
    controls = [p for i, p in enumerate(points) if i not in excluded]
    held = [p for i, p in enumerate(points) if i in excluded]
    model = fit(basis, controls, held)
    return {
        "catalogVersion": version,
        "catalogPatch": basis.patch,
        "catalogId": basis.map_id,
        "reference": record["displayName"],
        "plane": basis.floor,
        "source": basis.source,
        "controls": len(controls),
        "holdouts": len(held),
        "residual": model.forward_error,
        "inverseResidual": model.inverse_error,
        "tolerance": TOLERANCE,
        "axes": "Horizontal +Y, vertical −X",
        "scale": [mx, my],
        "origin": [ox, oy],
        "landmarks": [
            {"label": label, "point": model.project(x, basis), "world": x}
            for label, (x, _) in zip(labels, points, strict=True)
        ],
    }


def describe(name, patch, source, show_reference):
    out = {
        "map": name,
        "patch": patch,
        "feed": source,
        "version": VERSION,
        "overlay": False,
        "reference": None,
        "landmarks": [],
        "floor": None,
        "navigation": False,
        "reason": "No verified historical transform or floor. Use the observation table.",
    }
    if not settings.local:
        out["reason"] = (
            "No approved hosted atlas or player coordinates. Round evidence remains available."
        )
    elif show_reference:
        try:
            version, records = catalog()
            record = next(row for row in records if row["displayName"].casefold() == name.casefold())
            out.update(atlas(version, record))
            if out["catalogPatch"] != patch:
                out["reason"] = (
                    "Historical patch differs or is unknown. Only the separate catalog reference is shown."
                )
        except (Unavailable, StopIteration, ValueError, KeyError, TypeError, AttributeError):
            out["reason"] = "Reference unavailable. Keep the historical evidence table."
    return out
