"""T5 bounded cache-only campaign. Restricted partitions and cursor remain on D:."""

import time
from collections import Counter
from datetime import UTC, datetime

import orjson
import psutil

from analytics.components import Planner, occupancy
from analytics.index import Index
from analytics.quality import LABELS, VERSION, add, anchors, distribution, empty, life_summary, summarize
from analytics.store import Store, active_budget, lock
from analytics.stream import KILLS, lines, pack, unpack
from backend.config import require_starter, settings, training_permitted
from backend.fusion import digest
from backend.scopes import Budget, sample

PIN = "af2355877299e99b27e247951415e6fb5a40fc82"
TEAMS = ("Cloud9", "Sentinels", "Cloud9 GC", "SEN Otters")
METHOD = "cache-latest-three-v3"
TASKS = (
    "retrieval",
    "classification",
    "tactics",
    "movement",
    "joint",
    "timing",
    "placement",
    "sequence",
    "interaction",
    "encounter",
    "7B",
    "terminal",
    "simulation",
    "what-if",
)


class Offline(Store):
    def request(self, *args, **kwargs):
        raise PermissionError("Cache required")


def feasibility(series, observations, permission, landing, needs_landing=False, *, lower=(0, 0)):
    reasons = []
    if permission != "allow":
        reasons.append("Training " + permission)
    if needs_landing and not landing:
        reasons.append("No verified landing")
    if series < 200 or observations is not None and observations < 1000:
        reasons.append("Infeasible in scope")
    if not reasons and lower[0] >= 200 and lower[1] >= 1000:
        return ["Sample candidate only"]
    return reasons or ["Undetermined"]


def task_rights(series):
    """Apply the owner-confirmed grant without treating the sample as validated."""
    permission = (
        "allow"
        if all(
            training_permitted(source, PIN, "hackathon-predictive-training")
            for source in ("starter", "starter_abilities")
        )
        else "deny"
    )
    return {t: feasibility(series, None, permission, False, t == "placement") for t in TASKS}


def independent(idx, sid):
    """Independent raw JSON pass. Use only game IDs with the right feed session."""
    valid = {(int(g["session"]), g["game_id"]) for g in idx.games[sid]}
    counts = Counter()
    support = Counter()
    session = 0
    seen = set()
    current = {}
    with lines(idx, idx.events[sid]) as stream:
        for line in stream:
            obj = orjson.loads(line)
            if any(e["type"] == "grid-started-feed" and e["id"] not in seen for e in obj["events"]):
                session += 1
            for event in obj["events"]:
                if event["id"] in seen:
                    continue
                seen.add(event["id"])
                st = event.get("seriesState") or {}
                if not st.get("games") or st.get("valid") is False:
                    continue
                game = st["games"][-1]
                key = (session, game["id"])
                if key not in valid:
                    continue
                for seg in game.get("segments") or []:
                    if seg["type"] == "round":
                        current[key] = seg["sequenceNumber"]
                if not current.get(key):
                    continue
                counts["casts"] += event["type"] == "player-used-ability"
                counts["kills"] += event["type"] in KILLS
                if "damaged-player" in event["type"]:
                    delta = ((event.get("target") or {}).get("stateDelta") or {}).get("game") or {}
                    support["directDamageAmount"] += (
                        type(delta.get("damageTaken")) is int and delta["damageTaken"] > 0
                    )
                for team in game.get("teams") or []:
                    for p in team.get("players") or []:
                        counts["rows"] += 1
                        counts["positions"] += bool(
                            p.get("position")
                            and all(type(p["position"].get(k)) in (int, float) for k in ("x", "y"))
                        )
                        counts["health"] += (
                            type(p.get("currentHealth")) is int and p["currentHealth"] >= 0
                        )
    if sid in idx.supplements:
        with lines(idx, idx.supplements[sid]) as stream:
            for line in stream:
                record = orjson.loads(line)
                if record.get("series_id") != sid:
                    raise ValueError("Supplement changed")
                frame = record.get("frame_before") or {}
                view = frame.get("view") or {}
                support["supplementRows"] += 1
                support["priorView"] += all(type(view.get(k)) in (int, float) for k in ("x", "y", "z"))
                support["priorTime"] += type(frame.get("offset_ms")) is int
                support["supplementOutside"] += not record.get("in_grid")
    return counts, support


def partition(idx, sid):
    start, cpu = time.perf_counter(), time.process_time()
    data = Planner(idx).materialize(sid, ["results", "quality", "utility", "kills"], deadline=start + 38)
    measured = {
        "seconds": time.perf_counter() - start,
        "cpu": time.process_time() - cpu,
        "cache": data["cache"],
    }
    output = []
    check = Counter()
    for meta in idx.games[sid]:
        gid = meta["game_id"]
        game = data["quality"][gid]
        if not data["results"]["maps"][gid]["verified"]:
            raise ValueError("Unverified map")
        roster = {
            r["player_id"]: r
            for r in idx.roster(sid)
            if r["game_id"] == gid and r["participation_status"] == "active"
        }
        stats = summarize(game)
        check.update(
            casts=stats["castCandidates"],
            kills=stats["eliminations"],
            rows=stats["rows"],
            positions=stats["valid"][0],
            health=stats["valid"][1],
        )
        anchor = Counter()
        gaps = []
        sizes = Counter()
        strata = []
        for n, r in game["rounds"].items():
            here = anchors(r, {k: p["team_id"] for k, p in roster.items()})
            for k, v in here.items():
                if k.endswith("OffsetMs"):
                    anchor[k] = max(anchor[k], v)
                else:
                    anchor[k] += v
            for pid, p in r["players"].items():
                person = roster.get(pid, {})
                ds, dup, unique = life_summary(r, p)
                gaps.extend(ds)
                sizes["playerRounds"] += 1
                sizes["anyPosition"] += int(bool(unique))
                side = person.get("side")
                if int(n) > 24:
                    side = None
                elif int(n) > 12:
                    side = {"attacker": "defender", "defender": "attacker"}.get(side)
                strata.append(
                    [
                        n,
                        pid,
                        p["team"],
                        person.get("character_name"),
                        side,
                        p["rows"],
                        p["valid"],
                        distribution(ds),
                        dup,
                        unique,
                    ]
                )
            for pid, name, ms, eid, matched, frame in r["casts"]:
                sizes["identifiable"] += int(
                    bool(name and roster.get(pid, {}).get("character_name") and ms)
                )
                sizes["linkedKeys"] += matched
                sizes["priorFrames"] += frame
        output.append(
            {
                "map": meta["map"],
                "patch": meta["patch"],
                "game": gid,
                "lineup": digest(sorted(roster)),
                "stats": stats,
                "strata": strata,
                "sizes": dict(sizes),
                "anchor": dict(anchor),
                "gaps": gaps,
            }
        )
    assert check["casts"] == len(data["utility"]) and check["kills"] == len(data["kills"])
    other, support = independent(idx, sid)
    assert check == other, (check, other)
    assert support["supplementOutside"] == (data["extra_casts"] or 0)
    check.update(support)
    return {
        "performance": measured,
        "checks": dict(check),
        "maps": output,
        "supplementOnly": data["extra_casts"],
        "anomalies": data["anomalies"],
        "source": idx.version(sid),
        "event": idx.record(sid)["event"],
        "date": idx.record(sid)["date"],
        "peak": psutil.Process().memory_info()._asdict()["peak_wset"],
    }


def report(parts):
    counters = Counter()
    anchor = Counter()
    cells = empty()
    maps = Counter()
    gaps = []
    precision = Counter()
    teams = set()
    players = set()
    agents = set()
    patches = set()
    lineups = set()
    for part in parts:
        counters.update(part["checks"])
        counters["extra"] += part["supplementOnly"] or 0
        for item in part["maps"]:
            maps[item["map"]] += 1
            stats = item["stats"]
            counters.update(item["sizes"])
            for k, v in item["anchor"].items():
                if k.endswith("OffsetMs"):
                    anchor[k] = max(anchor[k], v)
                else:
                    anchor[k] += v
            gaps.extend(item["gaps"])
            precision.update(stats["precision"])
            add(cells, stats)
            for k in ("rounds", "damage", "spike", "unique", "duplicates"):
                counters[k] += stats[k]
            counters.update(stats["errors"])
            patches.add(item["patch"])
            lineups.add(item["lineup"])
            for _, pid, team, agent, *_ in item["strata"]:
                players.add(pid)
                teams.add(team)
                agents.add(agent)
    source, _ = sample()
    return {
        "series": len(parts),
        "present": dict(zip(LABELS, cells["observed"], strict=True)),
        "counts": dict(counters),
        "fields": dict(zip(LABELS, cells["valid"], strict=True)),
        "synchrony": dict(anchor),
        "intervals": distribution(gaps),
        "precision": dict(precision),
        "rate": 1000 * len(gaps) / sum(gaps) if gaps else None,
        "maps": dict(maps),
        "dates": [min(x["date"] for x in parts), max(x["date"] for x in parts)],
        "strata": [
            len(teams),
            len(players),
            len(agents - {None, ""}),
            len(patches),
            len(lineups),
            len({p["event"] for p in parts}),
        ],
        "reference": [len(source["payload"]), sum(len(x["rounds"]) for x in source["payload"])],
        "seconds": sum(p["performance"]["seconds"] for p in parts),
        "cpu": sum(p["performance"]["cpu"] for p in parts),
        "peak": max(p["peak"] for p in parts),
    }


def main(stop_after=None):
    require_starter()
    budget = Budget(12, lambda: False)
    budget.cap.update(downloadBytes=0, cpuSeconds=120, storageBytes=96 * 2**20, elapsedSeconds=300)
    token = active_budget.set(budget)
    try:
        idx = Index(store=Offline(), rev=PIN)
        available = [
            s
            for s in idx.games
            if s in idx.events and all(idx.store.path(b).exists() for b in idx.blobs(s))
        ]
        cohorts = {t: [s for s in idx.candidates(t) if s in available][:3] for t in TEAMS}
        ids = list(dict.fromkeys(s for group in cohorts.values() for s in group))
        signature = digest([METHOD, VERSION, idx.rev, cohorts, [idx.version(s) for s in ids]])
        previous = settings.root / "processed" / (signature + ".pack")
        # Preserve archived sample bytes. Reuse matching partitions without another download or decode.
        signature = digest([signature, "grid-project-training-1"])
        path = previous.with_name(signature + ".pack")
        with lock(path):
            record: dict = (
                unpack(path)
                if path.exists()
                else {
                    "signature": signature,
                    "cohorts": cohorts,
                    "parts": [],
                    "tasks": task_rights(len(ids)),
                    "created": datetime.now(UTC).isoformat(),
                    "expiry": "2027-02-03T23:00:00Z",
                }
            )
            if not path.exists() and previous.exists():
                with lock(previous):
                    prior = unpack(previous)
                assert prior["signature"] == previous.stem and prior["cohorts"] == cohorts
                record.update(parts=prior["parts"], cursor=len(prior["parts"]))
            record["tasks"] = task_rights(len(ids))
            assert record["signature"] == signature and record.get("cursor", 0) == len(record["parts"])
            for sid in ids[len(record["parts"]) :]:
                budget.check()
                require_starter()
                record["parts"].append(partition(idx, sid))
                record["cursor"] = len(record["parts"])
                with lock(path.parent / ".promotion"):
                    pack(path, record)
                    idx.store.trim("processed", protect=[path])
                print("Committed", record["cursor"], "of", len(ids), flush=True)
                if stop_after == record["cursor"]:
                    return
            result = report(record["parts"])
            record.update(reportDigest=digest(result), method=METHOD, revision=PIN, component=VERSION)
            with lock(path.parent / ".promotion"):
                pack(path, record)
                idx.store.trim("processed", protect=[path])
            print(
                orjson.dumps(
                    {
                        "report": result,
                        "tasks": record["tasks"],
                        "version": signature,
                        "sha256": digest(result),
                        "campaignBytes": path.stat().st_size,
                        "storage": occupancy(),
                        "used": budget.used,
                    }
                ).decode()
            )
    finally:
        active_budget.reset(token)


if __name__ == "__main__":
    main()
