"""Local participant manifest for the shared analytical worker. No acquisition."""

from uuid import UUID

import orjson
from fastapi import APIRouter, HTTPException

from .config import require_starter, settings, starter_until
from .fusion import digest
from .scopes import Owner, load_scope
from .telemetry import Read, starter

router = APIRouter()


@router.get("/analysis/{sid}/finding-inputs")
def inputs(sid: UUID, owner: Owner):
    if not settings.local:
        raise HTTPException(404)
    require_starter()
    from .history import directory

    scope = load_scope(sid, owner)["snapshot"]
    idx = directory()
    maps = {}
    final = True
    for team, sample in scope["teams"].items():
        for module, group in sample["modules"].items():
            for entry in group["selected"]:
                if entry["source"] != "GRID Starter":
                    continue
                match = entry["id"]
                request = Read(team=team, module=module, matchId=match)
                available, _ = starter(entry, request)
                if not available:
                    final = False
                for game in available:
                    gid = game["mapId"]
                    if entry.get("mapIds") and gid not in entry["mapIds"]:
                        continue
                    if not game["rounds"]:
                        final = False
                        continue
                    key = match, gid
                    record = maps.setdefault(key, dict(
                        sid=match, mapId=gid, name=game["name"], patch=game.get("patch") or "", version=entry["version"],
                        rounds=game["rounds"], members={},
                    ))
                    record["members"].setdefault(idx.resolve(team), dict(team=team, module=module))
    require_starter()
    items = list(maps.values())
    included = {}
    for match, game_id in maps:
        included.setdefault(match, set()).add(game_id)
    complete = {
        match for match, selected in included.items()
        if selected == {game["game_id"] for game in idx.games[match]}
    }
    for item in items:
        item["fullSeries"] = item["sid"] in complete
    result = dict(scopeId=str(sid), maps=items, final=final, until=starter_until.get(),
                  binding=digest([str(sid), items, scope["request"], final, "reference-v2"]))
    if len(orjson.dumps(result)) > 524288:
        raise HTTPException(413)
    require_starter()
    return result
