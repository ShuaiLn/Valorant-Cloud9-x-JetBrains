"""Reuse verified extraction independently of map filters, models and supplement refreshes."""

import zstandard as zstd

from backend.cache import key
from backend.config import require_starter, settings
from backend.fusion import digest

from . import stream
from .store import lock


def occupancy(root=None):
    base = root or settings.root
    return {
        name: {
            "bytes": sum(
                p.stat().st_size
                for p in (base / name).rglob("*")
                if p.is_file() and p.suffix in {".pack", ".part", ".zst"}
            ),
            "capacity": limit,
        }
        for name, limit in settings.limits.items()
    }


def dependencies(index, sid):
    games = index.games[sid]
    return digest([index.events[sid]["sha"], games])


def read_chunk(path):
    with lock(path):
        try:
            value = stream.unpack(path)
            path.touch()
            return value
        except FileNotFoundError:
            return None
        except (ValueError, KeyError, zstd.ZstdError):
            path.unlink(missing_ok=True)
            return None


def write_chunk(store, path, value):
    with lock(path), lock(store.root / "processed" / ".promotion"):
        stream.pack(path, value)
        try:
            store.trim("processed", protect=[path])
        except OSError:
            path.unlink(missing_ok=True)


def map_projection(value, module, game):
    if not game:
        return value
    if module == "results":
        return {"maps": {game: value["maps"][game]} if game in value["maps"] else {}, "winner": None}
    if module in {"players", "quality", "frames", "facts", "gear"}:
        return {game: value[game]} if game in value else {}
    return [row for row in value if (row["key"] if module == "kills" else row[0])[4] == game]


class Planner:
    def __init__(self, index, audience="local", root=None, versions=None):
        self.index = index
        self.audience = audience
        self.root = root or index.store.root / "processed"
        self.root.mkdir(parents=True, exist_ok=True)
        self.versions = versions or {}

    def path(self, sid, module, version, game=None, filters=None, model=None):
        return self.root / (
            key(
                version,
                sid,
                module,
                self.versions.get(module, stream.ALGORITHM),
                game,
                filters,
                model,
                "starter-private-1",
                self.audience,
            )
            + ".pack"
        )

    def materialize(self, sid, modules=stream.MODULES, game=None, stats=None, deadline=None):
        require_starter()
        active = stream.plan(modules)
        index = self.index
        if game and game not in {g["game_id"] for g in index.games[sid]}:
            raise ValueError("Map outside series")
        version = dependencies(index, sid)
        meta = {}
        data = {}
        paths = {m: self.path(sid, m, version) for m in modules}
        if "gear" in modules:
            from .profiles import VERSION as GEAR_VERSION

            paths["gear"] = self.path(sid, "gear", digest([index.version(sid), GEAR_VERSION]))
        if "facts" in modules:
            from .timeline import VERSION as FACT_VERSION

            paths["facts"] = self.path(sid, "facts", digest([index.version(sid), FACT_VERSION]))
        if "frames" in modules:
            from .frames import VERSION as FRAME_VERSION

            paths["frames"] = self.path(sid, "frames", digest([index.version(sid), FRAME_VERSION]))
        if "quality" in modules:
            from .quality import VERSION

            paths["quality"] = self.path(sid, "quality", digest([index.version(sid), VERSION]))
        guard = self.root / (digest([sid, version, self.audience]) + ".batch")
        with lock(guard):
            for m, p in paths.items():
                hit = read_chunk(p)
                if hit is not None:
                    data[m] = hit["data"]
                    meta.update(hit["meta"])
            missing = sorted(set(modules) - data.keys())
            counts = {
                "hit": not missing,
                "reused": len(data),
                "processed": len(missing),
                "event_passes": 0,
                "supplement_passes": 0,
                "components": missing,
            }
            if missing:
                # The previous whole-match artifact is trustworthy only under the original signature.
                legacy = (
                    read_chunk(self.root / (stream.cache_key(index, sid, self.audience) + ".pack"))
                    if not self.versions
                    else None
                )
                if (
                    legacy is not None
                    and legacy["version"] == index.version(sid)
                    and set(missing) <= legacy.keys()
                ):
                    raw = legacy
                    counts.update(hit=True, reused=len(modules), processed=0, components=[])
                else:
                    cp = (
                        index.store.root
                        / "checkpoints"
                        / (digest([version, missing, self.audience, self.versions]) + ".cp")
                    )
                    with stream.PROCESSORS:
                        raw = stream.extract(
                            index, sid, missing, checkpoint=cp, stats=counts, deadline=deadline
                        )
                core = {k: raw[k] for k in ("series", "events", "lines", "anomalies")}
                for m in missing:
                    data[m] = raw[m]
                    detail = {**core}
                    if m in ("utility", "quality"):
                        detail.update(
                            extra_casts=raw["extra_casts"],
                            supplement=index.supplements.get(sid, {}).get("sha"),
                        )
                    write_chunk(index.store, paths[m], {"meta": detail, "data": data[m]})
                    meta.update(detail)
            if "utility" in active:
                revision = index.supplements.get(sid, {}).get("sha")
                if meta.get("supplement") != revision:
                    casts, extra = stream.supplemental(index, sid)
                    for row in data["utility"]:
                        row[3] = casts.get((row[0][4], row[0][6], row[1]))
                    meta.update(extra_casts=extra, supplement=revision)
                    counts.update(supplement_passes=int(revision is not None), hit=False)
                    write_chunk(index.store, paths["utility"], {"meta": meta, "data": data["utility"]})
            if stats is not None:
                stats.update(counts)
            out = {m: map_projection(v, m, game) for m, v in data.items()}
            return {
                **meta,
                **out,
                "algorithm": stream.ALGORITHM,
                "version": index.version(sid),
                "cache": {"state": "Reused" if counts["hit"] else "Processed", **counts},
            }

    def batch(self, ids, modules=stream.MODULES):
        requested = list(dict.fromkeys(ids))
        rows = []
        for sid in requested:
            stats = {}
            self.materialize(sid, modules, stats=stats)
            rows.append(stats)
        return {
            "reused": sum(x["hit"] for x in rows),
            "processed": sum(not x["hit"] for x in rows),
            "passes": sum(x["event_passes"] for x in rows),
            "components": rows,
        }

    def aggregate(self, sid, module, compute, requires, *, game=None, filters=None, model=None):
        require_starter()
        stream.plan(requires)
        versions = [
            dependencies(self.index, sid),
            {m: self.versions.get(m, stream.ALGORITHM) for m in requires},
        ]
        if "utility" in requires:
            versions.append(self.index.supplements.get(sid, {}).get("sha"))
        path = self.path(sid, module, digest(versions), game, filters, model)
        with lock(path.with_suffix(".compute")):
            hit = read_chunk(path)
            if hit is not None:
                return hit
            data = self.materialize(sid, requires, game)
            result = compute(data, filters or {})
            write_chunk(self.index.store, path, result)
            return result
