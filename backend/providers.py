"""Backend provider transport. Never return upstream diagnostics or authentication material."""

import hashlib
import os
import random
import re
import time
from datetime import UTC, datetime, timedelta
from email.utils import parsedate_to_datetime

import httpx
import orjson
from fastapi import APIRouter, Depends, HTTPException

from .auth import administrator, transaction
from .config import settings
from .credentials import contains_secret, credential

router = APIRouter()
SOURCES = {
    "GRID Open Access": (
        "GRID_API_KEY",
        ["Central Data", "Series State", "Roster", "Loopfeed where available"],
    ),
    "Cito": ("CITO_API_KEY", ["Results", "Teams", "Players", "Game statistics"]),
    "Valorant-API": (None, ["Version", "Agents", "Maps", "Equipment", "Patch assets"]),
    "VCT Reference": (None, ["Historical matches", "Rounds", "Player statistics"]),
    "Chiro": (None, ["CSV export", "JSON export"]),
    "RIB.GG": (None, ["Authorized structured verification"]),
    "THESPIKE.GG": (None, ["Authorized structured verification"]),
}
EXPORTS = ("Chiro", "RIB.GG", "THESPIKE.GG")
BASE = {
    "GRID Open Access": "https://api-op.grid.gg",
    "Cito": "https://api.citoapi.com/api/v1/valorant",
    "Valorant-API": "https://valorant-api.com/v1",
}
LIMITS = {"GRID Open Access": ("GRID", 10), "Cito": ("CITO", 5), "Valorant-API": ("VALORANT", 20)}


class Unavailable(Exception):
    pass


def report(name, health, coverage="Unknown", size=0, wait=0):
    with transaction() as db:
        db.execute(
            """INSERT INTO private.data_sources(name,health,availability,checked,bytes,next_check,failures)
          VALUES (%s,%s,%s,now(),%s,now()+%s*interval '1 second',%s)
          ON CONFLICT(name) DO UPDATE SET health=excluded.health,availability=excluded.availability,
          checked=now(),bytes=data_sources.bytes+excluded.bytes,failures=CASE WHEN excluded.failures=0
          THEN 0 ELSE data_sources.failures+1 END,next_check=greatest(excluded.next_check,
          CASE WHEN excluded.failures>0 and data_sources.failures>=2 THEN now()+interval '60 seconds' END)""",
            (name, health, coverage, size, wait, int(health != "Available")),
        )


@router.get("/sources/status")
def status():
    with transaction() as db:
        rows = {
            row["name"]: row
            for row in db.execute(
                "SELECT name,health,availability,checked,next_check FROM private.data_sources"
            )
        }
    out = []
    for name, (key, features) in SOURCES.items():
        r = rows.get(name, {})
        health = r.get("health", "Unconfigured" if name in EXPORTS else "Unknown")
        if key and not credential(key):
            health = "Unconfigured"
        if name == "VCT Reference" and not settings.local:
            health = "Available"
        out.append(
            {
                "source": name,
                "health": health,
                "availability": r.get("availability", "Unknown"),
                "checked": r.get("checked"),
                "capabilities": features,
                "mode": "Structured export"
                if name in EXPORTS
                else "Snapshot"
                if name == "VCT Reference"
                else "API",
            }
        )
    for name, mode, health in [
        (
            "GitHub",
            "Historical discovery",
            "Local only"
            if not settings.local
            else "Configured"
            if credential("GITHUB_TOKEN")
            else "Anonymous access",
        ),
        (
            "YouTube",
            "Video discovery",
            "Configured" if credential("YOUTUBE_API_KEY") else "Known links only",
        ),
        ("OpenAI", "Generation", "Disabled"),
    ]:
        out.append(
            {
                "source": name,
                "health": health,
                "mode": mode,
                "availability": "Unknown",
                "capabilities": [],
            }
        )
    return out


def reserve(name):
    prefix, default = LIMITS[name]
    limit = max(0, int(os.getenv(prefix + "_REQUESTS_PER_MINUTE", default)))
    minute = int(time.time() // 60)
    with transaction() as db:
        db.execute("INSERT INTO private.data_sources(name) VALUES (%s) ON CONFLICT DO NOTHING", (name,))
        row = db.execute(
            "SELECT *,next_check>now() AS cooling FROM private.data_sources WHERE name=%s FOR UPDATE",
            (name,),
        ).fetchone()
        if row["cooling"]:
            raise Unavailable(row["health"])
        used = row["used"] if row["minute"] == minute else 0
        if name == "Cito":
            limit = min(limit, 5)
        if used < limit:
            if name == "Cito":
                # Reserve before I/O, including each retry. Leave room for the owner's separate usage.
                key = "Cito month " + datetime.now(UTC).strftime("%Y-%m")
                if not db.execute(
                    """INSERT INTO private.data_sources(name,used) VALUES(%s,1)
                    ON CONFLICT(name) DO UPDATE SET used=data_sources.used+1
                    WHERE data_sources.used<%s RETURNING used""",
                    (key, 350 if settings.local else 31),
                ).fetchone():
                    raise Unavailable("Monthly allowance protected")
            db.execute(
                "UPDATE private.data_sources SET minute=%s,used=%s WHERE name=%s",
                (minute, used + 1, name),
            )
            return
    report(name, "Rate Limited", wait=60 - time.time() % 60)
    raise Unavailable("Rate Limited")


def retry_seconds(value):
    try:
        return max(0, int(value))
    except ValueError:
        try:
            return max(0, parsedate_to_datetime(value).timestamp() - time.time())
        except (ValueError, TypeError, OverflowError):
            return 0


class Client:
    def __init__(self, name, transport=None):
        self.name = name
        self.key = SOURCES[name][0]
        self.transport = transport
        self.received = 0

    def request(self, path, decode, *, body=None, params=None, detail=False, version="", refresh=False):
        from contextlib import nullcontext

        headers = {}
        if self.key:
            if not credential(self.key):
                raise Unavailable("Unconfigured")
            headers["x-api-key"] = credential(self.key)
        ttl = 86400 if detail or self.name == "Valorant-API" else 900
        if settings.local:
            from analytics.store import lock, read, save

            token = hashlib.sha256(
                orjson.dumps([self.name, path, body, params, version], option=orjson.OPT_SORT_KEYS)
            ).hexdigest()
            cache = settings.root / "metadata" / (token + ".provider")
        else:
            cache = None
        with lock(cache) if cache else nullcontext():
            last = read(cache, {}) if cache else {}
            if last and not refresh and time.time() - last["checked"] < ttl:
                if contains_secret(orjson.dumps(last)):
                    raise Unavailable("Unsafe cache")
                return last["data"]
            if last.get("etag") and not body:
                headers["If-None-Match"] = last["etag"]
            with httpx.Client(timeout=20 if detail else 10, transport=self.transport) as client:
                for attempt in range(3):
                    reserve(self.name)
                    wait = 0
                    health = "Unavailable"
                    try:
                        with client.stream(
                            "POST" if body else "GET",
                            BASE[self.name] + path,
                            headers=headers,
                            json=body,
                            params=params,
                        ) as r:
                            if r.status_code in (401, 403):
                                health = (
                                    "Authentication Failed" if r.status_code == 401 else "Access Denied"
                                )
                                break
                            if r.status_code == 429:
                                health = "Rate Limited"
                                wait = retry_seconds(r.headers.get("retry-after", "0"))
                            elif r.status_code == 304 and last:
                                data = last["data"]
                                size = 0
                            elif r.status_code == 200:
                                buf = bytearray()
                                for chunk in r.iter_bytes(65536):
                                    if len(buf) + len(chunk) > 8 * 2**20:
                                        raise ValueError
                                    buf.extend(chunk)
                                size = len(buf)
                                self.received += size
                                if contains_secret(buf) or contains_secret(
                                    r.headers.get("etag", "").encode()
                                ):
                                    raise ValueError
                                result = orjson.loads(buf)
                                if result.get("errors") or result.get("success") is False:
                                    raise ValueError
                                data = decode(result)
                                if contains_secret(orjson.dumps(data)):
                                    raise ValueError
                                if not isinstance(data, (dict, list)):
                                    raise ValueError
                            elif r.status_code < 500:
                                break
                            if r.status_code in (200, 304):
                                if cache and not (
                                    self.name == "GRID Open Access" and detail and not data["finished"]
                                ):
                                    save(
                                        cache,
                                        {
                                            "checked": time.time(),
                                            "data": data,
                                            "etag": r.headers.get("etag", last.get("etag")),
                                        },
                                    )
                                rows = data.get("rows", data) if isinstance(data, dict) else data
                                report(self.name, "Available", "Available" if rows else "Partial", size)
                                return data
                    except httpx.HTTPError:
                        pass
                    except (AttributeError, ValueError, KeyError, TypeError, IndexError):
                        health = "Schema Changed"
                        break
                    if attempt == 2 or wait > 8:
                        break
                    time.sleep(max(wait, 2**attempt + random.random()))
            report(self.name, health, "Partial" if last else "Unknown", wait=wait or 60)
            raise Unavailable(health)


CENTRAL = """query Directory($after:String,$since:String!,$until:String!){
 allSeries(first:25,after:$after,filter:{titleId:"6",startTimeScheduled:{gte:$since,lte:$until}},
 orderBy:StartTimeScheduled,orderDirection:DESC){
 edges{node{id startTimeScheduled tournament{id name} teams{baseInfo{id name}}}}
 pageInfo{endCursor hasNextPage}}}"""
STATE = """query State($id:ID!){seriesState(id:$id){startedAt finished teams{
 id name won score players{id name kills deaths}} games{id map{name} finished teams{id score won}}}}"""


def source_id(value):
    if not re.fullmatch(r"[A-Za-z0-9_-]{1,80}", str(value)):
        raise ValueError("Invalid identifier")
    return str(value)


class Grid(Client):
    def __init__(self, transport=None):
        super().__init__("GRID Open Access", transport)

    def recent(self, pages=2):
        end = datetime.now(UTC).replace(second=0, microsecond=0)
        end = end.replace(minute=end.minute // 15 * 15)
        variables = {
            "since": (end - timedelta(days=14)).isoformat(),
            "until": end.isoformat(),
            "after": None,
        }

        def parse(r):
            block = r["data"]["allSeries"]
            nodes = [edge["node"] for edge in block["edges"]]
            for node in nodes:
                source_id(node["id"])
                datetime.fromisoformat(node["startTimeScheduled"])
                for t in node["teams"]:
                    source_id(t["baseInfo"]["id"])
            return {
                "rows": nodes,
                "next": block["pageInfo"]["endCursor"] if block["pageInfo"]["hasNextPage"] else None,
            }

        for _ in range(min(pages, 5)):
            data = self.request(
                "/central-data/graphql", parse, body={"query": CENTRAL, "variables": variables}
            )
            yield from data["rows"]
            if not data["next"] or variables["after"] == data["next"]:
                break
            variables["after"] = data["next"]

    def state(self, sid):
        def parse(r):
            row = r["data"]["seriesState"]
            if not isinstance(row["finished"], bool) or not isinstance(row["teams"], list):
                raise TypeError
            return row

        return self.request(
            "/live-data-feed/series-state/graphql",
            parse,
            body={"query": STATE, "variables": {"id": source_id(sid)}},
            detail=True,
            version="map-state-1",
        )


class Cito(Client):
    def __init__(self, transport=None):
        super().__init__("Cito", transport)

    def recent(self, pages=2):
        def parse(r):
            rows = r["data"]
            if isinstance(rows, dict):
                rows = rows["matches"]
            for item in rows:
                source_id(item["id"])
                datetime.fromisoformat(item["starts_at"])
            return {"rows": rows, "more": r["meta"]["has_more"]}

        for page in range(1, min(pages, 5) + 1):
            result = self.request(
                "/matches/results", parse, params={"limit": 25, "page": page, "include_games": "false"}
            )
            yield from result["rows"]
            if not result["more"]:
                break

    def details(self, kind, value):
        if kind not in ("matches", "players", "teams"):
            raise ValueError

        def parse(response):
            data = response["data"]
            if kind == "matches":
                match = data["match"]
                if source_id(match["id"]) != str(value):
                    raise ValueError
                return match
            # Player and team resources can be flat. A player also has a nested team.
            if kind[:-1] + "_id" in data:
                fields = (
                    ("player_id", "handle", "team", "role", "agents", "career_summary")
                    if kind == "players"
                    else ("team_id", "name", "tag", "roster", "region", "record")
                )
                return {key: data[key] for key in fields if key in data}
            return data[kind[:-1]]

        return self.request("/" + kind + "/" + source_id(value), parse, detail=True)


class Assets(Client):
    def __init__(self, transport=None):
        super().__init__("Valorant-API", transport)

    def version(self, refresh=False):
        def parse(r):
            v = r["data"]["version"]
            if not re.fullmatch(r"\d+(?:\.\d+){2,4}", v):
                raise ValueError
            return {"version": v, "buildDate": r["data"]["buildDate"]}

        return self.request("/version", parse, refresh=refresh)["version"]

    def catalog(self, patch=None, refresh=False):
        version = self.version(refresh)
        if patch and patch != ".".join(version.split(".")[:2]):
            raise Unavailable("Patch unavailable")

        def parse(r):
            if not isinstance(r["data"], list) or not r["data"]:
                raise ValueError
            return [
                {k: item[k] for k in ("uuid", "displayName", "displayIcon")}
                | {k: item[k] for k in ("mapUrl", "abilities", "role", "shopData") if k in item}
                for item in r["data"]
            ]

        return {
            "version": version,
            **{
                name: self.request("/" + name, parse, version=version, refresh=refresh)
                for name in ("maps", "agents", "weapons", "gear")
            },
        }


CHECK_KEY = "Cito connectivity"


def claim_check():
    with transaction() as db:
        return bool(
            db.execute(
                """INSERT INTO private.data_sources(name,checked)
          VALUES(%s,now()) ON CONFLICT(name) DO UPDATE SET checked=now()
          WHERE data_sources.checked<now()-interval '24 hours' RETURNING checked""",
                (CHECK_KEY,),
            ).fetchone()
        )


admin_router = APIRouter(prefix="/admin/integrations", dependencies=[Depends(administrator)])
admin_router.get("/status")(status)


@admin_router.post("/{provider}/test")
def check_provider(provider: str):
    if provider not in {"assets", "grid", "cito"}:
        raise HTTPException(404)
    try:
        if provider == "cito":
            if not credential("CITO_API_KEY"):
                return {"available": False}
            if not claim_check():
                previous = next(row for row in status() if row["source"] == "Cito")
                return {"available": previous["health"] == "Available", "cached": True}
        if provider == "assets":
            Assets().version(refresh=True)
        else:
            next(iter((Grid() if provider == "grid" else Cito()).recent(pages=1)), None)
    except Unavailable:
        return {"available": False}
    return {"available": True}
