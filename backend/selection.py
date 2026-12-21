"""Indexed cohort selection. Never acquire events to browse or preview a directory."""

import re
from datetime import UTC, datetime
from typing import Literal

from fastapi import HTTPException
from pydantic import BaseModel, ConfigDict, Field, model_validator

from .auth import selection_session
from .fusion import digest


class Criteria(BaseModel):
    model_config = ConfigDict(extra="forbid", str_max_length=160, strict=True)
    recent: int | None = Field(None, ge=1, le=500)
    startAt: str | None = None
    endAt: str | None = None
    seriesIds: list[str] | None = Field(None, min_length=1, max_length=500)
    instances: dict[str, list[str]] = Field(default_factory=dict, max_length=500)
    policy: Literal["Latest Actual", "Latest Complete"] = "Latest Actual"
    modules: list[str] | None = Field(None, min_length=1, max_length=24)
    filters: dict[str, str] = Field(default_factory=dict, max_length=13)

    @model_validator(mode="after")
    def valid(self):
        for value in (self.startAt, self.endAt):
            if value is not None:
                if not re.fullmatch(r"\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,6})?Z", value):
                    raise ValueError("Expected UTC")
                datetime.fromisoformat(value)
        if (
            self.startAt
            and self.endAt
            and datetime.fromisoformat(self.startAt) >= datetime.fromisoformat(self.endAt)
        ):
            raise ValueError("Empty range")
        if bool(self.recent) == bool(self.seriesIds or self.instances):
            raise ValueError("Choose recent or exact")
        if self.seriesIds and not self.instances.keys() <= set(self.seriesIds):
            raise ValueError("Unrelated map")
        if sum(map(len, self.instances.values())) > 500:
            raise ValueError("Too many instances")
        for group in [
            self.seriesIds or list(self.instances) or None,
            self.modules,
            *self.instances.values(),
        ]:
            if group is not None and (not group or not all(group) or len(group) != len(set(group))):
                raise ValueError("Invalid identities")
        if self.filters.keys() - {
            "patch",
            "player",
            "agent",
            "role",
            "side",
            "ability",
            "equipment",
            "composition",
            "region",
            "season",
            "tournament",
            "map_name",
        }:
            raise ValueError("Unknown filter")
        return self


def page(rows, owner, query, cursor, limit=25):
    revision = digest([str(owner), selection_session.get(), query, rows])

    def token(i):
        return digest([revision, i])

    start = 0
    if cursor is not None:
        start = next((i for i in range(1, len(rows)) if token(i) == cursor), None)
        if start is None:
            raise HTTPException(409, "Directory changed. Refresh the selection.")
    import orjson

    end = start
    used = 2048
    for item in rows[start : start + limit]:
        size = len(orjson.dumps(item)) + 1
        if size + used > 524288:
            if end == start:
                raise HTTPException(413, "Directory record too large")
            break
        used += size
        end += 1
    return rows[start:end], token(end) if end < len(rows) else None, revision


def maps_for(row):
    if row["source"] == "GRID Starter":
        from .history import directory

        return [
            {
                "id": g["game_id"],
                "name": g["map"],
                "patch": g["patch"],
                "names": [g["team1_name"], g["team2_name"]],
                "participantIds": [g["team1_id"], g["team2_id"]],
                "scores": [
                    int(v) if str(v).isascii() and str(v).isdigit() else None
                    for v in (g["team1_score"], g["team2_score"])
                ],
                "score": f"{g['team1_score']} – {g['team2_score']}"
                if g["team1_score"] and g["team2_score"]
                else "",
            }
            for g in directory().games[row["id"]]
            if g["game_id"] in row["games"]
        ]
    if row["source"] == "VCT Reference":
        return [
            {
                "id": gid, "name": name, "score": row.get("scores", {}).get(gid, ""),
                "names": row["names"], "participantIds": ["vct:" + n for n in row["names"]],
            }
            for gid, name in zip(row["orderedMapIds"], row["mapNames"], strict=True)
            if gid in row.get("mapIds", row["orderedMapIds"])
        ]
    return []


def narrow(row, ids):
    if not ids:
        return row
    field = "games" if "games" in row else "mapIds"
    valid = [i for i in row.get(field, row.get("orderedMapIds", [])) if i in ids]
    return {**row, field: valid, "full": False} if valid else None


def indexed(q, team):
    from .scopes import Selection, candidates

    c = q.cohorts[team]
    if not team.startswith(("vct:", "grid:", "cito:")):
        from .config import settings

        if not settings.local:
            raise HTTPException(404)
        from .history import directory

        if team not in directory().teams:
            raise HTTPException(404)
    sub = Selection.model_validate(
        {
            **q.model_dump(exclude={"cohorts", "relationship", "revision"}),
            "teams": [team],
            "mode": c.policy,
            "modules": c.modules or q.modules,
            **c.filters,
        }
    )
    ids = c.seriesIds or list(c.instances)
    rows = candidates(sub, team)
    if ids:
        found = {r["id"]: r for r in rows}
        if not set(ids) <= found.keys() or any(
            not set(games) <= {m["id"] for m in maps_for(found[sid])}
            for sid, games in c.instances.items()
        ):
            raise HTTPException(409, "Exact membership unavailable")
        rows = [narrow(found[i], c.instances.get(i)) for i in ids]
    start = datetime.fromisoformat(c.startAt) if c.startAt else datetime.min.replace(tzinfo=UTC)
    end = datetime.fromisoformat(c.endAt) if c.endAt else datetime.max.replace(tzinfo=UTC)
    rows = [r for r in rows if start <= datetime.fromisoformat(r["start"]) < end]
    if ids and len(rows) != len(ids):
        raise HTTPException(409, "Exact membership outside range")
    return sub.model_copy(update={"n": c.recent or len(ids)}), rows


def binding(sid):
    # Store only a workspace-specific verifier in private cursor state.
    return digest(["selection-1", str(sid), selection_session.get()])


def check_binding(row):
    if (
        selection_session.get()
        and row["request"].get("cohorts")
        and (
            not row["positions"]
            or any(v.get("binding") != binding(row["id"]) for v in row["positions"].values())
        )
    ):
        raise HTTPException(404)


def prepare(q):
    groups = {team: indexed(q, team) for team in q.teams}
    if q.relationship == "direct":
        a, b = q.teams
        right = {r["id"]: r for r in groups[b][1]}
        paired = {a: [], b: []}
        for row in groups[a][1]:
            other = right.get(row["id"])
            if not other or other["version"] != row["version"]:
                continue
            games = {m["id"] for m in maps_for(row)}
            if games:
                common = games.intersection(m["id"] for m in maps_for(other))
                if not common:
                    continue
                row, other = narrow(row, common), narrow(other, common)
            paired[a].append(row)
            paired[b].append(other)
        if not q.cohorts[a].recent and len(paired[a]) != groups[a][0].n:
            raise HTTPException(409, "No matching encounter")
        groups = {k: (groups[k][0], v) for k, v in paired.items()}
    groups = {team: (sub, project(rows, sub)) for team, (sub, rows) in groups.items()}
    if q.relationship == "direct":
        for left, right in zip(groups[a][1], groups[b][1], strict=True):
            if left["coverage"].get("filterMiss") or right["coverage"].get("filterMiss"):
                left["coverage"] = right["coverage"] = {"filterMiss": True}
                continue
            if left["maps"] or right["maps"]:
                common = {m["id"] for m in left["maps"]}.intersection(m["id"] for m in right["maps"])
                if not common:
                    left["coverage"] = right["coverage"] = {"filterMiss": True}
                    continue
                for row in (left, right):
                    row["maps"] = [m for m in row["maps"] if m["id"] in common]
                    if "games" in row:
                        row["games"] = [m["id"] for m in row["maps"]]
                        row["coverage"] = {**row["coverage"], "filteredGames": row["games"]}
            if groups[a][0].mode == "Latest Complete":
                from .scopes import describe

                av, bv = (r["coverage"]["features"] for r in (left, right))
                agreed = {k: v for k, v in av.items() if bv.get(k) == v}
                if av != bv:
                    left["coverage"] = right["coverage"] = describe(agreed, "Partial")
    revision = digest(
        [
            q.model_dump(mode="json", exclude={"search_id", "revision"}),
            {k: v[1] for k, v in groups.items()},
        ]
    )
    if q.revision and q.revision != revision:
        raise HTTPException(409, "Selection changed")
    return groups, revision


def directory_coverage(row):
    from .scopes import describe

    if "coverage" in row:
        return row["coverage"]
    from .history import directory

    idx = directory()
    values = {"results": "Available"}
    if row["id"] not in idx.events:
        values["kills"] = "Missing"
    return describe(values, "Pending", "Local only")


def preview(q):
    from .scopes import evaluate

    groups, revision = prepare(q)
    samples = {}
    for team, (sub, rows) in groups.items():
        modules = {}
        for name in sub.modules:
            chosen = []
            unknown = 0
            for row in rows:
                if row["coverage"].get("filterMiss"):
                    continue
                missing = evaluate(sub.features(name), directory_coverage(row))["missing"]
                pending = "Unknown" in missing.values()
                if sub.mode == "Latest Complete" and missing:
                    unknown += int(pending)
                    continue
                unknown += int(pending)
                chosen.append(
                    {
                        "id": row["id"],
                        "date": row["start"][:10],
                        "missing": missing,
                        "maps": [m["id"] for m in row["maps"]],
                    }
                )
                if len(chosen) == sub.n:
                    break
            modules[name] = {
                "selected": chosen,
                "unresolved": unknown,
                "available": len(rows),
                "requested": sub.n,
            }
        samples[team] = modules
    return {"revision": revision, "samples": samples}


def membership(scope, owner, cursor, limit, team):
    rows = []
    for key in scope["request"]["teams"]:
        if team and key != team:
            continue
        for module, group in scope["teams"][key]["modules"].items():
            for order, entry in enumerate(group["selected"]):
                for game in entry.get("maps") or [None]:
                    rows.append(
                        {
                            "team": key,
                            "module": module,
                            "order": order,
                            "series": entry["id"],
                            "map": game,
                            "start": entry["start"],
                            "eligibility": entry["eligibility"],
                        }
                    )
    items, next_cursor, revision = page(rows, owner, [scope["id"], team], cursor, limit)
    return {"members": items, "nextCursor": next_cursor, "revision": revision}


def project(rows, sub):
    # Only the indexed projection participates in a directory pass. A cached
    # observation may qualify a predicate but an unchecked one cannot.
    from .scopes import Budget, StopSearch

    results = []
    for row in rows:
        cov = directory_coverage(row)
        maps = maps_for(row)
        if row.get("observations") or (
            row["source"] == "GRID Starter"
            and (sub.mode == "Latest Complete" or sub.modules != ["Results"])
        ):
            from analytics.coverage import inspect_match

            try:
                observed = inspect_match(row, Budget(1, lambda: False), True)
            except StopSearch:
                observed = None
            if row.get("observations") and not observed:
                raise HTTPException(409, "Observation not indexed")
            if observed:
                cov = observed
                if cov.get("filteredGames"):
                    maps = [m for m in maps if m["id"] in cov["filteredGames"]]
        participants = row.get("teamIds", ["vct:" + n for n in row["names"]])
        if row["source"] == "GRID Starter":
            from .history import directory

            participants = [t["id"] for t in directory().record(row["id"])["teams"]]
        results.append(
            {**row, "coverage": cov, "maps": maps, "indexed": True, "participants": participants}
        )
    return results
