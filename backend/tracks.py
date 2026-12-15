"""Per-round historical observations, field-level abstentions and scoped pages."""

from time import time
from typing import Annotated, Literal
from uuid import UUID

import orjson
from fastapi import APIRouter, HTTPException, Query
from pydantic import Field

from .config import require_starter, settings
from .fusion import digest
from .observations import MAX_PAGE, Selection, Window, load_frames, offset, resolve, token
from .scopes import Owner

router = APIRouter()


class Movement(Selection):
    matchId: str
    mapId: str
    playerId: str | None = None
    historicalTeam: str | None = None
    roundId: int | None = Field(None, ge=1, le=1000)
    phase: Literal["Freeze", "Active", "Post-plant", "Unknown"] | None = None
    stepMs: Literal["100", "250", "500", "1000"] = "500"
    cell: Literal["50", "100", "200", "300", "400", "500"] = "200"
    limit: int = Field(100, ge=1, le=100)
    cursor: str | None = None


def ledger(match, gid, n, source):
    require_starter()
    from analytics.components import Planner, read_chunk
    from analytics.timeline import VERSION

    from .history import directory

    idx = directory()
    if not settings.local or idx.rev != source or match not in idx.events:
        raise HTTPException(409)
    result = read_chunk(Planner(idx).path(match, "facts", digest([idx.version(match), VERSION])))
    if not result or set(result["meta"]["anomalies"]) & {
        "conflict",
        "malformed",
        "out_of_order",
        "score_conflict",
    }:
        return None
    return result["data"].get(gid, {}).get(str(n))


def page(q, owner, match, kind):
    report, game = resolve(q, owner, match, q.mapId)
    if q.roundId is not None and q.roundId not in game["rounds"]:
        raise HTTPException(404)
    n = q.roundId or min(game["rounds"])
    result: dict = {
        "schemaVersion": 1,
        "algorithmVersion": "tracks-3",
        "kind": kind,
        "state": "Partial",
        "matchId": match,
        "scopeId": str(q.scopeId),
        "mapId": q.mapId,
        "roundId": n,
        "sourceVersions": report["sourceVersions"],
        "evidenceIds": report["evidenceIds"],
        "nextCursor": None,
        "records": [],
        "summary": {},
        "coverage": {"orderedRounds": len(game["rounds"])},
        "reason": "Only round results are available for this source. This layer requires event evidence.",
    }
    rows = []
    if report["sourceVersions"][0] == "GRID Starter":
        if not settings.local:
            raise HTTPException(403)
        parts, errors = load_frames(match, report, q.mapId)
        result["coverage"]["errors"] = errors
        if parts and (frames := parts.get(str(n))):
            if kind in ("movement", "heatmaps"):
                from analytics.movement import density, select

                if q.playerId and not any(p["id"] == q.playerId for p in game["players"]):
                    raise HTTPException(404)
                samples, part = select(frames, q.playerId, q.historicalTeam, q.phase, int(q.stepMs))
                result["summary"] = {
                    **density([part], int(q.cell)),
                    "stepMs": int(q.stepMs),
                    "validClock": part.get("valid"),
                    "observations": len(samples),
                    "openings": part.get("openings"),
                    "conflicts": part.get("conflicts"),
                    "emptyBins": part.get("emptyBins"),
                    "bins": len(part.get("bins", ())),
                    "participants": part.get("eligible"),
                    "players": sorted({r["id"] for r in samples}),
                    "teams": sorted({r["team"] for r in samples}),
                }
                rows = samples if kind == "movement" else result["summary"]["cells"]
                result["reason"] = (
                    "Raw source grid. Historical alignment is checked separately. No inferred paths."
                )
            else:
                from analytics.timeline import reduce_round

                actions = ledger(match, q.mapId, n, report["sourceVersions"][1])
                if actions is None:
                    result["reason"] = (
                        "Action partition missing or conflicting. Refresh Advanced Analysis."
                    )
                else:
                    data = reduce_round(frames, actions)
                    if kind == "combat":
                        result["summary"] = {
                            k: v for k, v in data.items() if k not in ("combat", "spike")
                        }
                        rows = data["combat"]
                    else:
                        result["summary"] = {k: v for k, v in data["spike"].items() if k != "rows"}
                        rows = data["spike"]["rows"]
                    if q.playerId:
                        rows = [r for r in rows if q.playerId in (r["actor"], r["target"])]
                    if q.eventId:
                        rows = [r for r in rows if q.eventId == r["eventId"]]
                        if not rows:
                            raise HTTPException(404)
                    result["reason"] = (
                        "Event recall unknown. Missing values and unlinked actions remain unknown."
                    )
        else:
            result["reason"] = "Missing or conflicting native data. Refresh Advanced Analysis."
    query = q.model_dump(mode="json", exclude={"cursor"})
    key = digest(
        [kind, str(owner), match, query, report["maskDigest"], digest(rows), result["algorithmVersion"]]
    )
    start = offset(key, q.cursor)
    if start and start >= len(rows):
        raise HTTPException(400)
    result["coverage"]["records"] = (
        len(rows) if report["sourceVersions"][0] == "GRID Starter" and result["summary"] else None
    )
    result["records"] = rows[start : start + q.limit]
    while len(orjson.dumps(result)) > MAX_PAGE - 512 and result["records"]:
        result["records"].pop()
    if rows and not result["records"] or len(orjson.dumps(result)) > MAX_PAGE - 512:
        raise HTTPException(413)
    stop = start + len(result["records"])
    if stop < len(rows):
        result["nextCursor"] = token(key, stop, int(time()) + 600)
    return result


@router.get("/analysis/{sid}/movement")
def movement(sid: UUID, owner: Owner, q: Annotated[Movement, Query()]):
    if sid != q.scopeId:
        raise HTTPException(404)
    return page(q, owner, q.matchId, "movement")


@router.get("/analysis/{sid}/heatmaps")
def heatmaps(sid: UUID, owner: Owner, q: Annotated[Movement, Query()]):
    if sid != q.scopeId:
        raise HTTPException(404)
    return page(q, owner, q.matchId, "heatmaps")


@router.get("/matches/{match_id}/combat")
def combat(match_id: str, owner: Owner, q: Annotated[Window, Query()]):
    return page(q, owner, match_id, "combat")


@router.get("/matches/{match_id}/spike")
def spike(match_id: str, owner: Owner, q: Annotated[Window, Query()]):
    return page(q, owner, match_id, "spike")
