"""Scoped historical profiles. Unavailable stages never inherit cast eligibility."""

from time import time
from typing import Annotated, Literal
from uuid import UUID

import orjson
from fastapi import APIRouter, HTTPException, Query
from pydantic import Field

from .config import require_starter, settings
from .fusion import digest
from .observations import MAX_PAGE, Selection, offset, resolve, token
from .scopes import Owner

router = APIRouter()


class Profile(Selection):
    cell: Literal["50", "100", "200", "300", "400", "500"] = "200"
    mapId: str
    matchId: str
    roundId: int | None = Field(None, ge=1, le=1000)
    playerId: str | None = None
    abilityId: str | None = None
    eventId: str | None = None
    cursor: str | None = None
    limit: int = Field(100, ge=1, le=100)


def historical(report, game, include_frames=False):
    if not settings.local:
        raise HTTPException(403)
    require_starter()
    from analytics.components import Planner, dependencies, read_chunk
    from analytics.frames import VERSION as CLOCK
    from analytics.profiles import VERSION, context, project
    from analytics.timeline import VERSION as FACTS

    from .history import directory

    idx = directory()
    sid = report["matchId"]
    gid = game["mapId"]
    if idx.rev != report["sourceVersions"][1] or sid not in idx.events:
        raise HTTPException(409)
    plan = Planner(idx)
    blocks = {}
    for key, version in (("frames", CLOCK), ("facts", FACTS), ("gear", VERSION), ("utility", None)):
        h = digest([idx.version(sid), version]) if version else dependencies(idx, sid)
        data = read_chunk(plan.path(sid, key, h))
        if not data or set(data["meta"]["anomalies"]) & {
            "malformed",
            "conflict",
            "out_of_order",
            "score_conflict",
            "missing_map",
        }:
            return None
        if key == "utility":
            fresh = data["meta"].get("supplement") == idx.supplements.get(sid, {}).get("sha")
            blocks[key] = [r if fresh else [*r[:3], None] for r in data["data"] if r[0][4] == gid]
        else:
            blocks[key] = data["data"].get(gid)
            if blocks[key] is None:
                return None
    joined = project(
        blocks["frames"], blocks["facts"], blocks["gear"], blocks["utility"], context(idx, sid, gid)
    )

    return (joined, blocks["frames"]) if include_frames else joined


def instance(sid, match, game, event):
    return digest(["ability-instance", str(sid), match, game, event])


def profile(kind, owner, q):
    report, game = resolve(q, owner, q.matchId, q.mapId)
    if q.roundId and q.roundId not in game["rounds"]:
        raise HTTPException(404)
    if q.abilityId and kind != "utility":
        raise HTTPException(422)
    result: dict = {
        "schemaVersion": 1,
        "algorithmVersion": "kit-2",
        "scopeId": str(q.scopeId),
        "matchId": q.matchId,
        "mapId": q.mapId,
        "map": game["name"],
        "patch": game.get("patch"),
        "sourceVersions": report["sourceVersions"],
        "evidenceIds": report["evidenceIds"],
        "kind": kind,
        "state": "Partial",
        "records": [],
        "nextCursor": None,
        "reason": "No authorized event detail for this layer. Use recorded round results.",
        "summary": None,
    }
    rows = []
    if report["sourceVersions"][0] == "GRID Starter":
        data = historical(report, game)
        if data is None:
            result["reason"] = "Missing or conflicting profile partition. Refresh Advanced Analysis."
        else:
            from analytics.profiles import operator, utility

            casts, items, kit, covered, unknown = data
            rows = [
                r
                for r in (casts if kind == "utility" else items)
                if (not q.playerId or r["actor"] == q.playerId)
                and (not q.roundId or r["roundId"] == q.roundId)
                and (not q.abilityId or r["ability"] == q.abilityId)
                and (not q.eventId or r["eventId"] == q.eventId)
            ]
            if q.eventId and not rows:
                raise HTTPException(404)
            if q.roundId:
                kit = {k for k in kit if k[2] == q.roundId}
                covered = {k for k in covered if k[1] == q.roundId}
            if kind == "utility":
                result.update(
                    summary=utility(rows, kit, int(q.cell)),
                    reason="Event state and prior frame are separate. No verified landing, effect or placement density.",
                )
            else:
                summary = operator(rows, covered, int(q.cell))
                summary["unclassifiedMapActions"] = unknown
                if q.playerId:
                    summary["teams"] = []
                result.update(
                    summary=summary,
                    reason="Point evidence only. No continuous selection, transfer, purchase or retention inferred.",
                )
    key = digest(
        [
            kind,
            str(owner),
            q.model_dump(mode="json", exclude={"cursor"}),
            report["maskDigest"],
            digest(rows),
            "kit-2",
        ]
    )
    start = offset(key, q.cursor)
    if start and start >= len(rows):
        raise HTTPException(400)
    if kind == "utility":
        for r in rows:
            r["instanceId"] = instance(q.scopeId, q.matchId, q.mapId, r["eventId"])
    result["count"] = len(rows) if result["summary"] is not None else None
    result["records"] = rows[start : start + q.limit]
    while len(orjson.dumps(result)) > MAX_PAGE - 512 and result["records"]:
        result["records"].pop()
    if rows and not result["records"] or len(orjson.dumps(result)) > MAX_PAGE - 512:
        raise HTTPException(413)
    stop = start + len(result["records"])
    if stop < len(rows):
        result["nextCursor"] = token(key, stop, int(time()) + 600)
    return result


@router.get("/analysis/{sid}/utility")
def utility_view(sid: UUID, owner: Owner, q: Annotated[Profile, Query()]):
    if sid != q.scopeId:
        raise HTTPException(404)
    return profile("utility", owner, q)


@router.get("/analysis/{sid}/operator")
def operator_view(sid: UUID, owner: Owner, q: Annotated[Profile, Query()]):
    if sid != q.scopeId:
        raise HTTPException(404)
    return profile("operator", owner, q)


@router.get("/matches/{match_id}/equipment")
def equipment(match_id: str, owner: Owner, q: Annotated[Profile, Query()]):
    if match_id != q.matchId:
        raise HTTPException(404)
    return profile("equipment", owner, q)


def stage_report(key, owner, q, edges):
    report, game = resolve(q, owner, q.matchId, q.mapId)
    if q.cursor:
        raise HTTPException(422)
    result = {
        "scopeId": str(q.scopeId),
        "matchId": q.matchId,
        "mapId": q.mapId,
        "sourceVersions": report["sourceVersions"],
        "evidenceIds": report["evidenceIds"],
        "algorithmVersion": "stages-1",
        "state": "Insufficient Data",
        "data": None,
        "kind": "interactions" if edges else "lifecycle",
        "reason": "No eligible ability instance or interaction feed. Use the historical round summary.",
    }
    if report["sourceVersions"][0] != "GRID Starter":
        if key != "coverage":
            raise HTTPException(404)
        return result
    if not settings.local:
        raise HTTPException(403)
    records = historical(report, game, True)
    if not records:
        return result
    from analytics.lifecycle import observations

    (casts, *_), parts = records
    rows = [
        r
        for r in casts
        if (not q.roundId or r["roundId"] == q.roundId)
        and (not q.playerId or q.playerId == r["actor"])
        and (not q.abilityId or q.abilityId == r["ability"])
        and (not q.eventId or q.eventId == r["eventId"])
        and (key == "coverage" or instance(q.scopeId, q.matchId, q.mapId, r["eventId"]) == key)
    ]
    if key == "coverage":
        result["reason"] = "Select a cast in this sample to review the available stages."
        return {**result, "casts": len(rows)}
    if len(rows) != 1:
        raise HTTPException(404)
    cast = rows[0]
    data = observations(cast, parts[str(cast["roundId"])])
    if edges:
        data = {k: data[k] for k in ("links", "actual", "participants", "unlinked", "rejected")}
    result.update(
        state="Partial",
        instanceId=key,
        eventId=cast["eventId"],
        data=data,
        reason="No linked target, effect geometry or complete duration. Nearby observations do not establish contact.",
    )
    if len(orjson.dumps(result)) > MAX_PAGE:
        raise HTTPException(413)
    return result


@router.get("/abilities/{key}/lifecycle")
def lifecycle(key: str, owner: Owner, q: Annotated[Profile, Query()]):
    return stage_report(key, owner, q, False)


@router.get("/abilities/{key}/interactions")
def interactions(key: str, owner: Owner, q: Annotated[Profile, Query()]):
    return stage_report(key, owner, q, True)
