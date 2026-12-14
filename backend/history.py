"""Loopback-only historical analysis adapter."""

import threading
import time

from fastapi import APIRouter, HTTPException, Query

from analytics.components import Planner
from analytics.index import Index
from backend.config import require_starter

router = APIRouter()
_mutex = threading.Lock()
_directory = None
_expires = 0


def directory():
    global _directory, _expires
    require_starter()
    with _mutex:
        if _directory is None or time.monotonic() > _expires:
            _directory = Index()
            _expires = time.monotonic() + 900
        return _directory


def match(sid):
    idx = directory()
    if sid not in idx.games:
        raise HTTPException(404)
    if sid not in idx.events:
        raise HTTPException(409, "Insufficient Data")
    return Planner(idx).materialize(sid)


@router.get("/teams")
def teams(q: str = ""):
    idx = directory()
    return sorted(
        [
            {"id": tid, "name": row["name"]}
            for tid, row in idx.teams.items()
            if idx.candidates(tid)
            and (not q or any(q.casefold() in key and tid in ids for key, ids in idx.aliases.items()))
        ],
        key=lambda r: r["name"].casefold(),
    )


@router.get("/teams/{tid}/matches")
def matches(tid: str):
    idx = directory()
    if tid not in idx.teams:
        raise HTTPException(404)
    return [idx.record(sid) for sid in idx.candidates(tid)]


@router.get("/teams/{tid}/roster")
def roster(tid: str, series: str | None = None):
    idx = directory()
    if tid not in idx.teams:
        raise HTTPException(404)
    ids = idx.candidates(tid)
    if not ids or (series and series not in ids):
        raise HTTPException(404)
    sid = series or ids[0]
    return {**idx.record(sid), "players": [r for r in idx.roster(sid) if r["team_id"] == tid]}


@router.get("/players/{pid}/matches")
def player_matches(pid: str):
    idx = directory()
    idx.roster("")
    return [
        idx.record(sid)
        for sid in sorted(
            idx.by_player.get(pid, ()), key=lambda s: idx.series[s]["scheduled_start"], reverse=True
        )
        if sid in idx.games
    ]


@router.get("/directory")
def records(q: str = "", offset: int = Query(0, ge=0)):
    idx = directory()
    rows = sorted(
        (idx.record(s) for s in idx.availability), key=lambda r: (r["date"], r["id"]), reverse=True
    )
    filtered = [
        r
        for r in rows
        if q.casefold() in " ".join(str(r[k] or "") for k in ("label", "id", "event", "date")).casefold()
    ]
    return {"total": len(filtered), "series": filtered[offset : offset + 50], "version": idx.rev}


@router.get("/matches/{sid}")
def overview(sid: str):
    result = match(sid)
    maps = result["results"]["maps"]
    verified = {gid: game for gid, game in maps.items() if game["verified"]}
    metadata = directory()
    return {
        "id": sid,
        "source": metadata.rev[:10],
        "algorithm": result["algorithm"],
        "cache": result["cache"],
        "date": metadata.series[sid]["scheduled_start"],
        "competition": metadata.series[sid]["event"],
        "anomalies": result["anomalies"],
        "maps": [
            dict(
                **game,
                id=gid,
                players=result["players"].get(gid, {}),
                casts=sum(c[0][4] == gid for c in result["utility"]),
                observations=sum(len(c[1]) for c in result["positions"] if c[0][4] == gid),
                economy=sum(len(c[2]) for c in result["economy"] if c[0][4] == gid),
            )
            for gid, game in verified.items()
        ],
        "excluded": len(metadata.games[sid]) - len(verified),
        "winner": result["results"]["winner"] if len(verified) == len(metadata.games[sid]) else None,
    }


def events_for(result, gid, number):
    if not result["results"]["maps"].get(gid, {}).get("verified"):
        raise HTTPException(404)
    return sorted(
        ((i, e) for i, e in enumerate(result["kills"]) if e["key"][4:6] == [gid, number]),
        key=lambda pair: pair[1]["key"][:4],
    )


@router.get("/matches/{sid}/events")
def events(sid: str, game: str, number: int = Query(ge=1), cursor: int = Query(default=0, ge=0)):
    result = match(sid)
    rows = events_for(result, game, number)
    data = []
    for i, e in rows[cursor : cursor + 100]:
        names = {p["id"]: p.get("name") for p in e["after"]}
        data.append(
            {
                "index": i,
                "ms": e["key"][1],
                "actor": names.get(e["actor"]),
                "target": names.get(e["target"]),
                "kind": e["kind"],
            }
        )
    return {"events": data, "next": cursor + 100 if len(rows) > cursor + 100 else None}


@router.get("/kills/{sid}/{index}/snapshot")
def snapshot(sid: str, index: int):
    result = match(sid)
    if index < 0 or index >= len(result["kills"]):
        raise HTTPException(404)
    e = result["kills"][index]
    if not result["results"]["maps"][e["key"][4]]["verified"]:
        raise HTTPException(404)
    return e


@router.get("/matches/{sid}/replay")
def replay(
    sid: str,
    index: int = Query(ge=0),
    radius: int = Query(default=10, ge=5, le=30),
    cursor: int = Query(default=0, ge=0),
):
    from analytics.windows import window

    data = match(sid)
    if index >= len(data["kills"]):
        raise HTTPException(404)
    session, ms, _, _, gid, number, _ = data["kills"][index]["key"]
    if not data["results"]["maps"].get(gid, {}).get("verified"):
        raise HTTPException(404)
    points = (
        {"session": key[0], "ms": key[1], "sequence": key[2], "ordinal": key[3], "players": points}
        for key, points in data["positions"]
        if key[0] == session and key[4:6] == [gid, number]
    )
    page = window(points, ms - radius * 1000, ms + radius * 1000, cursor)
    return {**page, "center": ms, "map": gid, "round": number, "source": "GRID"}


@router.get("/sources/recent")
def recent():
    from analytics.store import read
    from backend.config import settings

    data = read(settings.root / "metadata" / "recent.json", {})
    return {
        "checked": data.get("checked"),
        "matches": data.get("rows", []),
        "fresh": time.time() - data.get("checked", 0) < 900,
    }


@router.get("/sources/reference")
def reference(team: str | None = None, offset: int = Query(0, ge=0)):
    from analytics.feeds import Reference

    return Reference().matches(team, 50, offset)


@router.get("/sources/reference/{sid}")
def reference_detail(sid: int):
    from analytics.feeds import Reference

    return Reference().statistics(sid)
