"""Private, event-bound coverage. A present field never fills another observation."""

from collections import Counter
from math import ceil
from statistics import median

VERSION = "field-masks-3"
FIELDS = (
    "position",
    "currentHealth",
    "currentArmor",
    "alive",
    "money",
    "loadoutValue",
    "inventory",
    "equipped",
    "abilities",
    "charges",
    "ready",
    "statusEffects",
    "orientation",
)
LABELS = (
    "Position",
    "Health",
    "Armor",
    "Alive",
    "Credits",
    "Loadout",
    "Inventory",
    "Equipped flag",
    "Ability list",
    "Charges",
    "Ready flag",
    "Status list",
    "Orientation",
)


def distribution(values: list[int]):
    values = sorted(values)
    if not values:
        return {"count": 0, "median": None, "p90": None, "p95": None, "max": None, "long": None}
    n = len(values)
    return {
        "count": n,
        "median": median(values),
        "p90": values[ceil(0.90 * n) - 1],
        "p95": values[ceil(0.95 * n) - 1],
        "max": values[-1],
        "long": sum(x > 3000 for x in values),
    }


def masks(p):
    from .stream import position

    items = (p.get("inventory") or {}).get("items") if isinstance(p.get("inventory"), dict) else None
    abilities = p.get("abilities")

    def any_valid(records, key, kind):
        return isinstance(records, list) and any(
            isinstance(i, dict) and type(i.get(key)) is kind and (kind is bool or i[key] >= 0)
            for i in records
        )

    valid = [
        position(p.get("position")) is not None,
        *(type(p.get(k)) is int and p[k] >= 0 for k in ("currentHealth", "currentArmor")),
        type(p.get("alive")) is bool,
        *(type(p.get(k)) is int and p[k] >= 0 for k in ("money", "loadoutValue")),
        isinstance(items, list),
        any_valid(items, "equipped", bool),
        isinstance(abilities, list),
        any_valid(abilities, "charges", int),
        any_valid(abilities, "ready", bool),
        isinstance(p.get("statusEffects"), list),
        position(p.get("orientation")) is not None,
    ]
    return [i for i, v in enumerate(valid) if v]


def empty():
    return {"rows": 0, "valid": [0] * len(FIELDS), "observed": [0] * len(FIELDS)}


def add(target, source):
    target["rows"] += source["rows"]
    for k in ("valid", "observed"):
        for i, n in enumerate(source[k]):
            target[k][i] += n


def observe(a, base, teams, event, clock, casts):
    session, ms, seq, ordinal, gid, number, eid = base
    kind = event["type"]
    game = a["quality"].setdefault(gid, {"rounds": {}, "session": session})
    r = game["rounds"].setdefault(
        str(number),
        {
            "events": {},
            "players": {},
            "casts": [],
            "cuts": 0,
            "precision": {},
            "ticks": [],
            "conflicts": 0,
            "missingIdentity": 0,
        },
    )
    for counts, key in (
        (r["events"], kind),
        (r["precision"], str(len(clock.split(".")[1].rstrip("Z").split("+")[0]) if "." in clock else 0)),
    ):
        counts[key] = counts.get(key, 0) + 1
    if kind == "round-ended-freezetime":
        r["start"] = ms
    if kind == "team-won-round":
        r["end"] = ms
    if kind == "player-used-ability":
        actor = (event.get("actor") or {}).get("id")
        ability = ((event.get("target") or {}).get("state") or {}).get("name")
        ref = casts.get((gid, eid, actor))
        r["casts"].append(
            [actor, ability, ms, eid, bool(ref), bool(ref and ref.get("caster") is not None)]
        )
    if r["ticks"] and (ms < r["ticks"][-1][0] or seq > r["ticks"][-1][1] + 1):
        r["cuts"] += 1
    tick = [ms, seq, ordinal, eid, r["cuts"], clock]
    r["ticks"].append(tick)
    participants = [(t.get("id"), p) for t in teams for p in t.get("players") or []]
    ids = Counter(p.get("id") for _, p in participants)
    for team, p in participants:
        pid = p.get("id")
        if not pid or not team or p.get("deleted"):
            r["missingIdentity"] += 1
            continue
        row = r["players"].setdefault(pid, {**empty(), "team": team, "samples": []})
        if ids[pid] != 1 or row["team"] != team:
            r["conflicts"] += 1
            continue
        row["rows"] += 1
        valid = masks(p)
        observed = set(p)
        for items, keys in (
            (
                (p.get("inventory") or {}).get("items")
                if isinstance(p.get("inventory"), dict)
                else None,
                ("equipped",),
            ),
            (p.get("abilities"), ("charges", "ready")),
        ):
            if isinstance(items, list):
                observed.update(
                    k for k in keys if any(isinstance(item, dict) and k in item for item in items)
                )
        for i, k in enumerate(FIELDS):
            if k in observed or i in valid:
                row["observed"][i] += 1
        for i in valid:
            row["valid"][i] += 1
        row["samples"].append(
            [
                len(r["ticks"]) - 1,
                0 in valid,
                p.get("alive") if 3 in valid else ("unknown" if "alive" in p else None),
                sum(1 << i for i in valid),
            ]
        )


def life_summary(r, player, breaks=None):
    """Split observations at discontinuities and known deaths. No assumptions about absent life."""
    gaps = []
    seen = set()
    duplicates = 0
    prior = None
    living = None
    last_cut = None
    for index, point, alive, _ in player["samples"]:
        ms, _, _, _, cut = r["ticks"][index][:5]
        if cut != last_cut:
            living = None
            last_cut = cut
        if alive is not None:
            living = alive
        if living is not True:
            prior = None
            continue
        if not point:
            continue
        if prior and prior[1] == cut:
            delta = ms - prior[0]
            if delta > 0:
                gaps.append(delta)
                if breaks is not None and delta > 3000:
                    breaks.append([prior[0], ms])
            elif not delta:
                duplicates += 1
        prior = (ms, cut)
        seen.add(prior)
    return gaps, duplicates, len(seen)


def time_coverage(game: dict, number: int | None = None, player: str | None = None):
    """Measure exact and recent point coverage at elapsed whole-second living anchors."""
    counts = Counter()
    gaps = []
    for n, r in game["rounds"].items():
        if number is not None and number != int(n):
            continue
        start, end = r.get("start"), r.get("end")
        if (
            not start
            or not end
            or end <= start
            or end - start > 3_600_000
            or r["cuts"]
            or r["conflicts"]
            or r["missingIdentity"]
        ):
            counts["excludedRounds"] += 1
            continue
        counts["inspectedRounds"] += 1
        for pid, row in r["players"].items():
            if player and player != pid:
                continue
            if number is not None and player is not None:
                life_summary(r, row, gaps)
            cursor = 0
            life: bool | str | None = None
            point: int | None = None
            samples = row["samples"]
            for t in range(start, end, 1000):
                while cursor < len(samples) and r["ticks"][samples[cursor][0]][0] <= t:
                    i, has_position, known, _ = samples[cursor]
                    if known is not None:
                        life = known
                        if life is not True:
                            point = None
                    if has_position and life is True:
                        point = r["ticks"][i][0]
                    cursor += 1
                if life is True:
                    counts["eligible"] += 1
                    counts["exact"] += int(point == t)
                    counts["bounded"] += int(point is not None and 0 <= t - point <= 250)
                else:
                    counts["dead" if life is False else "unknown"] += 1
    return {
        **{
            k: counts[k]
            for k in (
                "inspectedRounds",
                "excludedRounds",
                "eligible",
                "exact",
                "bounded",
                "dead",
                "unknown",
            )
        },
        "gaps": gaps[:100],
        "moreGaps": len(gaps) > 100,
    }


def anchors(r, roster):
    """One-second anchors after freeze. Life must have positive evidence for every slot."""
    start, end = r.get("start"), r.get("end")
    totals = Counter()
    if (
        start is None
        or end is None
        or start >= end
        or r["cuts"]
        or r["conflicts"]
        or r.get("missingIdentity")
    ):
        return {"excludedRounds": 1}
    groups = {}
    for pid, team in roster.items():
        groups.setdefault(team, []).append(pid)
    if len(groups) != 2 or any(len(ids) != 5 for ids in groups.values()):
        return {"excludedRounds": 1}
    state = {}
    points = {}
    changes = []
    for pid, player in r["players"].items():
        for index, pos, alive, _ in player["samples"]:
            changes.append((index, pid, pos, alive))
    changes.sort()
    cursor = 0
    previous = {}
    lives = Counter()
    for t in range(start, end, 1000):
        while cursor < len(changes) and r["ticks"][changes[cursor][0]][0] <= t:
            i, pid, pos, alive = changes[cursor]
            if alive == "unknown":
                points.pop(pid, None)
                state.pop(pid, None)
                lives[pid] += 1
            elif alive is not None:
                state[pid] = alive
                if not alive:
                    points.pop(pid, None)
                    lives[pid] += 1
            if pos and state.get(pid):
                points[pid] = r["ticks"][i][0]
            cursor += 1
        lanes = (
            [("one", [pid]) for pid in roster]
            + [("five", group) for group in groups.values()]
            + [("ten", list(roster))]
        )
        for label, ids in lanes:
            totals[label + "Anchors"] += 1
            if not all(state.get(pid) for pid in ids):
                totals[
                    label + "Unknown" if any(pid not in state for pid in ids) else label + "Dead"
                ] += 1
                continue
            totals[label + "Eligible"] += 1
            if all(pid in points for pid in ids):
                offsets = [t - points[pid] for pid in ids]
                if max(offsets) <= 250:
                    totals[label + "Bounded"] += 1
                    identity = tuple((pid, lives[pid]) for pid in ids)
                    previous[t, identity] = max(offsets)
                    for h in (1, 3, 5, 10):
                        old = previous.get((t - h * 1000, identity))
                        if old is not None:
                            totals[f"{label}Bounded{h}s"] += 1
                            if old == 0 and max(offsets) == 0:
                                totals[f"{label}Exact{h}s"] += 1
                    totals[label + "WorstOffsetMs"] = max(totals[label + "WorstOffsetMs"], max(offsets))
                    totals[label + "Exact"] += int(not max(offsets))
    return dict(totals)


def summarize(game, number=None, player=None, ability=None):
    from .stream import KILLS

    totals = empty()
    categories = Counter()
    errors = Counter()
    gaps = []
    unique = duplicates = 0
    rounds = 0
    casts = 0
    precision = Counter()
    for n, r in game["rounds"].items():
        if number is not None and int(n) != number:
            continue
        if player and player not in r["players"]:
            continue
        rounds += 1
        categories.update(r["events"])
        precision.update(r["precision"])
        errors.update({k: r[k] for k in ("cuts", "conflicts", "missingIdentity")})
        casts += sum(
            1
            for pid, name, *_ in r["casts"]
            if (not player or pid == player) and (not ability or name == ability)
        )
        for pid, row in r["players"].items():
            if player and pid != player:
                continue
            add(totals, row)
            ds, dup, count = life_summary(r, row)
            gaps.extend(ds)
            duplicates += dup
            unique += count
    return {
        **totals,
        "rounds": rounds,
        "castCandidates": casts,
        "events": dict(categories),
        "eliminations": sum(categories[k] for k in KILLS),
        "damage": sum(v for k, v in categories.items() if "damaged-player" in k),
        "spike": sum(v for k, v in categories.items() if "Bomb" in k),
        "precision": dict(precision),
        "errors": dict(errors),
        "intervals": distribution(gaps),
        "unique": unique,
        "duplicates": duplicates,
        "rate": len(gaps) * 1000 / sum(gaps) if gaps else None,
    }
