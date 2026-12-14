"""Scope-bound field eligibility. No acquisition or provider calls on a hosted read."""

from datetime import UTC, datetime
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, ConfigDict, Field

from . import auth, cache
from .config import require_starter, settings
from .fusion import digest
from .scopes import Owner, load_scope, sample

router = APIRouter()
VERSION = "coverage-3"
UNSUPPORTED = (
    "Selected item",
    "Switch feed",
    "Cast origin",
    "Landing",
    "Trajectory",
    "Effect shape",
    "Confirmed impact",
    "Floor",
    "Calibrated position",
    "Classification",
    "Outcome window",
)
BASE = (
    "Position",
    "Health",
    "Armor",
    "Alive",
    "Credits",
    "Loadout",
    "Inventory",
    "Equipped flag",
    "Ability list",
    "Charges",
    "Ready flag",
    "Status list",
    "Orientation",
)
CATEGORIES = ("Casts", "Eliminations", "Damage events", "Spike actions")


class Read(BaseModel):
    model_config = ConfigDict(extra="forbid", str_max_length=160)
    module: str | None = None
    team: str | None = None
    matchId: str | None = None
    mapId: str | None = None
    roundId: int | None = Field(default=None, ge=1, le=1000)
    playerId: str | None = None
    abilityId: str | None = None


class LinkRead(Read):
    scopeId: UUID


class Cell(BaseModel):
    name: str
    unit: str
    valid: int | None
    observed: int | None
    expected: int | None
    invalid: int | None
    missing: int | None
    reason: str | None
    completeness: float | None
    duplicates: int | None
    conflicts: int | None
    excluded: int | None
    unknown: int | None
    inapplicable: int | None


def cell(
    name,
    unit,
    valid=None,
    seen=None,
    expected=None,
    reason=None,
    *,
    conflicts=None,
    excluded=None,
    duplicates=None,
):
    return Cell(
        name=name,
        unit=unit,
        valid=valid,
        observed=seen,
        expected=expected,
        invalid=seen - valid if seen is not None and valid is not None else None,
        missing=expected - seen if expected is not None and seen is not None else None,
        reason=reason,
        completeness=valid / expected if expected and valid is not None else None,
        duplicates=duplicates,
        conflicts=conflicts,
        excluded=excluded,
        unknown=expected - valid if expected is not None and valid is not None else None,
        inapplicable=0 if expected is not None else None,
    ).model_dump()


def missing(names, reason):
    return [cell(name, "Unavailable", reason=reason) for name in names]


def reference(entry, q):
    if not cache.permitted():
        raise HTTPException(403)
    source, _ = sample()
    if not source or source["revision"] != entry["version"]:
        return [], "Snapshot changed"
    item = next((x for x in source["payload"] if "vct-" + x["id"] == entry["id"]), None)
    if item is None:
        return [], "Missing record"
    if q.playerId or q.abilityId:
        raise HTTPException(404)
    groups = {}
    for gid, name, n, winner, side, _ in item["rounds"]:
        key = str(gid)
        if entry.get("mapIds") and key not in entry["mapIds"]:
            continue
        if q.mapId and key != q.mapId or q.roundId and n != q.roundId:
            continue
        groups.setdefault((key, name), []).append((n, winner, side))
    out = []
    for (key, name), rows in groups.items():
        seen = set()
        conflict = set()
        for n, _, _ in rows:
            if n in seen:
                conflict.add(n)
            seen.add(n)
        unique = [r for r in rows if r[0] not in conflict]
        count = len(seen)
        cells = [
            cell(
                "Round result",
                "rounds",
                sum(w in (0, 1) for _, w, _ in unique),
                count,
                count,
                conflicts=len(conflict),
                duplicates=len(rows) - count,
                excluded=len(conflict),
            ),
            cell(
                "Winning side",
                "rounds",
                sum(s in ("attack", "defense") for _, _, s in unique),
                count,
                count,
                conflicts=len(conflict),
                duplicates=len(rows) - count,
                excluded=len(conflict),
            ),
        ]
        cells.extend(missing(BASE + CATEGORIES + UNSUPPORTED, "Not in this round projection"))
        out.append(
            {
                "mapId": key,
                "name": name,
                "rounds": sorted(seen),
                "players": [],
                "abilities": [],
                "cells": cells,
                "conflicts": len(conflict),
                "intervals": None,
                "precision": "Round order only",
                "order": "Conflicting" if conflict else "Unknown within rounds",
            }
        )
    return out, None


def starter(entry, q):
    if not settings.local:
        raise HTTPException(403)
    require_starter()
    from analytics.components import Planner, read_chunk
    from analytics.quality import VERSION as COMPONENT
    from analytics.quality import summarize, time_coverage

    from .history import directory

    idx = directory()
    sid = entry["id"]
    if idx.rev != entry["version"] or sid not in idx.events:
        return [], "Snapshot changed"
    planner = Planner(idx)
    hit = read_chunk(planner.path(sid, "quality", digest([idx.version(sid), COMPONENT])))
    if not hit:
        return [], "Run Advanced Analysis to inspect this sample"
    if set(hit["meta"]["anomalies"]) & {"gap", "out_of_order", "malformed", "score_conflict"}:
        return [], "Incomplete or conflicting source partition"
    out = []
    for game in idx.games[sid]:
        gid = game["game_id"]
        if gid not in entry.get("games", []) or q.mapId and gid != q.mapId:
            continue
        raw = hit["data"].get(gid)
        if not raw or q.roundId and str(q.roundId) not in raw["rounds"]:
            continue
        people = {
            p["player_id"]: p["player_name"]
            for p in idx.roster(sid)
            if p["game_id"] == gid and p["participation_status"] == "active"
        }
        abilities = sorted({c[1] for r in raw["rounds"].values() for c in r["casts"] if c[1]})
        if q.playerId and q.playerId not in people or q.abilityId and q.abilityId not in abilities:
            continue
        stats = summarize(raw, q.roundId, q.playerId, q.abilityId)
        cells = [
            cell(
                name,
                "player rows",
                v,
                o,
                stats["rows"],
                "No validated boolean semantics"
                if name == "Equipped flag" and o and not v
                else "Not observed"
                if not o
                else None,
                conflicts=stats["errors"]["conflicts"],
                excluded=stats["errors"]["missingIdentity"],
            )
            for name, v, o in zip(BASE, stats["valid"], stats["observed"], strict=True)
        ]
        for name, field in zip(
            CATEGORIES, ("castCandidates", "eliminations", "damage", "spike"), strict=True
        ):
            cells.append(cell(name, "events", None, stats[field], None, "Event recall unknown"))
        cells.extend(missing(UNSUPPORTED, "No verified evidence at this precision"))
        out.append(
            {
                "mapId": gid,
                "name": game["map"],
                "patch": game["patch"],
                "players": [{"id": p, "name": n} for p, n in people.items()],
                "abilities": abilities,
                "rounds": sorted(map(int, raw["rounds"])),
                "cells": cells,
                "intervals": stats["intervals"],
                "errors": stats["errors"],
                "conflicts": stats["errors"]["conflicts"],
                "unique": stats["unique"],
                "duplicates": stats["duplicates"],
                "rate": stats["rate"],
                "bins": time_coverage(raw, q.roundId, q.playerId),
                "component": COMPONENT,
                "order": "Conflicting"
                if stats["errors"]["cuts"]
                else "Bounded"
                if stats["duplicates"]
                else "Monotone feed sequence",
                "precision": ", ".join(f"{n} decimal places" for n in stats["precision"]),
            }
        )
    return out, None


def project(sid, owner, q) -> dict:
    scope = load_scope(sid, owner)["snapshot"]
    request = scope["request"]
    team = q.team or request["teams"][0]
    module = q.module or request["modules"][0]
    if team not in scope["teams"] or module not in scope["teams"][team]["modules"]:
        raise HTTPException(404)
    group = scope["teams"][team]["modules"][module]
    entry = next((m for m in group["selected"] if q.matchId is None or m["id"] == q.matchId), None)
    if entry is None:
        raise HTTPException(404)
    if entry["source"] == "VCT Reference":
        maps, reason = reference(entry, q)
    elif entry["source"] == "GRID Starter":
        maps, reason = starter(entry, q)
    else:
        maps, reason = [], "No verified field decoder for this source"
    if not maps and not reason:
        raise HTTPException(404)
    lineage = [entry["source"], entry["version"], entry["id"], entry["date"]]
    mask = digest([VERSION, lineage, team, module, maps, reason, entry["coverage"].get("conflicts")])
    key = auth.digest(digest(["field-link", str(owner), str(sid), mask, q.model_dump(mode="json")]))
    return {
        "scopeId": str(sid),
        "kind": "Derived historical statistic",
        "id": key,
        "schemaVersion": 2,
        "algorithmVersion": VERSION,
        "maskDigest": mask,
        "sourceVersions": lineage[:2],
        "matchId": entry["id"],
        "module": module,
        "team": team,
        "requested": group["requested"],
        "eligible": group["eligible"],
        "sampleSize": len(group["selected"]),
        "date": entry["date"],
        "evidenceIds": [key],
        "missingFields": sorted({c["name"] for m in maps for c in m["cells"] if c["observed"] is None}),
        "coverage": "Per inspected unit",
        "uncertainty": "Event recall unknown. No calibrated transform or floor supplied.",
        "processing": entry["coverage"].get("processing", "Unknown"),
        "state": "Partial" if maps else "Insufficient Data",
        "maps": maps,
        "exclusions": entry["coverage"].get("conflicts", []),
        "reason": reason,
        "observedAt": datetime.now(UTC).isoformat(),
        "nextCursor": None,
        "cache": "Read only",
        "expiry": "2027-02-03T23:00:00Z" if entry["source"] == "GRID Starter" else None,
        "limitations": "Observed fields only. Event recall and continuous coverage are unknown.",
    }


@router.get("/analysis/{sid}/quality")
@router.get("/analysis/{sid}/telemetry")
def quality(sid: UUID, owner: Owner, q: Annotated[Read, Query()]) -> dict:
    try:
        return project(sid, owner, q)
    except PermissionError:
        raise HTTPException(403) from None


@router.get("/evidence/{key}/links")
def links(key: str, owner: Owner, q: Annotated[LinkRead, Query()]):
    result = quality(q.scopeId, owner, Read(**q.model_dump(exclude={"scopeId"})))
    if key != result["evidenceIds"][0]:
        raise HTTPException(404)
    return {
        "id": key,
        "scopeId": result["scopeId"],
        "kind": "Field coverage",
        "parents": [
            {
                "kind": "Source record",
                "version": result["sourceVersions"][1],
                "date": result["date"],
                "target": "/api/v1/evidence/" + result["matchId"],
            }
        ],
        "conflicts": result["exclusions"],
        "limitations": result["limitations"],
    }
