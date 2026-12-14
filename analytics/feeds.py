"""Local structured sources. No web-page scraping or execution of export contents."""

import csv
import hashlib
import io
import json
import os
import time
from datetime import datetime
from functools import lru_cache

import duckdb

from analytics.store import lock, read, save
from backend.config import settings
from backend.providers import EXPORTS, Assets, Cito, Grid, Unavailable, report, source_id
from scripts.reference import FILE, fetch


@lru_cache(maxsize=2)
def snapshot_version(path, size, mtime_ns):
    # A replaced snapshot has a different file stamp. Hash its content once.
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


class Reference:
    def __init__(self):
        if not settings.local:
            raise PermissionError
        with lock(FILE):
            if not FILE.exists():
                fetch()
            info = FILE.stat()
            self.version = snapshot_version(FILE, info.st_size, info.st_mtime_ns)

    def query(self, sql, args):
        with duckdb.connect(
            str(FILE), read_only=True, config={"enable_external_access": False, "threads": 2}
        ) as db:
            result = db.execute(sql, args)
            keys = [c[0] for c in result.description]
            return [dict(zip(keys, row, strict=True)) for row in result.fetchall()]

    def matches(self, team=None, limit=50, offset=0):
        rows = self.query(
            """SELECT cast(match_id as varchar) id,epoch_ms(utc_timestamp) ms,
            event,region,season,patch,team0_id,team1_id,l.team_name as a,r.team_name as b,score0,score1
            FROM matches JOIN teams l ON team0_id=l.team_id JOIN teams r ON team1_id=r.team_id
            WHERE status='final' AND utc_timestamp IS NOT NULL AND
            (? IS NULL OR ? IN (l.team_name,r.team_name))
            ORDER BY utc_timestamp DESC,match_id DESC LIMIT ? OFFSET ?""",
            [team, team, min(limit, 100), offset],
        )
        return [
            {**row, "historical": True, "source": "VCT Reference", "version": self.version}
            for row in rows
        ]

    def statistics(self, sid):
        if not str(sid).isdecimal():
            raise ValueError
        return {
            "maps": self.query(
                """SELECT game_id,map_name,score0,score1,economy_available
            FROM maps WHERE match_id=? ORDER BY game_id""",
                [sid],
            ),
            "players": self.query(
                """SELECT player_id,player_name,team_idx,game_id,agents,
            kills_all,deaths_all,assists_all FROM player_map JOIN players USING(player_id)
            WHERE match_id=? ORDER BY game_id,player_id""",
                [sid],
            ),
            "rounds": self.query(
                """SELECT game_id,round_num,winner_team,loadout_t0,loadout_t1
            FROM rounds WHERE match_id=? ORDER BY game_id,round_num""",
                [sid],
            ),
        }


def exports(source, content, kind):
    if source not in EXPORTS or kind not in ("json", "csv") or len(content) > 4 * 2**20:
        raise ValueError("Unsupported export")
    data = content.decode("utf-8-sig")
    records = json.loads(data) if kind == "json" else list(csv.DictReader(io.StringIO(data)))
    if isinstance(records, dict):
        records = records.get("rows", records.get("data"))
    if not isinstance(records, list) or not records or len(records) > 50000:
        raise ValueError("Invalid rows")
    version = hashlib.sha256(content).hexdigest()
    for item in records:
        if (
            not isinstance(item, dict)
            or not item
            or not all(
                isinstance(k, str) and isinstance(v, (str, int, float, type(None)))
                for k, v in item.items()
            )
        ):
            raise ValueError("Invalid columns")
        if source != "Chiro" and not (
            {"event", "team"} <= item.keys() or {"event_id", "team_id"} <= item.keys()
        ):
            raise ValueError("Missing verification identity")
    return {
        "source": source,
        "upstream": "VLR" if source == "Chiro" else source,
        "historical": True,
        "version": version,
        "records": records,
    }


def cito_teams(match):
    teams = match.get("teams")
    if not isinstance(teams, dict):
        return teams or [match["team1"], match["team2"]]
    # The results endpoint describes each participant once per map. Don't turn
    # one map's kills and deaths into a series total.
    roster = {"team1": {}, "team2": {}}
    for game in match.get("games") or []:
        for player in game.get("players") or []:
            side = player.get("team_side")
            if side in roster and player.get("player_id") and player.get("handle"):
                pid = source_id(player["player_id"])
                roster[side][pid] = {"id": pid, "name": player["handle"]}
    return [
        {
            "id": teams[side + "_id"],
            "name": teams[side + "_name"],
            "score": (match.get("score") or {}).get(side),
            "players": list(players.values()),
        }
        for side, players in roster.items()
    ]


def current(*, allow_cito=True):
    # Retain the official discoveries even if the state service has less coverage.
    entries = []
    for client in [Grid(), Cito()] if allow_cito else [Grid()]:
        if not os.getenv(client.key):
            continue
        try:
            for item in client.recent():
                if client.name == "GRID Open Access":
                    if item["id"] == "6":  # GRID's VALORANT test loop
                        continue
                    state = client.state(item["id"])
                    if not state["finished"]:
                        continue
                    start = state.get("startedAt") or item["startTimeScheduled"]
                    teams = state["teams"]
                    event = item["tournament"]["name"]
                    games = [
                        {**game, "map": (game.get("map") or {}).get("name")}
                        for game in state.get("games", [])
                    ]
                else:
                    detail = client.details("matches", item["id"])
                    if detail.get("status", "Completed") != "Completed":
                        continue
                    start = item["starts_at"]
                    teams = cito_teams(detail)
                    event = detail.get("event_name") or detail.get("event") or ""
                    if isinstance(event, dict):
                        event = event.get("name", "")
                    games = detail.get("games") or []
                if not datetime.fromisoformat(start).tzinfo or len(teams) != 2:
                    raise ValueError
                entries.append(
                    {
                        "source": client.name,
                        "id": source_id(item["id"]),
                        "start": start,
                        "teams": [
                            {
                                "id": source_id(t["id"]),
                                "name": t["name"],
                                "score": t.get("score"),
                                "players": [
                                    {k: p.get(k) for k in ("id", "name", "kills", "deaths")}
                                    for p in t.get("players", [])
                                ],
                            }
                            for t in teams
                        ],
                        "event": event,
                        "games": [
                            {k: g.get(k) for k in ("id", "game_id", "map", "team1_score", "team2_score")}
                            for g in games
                        ],
                        "historical": False,
                        "official": client.name == "GRID Open Access",
                    }
                )
                if len(entries) >= 4:
                    return entries
        except Unavailable:
            continue
        except (KeyError, TypeError, ValueError, AttributeError):
            report(client.name, "Schema Changed", "Partial", wait=60)
        if entries:
            break
    return entries


def refresh(*, allow_cito=True):
    root = settings.root / "metadata"
    target = root / "recent.json"
    with lock(target):
        now = time.time()
        entries = current(allow_cito=allow_cito)
        if entries:
            save(target, {"checked": now, "rows": entries})
        try:
            data = Reference().matches()
            report(
                "VCT Reference",
                "Available",
                "Partial" if not data or any(r["patch"] is None for r in data) else "Available",
            )
        except (OSError, ValueError, RuntimeError, duckdb.Error):
            report("VCT Reference", "Unavailable")
        for name in EXPORTS:
            path = root / name
            if not path.exists():
                continue
            for file in path.iterdir():
                if file.suffix.lower() in (".json", ".csv") and file.is_file():
                    try:
                        if file.stat().st_size > 4 * 2**20:
                            raise ValueError
                        item = exports(name, file.read_bytes(), file.suffix.lower()[1:])
                        save(root / (item["version"] + ".export"), item)
                        report(name, "Available", "Partial")
                    except (ValueError, OSError):
                        report(name, "Schema Changed")
        try:
            Assets().catalog()
        except Unavailable:
            pass


def schedule(stop):
    while not stop.wait(5):
        target = settings.root / "metadata" / "refresh.json"
        try:
            with lock(target):
                if time.time() - read(target, {}).get("checked", 0) >= 900:
                    refresh(allow_cito=False)
                    save(target, {"checked": time.time()})
        except Exception:  # noqa: BLE001 - Isolate the scheduled refresh boundary.
            # Keep other services running. Never log raw provider errors.
            from backend.metrics import audit

            audit("failed")
        if stop.wait(895):
            break
