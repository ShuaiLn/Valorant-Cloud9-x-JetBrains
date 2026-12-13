"""Versioned directory built from the official lightweight manifests only."""

import csv
import re
import time
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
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


class Index:
    def __init__(self, store=None, rev=None, force=False):
        require_starter()
        self.store = store or Store()
        self.rev = rev or discover(self.store, force)
        if not re.fullmatch("[a-f0-9]{40}", self.rev):
            raise SourceError("Invalid pin")
        root = self.store.root / "manifests"
        path = root / (self.rev + ".json")
        with lock(path):
            self.files = read(path)
            if not self.files:
                self.files = {x["path"]: x for x in tree(self.store, self.rev) if x["type"] == "blob"}
                last = read(root / "current.json", {})
                old = read(root / (last.get("sha", "none") + ".json"), {})
                save(path, self.files)
                save(root / "current.json", {"sha": self.rev, "delta": delta(old, self.files)})
        self.events, self.supplements = ({}, {})
        for name, f in self.files.items():
            if m := re.fullmatch(r"val/events_(\d+)_grid\.jsonl\.zst", name):
                self.events[m[1]] = f
            if m := re.fullmatch(r"val-ability-supplements/(\d+)\.jsonl\.zst", name):
                self.supplements[m[1]] = f
        self.series = {x["series_id"]: x for x in self.csv("val/series")}
        self.games = defaultdict(list)
        self.teams = {x["team_id"]: x for x in self.csv("meta/teams")}
        self.tournaments = {(x["event"], x["stage"]): x for x in self.csv("meta/tournaments")}
        self.aliases = defaultdict(set)
        for id, t in self.teams.items():
            for name in [t["name"], *re.split(r"\s*[|;]\s*", t["other_names"])]:
                if name:
                    self.aliases[name.casefold()].add(id)
        for g in self.csv("meta/games"):
            sid = g["series_id"]
            if (
                sid not in self.series
                or g["finished"] != "True"
                or g["session_valid"] != "True"
                or not g["winner_team_id"]
            ):
                continue
            self.games[sid].append(g)
            for side in ("team1", "team2"):
                self.aliases[g[side + "_name"].casefold()].add(g[side + "_id"])
        for sid, row in self.series.items():
            if (
                self.events.get(sid, {}).get("path") != row["file"]
                or self.supplements.get(sid, {}).get("path", "") != row["ability_supplement"]
            ):
                raise SourceError("Manifest association mismatch")
            row["tournament"] = self.tournaments.get((row["event"], row["stage"]), {}).get(
                "tournament_id"
            )
        self._rosters = None

    def csv(self, key):
        path = self.store.meta(self.rev, self.files[key + ".csv"])
        with path.open(encoding="utf-8-sig", newline="") as f:
            for row in csv.DictReader(f):
                if row.get("title", "val") == "val":
                    yield row

    def roster(self, sid):
        if self._rosters is None:
            self._rosters = defaultdict(list)
            self.players = {x["player_id"]: x for x in self.csv("meta/players")}
            for row in self.csv("meta/rosters"):
                self._rosters[row["series_id"]].append(row)
        return self._rosters[sid]

    def resolve(self, team):
        if team in self.teams:
            return team
        ids = self.aliases[team.casefold()]
        if len(ids) != 1:
            raise ValueError("Unknown or ambiguous team")
        return next(iter(ids))

    def candidates(self, team):
        tid = self.resolve(team)
        ids = [
            s
            for s, games in self.games.items()
            if any(tid in (g["team1_id"], g["team2_id"]) for g in games)
        ]
        return sorted(ids, key=lambda s: (self.series[s]["scheduled_start"], s), reverse=True)

    def blobs(self, sid):
        return [x for x in (self.events[sid], self.supplements.get(sid)) if x]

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
