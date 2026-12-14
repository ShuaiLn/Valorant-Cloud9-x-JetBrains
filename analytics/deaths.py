"""Sporting evidence from one historical participant life. No attribution from proximity."""

from collections import defaultdict


def delta(a, b):
    return (int(b["tickNs"]) - int(a["tickNs"])) / 1e6


def cut(a, b):
    return bool(
        b.get("break")
        or a.get("paused")
        or b.get("paused")
        or a["session"] != b["session"]
        or "Conflicting" in (a["order"], b["order"])
        or not 0 <= delta(a, b) <= 3000
    )


def fresh(e, p, k):
    pair = (e or {}).get("lanes", {}).get(p, {}).get(k)
    return pair[0] if pair and pair[2] == "Exact" else None


def assess(rows, index, people):
    a = rows[index]
    if a["role"] != "Elimination":
        raise ValueError("Unknown elimination")
    actor, target = a["action"].get("actor"), a["action"].get("target")
    teams = {p["id"]: p["teamId"] for p in people}
    team = teams.get(target)
    eligible = team and teams.get(actor) and team != teams[actor]

    def stamp(i):
        event = rows[i]
        return {
            "index": i,
            "eventId": event["eventId"],
            "offsetMs": delta(a, event),
            "label": event["role"] or event["type"],
            "amount": event["action"].get("damage"),
            **{k: event["action"].get(k) for k in ("actor", "target", "source")},
        }

    prior, damage, movement, attempts = [], [], [], []
    previous: dict | None = None
    for j in range(index - 1, -1, -1):
        r = rows[j]
        if cut(r, rows[j + 1]) or delta(r, a) > 10000 or fresh(r, target, "alive") is False:
            break
        if j == index - 1 and delta(r, a) > 0:
            previous = r
        if r["action"].get("target") == target and r["role"] == "Damage":
            damage.append(stamp(j))
        if target in (r["action"].get("actor"), r["action"].get("target")):
            prior.append(stamp(j))
        xy = fresh(r, target, "position")
        if xy and len(movement) < 5:
            movement.append({"xy": xy, "offsetMs": delta(a, r), "index": j})
    complete = (
        previous
        and len(teams) == 10
        and list(teams.values()).count(team) == 5
        and all(isinstance(fresh(previous, p, "alive"), bool) for p in teams)
    )

    def count(same):
        return (
            sum(fresh(previous, p, "alive") is True for p, t in teams.items() if (t == team) == same)
            if complete
            else None
        )

    follow = tied = False
    converted = None
    if eligible:
        for j in range(index + 1, len(rows)):
            r = rows[j]
            if cut(rows[j - 1], r):
                break
            gap = delta(a, r)
            pid = r["action"].get("actor")
            if (
                gap <= 5000
                and teams.get(pid) == team
                and pid != target
                and r["action"].get("target") == actor
                and r["role"] in ("Damage", "Elimination")
            ):
                if not gap:
                    tied = True
                    continue
                if r["role"] == "Elimination":
                    converted = stamp(j)
                    break
                attempts.append(stamp(j))
            if gap >= 5000 or r["type"] == "team-won-round":
                if gap == 5000 and j + 1 < len(rows) and rows[j + 1]["tickNs"] == r["tickNs"]:
                    continue
                follow = True
                break
            if r["role"] == "Elimination" and r["action"].get("target") == actor:
                break
    trade = (
        "Not opposing"
        if not eligible
        else "Actual trade"
        if converted
        else "Unknown"
        if not follow or tied
        else "Unsuccessful attempt"
        if attempts
        else "No observed trade"
    )

    def state(player_id):
        return {
            k: fresh(previous, player_id, label)
            for k, label in (
                ("health", "currentHealth"),
                ("armor", "currentArmor"),
                ("possession", "possession"),
                ("credits", "money"),
            )
        }

    return {
        "eventId": a["eventId"],
        "actor": actor,
        "target": target,
        "trade": trade,
        "converted": converted,
        "attempts": attempts,
        "followUp": follow or bool(converted),
        "own": count(True),
        "opposing": count(False),
        "previousMs": delta(a, previous) if previous else None,
        "victimState": state(target),
        "actorState": state(actor),
        "damage": damage[::-1],
        "prior": prior[::-1],
        "movement": movement[::-1],
        "isolated": None,
        "potential": None,
    }


def opportunity(rows, people, p, sid, game, number):
    wins = [r for r in rows if r["type"] == "team-won-round"]
    start = next((r for r in rows if r["type"] == "round-ended-freezetime"), None)
    pid = p["id"]
    i = next(
        (
            j
            for j, r in enumerate(rows)
            if r["role"] == "Elimination" and r["action"].get("target") == pid
        ),
        None,
    )
    side = fresh(start, pid, "side")
    winner = wins[0]["action"].get("actor") if len(wins) == 1 else None
    observed = bool(
        side
        and game.get("patch")
        and p["teamId"]
        and p["agent"]
        and winner
        and all(e.get("break") not in ("Clock reversal", "Invalid input", "Sequence gap") for e in rows)
    )
    x = {
        "sid": sid,
        "mapId": game["game_id"],
        "map": game["map"],
        "patch": game.get("patch"),
        "round": int(number),
        "team": p["teamId"],
        "player": pid,
        "agent": p["agent"],
        "side": side,
        "won": winner == p["teamId"] if winner else None,
        "observed": observed,
    }
    if i is not None:
        x.update(
            eventId=rows[i]["eventId"],
            index=i,
            trade=assess(rows, i, people)["trade"],
            time=rows[i]["time"],
        )
    return x


def patterns(items):
    groups = defaultdict(list)
    unique = {(r["sid"], r["mapId"], r["round"]): r for r in items}
    excluded = 0
    for item in unique.values():
        if not item["observed"]:
            excluded += 1
            continue
        groups[tuple(item[k] for k in ("team", "player", "agent", "map", "patch", "side"))].append(item)
    out = []
    for group in groups.values():
        for tag in ("Recorded death", "Actual trade", "Unsuccessful attempt", "No observed trade"):
            valid = [
                o
                for o in group
                if tag == "Recorded death" or o.get("trade") not in ("Unknown", "Not opposing")
            ]
            hits = [
                o
                for o in valid
                if o.get("eventId") and (tag == "Recorded death" or o.get("trade") == tag)
            ]
            if not hits:
                continue
            n = len({o["sid"] for o in hits})
            out.append(
                {
                    "tag": tag,
                    "sample": hits[0],
                    "count": len(hits),
                    "eligible": len(valid),
                    "excluded": len(group) - len(valid),
                    "series": n,
                    "recurring": len(hits) >= 3 and n >= 2,
                    "wins": sum(bool(o["won"]) for o in hits),
                    "hits": hits,
                    "other": [o for o in valid if o not in hits],
                }
            )
    return {
        "series": len({o["sid"] for o in items}),
        "excluded": excluded,
        "total": len(out),
        "patterns": sorted(out, key=lambda o: (-int(o["recurring"]), -o["count"])),
    }
