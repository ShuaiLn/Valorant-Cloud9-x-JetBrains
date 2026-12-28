"""Selection semantics shared between local and hosted execution."""

import time
from datetime import UTC, date, datetime
from functools import lru_cache
from typing import Annotated, Literal
from uuid import UUID, uuid4

from fastapi import APIRouter, Depends, HTTPException, Query
from psycopg.types.json import Jsonb
from pydantic import BaseModel, ConfigDict, Field, model_validator

from . import selection
from .auth import owner_write, transaction, visitor
from .config import require_starter, settings
from .fusion import digest, instant, norm

router = APIRouter()
Owner = Annotated[UUID, Depends(visitor)]
PRESETS = {
    "Default": ["results", "players", "rounds", "kills", "economy"],
    "Results": ["results"],
    "Player Statistics": ["players"],
    "Round Outcomes": ["rounds"],
    "Tactical Map": ["positions"],
    "Utility Analysis": ["utility", "supplement"],
    "Operator Analysis": ["inventory", "kills"],
    "Economy": ["economy"],
    "Kill Moment Analysis": ["kills", "snapshots"],
    "Death Analysis": ["kills", "snapshots", "positions"],
    "Replay": ["positions", "rounds"],
    "VOD Playback": ["vod"],
    "Verified VOD Index": ["vod", "vodIndex"],
    "Agent Composition": ["agents"],
    "Team Analysis": ["results", "rounds", "players"],
    "Opponent Intelligence": ["results", "players", "rounds"],
    "Player Profiles": ["players", "rounds"],
    "Heatmaps": ["positions"],
    "Movement": ["positions"],
    "Kills": ["kills"],
}
FEATURES = sorted({k for v in PRESETS.values() for k in v})
LIMITS = {
    "downloadBytes": 64 * 2**20,
    "storageBytes": 128 * 2**20,
    "cpuSeconds": 180,
    "elapsedSeconds": 600,
}


class Selection(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True, str_max_length=160)
    teams: list[str] = Field(min_length=1, max_length=2)
    mode: Literal["Latest Actual", "Latest Complete"] = "Latest Actual"
    n: int = Field(default=5, ge=1, le=100)
    modules: list[str] = Field(default=["Default"], min_length=1, max_length=len(PRESETS) + 1)
    custom: list[str] = Field(default=[], max_length=len(FEATURES))
    shared: bool = False
    exact: str | None = None
    game: str | None = None
    start: date | None = None
    end: date | None = None
    season: int | None = None
    tournament: str | None = None
    patch: str | None = None
    player: str | None = None
    agent: str | None = None
    map_name: str | None = None
    region: str | None = None
    role: str | None = None
    side: Literal["attack", "defense"] | None = None
    ability: str | None = None
    equipment: str | None = None
    composition: str | None = None
    search_id: UUID | None = None
    cohorts: dict[str, selection.Criteria] | None = None
    relationship: Literal["opponent", "direct", "independent"] | None = None
    revision: str | None = None
    focus: Literal["general", "attack", "defense", "operator", "utility", "economy", "composition"] = (
        "general"
    )

    @model_validator(mode="after")
    def valid(self):
        if (
            not set(self.modules) <= set(PRESETS) | {"Custom"}
            or not set(self.custom) <= set(FEATURES)
            or ("Custom" in self.modules) != bool(self.custom)
            or len(set(self.teams)) != len(self.teams)
            or len(set(self.modules)) != len(self.modules)
            or (self.start and self.end and self.end < self.start)
            or (self.composition and len(self.composition.split(",")) > 5)
            or any(not t or len(t) > 120 for t in self.teams)
        ):
            raise ValueError("Invalid scope")
        if self.cohorts is not None:
            if (
                self.cohorts.keys() != set(self.teams)
                or not self.relationship
                or (self.relationship == "opponent") != (len(self.teams) == 1)
                or self.exact
                or self.game
                or any(t.startswith("device:") for t in self.teams)
            ):
                raise ValueError("Invalid cohorts")
            if {m for c in self.cohorts.values() for m in (c.modules or self.modules)} != set(
                self.modules
            ):
                raise ValueError("Unbound module")
            for c in self.cohorts.values():
                Selection.model_validate(
                    {
                        **self.model_dump(exclude={"cohorts", "relationship", "revision"}),
                        "modules": c.modules or self.modules,
                        **c.filters,
                    }
                )
            if self.relationship == "direct":
                a, b = (self.cohorts[t] for t in self.teams)
                if (a.policy, a.recent, a.seriesIds, a.instances, a.modules) != (
                    b.policy,
                    b.recent,
                    b.seriesIds,
                    b.instances,
                    b.modules,
                ):
                    raise ValueError("Direct samples must match")
        elif self.relationship or self.revision:
            raise ValueError("Missing cohorts")
        return self

    def features(self, module):
        return sorted(
            {
                feature
                for name in (self.modules if self.shared else [module])
                for feature in PRESETS.get(name, self.custom)
            }
        )


def evaluate(features, coverage):
    values = coverage["features"]
    missing = {k: values.get(k, "Unknown") for k in features if values.get(k) != "Available"}
    return {
        "eligibility": "Eligible"
        if not missing
        else "Limited"
        if len(missing) < len(features)
        else "Insufficient Data",
        "missing": missing,
    }


def describe(values, processing, sync="Pending"):
    return {
        "features": values,
        "processing": processing,
        "synchronization": sync,
        "sourceAvailability": "Conflicting"
        if "Conflicting" in values.values()
        else "Available"
        if values and all(x == "Available" for x in values.values())
        else "Partial"
        if "Available" in values.values()
        else "Unknown",
        "vod": values.get("vod", "Unverified"),
        "vodIndex": values.get("vodIndex", "Unavailable"),
    }


def sample():
    with transaction() as db:
        row = db.execute("SELECT revision,payload FROM private.sample").fetchone()
        keys = {
            r["match_id"]: r["key"]
            for r in db.execute("""SELECT c.match_id,c.key FROM private.analysis_cache_entries c
            JOIN private.sample p ON p.revision=c.version JOIN private.sync_records s USING(key)
            WHERE c.expires>now() AND c.content_hash=s.content_hash""")
        }
        if settings.local:
            keys.update(
                {
                    r["match_id"]: r["key"]
                    for r in db.execute("""SELECT c.match_id,c.key FROM private.analysis_cache_entries c
                JOIN private.sample p ON p.revision=c.version JOIN private.sync_outbox o USING(key)
                WHERE o.state='Synchronized' AND o.content_hash=c.content_hash AND c.expires>now() AND o.expires>now()""")
                }
            )
    return row, keys


@lru_cache(maxsize=2)
def _rosters(version, ids):
    from analytics.feeds import Reference

    ref = Reference()
    if ref.version != version:
        return {}
    loaded = {}
    for row in ref.query(
        """SELECT DISTINCT match_id,team_idx,player_name FROM player_map
           JOIN players USING(player_id) WHERE match_id IN (SELECT unnest(?))
           ORDER BY match_id,team_idx,player_name""",
        [list(ids)],
    ):
        if row["team_idx"] in (0, 1) and row["player_name"]:
            loaded.setdefault(str(row["match_id"]), [[], []])[row["team_idx"]].append(row["player_name"])
    return loaded


def reference_rosters(source):
    """Read only the authorized VCT sample. A limited projection has no implicit identity."""
    supplied = {str(r["id"]): r["rosters"] for r in source["payload"] if r.get("rosters")}
    if not settings.local or len(supplied) == len(source["payload"]):
        return supplied
    import duckdb

    from analytics.feeds import FILE

    if not FILE.is_file():
        return supplied
    try:
        ids = tuple(str(x["id"]) for x in source["payload"] if str(x["id"]).isdecimal())
        if ids:
            supplied.update(_rosters(source["revision"], ids))
    except (OSError, duckdb.Error):
        return supplied
    return supplied


def round_scores(rounds):
    """Count only an uninterrupted map with a recorded decision."""
    groups = {}
    for game, _, number, winner, *_ in rounds:
        groups.setdefault(str(game), []).append((number, winner))
    scores = {}
    for game, rows in groups.items():
        if sorted(n for n, _ in rows) != list(range(1, len(rows) + 1)):
            continue
        a, b = (sum(w == i for _, w in rows) for i in (0, 1))
        if a + b == len(rows) and max(a, b) >= 13 and abs(a - b) >= 2:
            scores[game] = f"{a} – {b}"
    return scores


def vct_rows():
    from .cache import permitted

    if not permitted():
        return []
    source, keys = sample()
    rosters = reference_rosters(source) if source else {}
    rows = []
    for x in source["payload"] if source else []:
        sid = x["id"]
        row = {
            "id": "vct-" + sid,
            "source": "VCT Reference",
            "historical": True,
            "version": source["revision"],
            "start": datetime.fromtimestamp(x["ms"] / 1000, UTC).isoformat(),
            "names": x["teams"],
            "scores": round_scores(x["rounds"]),
            "firstSides": {str(r[0]): [r[1], r[3], r[4]] for r in x["rounds"] if r[2] == 1},
            "mapNames": list({str(r[0]): r[1] for r in x["rounds"]}.values()),
            "orderedMapIds": list(dict.fromkeys(str(r[0]) for r in x["rounds"])),
            **({"rosters": rosters[str(sid)]} if str(sid) in rosters else {}),
            "coverage": describe(
                {"results": "Available", "rounds": "Available" if x["rounds"] else "Missing"},
                "Complete" if sid in keys else "Pending",
                "Synchronized" if sid in keys else "Pending",
            ),
        }
        if sid in keys:
            row["result"] = "/api/v1/sync/results/" + sid
        rows.append(row)
    return rows


def current_rows():
    if not settings.local:
        return []
    from .history import recent

    data = recent()
    rows = []
    for r in data["matches"]:
        teams = r["teams"]
        sid = ("grid-" if r["official"] else "cito-") + r["id"]
        rows.append(
            {
                "id": sid,
                "source": r["source"],
                "historical": False,
                "version": digest(r),
                "start": instant(r["start"]),
                "names": [t["name"] for t in teams],
                "rosters": [[p["name"] for p in t["players"] if p.get("name")] for t in teams],
                "teamIds": [sid.split("-")[0] + ":" + str(t["id"]) for t in teams],
                "currentVerified": bool(r["official"] and data["fresh"]),
                "event": r["event"],
                "score": " – ".join(str(t["score"]) for t in teams)
                if all(t.get("score") is not None for t in teams)
                else "",
                "mapNames": [g["map"] for g in r["games"] if isinstance(g.get("map"), str)],
                "coverage": describe(
                    {
                        "results": "Available"
                        if all(t.get("score") is not None for t in teams)
                        else "Partial",
                        "players": "Available"
                        if all(
                            len(t["players"]) >= 5
                            and all(
                                p.get("kills") is not None and p.get("deaths") is not None
                                for p in t["players"]
                            )
                            for t in teams
                        )
                        else "Unknown",
                    },
                    "Pending",
                ),
            }
        )
    return rows


def directory_entries():
    vct = vct_rows()
    labels = {name for r in vct for name in r["names"]}
    teams = {
        "vct:" + name: {
            "id": "vct:" + name,
            "name": name,
            "count": sum(name in r["names"] for r in vct),
            "source": "VCT Reference",
            "historical": True,
        }
        for name in labels
    }
    for r in current_rows():
        for tid, name in zip(r["teamIds"], r["names"], strict=True):
            teams[tid] = {
                "id": tid,
                "name": name,
                "count": teams.get(tid, {}).get("count", 0) + 1,
                "source": r["source"],
                "historical": False,
            }
    return sorted(teams.values(), key=lambda t: t["name"])


def device_presets(owner: Owner):
    # Directory outages must not disable independent on-device selection.
    return {"teams": [], "presets": PRESETS, "features": FEATURES}


@router.get("/scopes/teams")
def options(owner: Owner, presets: bool = False):
    if presets:
        return device_presets(owner)
    rows = directory_entries()
    if settings.local:
        from .history import teams

        try:
            from .history import directory

            idx = directory()
            rows.extend(
                {
                    **t,
                    "source": "GRID Starter",
                    "historical": True,
                    "count": len(idx.candidates(t["id"])),
                }
                for t in teams()
            )
        except PermissionError:
            pass
    return {"teams": rows, "presets": PRESETS, "features": FEATURES}


def within(q, row):
    day = datetime.fromisoformat(row["start"]).date()
    return not (
        (q.exact and q.exact != row["id"])
        or (q.start and day < q.start)
        or (q.end and day > q.end)
        or (q.season and q.season != day.year)
        or (q.tournament and norm(q.tournament) != norm(row.get("event") or ""))
        or (
            q.region
            and norm(q.region)
            not in {
                norm(row.get("region") or ""),
                *norm(row.get("event") or "").replace("-", " ").split(),
            }
        )
        or (q.map_name and norm(q.map_name) not in {norm(m) for m in row.get("mapNames", []) if m})
    )


def candidates(q, team):
    if team.startswith("vct:"):
        rows = [r for r in vct_rows() if team[4:] in r["names"]]
    elif team.startswith(("grid:", "cito:")):
        rows = [r for r in current_rows() if team in r["teamIds"]]
    elif settings.local:
        from analytics.coverage import historical

        return historical(q, team)
    else:
        raise HTTPException(404, "Team unavailable")
    if q.agent or q.patch or q.role or q.ability or q.equipment or q.composition:
        return []
    out = []
    for row in rows:
        if not within(q, row):
            continue
        if team.startswith("vct:"):
            if q.player:
                continue
            idx = row["names"].index(team[4:])
            if q.side or q.map_name or q.game:
                row["mapIds"] = [
                    gid
                    for gid, (name, winner, side) in row["firstSides"].items()
                    if (not q.map_name or norm(name) == norm(q.map_name))
                    and (not q.game or gid == q.game)
                    and (
                        not q.side
                        or (side in {"attack", "defense"} and (winner == idx) == (side == q.side))
                    )
                ]
                if not row["mapIds"]:
                    continue
        elif q.game or q.side or q.map_name:
            continue
        elif q.player:
            from .history import recent

            if not any(
                norm(p["name"] or "") == norm(q.player)
                for item in recent()["matches"]
                if digest(item) == row["version"]
                for t in item["teams"]
                if str(t["id"]) == team.split(":", 1)[1]
                for p in t["players"]
            ):
                continue
        out.append(row)
    return sorted(out, key=lambda r: (r["start"], r["id"]), reverse=True)


def label(row):
    return {
        k: row[k]
        for k in (
            "id",
            "start",
            "historical",
            "source",
            "names",
            "version",
            "result",
            "games",
            "currentVerified",
            "mapIds",
            "mapNames",
            "rosters",
            "orderedMapIds",
            "event",
            "maps",
            "score",
            "participants",
            "teamIds",
        )
        if k in row
    } | {"date": row["start"][:10]}


class StopSearch(Exception):
    pass


class Budget:
    def __init__(self, n, cancelled):
        self.wall = time.monotonic()
        self.cpu = time.thread_time()
        self.cancelled = cancelled
        self.cap = {**LIMITS, "candidates": 2 * n}
        self.used = {"downloadBytes": 0, "storageBytes": 0, "candidates": 0}
        self.next_check = 0

    def check(self, download=0, storage=0):
        now = time.monotonic()
        self.used.update(
            cpuSeconds=round(time.thread_time() - self.cpu, 5), elapsedSeconds=round(now - self.wall, 5)
        )
        if now >= self.next_check:
            self.next_check = now + 0.5
            if self.cancelled():
                raise StopSearch("Cancelled")
        for name, n in (
            ("cpuSeconds", 0),
            ("elapsedSeconds", 0),
            ("downloadBytes", download),
            ("storageBytes", storage),
        ):
            if self.used[name] + n > self.cap[name]:
                raise StopSearch("Limit reached · " + name)

    def charge(self, download=0, storage=0):
        self.check(download, storage)
        self.used["downloadBytes"] += download
        self.used["storageBytes"] += storage


def select(q, module, rows, prior, probe, cancelled=lambda: False):
    n = 1 if q.exact else q.n
    budget = Budget(min(n, 100), cancelled)
    requested = q.features(module)
    selected = list(prior.get("selected", []))
    excluded = list(prior.get("exclusions", []))
    offset = prior.get("cursor", 0)
    reason = "Source exhausted"
    while offset < len(rows) and len(selected) < n:
        row = rows[offset]
        try:
            budget.check()
            cov = row.get("coverage")
            needs_video = bool(set(requested) & {"vod", "vodIndex"}) and row["source"] in {
                "VCT Reference",
                "GRID Starter",
                "Cito",
                "GRID Open Access",
            }
            if (
                needs_video
                and not cov
                and set(requested) <= {"vod", "vodIndex"}
                and not row.get("observations")
            ):
                cov = describe({}, "Pending", "Local only")
            charged = False
            if cov is None:
                cov = probe(row, budget, True)
            if cov is None:
                if budget.used["candidates"] >= budget.cap["candidates"]:
                    raise StopSearch("Candidate limit reached")
                budget.used["candidates"] += 1
                cov = probe(row, budget, False)
                charged = True
            if needs_video and not row.get("indexed") and not cov.get("filterMiss"):
                from .video import video_coverage

                cov = video_coverage(row["id"], cov, budget, charged)
        except StopSearch as stop:
            reason = str(stop)
            break
        if cov.get("filterMiss"):
            excluded.append({**label(row), "reasons": {"Observation filter": "No verified match"}})
            offset += 1
            continue
        if cov.get("filteredGames"):
            row = {**row, "games": cov["filteredGames"]}
        verdict = evaluate(requested, cov)
        entry = {**label(row), **verdict, "coverage": cov, "evidence": "/api/v1/evidence/" + row["id"]}
        if verdict["missing"]:
            excluded.append({**label(row), "reasons": verdict["missing"]})
        if not verdict["missing"] or q.mode == "Latest Actual":
            selected.append(entry)
        offset += 1
    budget.used.update(
        cpuSeconds=round(time.thread_time() - budget.cpu, 5),
        elapsedSeconds=round(time.monotonic() - budget.wall, 5),
    )
    eligible = sum(not item["missing"] for item in selected)
    if len(selected) == n:
        reason = (
            "Requested sample reached" if eligible == n else "Latest Actual retained incomplete records"
        )
    return {
        "requested": n,
        "eligible": eligible,
        "summary": f"{eligible}/{n}",
        "features": requested,
        "selected": selected,
        "dates": [e["date"] for e in selected],
        "exclusions": excluded,
        "cursor": offset,
        "unverified": len(rows) - offset,
        "nextCandidates": [label(x) for x in rows[offset : offset + 5]] if len(selected) < n else [],
        "reason": reason,
        "limits": budget.cap,
        "used": budget.used,
        "canExpand": len(selected) < n and offset < len(rows),
    }


def resolve(q, owner, previous=None):
    sid = q.search_id or uuid4()
    data = {}
    cursors = {}
    groups, revision = selection.prepare(q) if q.cohorts else ({}, None)
    if q.cohorts:
        if q.revision != revision:
            raise HTTPException(409, "Preview required")
        with transaction(owner) as db:
            hit = db.execute(
                "SELECT id,snapshot,request,positions FROM private.analysis_scopes JOIN private.search_cursors USING(id,owner) WHERE id=%s AND owner=%s",
                (sid, owner),
            ).fetchone()
        if hit:
            selection.check_binding(hit)
            if hit["request"] != q.model_dump(mode="json"):
                raise HTTPException(409, "Key already used")
            return hit["snapshot"]

    def cancelled():
        with transaction(owner) as db:
            return db.execute("SELECT 1 FROM private.cancel_search WHERE id=%s", (sid,)).fetchone()

    for team in q.teams:
        try:
            sub, rows = groups[team] if groups else (q, candidates(q, team))
        except PermissionError:
            raise HTTPException(403, "Source unavailable") from None
        version = digest([[x["id"], x["version"], x.get("games"), x.get("mapIds")] for x in rows])
        if previous and previous["positions"][team]["version"] != version:
            raise HTTPException(409, "Directory changed. Resolve a new selection.")
        prior = previous["snapshot"]["teams"][team]["modules"] if previous else {}

        def probe(row, budget, cached):
            from analytics.coverage import inspect_match

            return inspect_match(row, budget, cached)

        modules = {}
        for name in sub.modules:
            if sub.shared and modules:
                modules[name] = next(iter(modules.values()))
            else:
                modules[name] = select(sub, name, rows, prior.get(name, {}), probe, cancelled)
        if groups:
            for name in q.modules:
                if name not in modules:
                    empty = select(sub.model_copy(update={"modules": [name]}), name, [], {}, probe)
                    empty.update(
                        reason="Not requested for this team", requested=0, summary="Not requested"
                    )
                    modules[name] = empty
        cursors[team] = {"version": version, "offsets": {m: s["cursor"] for m, s in modules.items()}}
        if groups:
            cursors[team]["binding"] = selection.binding(sid)
        data[team] = {
            "newestKnown": label(rows[0]) if rows else None,
            "candidateCount": len(rows),
            "currentVerified": bool(rows and rows[0].get("currentVerified")),
            "modules": modules,
        }
    parent = previous["id"] if previous else None
    request = q.model_dump(mode="json")
    if not q.cohorts:
        for field in ("cohorts", "revision", "relationship", "focus"):
            request.pop(field)
    snapshot = {
        "id": str(sid),
        "parent": str(parent) if parent else None,
        "algorithm": "coverage-1",
        "request": request,
        "teams": data,
    }
    with owner_write(owner) as db:
        if not db.execute(
            """INSERT INTO private.analysis_scopes(id,owner,parent,request,snapshot)
           VALUES (%s,%s,%s,%s,%s) ON CONFLICT DO NOTHING""",
            (sid, owner, parent, Jsonb(request), Jsonb(snapshot)),
        ).rowcount:
            if groups:
                prior = db.execute(
                    "SELECT id,snapshot,request,positions FROM private.analysis_scopes JOIN private.search_cursors USING(id,owner) WHERE id=%s AND owner=%s",
                    (sid, owner),
                ).fetchone()
                if prior and prior["request"] == request:
                    selection.check_binding(prior)
                    return prior["snapshot"]
            raise HTTPException(409, "Scope already exists")
        db.execute("INSERT INTO private.search_cursors VALUES (%s,%s,%s)", (sid, owner, Jsonb(cursors)))
    return snapshot


def load_scope(sid, owner):
    with transaction(owner) as db:
        row = db.execute(
            """SELECT id,request,snapshot,positions FROM private.analysis_scopes
            JOIN private.search_cursors USING(id,owner) WHERE id=%s""",
            (sid,),
        ).fetchone()
    if not row:
        raise HTTPException(404)
    if not settings.local:
        from .cache import permitted

        if not permitted():
            raise HTTPException(403)
    if any(not t.startswith(("vct:", "grid:", "cito:")) for t in row["request"]["teams"]):
        require_starter()
    if row["request"].get("cohorts"):
        selection.check_binding(row)
        selection.prepare(Selection.model_validate(row["request"]))
    return row


@router.post("/selection/preview")
def preview_selection(q: Selection, owner: Owner):
    if not q.cohorts:
        raise HTTPException(422)
    return selection.preview(q)


@router.get("/selection/directory")
def directory_page(owner: Owner, cursor: str | None = None, limit: int = Query(25, ge=1, le=100),
                   known: str | None = None):
    from .team_catalog import directory, public_rosters

    result = options(owner)
    ordered = sorted(
        directory(result["teams"], owner),
        key=lambda t: (t.get("region", ""), -t.get("count", 0), norm(t["name"]), t["id"]),
    )
    rosters = public_rosters(owner)
    items, next_cursor, revision = selection.page(ordered, owner, ["teams",rosters], cursor, limit)
    if not cursor and known == revision:
        return {"revision":revision, "unchanged":True}
    page = {**result, "teams": items, "nextCursor": next_cursor, "revision": revision}
    if cursor is None:
        if rosters:
            import orjson

            if len(orjson.dumps(page)) + len(orjson.dumps(rosters)) + 32 <= 524288:
                page["rosters"] = rosters
    return page


@router.get("/selection/assets/{handle}")
def directory_image(handle: str, owner: Owner):
    import re
    from fastapi import Response
    from .team_catalog import asset_bytes

    result = asset_bytes(owner, handle) if re.fullmatch(r"[0-9a-f]{64}\.(png|webp)", handle) else None
    if not result:
        raise HTTPException(404)
    data, media = result
    return Response(content=data, media_type=media,
                    headers={"Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff"})


@router.get("/scopes/{sid}/members")
def members(
    sid: UUID,
    owner: Owner,
    revision: str,
    team: str | None = None,
    cursor: str | None = None,
    limit: int = Query(25, ge=1, le=100),
):
    scope = frozen(sid, owner)
    if revision != scope["request"].get("revision"):
        raise HTTPException(409)
    return selection.membership(scope, owner, cursor, limit, team)


@router.post("/scopes/resolve")
def create(q: Selection, owner: Owner):
    return resolve(q, owner)


@router.get("/scopes/{sid}")
def frozen(sid: UUID, owner: Owner):
    return load_scope(sid, owner)["snapshot"]


@router.post("/scopes/{sid}/expand")
def expand(sid: UUID, owner: Owner, search_id: UUID | None = None):
    previous = load_scope(sid, owner)
    q = Selection.model_validate({**previous["request"], "search_id": search_id})
    return resolve(q, owner, previous)


@router.post("/scopes/{sid}/cancel")
def cancel(sid: UUID, owner: Owner):
    with transaction(owner) as db:
        db.execute(
            "INSERT INTO private.cancel_search(owner,id) VALUES (%s,%s) ON CONFLICT DO NOTHING",
            (owner, sid),
        )
    return {"state": "Cancellation requested"}


@router.get("/matches/{sid}/coverage")
def coverage(sid: str, owner: Owner):
    if settings.local and sid.isdecimal():
        from analytics.coverage import historical, inspect_match
        from backend.history import directory

        idx = directory()
        if sid in idx.games:
            team = idx.games[sid][0]["team1_id"]
            row = historical(Selection(teams=[team], exact=sid), team)[0]
            try:
                return inspect_match(row, Budget(1, lambda: False), False)
            except StopSearch as error:
                raise HTTPException(409, str(error)) from None
    for row in vct_rows() + current_rows():
        if row["id"] == sid:
            return row["coverage"]
    raise HTTPException(404)
