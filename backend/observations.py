"""Bounded, permission-checked historical field and map inspections."""

import base64
import hmac
import struct
import time
from typing import Annotated
from uuid import UUID

import orjson
from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, ConfigDict, Field

from . import auth, calibration
from .config import require_starter, settings
from .fusion import digest
from .scopes import Owner
from .telemetry import Read, project

router = APIRouter()
MAX_PAGE = 512 * 1024


class Selection(BaseModel):
    model_config = ConfigDict(extra="forbid", str_max_length=160)
    scopeId: UUID
    module: str
    team: str


class Calibration(Selection):
    matchId: str
    patch: str | None = None
    source: str | None = None
    reference: bool = False


class Window(Selection):
    mapId: str
    roundId: int | None = Field(None, ge=1, le=1000)
    limit: int = Field(100, ge=1, le=100)
    cursor: str | None = None
    eventId: str | None = None
    playerId: str | None = None


def resolve(q, owner, match, map_id):
    report = project(q.scopeId, owner, Read(team=q.team, module=q.module, matchId=match, mapId=map_id))
    if not report["maps"] or report["maps"][0]["mapId"] != map_id:
        raise HTTPException(404)
    return report, report["maps"][0]


@router.get("/maps/{map_id}/calibration")
def calibrate(map_id: str, owner: Owner, q: Annotated[Calibration, Query()]):
    report, game = resolve(q, owner, q.matchId, map_id)
    source = report["sourceVersions"][0]
    if q.patch is not None and q.patch != game.get("patch") or q.source and q.source != source:
        raise HTTPException(409, "Incompatible map version or source")
    result = calibration.describe(game["name"], game.get("patch"), source, q.reference)
    return {
        **result,
        "scopeId": str(q.scopeId),
        "mapId": map_id,
        "matchId": q.matchId,
        "sourceVersions": report["sourceVersions"],
        "evidenceIds": report["evidenceIds"],
    }


def token(scope, start, expires):
    raw = struct.pack(">IQ", start, expires)
    mac = bytes.fromhex(auth.digest("observations/v1/" + scope + raw.hex()))
    return base64.urlsafe_b64encode(raw + mac).decode("ascii").rstrip("=")


def offset(scope, cursor):
    if cursor is None:
        return 0
    try:
        raw = base64.b64decode(cursor + "=" * (-len(cursor) % 4), altchars=b"-_", validate=True)
        start, expiry = struct.unpack(">IQ", raw[:12])
        if hmac.compare_digest(token(scope, start, expiry), cursor) and time.time() < expiry:
            return start
    except (ValueError, struct.error):
        pass
    raise HTTPException(400, "Invalid or expired observation cursor")


def load_frames(match, report, map_id):
    if not settings.local:
        raise HTTPException(403)
    require_starter()
    from analytics.components import Planner, read_chunk
    from analytics.frames import VERSION

    from .history import directory

    idx = directory()
    if idx.rev != report["sourceVersions"][1] or match not in idx.events:
        raise HTTPException(409)
    hit = read_chunk(Planner(idx).path(match, "frames", digest([idx.version(match), VERSION])))
    if not hit:
        return None, {}
    errors = hit["meta"]["anomalies"]
    if set(errors) & {
        "malformed",
        "malformed_clock",
        "out_of_order",
        "conflict",
        "score_conflict",
        "missing_map",
    }:
        return None, errors
    return hit["data"].get(map_id), errors


def detail(frames, index, player):
    from analytics.frames import inspect

    result = {}
    for label, n in (("before", index - 1), ("at", index), ("after", index + 1)):
        if not 0 <= n < len(frames) or n != index and frames[max(n, index)][9]:
            result[label] = None
            continue
        rows = inspect(frames, n)
        if player:
            rows = [r for r in rows if r["id"] == player]
        result[label] = {
            "eventId": frames[n][4],
            "time": frames[n][5],
            "offsetMs": (frames[n][1] - frames[index][1]) / 1e6,
            "lanes": rows,
        }
    return result


@router.get("/matches/{match_id}/observations")
def observations(match_id: str, owner: Owner, q: Annotated[Window, Query()]):
    report, game = resolve(q, owner, match_id, q.mapId)
    if q.roundId is not None and q.roundId not in game["rounds"]:
        raise HTTPException(404)
    if q.playerId and not q.eventId or q.eventId and q.cursor:
        raise HTTPException(422)
    round_id = q.roundId or min(game["rounds"])
    out: dict = {
        "scopeId": str(q.scopeId),
        "matchId": match_id,
        "mapId": q.mapId,
        "sourceVersions": report["sourceVersions"],
        "evidenceIds": report["evidenceIds"],
        "algorithmVersion": "native-1",
        "state": "Partial",
        "nextCursor": None,
        "events": [],
        "reason": None,
        "anomalies": {},
        "detail": None,
    }
    frames = None
    if report["sourceVersions"][0] == "GRID Starter":
        if not settings.local:
            raise HTTPException(403)
        from analytics.frames import events

        parts, errors = load_frames(match_id, report, q.mapId)
        out["anomalies"] = errors
        if not parts or not (frames := parts.get(str(round_id))):
            out["reason"] = "Missing or conflicting state partition. Refresh Advanced Analysis."
            rows = []
        else:
            rows = [dict(row, roundId=round_id) for row in events(frames)]
            out["reason"] = "Event-bound updates only. Omitted fields retain their own clock."
    else:
        out["reason"] = "Round order only. Native timing, player lanes and positions unavailable."
        rows = [
            {
                "roundId": n,
                "time": None,
                "players": None,
                "order": "Round order only",
                "type": "Recorded round",
            }
            for n in game["rounds"]
            if q.roundId is None or n == q.roundId
        ]
    scope = digest(
        [
            str(owner),
            match_id,
            q.model_dump(mode="json", exclude={"cursor"}),
            report["maskDigest"],
            out["algorithmVersion"],
            digest(rows),
        ]
    )
    start = offset(scope, q.cursor)
    if start and start >= len(rows):
        raise HTTPException(400)
    if q.eventId:
        event = next((v for v in rows if v.get("eventId") == q.eventId), None)
        if not frames or not event:
            raise HTTPException(404)
        out["detail"] = detail(frames, event["causalIndex"], q.playerId)
        if q.playerId and not out["detail"]["at"]["lanes"]:
            raise HTTPException(404)
        out["events"] = [event]
    else:
        out["events"] = rows[start : start + q.limit]
        while len(orjson.dumps(out)) > MAX_PAGE - 512 and out["events"]:
            out["events"].pop()
        if rows and not out["events"]:
            raise HTTPException(413, "Record exceeds the window budget")
        stop = start + len(out["events"])
        if stop < len(rows):
            out["nextCursor"] = token(scope, stop, int(time.time()) + 600)
    if len(orjson.dumps(out)) > MAX_PAGE:
        raise HTTPException(413, "Select a single participant")
    return out


class Replay(Selection):
    timeline: bool = False
    spatial: bool = False
    mapId: str
    roundId: int = Field(ge=1, le=1000)
    limit: int = Field(100, ge=1, le=100)
    cursor: str | None = None
    start: int = Field(0, ge=0, le=2**31 - 1)
    eventId: str | None = None


# Use the same ordered partition and scoped cursor for the lightweight rail.
TIMELINE_FIELDS = frozenset(
    [
        "eventId",
        "tickNs",
        "time",
        "ordinal",
        "sequence",
        "session",
        "type",
        "role",
        "action",
        "order",
        "break",
        "paused",
        "elapsedMs",
    ]
)


def projection(active, q, report):
    from analytics import replay

    binding = (str(q.scopeId), q.module, q.team, report["maskDigest"])
    return replay.project_round(active, q.mapId, str(q.roundId), binding)


def replay_page(result, data, q, key):
    events = data["events"]
    result["kills"] = [
        {
            "index": i,
            "eventId": e["eventId"],
            "time": e["time"],
            "actor": e["action"].get("actor"),
            "target": e["action"].get("target"),
        }
        for i, e in enumerate(events)
        if e.get("role") == "Elimination"
    ]
    start = offset(key, q.cursor) if q.cursor else q.start
    if q.eventId:
        start = next((i for i, r in enumerate(events) if r["eventId"] == q.eventId), -1)
    if not 0 <= start < len(events):
        raise HTTPException(404)
    result.update(start=start, total=len(events), bounds=data["bounds"], hasFacts=data["hasFacts"])
    available = MAX_PAGE - len(orjson.dumps(result)) - 256
    for row in events[start : start + q.limit]:
        if getattr(q, "timeline", False):
            row = {
                **{k: v for k, v in row.items() if k in TIMELINE_FIELDS},
                **(
                    {
                        "samples": {
                            pid: {
                                k: v
                                for k, v in lane.items()
                                if k in ("position", "alive", "currentHealth", "possession", "side")
                                and v
                                and (k == "side" or v[2] == "Exact")
                            }
                            for pid, lane in row["lanes"].items()
                        },
                        "lifeSupport": row["lifeSupport"],
                        "objectiveConflict": row["objectiveConflict"],
                    }
                    if getattr(q, "spatial", False)
                    else {}
                ),
                "positions": [
                    pid
                    for pid, lane in row["lanes"].items()
                    if lane.get("position") and lane["position"][2] == "Exact"
                ],
            }
        available -= len(orjson.dumps(row)) + 1
        if available < 0:
            break
        result["events"].append(row)
    if not result["events"]:
        raise HTTPException(413, "Replay record exceeds budget")
    stop = start + len(result["events"])
    if stop < len(events):
        result["nextCursor"] = token(key, stop, int(time.time()) + 600)
    return result


@router.get("/matches/{match_id}/replay/windows")
def replay_windows(match_id: str, owner: Owner, q: Annotated[Replay, Query()]):
    report, game = resolve(q, owner, match_id, q.mapId)
    if q.roundId not in game["rounds"]:
        raise HTTPException(404)
    if q.cursor and (q.start or q.eventId) or q.start and q.eventId:
        raise HTTPException(422)
    result: dict = {
        "scopeId": str(q.scopeId),
        "matchId": match_id,
        "mapId": q.mapId,
        "roundId": q.roundId,
        "kind": "replay",
        "algorithmVersion": "replay-2",
        "sourceVersions": report["sourceVersions"],
        "evidenceIds": report["evidenceIds"],
        "mask": report["maskDigest"],
        "state": "Insufficient Data",
        "nextCursor": None,
        "start": 0,
        "total": None,
        "events": [],
        "participants": [],
        "roundCount": len(game["rounds"]),
        "reason": "Round order only. No permitted ten-player replay for this source. Review historical round evidence below.",
    }
    if report["sourceVersions"][0] == "GRID Starter":
        if not settings.local:
            raise HTTPException(403)
        from analytics import replay

        from .history import directory

        idx = directory()
        active = replay.load(idx, owner, match_id, report["sourceVersions"][1])
        result["reason"] = "Missing or conflicting replay partition. Refresh Advanced Analysis."
        n = str(q.roundId)
        if active and active[0].get(q.mapId, {}).get(n):
            data = projection(active, q, report)
            people = replay.roster(idx, match_id, q.mapId)
            result.update(
                state="Partial",
                participants=people,
                frame=data["frame"],
                reason="Observed events only. Historical alignment is checked separately. No inferred paths.",
            )
            key = digest(
                [
                    "replay",
                    str(owner),
                    match_id,
                    q.model_dump(mode="json", exclude={"cursor", "start", "eventId", "timeline", "spatial"}),
                    report["maskDigest"],
                    replay.VERSION,
                    active[2],
                    people,
                ]
            )
            result = replay_page(result, data, q, key)
    if not result["events"] and (q.start or q.cursor or q.eventId):
        raise HTTPException(404)
    if len(orjson.dumps(result)) > MAX_PAGE:
        raise HTTPException(413)
    return result


class Moment(Selection):
    matchId: str
    mapId: str
    roundId: int = Field(ge=1, le=1000)
    seconds: int = Field(default=10, ge=5, le=3600, multiple_of=5)


def moment_data(q, owner):
    report, game = resolve(q, owner, q.matchId, q.mapId)
    if q.roundId not in game["rounds"] or report["sourceVersions"][0] != "GRID Starter":
        raise HTTPException(404)
    if not settings.local:
        raise HTTPException(403)
    from analytics import replay

    from .history import directory

    idx = directory()
    active = replay.load(idx, owner, q.matchId, report["sourceVersions"][1])
    number = str(q.roundId)
    if not active or not active[0].get(q.mapId, {}).get(number):
        raise HTTPException(404)
    return (
        projection(active, q, report)["events"],
        replay.roster(idx, q.matchId, q.mapId),
        report,
    )


def moment(rows, event_id, seconds):
    index = next(
        (i for i, r in enumerate(rows) if r["eventId"] == event_id and r["role"] == "Elimination"), None
    )
    if index is None:
        raise HTTPException(404)

    def diff(row):
        return (int(row["tickNs"]) - int(rows[index]["tickNs"])) / 1e6

    def allowed(j):
        if not 0 < j < len(rows):
            return False
        a, b = rows[j - 1 : j + 1]
        return (
            a["session"] == b["session"]
            and not (a["paused"] or b["paused"] or b["break"])
            and "Conflicting" not in (a["order"], b["order"])
            and 0 <= int(b["tickNs"]) - int(a["tickNs"]) <= 3_000_000_000
            and max(abs(diff(a)), abs(diff(b))) <= seconds * 1000
        )

    low = high = index
    while allowed(low):
        low -= 1
    while allowed(high + 1):
        high += 1

    def sample(i):
        return {"index": i, "event": rows[i], "offsetMs": diff(rows[i])} if low <= i <= high else None

    return {
        "eventId": event_id,
        "index": index,
        "low": low,
        "high": high,
        "before": sample(index - 1),
        "at": sample(index),
        "after": sample(index + 1),
        "lowerMs": diff(rows[low]),
        "upperMs": diff(rows[high]),
    }


@router.get("/kills/{event_id}/snapshot")
def snapshot(event_id: str, owner: Owner, q: Annotated[Moment, Query()]):
    events, people, report = moment_data(q, owner)
    result = moment(events, event_id, q.seconds)
    result.update(
        participants=people,
        sourceVersions=report["sourceVersions"],
        evidenceIds=report["evidenceIds"],
        scopeId=str(q.scopeId),
        matchId=q.matchId,
        mapId=q.mapId,
        roundId=q.roundId,
    )
    if len(orjson.dumps(result)) > MAX_PAGE:
        raise HTTPException(413)
    return result


@router.get("/deaths/{event_id}/analysis")
def death_evidence(event_id: str, owner: Owner, q: Annotated[Moment, Query()]):
    rows, people, report = moment_data(q, owner)
    from analytics.deaths import assess

    index = next(
        (i for i, r in enumerate(rows) if r["eventId"] == event_id and r["role"] == "Elimination"), None
    )
    if index is None:
        raise HTTPException(404)
    result = assess(rows, index, people)
    result.update(sourceVersions=report["sourceVersions"], evidenceIds=report["evidenceIds"])
    if len(orjson.dumps(result)) > MAX_PAGE:
        raise HTTPException(413)
    return result


class Pattern(Moment):
    history: bool = False
    start: int = Field(0, ge=0, le=100000)


@router.get("/players/{player_id}/death-patterns")
def death_patterns(player_id: str, owner: Owner, q: Annotated[Pattern, Query()]):
    report, game = resolve(q, owner, q.matchId, q.mapId)
    if (
        not settings.local
        or report["sourceVersions"][0] != "GRID Starter"
        or q.roundId not in game["rounds"]
        or player_id not in {p["id"] for p in game["players"]}
    ):
        raise HTTPException(404)
    from analytics import replay
    from analytics.deaths import opportunity, patterns

    from .history import directory
    from .scopes import load_scope

    sample = load_scope(q.scopeId, owner)["snapshot"]["teams"][q.team]["modules"][q.module]["selected"]
    chosen = [m for m in sample if q.history or m["id"] == q.matchId]
    if len(chosen) > 10:
        raise HTTPException(413, "Select up to ten series")
    items = []
    unavailable = 0
    idx = directory()
    for entry in chosen:
        sid = entry["id"]
        if entry["source"] != "GRID Starter" or not (
            active := replay.load(idx, owner, sid, entry["version"])
        ):
            unavailable += 1
            continue
        for g in idx.games[sid]:
            gid = g["game_id"]
            if entry.get("mapIds") and gid not in entry["mapIds"]:
                continue
            people = replay.roster(idx, sid, gid)
            p = next((p for p in people if p["id"] == player_id), None)
            if not p:
                continue
            for n, rows in active[0].get(gid, {}).items():
                facts = active[1].get(gid, {}).get(n)
                if not facts:
                    unavailable += 1
                    continue
                items.append(opportunity(replay.build(rows, facts)["events"], people, p, sid, g, n))
    result = patterns(items)
    result["unavailable"] = unavailable
    result["patterns"] = result["patterns"][q.start : q.start + 10]
    if len(orjson.dumps(result)) > MAX_PAGE:
        raise HTTPException(413)
    return result
