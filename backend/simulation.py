"""Bounded offline, discrete-event scenario runner. No game client or provider interaction."""

from collections import Counter
from hashlib import sha256
from math import sqrt, isfinite
from statistics import mean
from typing import Literal, Annotated
from datetime import date
from pydantic import BaseModel, ConfigDict, Field, model_validator

from .fusion import digest

RULES = "rehearsal-1"
ALGORITHM = "sha256-counter-1"
Name = Annotated[str, Field(min_length=1, max_length=48, pattern=r"^[\w .'-]+$")]


class Strict(BaseModel):
    model_config = ConfigDict(extra="forbid", allow_inf_nan=False, str_strip_whitespace=True)


class Slot(Strict):
    player: Name
    role: Name
    agent: Name
    alive: bool = True
    health: int = Field(100, ge=0, le=100)
    armor: int = Field(0, ge=0, le=50)
    credits: int = Field(800, ge=0, le=9000)
    items: list[Name] = Field(default_factory=list, max_length=12)
    active: Name | None = None
    initial: Name | None = None
    region: Name | None = None
    charges: dict[Name, Annotated[int, Field(ge=0, le=10)]] = Field(default_factory=dict, max_length=6)
    substitute: Name | None = None

    @model_validator(mode="after")
    def coherent(self):
        if self.alive != (self.health > 0) or self.active and self.active not in self.items:
            raise ValueError("Invalid life or equipment")
        return self


class Assignment(Strict):
    slot: int = Field(ge=1, le=5, strict=True)
    ability: Name
    delay: int = Field(ge=0, le=20, strict=True)
    jitter: int = Field(ge=0, le=10, strict=True)


class Snapshot(Strict):
    reservations: list[Assignment] = Field(default_factory=list, max_length=12)
    team: Name
    opponent: Name
    map: Name
    layout: Name
    patch: Name
    reference: date
    side: Literal["attack", "defense"]
    phase: Literal["active", "post-plant"]
    remaining: int = Field(ge=1, le=100)
    spike: Literal["carried", "dropped", "planted"]
    carrier: Name | None = None
    score: tuple[Annotated[int, Field(ge=0, le=99)], Annotated[int, Field(ge=0, le=99)]]
    outcomes: list[Literal["win", "loss"]] = Field(default_factory=list, max_length=12)
    context: Name
    buy: Name | None = None
    lineup: list[Slot] = Field(min_length=10, max_length=10)
    # Explicit coach-defined timing bounds. These never become game mechanics or trained priors.
    cue: tuple[Annotated[int, Field(ge=1, le=20)], Annotated[int, Field(ge=1, le=20)]]

    @model_validator(mode="after")
    def coherent(self):
        if (
            self.team.casefold() == self.opponent.casefold()
            or len({p.player.casefold() for p in self.lineup}) != 10
        ):
            raise ValueError("Duplicate identities")
        for task in self.reservations:
            if task.ability not in self.lineup[task.slot - 1].charges:
                raise ValueError("Unregistered ability")
        if self.cue[0] > self.cue[1] or self.cue[1] > self.remaining:
            raise ValueError("Invalid cue")
        if (
            (self.spike == "planted") != (self.phase == "post-plant")
            or self.phase == "post-plant"
            and self.remaining > 45
        ):
            raise ValueError("Objective conflict")
        attack = self.lineup[:5] if self.side == "attack" else self.lineup[5:]
        if (
            (self.spike == "carried") != bool(self.carrier)
            or self.carrier
            and self.carrier not in [p.player for p in attack if p.alive]
        ):
            raise ValueError("Invalid custody")
        if not all(any(p.alive for p in half) for half in (self.lineup[:5], self.lineup[5:])):
            raise ValueError("Terminal state")
        if max(self.score) >= 13 and abs(self.score[0] - self.score[1]) >= 2:
            raise ValueError("Completed match")
        if self.outcomes.count("win") > self.score[0] or self.outcomes.count("loss") > self.score[1]:
            raise ValueError("Contradictory score")
        return self


def unit(seed, draw, index=0):
    if not 0 <= seed < 2**31 or not 0 <= draw < 1024:
        raise ValueError("Seed or stream outside budget")
    raw = sha256(f"{ALGORITHM}/{seed}/{draw}/{index}".encode()).digest()
    return (int.from_bytes(raw[:8], "big") >> 11) / 2**53


def transition(state, batch, rules, limit):
    """Apply a simultaneous batch atomically. Unknown mechanics are never traversable."""
    if not batch or state.get("terminal") or len(batch) > 10:
        raise ValueError("Invalid batch")
    now = batch[0]["time"]
    if not state["time"] < now <= limit or len({e["actor"] for e in batch}) != len(batch):
        raise ValueError("Clock or concurrency conflict")
    players = {p["player"]: dict(p, charges=p["charges"].copy()) for p in state["lineup"]}
    result = dict(state, time=now)
    if sum(e["kind"] in ("plant", "drop", "pickup", "defuse") for e in batch) > 1:
        raise ValueError("Ambiguous custody")
    for e in batch:
        actor = e["actor"]
        p = players.get(actor)
        kind = e["kind"]
        if not p or not p["alive"] or e["time"] != now or now < p.get("busy", 0):
            raise ValueError("Invalid actor or clock")
        if kind == "cue":
            continue
        if (
            not rules.get("verified")
            or (state["map"], state["layout"], state["patch"]) != rules["domain"]
        ):
            raise ValueError("Unverified rules")
        if kind == "move":
            edge = rules["edges"].get((p["region"], e["to"]))
            if not edge or edge["blocked"] or not edge["min"] <= now - p.get("since", 0) <= edge["max"]:
                raise ValueError("No verified path")
            p.update(region=e["to"], since=now)
        elif kind == "cast":
            ability = e["ability"]
            rule = rules["casts"].get((p["agent"], ability))
            if (
                not rule
                or not p["charges"].get(ability)
                or (p["region"], e["target"]) not in rule["targets"]
            ):
                raise ValueError("Illegal cast")
            if now < p.get("ready", {}).get(ability, 0):
                raise ValueError("Cooldown")
            p["charges"][ability] -= 1
            p["ready"] = {**p.get("ready", {}), ability: now + rule["cooldown"]}
            p["busy"] = now + rule["duration"]
        elif kind == "buy":
            cost = rules["prices"].get(e["item"])
            if state["phase"] != "buy" or cost is None or cost < 0 or cost > p["credits"]:
                raise ValueError("Illegal purchase")
            p.update(credits=p["credits"] - cost, items=p["items"] + [e["item"]])
        elif kind in ("plant", "pickup", "drop", "defuse"):
            attacking = list(players).index(actor) < 5
            if state["side"] == "defense":
                attacking = not attacking
            if (
                kind == "pickup"
                and attacking
                and state["spike"] == "dropped"
                and p["region"] == state.get("ground")
                and p["region"]
            ):
                result.update(spike="carried", carrier=actor)
            elif kind == "drop" and state["carrier"] == actor:
                result.update(spike="dropped", carrier=None, ground=p["region"])
            elif (
                kind == "plant"
                and attacking
                and state["carrier"] == actor
                and p["region"] in rules["sites"]
                and now - state["time"] >= rules["plant"]
            ):
                result.update(spike="planted", phase="post-plant", carrier=None, ground=p["region"])
            elif (
                kind == "defuse"
                and not attacking
                and state["spike"] == "planted"
                and state.get("ground") == p["region"]
                and p["region"]
                and now - state["time"] >= rules["defuse"]
            ):
                result.update(terminal=True)
            else:
                raise ValueError("Invalid objective")
        else:
            raise ValueError("Unsupported action")
    return dict(result, lineup=list(players.values()))


def readiness(snapshot, horizon):
    """Exact joint completion under the saved rehearsal assumptions. No game priors."""

    tasks = snapshot.get("reservations", [])
    if not tasks:
        return None
    if not 1 <= horizon <= min(20, snapshot["remaining"]):
        raise ValueError("Invalid horizon")
    demand = Counter((r["slot"], r["ability"]) for r in tasks)
    conflicts = []
    for (slot, ability), required in sorted(demand.items()):
        actor = snapshot["lineup"][slot - 1]
        remaining = actor["charges"].get(ability, 0) if actor["alive"] else 0
        if remaining < required:
            conflicts.append(
                dict(slot=slot, ability=ability, short=required - remaining, inactive=not actor["alive"])
            )
    lo, hi = snapshot["cue"]
    from math import prod

    widths = [r["jitter"] + 1 for r in tasks]
    cases = (hi - lo + 1) * prod(widths)

    def count(start, stop):
        # Count assignments whose independent responses ALL lie inside a closed interval
        # relative to the shared cue. The cue itself must be marginalized only once.
        return prod(
            max(0, min(stop, r["delay"] + r["jitter"]) - max(start, r["delay"]) + 1) for r in tasks
        )

    # At a fixed last response d, count spreads of <= 1s, subtracting those ending
    # at d-1. This avoids double-counting equal times in adjacent windows.
    together = [0]
    for d in range(horizon + 1):
        together.append(together[-1] + count(d - 1, d) - count(d - 1, d - 1))

    curve, close = [], []
    bounds = [[0, 0] for _ in tasks]
    for deadline in range(horizon + 1):
        total = coordinated = 0
        for tick in range(lo, min(hi, deadline) + 1):
            if conflicts:
                break
            stop = deadline - tick
            allowed = [
                min(size, max(0, stop - r["delay"] + 1)) for r, size in zip(tasks, widths, strict=True)
            ]
            mass = prod(allowed)
            total += mass
            coordinated += together[stop + 1]
            if deadline == horizon and mass:
                for i, width in enumerate(widths):
                    # Hold this one offset at either endpoint, preserving other distributions.
                    fixed = mass // allowed[i] * width
                    bounds[i][0] += fixed
                    if allowed[i] == width:
                        bounds[i][1] += fixed
        curve.append(total / cases)
        close.append(coordinated / cases)

    sensitivity = [
        dict(
            request=i + 1,
            slot=r["slot"],
            ability=r["ability"],
            offset=r["jitter"],
            earliest=early / cases,
            latest=late / cases,
        )
        for i, (r, (early, late)) in enumerate(zip(tasks, bounds, strict=True))
        if r["jitter"] and not conflicts
    ]
    return dict(
        curve=curve,
        coordinated=close if len(tasks) > 1 else None,
        sensitivity=sensitivity,
        conflicts=conflicts,
        earliest=next((d for d, m in enumerate(curve) if m > 0), None),
        certain=next((d for d, m in enumerate(curve) if m == 1), None),
        assumption="Independent uniform offsets after one shared call. Resource check only.",
    )


def compare_deadlines(a, b):
    """Identify deadline sensitivity across two otherwise comparable completed rehearsals."""
    if not a or not b or a["conflicts"] or b["conflicts"]:
        return None
    delta = [y - x for x, y in zip(a["curve"], b["curve"], strict=True)]
    ahead = [i for i, v in enumerate(delta) if v > 1e-12]
    behind = [i for i, v in enumerate(delta) if v < -1e-12]
    return dict(
        delta=delta,
        reversal=bool(ahead and behind),
        alternativeFirst=next(iter(ahead), None),
        baselineFirst=next(iter(behind), None),
    )


def rehearsal(snapshot, seed, draw_id, time, horizon, actor):
    """Coach-specified requests, not casts. A simultaneous group reserves atomically."""
    if time > horizon:
        return "Waiting", []
    trace = [dict(time=time, kind="cue", actor=actor)]
    slots = snapshot["lineup"][:5]
    balances = [p["charges"].copy() for p in slots]
    groups = {}
    for order, task in enumerate(snapshot["reservations"]):
        delay = task["delay"] + int(unit(seed, draw_id, order + 1) * (1 + task["jitter"]))
        groups.setdefault(time + delay, []).append(task)
    for tick, group in sorted(groups.items()):
        if tick > horizon:
            return "Incomplete", trace
        demand = Counter((task["slot"] - 1, task["ability"]) for task in group)
        for (i, name), count in demand.items():
            if not slots[i]["alive"] or balances[i].get(name, 0) < count:
                trace.append(dict(time=tick, actor=slots[i]["player"], kind="unavailable", ability=name))
                return "Unavailable", trace
        for (i, name), count in demand.items():
            balances[i][name] -= count
            trace.append(
                dict(
                    time=tick,
                    actor=slots[i]["player"],
                    kind="reserved",
                    ability=name,
                    count=count,
                    remaining=balances[i][name],
                )
            )
    return "Ready", trace


def draw(snapshot, seed, i, horizon, templates=None, rules=None):
    """Sample one joint continuation. The default is a manual timing exercise only."""
    if not 1 <= horizon <= min(snapshot["remaining"], 20):
        raise ValueError("Invalid horizon")
    if templates is None:
        lo, hi = snapshot["cue"]
        t = lo + int(unit(seed, i) * (hi - lo + 1))
        actor = next(p["player"] for p in snapshot["lineup"] if p["alive"])
        if snapshot.get("reservations"):
            return rehearsal(snapshot, seed, i, t, horizon, actor)
        templates = [
            (
                "Cue" if t <= horizon else "Waiting",
                1.0,
                [[dict(time=t, kind="cue", actor=actor)]] if t <= horizon else [],
            )
        ]
    if (
        any(p < 0 or not isfinite(p) for _, p, _ in templates)
        or sum(p for _, p, _ in templates) > 1 + 1e-6
    ):
        raise ValueError("Invalid template weights")
    u = unit(seed, i)
    total = 0
    for name, p, events in sorted(templates, key=lambda row: row[0]):
        total += p
        if u >= total:
            continue
        state = dict(snapshot, time=0)
        trace = []
        for batch in events:
            if len(trace) + len(batch) > 128:
                return "censored", trace
            if any(e["kind"] == "combat" for e in batch):
                return "censored", trace
            try:
                state = transition(state, batch, rules or {}, horizon)
            except ValueError:
                return "rejected", []
            trace.extend(batch)
            if state.get("terminal"):
                break
        return name, trace
    return "censored", []


def chunk(snapshot, seed, first, last, horizon, **kwargs):
    if not 0 <= first < last <= 1024 or last - first > 32:
        raise ValueError("Invalid draw range")
    traces = {}
    keys = []
    hashes = []
    for i in range(first, last):
        key, trace = draw(snapshot, seed, i, horizon, **kwargs)
        keys.append(key)
        hashes.append(digest([i, key, trace]))
        if key not in ("censored", "rejected") and key not in traces and len(traces) < 5:
            traces[key] = trace
    return dict(first=first, last=last, keys=keys, traces=traces, hashes=hashes, dependencies={})


def aggregate(chunks, requested):
    hashes = []
    keys = []
    traces = {}
    for c in sorted(chunks, key=lambda x: x["first"]):
        if (
            c["first"] != len(keys)
            or c["last"] > requested
            or c["last"] - c["first"] != len(c["keys"])
            or len(c["hashes"]) != len(c["keys"])
        ):
            raise ValueError("Non-contiguous draw ranges")
        keys.extend(c["keys"])
        hashes.extend(c["hashes"])
        for key, events in c["traces"].items():
            traces.setdefault(key, events)
    counts = Counter(keys)
    censored = counts.pop("censored", 0)
    rejected = counts.pop("rejected", 0)
    n = sum(counts.values())
    alternatives = []
    for key, m in sorted(counts.items(), key=lambda item: (-item[1], item[0])):
        p = m / n
        se = sqrt(p * (1 - p) / n)
        z = 1.96
        d = 1 + z * z / n
        center = (p + z * z / (2 * n)) / d
        width = z * sqrt(se * se + z * z / (4 * n * n)) / d
        alternatives.append(
            dict(
                name=key,
                count=m,
                error=se,
                interval=[max(0, center - width), min(1, center + width)],
                trace=traces.get(key, []),
            )
        )
    return dict(
        requested=requested,
        attempted=len(keys),
        completed=n,
        remaining=requested - len(keys),
        alternatives=alternatives,
        rejected=rejected,
        censored=censored,
        digest=digest(hashes),
        winProbability=None,
        encounter=False,
        terminal=False,
        terminalCount=0,
        reason="Manual timing only. No qualified game forecast or combat outcome.",
    )


def paired(a, b, key):
    if not a or len(a) != len(b) or any(k in ("rejected", "censored") for k in a + b):
        return None
    diff = [int(y == key) - int(x == key) for x, y in zip(a, b, strict=True)]
    # Draw each bootstrap resample from an independent deterministic stream.
    from random import Random

    rng = Random(707)
    means = sorted(sum(rng.choices(diff, k=len(diff))) / len(diff) for _ in range(500))
    return dict(delta=mean(diff), interval=[means[12], means[487]], pairs=len(diff))
