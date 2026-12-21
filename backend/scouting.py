"""Source-specific directory views for the scope editor. Never resolve identity by display name."""

from fastapi import APIRouter
from pydantic import BaseModel, ConfigDict, Field

from .scopes import Owner, Selection, candidates, label
from .selection import maps_for, page

router = APIRouter()


class DirectoryRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    team: str = Field(min_length=1, max_length=120)
    limit: int | None = Field(None, ge=1, le=100)
    cursor: str | None = None
    series: str | None = Field(None, max_length=100)


def directory_index():
    from .history import directory

    return directory()


@router.post("/scouting/matches")
def choices(q: DirectoryRequest, owner: Owner = None):
    items = candidates(Selection(teams=[q.team]), q.team)
    if q.limit:
        from .team_catalog import historical

        rows, cursor, revision = page(items, owner, q.team, q.cursor, q.limit)
        return {
            "matches": historical([
                {
                    **label(row),
                    "maps": maps_for(row),
                    "coverage": row.get("coverage"),
                    "participants": [t["id"] for t in directory_index().record(row["id"])["teams"]]
                    if row["source"] == "GRID Starter"
                    else row.get("teamIds", ["vct:" + n for n in row["names"]]),
                }
                for row in rows
            ], owner),
            "nextCursor": cursor,
            "revision": revision,
            "players": [],
        }
    matches = []
    players = []
    for row in items:
        sid = row["id"]
        maps = []
        if row["source"] == "GRID Starter":
            from .history import directory

            idx = directory()
            maps = [{"id": g["game_id"], "name": g["map"], "patch": g["patch"]} for g in idx.games[sid]]
            if q.series == sid:
                players = [
                    {
                        "name": p["player_name"],
                        "agent": p["character_name"],
                        "game": p["game_id"],
                        "status": p["participation_status"],
                    }
                    for p in idx.roster(sid)
                    if p["team_id"] == q.team
                ]
        elif row["source"] == "VCT Reference":
            maps = [{"id": gid, "name": m[0]} for gid, m in row["firstSides"].items()]
        elif q.series == sid:
            from .fusion import digest
            from .history import recent

            players = [
                {"name": p["name"], "status": "Recorded"}
                for match in recent()["matches"]
                if digest(match) == row["version"]
                for t in match["teams"]
                if str(t["id"]) == q.team.split(":", 1)[1]
                for p in t["players"]
            ]
        matches.append({**label(row), "maps": maps})
    return {"matches": matches, "players": players}
