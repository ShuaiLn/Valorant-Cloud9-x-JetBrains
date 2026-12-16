"""Read-only local research views. Experiment and forecast release have separate gates."""

from collections import Counter, defaultdict
from hashlib import sha256
from pathlib import Path

from analytics.cohort import GRID_REVISION, authorize, load
from backend.forecast import score, swing
from backend.fusion import digest
from backend.tactics import similarity

KEY = "phase7-practical-5"
HORIZONS = (1, 3, 5, 10, 20)
REG = "phase7-study-2"
WEIGHTS = {"map": 20, "patch": 15, "margin": 15, "alive": 20, "value": 15, "roster": 10, "agents": 5}


def paired_state(model, before, after, trained_until, event):
    """Require both signed feature cuts for the same nonterminal observation. Never consume y."""
    if not before or not after:
        return None
    tick, seq, order, eid = event
    if (
        tick <= trained_until
        or before[:2] != after[:2]
        or before[1] != "round"
        or before[4:8] != after[4:8]
    ):
        return None
    vectors = []
    for i, (r, name) in enumerate(((before, "before"), (after, "after"))):
        if r[2] != [tick, seq, order, name] or r[3] != eid + "/" + name:
            return None
        x = r[9]
        if len(x) != 4 or not all(type(v) is int for v in x) or x[3] != i or abs(x[1]) > 4:
            return None
        vectors.append(x)
    if vectors[0][0] != vectors[1][0]:
        return None
    a, b = [score(model, x) for x in vectors]
    return dict(before=a[1], after=b[1], delta=swing(a, b))


def neighbors(query, pool):
    """Index of first covered elimination prefixes, one per game-round."""
    seen = set()
    results = defaultdict(list)
    for c in pool:
        ref = c["ref"]
        if (
            ref in seen
            or c["sid"] == query["sid"]
            or not 0 < c["tick"] <= c["end"] < query["tick"]
            or not c["map"]
            or query["map"] != c["map"]
            or not c["patch"]
            or not query["patch"]
        ):
            continue
        seen.add(ref)
        parts = {}
        for k, w in WEIGHTS.items():
            a, b = query.get(k), c.get(k)
            if a is None or b is None or (k in ("roster", "agents") and (not a or not b)):
                continue
            if k in ("value", "alive"):
                sim = 1 - min(1, abs(a - b) / (30000 if k == "value" else 8))
            else:
                sim = similarity(query, c, k)
            parts[k] = round(w * sim, 3)
        cover = sum(WEIGHTS[k] for k in parts)
        if cover < 70:
            continue
        quality = ("Same patch" if c["patch"] == query["patch"] else "Other patch") + (
            " · roster" if "roster" in parts else " · sparse"
        )
        results[quality].append(
            dict(
                ref=ref,
                score=round(sum(parts.values()), 3),
                coverage=cover,
                parts=parts,
                missing=sorted(set(WEIGHTS) - parts.keys()),
                end=c["end"],
                series=c["sid"],
            )
        )
    tiers = []
    for label, items in sorted(results.items(), key=lambda p: ("Other" in p[0], p[0])):
        ranked = []
        count = Counter()
        for r in sorted(items, key=lambda r: (-r["score"], -r["coverage"], -r["end"], r["ref"])):
            if count[r["series"]] >= 2:
                continue
            count[r["series"]] += 1
            ranked.append(r)
            if len(ranked) == 5:
                break
        tiers.append(
            dict(
                label=label,
                eligible=len(items),
                series=len({r["series"] for r in items}),
                examples=ranked,
            )
        )
    return tiers


def prior_copy(history, first):
    return next(
        (seq for seq in reversed(history) if seq[1][0] == first), history[-1] if history else None
    )


def series_rows(sid, games, part, raw, models, trained_until, meta):
    prefix = {r[3]: r for r in part["rows"] if r[0] == sid and r[1] == "round"}
    recovery = {r[3]: r for r in part["rows"] if r[0] == sid and r[1] == "recovery"}
    seqs = {(game, n): seq for game, n, _, _, seq in part["sequences"]}
    metadata = {r[3]: r for r in meta if r[0] == sid and r[1] == "map"}
    casts = defaultdict(list)
    for key, actor, ability, _ in raw["utility"]:
        casts[tuple(key[4:6])].append((key[1], actor, ability, key[6]))
    kills = defaultdict(list)
    for k in raw["kills"]:
        kills[tuple(k["key"][4:6])].append(k)
    for g in games:
        gid = g["game_id"]
        t = g["team1_id"]
        names = {g[f"team{i}_id"]: g[f"team{i}_name"] for i in (1, 2)}
        previous = []
        maprow = metadata.get(gid)
        estimate = None
        if maprow and maprow[2] > trained_until and maprow[6] in names:
            p = score(models["map"]["model"], maprow[9])[1]
            estimate = p if maprow[6] == t else 1 - p
        result = raw["results"]["maps"].get(gid)
        if not result or not result.get("verified"):
            continue
        last = trained_until
        for n, _, end in result["rounds"]:
            events = []
            featured = Counter()
            group = kills[gid, n]
            ticks = Counter(k["key"][1] for k in group)
            lineup = {}
            for kill in sorted(group, key=lambda k: k["key"][1:4]):
                _, tick, seq, order, _, _, eid = kill["key"]
                if not eid or tick <= last or tick >= end or ticks[tick] != 1:
                    continue
                before = prefix.get(eid + "/before")
                after = prefix.get(eid + "/after")
                state = paired_state(
                    models["round"]["model"], before, after, trained_until, (tick, seq, order, eid)
                )
                if not state or before[6] != t or before[5] != g["map"] or before[4] != g["patch"]:
                    continue
                if not events:
                    lineup = {p["id"]: p for p in kill["before"]}
                actor = kill["actor"]
                if kill["kind"] == "player-killed-player" and actor:
                    featured[actor] += 1
                events.append(
                    dict(
                        tick=tick,
                        id=eid,
                        kind=kill["kind"],
                        player=actor,
                        **state,
                        valueChange=after[9][2] - before[9][2],
                        margin=before[9][0],
                        alive=before[9][1],
                        value=before[9][2],
                    )
                )
            chain = seqs.get((gid, n), [])
            utility = None
            observed = sorted(casts[gid, n], key=lambda c: c[0])
            if (
                chain
                and all(chain)
                and all(a[0] < b[0] for a, b in zip(chain, chain[1:]))
                and chain == [[t, v] for t, _, v, _ in observed]
                and all(last < t < end and actor and v and eid for t, actor, v, eid in observed)
            ):
                tokens = [token for _, token in chain]
                earlier = prior_copy(previous, tokens[0])
                utility = dict(
                    first=tokens[0],
                    start=chain[0][0],
                    prior=earlier[0] if earlier else None,
                    proposal=earlier[1][1:] if earlier else [],
                    recorded=[
                        dict(
                            ms=tick - chain[0][0],
                            player=actor,
                            ability=ability,
                            id=eid,
                            agent=lineup.get(actor, {}).get("agent")
                            if events and tick > events[0]["tick"]
                            else None,
                            team=names.get(lineup.get(actor, {}).get("team"))
                            if events and tick > events[0]["tick"]
                            else None,
                        )
                        for tick, actor, ability, eid in observed
                    ],
                )
                previous.append((n, tokens))
            last = end
            if not events:
                continue
            lead = events[0]
            rec = recovery.get(f"{gid}/{n}")
            rebound = None
            if rec and trained_until < rec[2] < lead["tick"] and rec[6] in names:
                rebound = dict(team=names[rec[6]], chance=score(models["recovery"]["model"], rec[9])[1])
            sides = []
            for team, name in names.items():
                people = [p for p in lineup.values() if p["team"] == team]
                agents = [p.get("agent") for p in people]
                sides.append(
                    dict(
                        team=name,
                        identity=team,
                        ids=sorted(p["id"] for p in people),
                        agents=sorted(agents) if len(agents) == 5 and all(agents) else [],
                    )
                )
            # Retrospective ranking. Never a model feature or a retrieval key.
            for e in events:
                e["multi"] = featured[e["player"]]
                e["points"] = round(
                    100 * abs(e["delta"])
                    + 2 * max(e["multi"] - 1, 0)
                    + min(abs(e["valueChange"]) / 1000, 5),
                    3,
                )
            yield dict(
                sid=sid,
                game=gid,
                number=n,
                map=g["map"],
                patch=g["patch"],
                teams=sides,
                end=part["end"],
                roster=sides[0]["ids"] if len(sides[0]["ids"]) == 5 else [],
                agents=sides[0]["agents"],
                events=events,
                utility=utility,
                recovery=rebound,
                mapEstimate=estimate,
                **{k: lead[k] for k in ("tick", "margin", "alive", "value")},
            )


def signature():
    return digest(
        {
            p: sha256(Path(p).read_bytes()).hexdigest()
            for p in (
                "analytics/practice.py",
                "benchmarks/practical.py",
                "analytics/observed_routes.py",
                "backend/forecast.py",
                "backend/tactics.py",
            )
        }
    )


def authenticated():
    authorize()
    manifest = load(KEY)
    if (
        manifest["revision"] != GRID_REVISION
        or manifest["code"] != signature()
        or manifest["release"] is not False
    ):
        raise ValueError("Unrecognized practice index")
    return manifest


def partition(manifest, name):
    data = load(KEY + "-" + name)
    if digest(data) != manifest["hashes"][name]:
        raise ValueError("Partition changed")
    return data
