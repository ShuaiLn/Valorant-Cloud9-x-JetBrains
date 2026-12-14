"""Versioned directory built from the official lightweight manifests only."""

import csv
import re
import threading
import time
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
from hashlib import sha256

from backend.config import settings

from .store import API, SourceError, Store, lock, read, require_starter, save

TEAMS = ("Cloud9", "Sentinels", "Cloud9 GC", "SEN Otters")
PAIRS = (TEAMS[:2], TEAMS[2:])


def discover(store, force=False):
    head = store.root / "manifests/head.json"
    with lock(head):
        last = read(head, {})
        if last and not force and time.time() - last["checked"] < 900:
            return last["sha"]
        headers = {"Accept": "application/vnd.github.sha"}
        if last.get("etag"):
            headers["If-None-Match"] = last["etag"]
        try:
            r = store.request(API + "/commits/main", headers)
        except SourceError:
            if not force and last and (store.root / "manifests" / (last["sha"] + ".json")).exists():
                return last["sha"]
            raise
        rev = last["sha"] if r.status_code == 304 else r.text.strip()
        if not re.fullmatch("[a-f0-9]{40}", rev):
            raise SourceError("Invalid revision")
        save(head, {"sha": rev, "checked": time.time(), "etag": r.headers.get("etag", last.get("etag"))})
        return rev


def tree(store, rev):
    url = API + "/git/trees/"
    data = store.request(url + rev + "?recursive=1").json()
    if not data["truncated"]:
        return data["tree"]

    def walk(ref, prefix):
        block = store.request(url + ref).json()
        if block["truncated"]:
            raise SourceError("Incomplete subtree")
        for entry in block["tree"]:
            path = prefix + entry["path"]
            yield {**entry, "path": path}
            if entry["type"] == "tree":
                yield from walk(entry["sha"], path + "/")

    return list(walk(rev, ""))


def delta(old, new):
    return {
        "added": len(new.keys() - old.keys()),
        "removed": len(old.keys() - new.keys()),
        "changed": sum(old[k]["sha"] != new[k]["sha"] for k in old.keys() & new.keys()),
    }


def unique(rows, field):
    records = {}
    for row in rows:
        key = row.get(field)
        if not key or (key in records and records[key] != row):
            raise SourceError("Missing or conflicting " + field)
        records[key] = row
    return records


class Index:
    def __init__(self, store=None, rev=None, force=False):
        require_starter()
        self.store = store or Store()
        root = self.store.root / "manifests"
        with lock(root / "refresh"):
            current = root / "current.json"
            last = read(current, {}).get("sha")
            try:
                self._load(rev or discover(self.store, force), root)
            except (KeyError, ValueError, OSError, SourceError) as error:
                if rev or force or not last:
                    raise SourceError("Index refresh rejected") from error
                self._load(last, root)
                self.store.count(stale_index=1)
            if not rev and last != self.rev:
                old = read(root / (str(last) + ".json"), {})
                save(current, {"sha": self.rev, "delta": delta(old, self.files)})

    def _load(self, rev, root):
        self.rev = rev
        if not re.fullmatch("[a-f0-9]{40}", rev):
            raise SourceError("Invalid pin")
        path = root / (rev + ".json")
        self.files = read(path)
        if not self.files:
            self.files = unique((x for x in tree(self.store, rev) if x["type"] == "blob"), "path")
        for name, x in self.files.items():
            if name != x["path"] or not re.fullmatch("[a-f0-9]{40}", x["sha"]) or x["size"] < 0:
                raise SourceError("Invalid manifest entry")
        self.events, self.supplements = ({}, {})
        for name, f in self.files.items():
            if m := re.fullmatch(r"val/events_(\d+)_grid\.jsonl\.zst", name):
                self.events[m[1]] = f
            if m := re.fullmatch(r"val-ability-supplements/(\d+)\.jsonl\.zst", name):
                self.supplements[m[1]] = f
        self.series = unique(self.csv("val/series"), "series_id")
        self.teams = unique(self.csv("meta/teams"), "team_id")
        if not self.series or not self.teams:
            raise SourceError("Empty directory")
        self.games = defaultdict(list)
        self.all_games = defaultdict(list)
        self.by_team = defaultdict(set)
        self.tournaments = defaultdict(list)
        for t in unique(self.csv("meta/tournaments"), "tournament_id").values():
            self.tournaments[t["event"], t["stage"]].append(t)
        self.aliases = defaultdict(set)
        for id, t in self.teams.items():
            for name in [t["name"], *re.split(r"\s*[|;]\s*", t["other_names"])]:
                if name:
                    self.aliases[name.casefold()].add(id)
        for g in unique(self.csv("meta/games"), "game_id").values():
            sid = g["series_id"]
            self.all_games[sid].append(g)
            if (
                sid not in self.series
                or g["finished"] != "True"
                or g["session_valid"] != "True"
                or not g["winner_team_id"]
            ):
                continue
            self.games[sid].append(g)
            for side in ("team1", "team2"):
                self.by_team[g[side + "_id"]].add(sid)
                self.aliases[g[side + "_name"].casefold()].add(g[side + "_id"])
        self.availability = {}
        for sid in (
            self.series.keys() | self.events.keys() | self.supplements.keys() | self.all_games.keys()
        ):
            if not sid.isdecimal():
                raise SourceError("Invalid series")
            row = self.series.get(sid)
            self.availability[sid] = {
                "id": sid,
                "source": "GRID Starter",
                "historical": True,
                "metadata": bool(row),
                "events": sid in self.events,
                "supplement": sid in self.supplements,
                "maps": len(self.all_games.get(sid, [])),
                "eligibleMaps": len(self.games.get(sid, [])),
            }
            if not row:
                continue
            if not datetime.fromisoformat(row["scheduled_start"]).tzinfo:
                raise SourceError("Missing time zone")
            for field, files in (("file", self.events), ("ability_supplement", self.supplements)):
                if sid in files and row[field] and row[field] != files[sid]["path"]:
                    raise SourceError("Manifest association mismatch")
            matches = self.tournaments[row["event"], row["stage"]]
            row["tournament"] = matches[0]["tournament_id"] if len(matches) == 1 else None
            row["tournament_candidates"] = [x["tournament_id"] for x in matches]
            self.games.get(sid, []).sort(key=lambda g: int(g["game_number"]))
        self._rosters = None
        self._roster_lock = threading.Lock()
        if not path.exists():
            save(path, self.files)

    def record(self, sid, rosters=False):
        row = self.series.get(sid, {})
        teams = {}
        for g in self.all_games.get(sid, []):
            for prefix in ("team1", "team2"):
                tid = g[prefix + "_id"]
                teams[tid] = {
                    "id": tid,
                    "name": g[prefix + "_name"],
                    "directoryName": self.teams.get(tid, {}).get("name"),
                }
        result = {
            **self.availability[sid],
            "date": row.get("scheduled_start", "")[:10],
            "start": row.get("scheduled_start"),
            "teams": list(teams.values()),
            "label": row.get("teams"),
            "event": row.get("event"),
            "stage": row.get("stage"),
            "tournament": row.get("tournament"),
            "version": self.rev,
        }
        if rosters:
            result["roster"] = self.roster(sid)
        return result

    def csv(self, key):
        path = self.store.meta(self.rev, self.files[key + ".csv"])
        with path.open(encoding="utf-8-sig", newline="") as f:
            for row in csv.DictReader(f):
                if row.get("title", "val") == "val":
                    yield row

    def roster(self, sid):
        with self._roster_lock:
            if self._rosters is None:
                players = unique(self.csv("meta/players"), "player_id")
                rosters = defaultdict(list)
                by_player = defaultdict(set)
                for row in self.csv("meta/rosters"):
                    rosters[row["series_id"]].append(row)
                    if row["participation_status"] == "active":
                        by_player[row["player_id"]].add(row["series_id"])
                self.players, self.by_player, self._rosters = players, by_player, rosters
            return self._rosters.get(sid, [])

    def resolve(self, team):
        if team in self.teams:
            return team
        ids = self.aliases[team.casefold()]
        if len(ids) != 1:
            raise ValueError("Unknown or ambiguous team")
        return next(iter(ids))

    def candidates(self, team):
        tid = self.resolve(team)
        ids = self.by_team.get(tid, ())
        return sorted(ids, key=lambda s: (self.series[s]["scheduled_start"], s), reverse=True)

    def blobs(self, sid):
        return [x for x in (self.events.get(sid), self.supplements.get(sid)) if x]

    def version(self, sid):
        return sha256(
            "".join(
                x["sha"]
                for x in self.blobs(sid)
                + [self.files[k] for k in ("val/series.csv", "meta/games.csv", "meta/teams.csv")]
            ).encode()
        ).hexdigest()

    def search(self, team, n, feature="events", expand=False, probe=None, budget=64 * 2**20):
        if not 0 < n <= 100 or not re.fullmatch("[a-z]+", feature):
            raise ValueError("Invalid scope")
        tid = self.resolve(team)
        key = sha256(f"{self.rev}/{tid}/{n}/{feature}".encode()).hexdigest()
        path = self.store.root / "checkpoints" / (key + ".cursor")
        candidates = self.candidates(team)
        with lock(path):
            state = read(path) if expand else None
            state = state or {"selected": [], "excluded": [], "offset": 0}
            used = 0
            start, cpu, bytes0 = time.monotonic(), time.process_time(), self.store.stats["source_bytes"]
            while state["offset"] < len(candidates) and len(state["selected"]) < n:
                sid = candidates[state["offset"]]
                version = self.version(sid)
                cap = self.store.root / "metadata" / (version + "." + feature + ".coverage")
                cached = read(cap)
                if cached is None:
                    need = (
                        sum(x["size"] for x in self.blobs(sid) if not self.store.path(x).exists())
                        if probe
                        else 0
                    )
                    if (
                        used >= 2 * n
                        or self.store.stats["source_bytes"] - bytes0 + need > min(budget, 128 * 2**20)
                        or time.monotonic() - start >= 600
                        or time.process_time() - cpu >= 180
                    ):
                        break
                    used += 1
                    if probe:
                        ok = probe(sid)
                    else:
                        ok = (
                            sid in self.supplements
                            if feature == "supplements"
                            else sid in self.events
                            if feature == "events"
                            else None
                        )
                    if ok is not None:
                        save(cap, bool(ok))
                else:
                    ok = cached
                if ok:
                    state["selected"].append(sid)
                else:
                    state["excluded"].append(
                        {"id": sid, "reason": "Unknown" if ok is None else "Missing"}
                    )
                state["offset"] += 1
                save(path, state)
            state.update(
                reason="sufficient"
                if len(state["selected"]) == n
                else "exhausted"
                if state["offset"] == len(candidates)
                else "budget",
                remaining=len(candidates) - state["offset"],
                checked=used,
            )
            save(path, state)
            return state

    def pair(self, pair, n):
        return [self.search(team, n)["selected"] for team in pair]

    def fetch(self, ids):
        def get(blob):
            with self.store.acquire(self.rev, blob):
                pass

        with ThreadPoolExecutor(settings.downloads) as pool:
            list(pool.map(get, [b for sid in dict.fromkeys(ids) for b in self.blobs(sid)]))
