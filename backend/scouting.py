"""Source-specific directory views for the scope editor. Never resolve identity by display name."""

from fastapi import APIRouter
from pydantic import BaseModel, ConfigDict, Field

from .scopes import Selection, candidates, label

router = APIRouter()


class DirectoryRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    team: str = Field(min_length=1, max_length=120)
    series: str | None = Field(None, max_length=100)


@router.post("/scouting/matches")
def choices(q: DirectoryRequest):
    items = candidates(Selection(teams=[q.team]), q.team)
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
