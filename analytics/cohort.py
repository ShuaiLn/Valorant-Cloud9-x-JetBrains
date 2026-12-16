"""Cache-only, bounded Phase 7 dataset. No historical feature is joined from a later round."""

from collections import Counter, defaultdict
from datetime import datetime
import hmac
import time

from analytics.components import Planner, dependencies
from analytics.index import Index
from analytics.stream import pack, unpack
from backend.auth import digest as sign
from backend.config import settings, training_permitted, GRID_REVISION
from backend.forecast import VERSION, TASKS, split
from backend.fusion import digest
from benchmarks.feasibility import Offline, report

T5 = "505a0d373c5a8ee3679c2595ad57f0268223c66baef812125a7e36905d41f0c9"
SUMMARY = "aee377788554f6f4554dcb7b8466482f9e1999efb537834809c5c4aeecb10897"
FEATURES = {
    "round": ["prior margin", "alive difference", "loadout difference", "after update"],
    "spend": ["opening total", "round", "absolute prior margin"],
    "recovery": ["previous losses", "prior margin", "round"],
    "map": ["previous map margin", "completed maps", "prior round margin"],
}
ROOT = settings.root / "models"


def authorize():
    if not all(
        training_permitted(s, GRID_REVISION, "hackathon-predictive-training")
        for s in ("starter", "starter_abilities")
    ):
        raise PermissionError("Local project grant required")


def save(key, data):
    authorize()
    ROOT.mkdir(exist_ok=True)
    pack(ROOT / (key + ".pack"), {"data": data, "signature": sign(key + ":" + digest(data))})


def load(key):
    authorize()
    obj = unpack(ROOT / (key + ".pack"))
    if not hmac.compare_digest(obj["signature"], sign(key + ":" + digest(obj["data"]))):
        raise ValueError("Registry authentication failed")
    return obj["data"]


def ms(raw):
    value = datetime.fromisoformat(raw)
    if not value.tzinfo:
        raise ValueError("Missing UTC offset")
    return int(value.timestamp() * 1000)


def evidence(sid, games, data):
    kills = defaultdict(list)
    casts = defaultdict(list)
    money = defaultdict(dict)
    rows = []
    highlights = []
    styles = []
    counts = Counter()
    prior = []

    def record(task, cut, uid, x, label):
        if any(v is None for v in x) or label is None:
            return
        rows.append(
            dict(
                series=sid,
                map=g["map"],
                patch=g["patch"],
                teams=teams,
                game=gid,
                task=task,
                id=uid,
                cut=cut,
                x=x,
                y=int(label),
            )
        )

    for k in data["kills"]:
        kills[tuple(k["key"][4:6])].append(k)
    for key, actor, ability, _ in data["utility"]:
        if actor and ability:
            casts[tuple(key[4:6])].append((key[1], actor, ability))
    for key, action, players in data["economy"]:
        key2 = tuple(key[4:6])
        money[key2][action] = (key[1], {p: cash for p, cash, _ in players})
    for g in sorted(games, key=lambda g: ms(g["started_at"])):
        gid = g["game_id"]
        teams = [g["team1_id"], g["team2_id"]]
        game = data["results"]["maps"].get(gid)
        if not game or game["winner"] not in teams:
            continue
        rounds = game["rounds"]
        if [r[0] for r in rounds] != list(range(1, len(rounds) + 1)) or any(
            sum(w == t for _, w, _ in rounds) != int(g[f"team{i + 1}_score"])
            for i, t in enumerate(teams)
        ):
            continue
        begin = ms(g["started_at"])
        previous = [p for p in prior if p[0] < begin and p[1] == teams]
        if previous:
            record(
                "map",
                begin,
                gid,
                [sum(p[2] for p in previous), len(previous), sum(p[3] for p in previous)],
                game["winner"] == teams[0],
            )
        margin = 0
        streak = [0, 0]
        last = begin - 1
        for n, winner, end in rounds:
            if end <= last:
                raise ValueError("Clock conflict")
            counts["rounds"] += 1
            kk = kills[gid, n]
            cc = casts[gid, n]
            counts["casts"] += len(cc)
            counts["eliminations"] += len(kk)
            event = money[gid, n]
            opening = event.get("game-started-round")
            closing = event.get("round-ended-freezetime")
            uid = f"{gid}/{n}"
            for i, t in enumerate(teams):
                delta = margin if i == 0 else -margin
                if streak[i] and last >= begin and last + 1 < end:
                    record("recovery", last + 1, uid + "/" + t, [streak[i], delta, n], winner == t)
                streak[i] = 0 if winner == t else streak[i] + 1
            if opening and closing and last < opening[0] < closing[0] < end:
                # Anonymous all-player balance movement, never a purchase or price label.
                a, b = opening[1], closing[1]
                if (
                    len(a) == 10
                    and a.keys() == b.keys()
                    and all(type(x) is int and x >= 0 for x in (*a.values(), *b.values()))
                ):
                    record(
                        "spend",
                        opening[0],
                        uid,
                        [sum(a.values()), n, abs(margin)],
                        sum(b.values()) < sum(a.values()),
                    )
                    counts["balancePairs"] += 1
            actors = Counter()
            best = {}
            clutches = set()
            for kill in kk:
                _, tick, seq, ordinal, _, _, eid = kill["key"]
                if not last < tick < end:
                    continue
                actor = kill["actor"]
                if kill["kind"] == "player-killed-player":
                    actors[actor] += 1
                    best[actor] = kill
                for after, field in enumerate(("before", "after")):
                    players = kill[field]
                    if len({p["id"] for p in players}) != 10 or len(players) != 10:
                        continue
                    roster = [[p for p in players if p["team"] == t] for t in teams]
                    if any(len(team) != 5 for team in roster):
                        continue
                    if any(
                        type(p.get("alive")) is not bool
                        or type(p.get("loadoutValue")) is not int
                        or p["loadoutValue"] < 0
                        or not last < p["observed"][k] <= tick
                        for p in players
                        for k in ("alive", "loadoutValue")
                    ):
                        continue
                    alive = [[p["id"] for p in team if p["alive"]] for team in roster]
                    if not all(alive):
                        continue
                    i = teams.index(winner)
                    if len(alive[i]) == 1 and len(alive[1 - i]) >= 2:
                        clutches.add(alive[i][0])
                    values = [sum(p["loadoutValue"] for p in team) for team in roster]
                    record(
                        "round",
                        [tick, seq, ordinal, field],
                        eid + "/" + field,
                        [margin, len(alive[0]) - len(alive[1]), values[0] - values[1], after],
                        winner == teams[0],
                    )
            for actor, k in best.items():
                multi = actors[actor]
                clutch = actor in clutches
                if multi < 2 and not clutch:
                    continue
                person = next((p for p in k["after"] if p["id"] == actor), {})
                highlights.append(
                    dict(
                        series=sid,
                        game=gid,
                        round=n,
                        map=g["map"],
                        patch=g["patch"],
                        team=person.get("team"),
                        player=person.get("name"),
                        time=k["key"][1],
                        event=k["key"][6],
                        multi=multi,
                        clutch=clutch,
                        rank=multi + 2 * clutch,
                        video=None,
                        swing=None,
                    )
                )
            margin += 1 if winner == teams[0] else -1
            last = end
        prior.append((last, teams, 1 if game["winner"] == teams[0] else -1, margin))
        styles.append(
            dict(
                series=sid,
                teams=teams,
                map=g["map"],
                patch=g["patch"],
                start=begin,
                rounds=len(rounds),
                casts=sum(len(casts[gid, r[0]]) for r in rounds),
                eliminations=sum(len(kills[gid, r[0]]) for r in rounds),
            )
        )
    return rows, highlights, styles, counts


def build():
    authorize()
    if (ROOT / "phase7-input.pack").exists():
        return load("phase7-input")
    if (ROOT / "phase7-registry.pack").exists():
        raise ValueError("Restore the original feature partition before evaluating")
    campaign = unpack(settings.root / "processed" / (T5 + ".pack"))
    if campaign["revision"] != GRID_REVISION or digest(report(campaign["parts"])) != SUMMARY:
        raise ValueError("T5 drift")
    index = Index(store=Offline(), rev=GRID_REVISION)
    planner = Planner(index)
    ids = sorted(set(sum(campaign["cohorts"].values(), [])))
    sources = {sid: index.version(sid) for sid in ids}
    if len(ids) != 10 or set(sources.values()) != {p["source"] for p in campaign["parts"]}:
        raise ValueError("Source drift")
    dates = []
    rows = []
    events = []
    styles = []
    counts = Counter()
    for sid in ids:
        authorize()
        modules = ["kills", "utility", "results"]
        if planner.path(sid, "economy", dependencies(index, sid)).exists():
            modules.append("economy")
        data = planner.materialize(sid, modules, deadline=time.perf_counter() + 38)
        data.setdefault("economy", [])
        games = index.games[sid]
        start = min(ms(g["started_at"]) for g in games)
        end = max(r[-1] for game in data["results"]["maps"].values() for r in game["rounds"])
        dates.append((start, end, sid))
        part, highlights, style, tally = evidence(sid, games, data)
        counts.update(tally)
        events.extend(highlights)
        styles.extend(style)
        rows.extend(part)
        counts["reused"] += data["cache"]["reused"]
        counts["passes"] += data["cache"]["event_passes"]
    if len(set((r["task"], r["series"], r["id"]) for r in rows)) != len(rows):
        raise ValueError("Duplicate observations")
    dataset = dict(
        version=VERSION,
        features=FEATURES,
        tasks=TASKS,
        dates=dates,
        split=split(dates),
        sources=sources,
        rows=rows,
        events=sorted(events, key=lambda e: (-e["rank"], e["event"])),
        styles=styles,
        counts=dict(counts),
    )
    save("phase7-input", dataset)
    return dataset
