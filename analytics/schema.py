"""Select only fields consumed by the accumulators. Preserve absent versus null."""

from typing import Any, TypedDict

import msgspec


class Player(TypedDict, total=False):
    id: str
    name: str
    character: Any
    position: Any
    money: Any
    loadoutValue: Any
    alive: Any
    currentHealth: Any
    currentArmor: Any
    inventory: Any
    abilities: Any
    statusEffects: Any
    orientation: Any
    roles: Any
    participationStatus: Any
    deleted: bool


class Team(TypedDict, total=False):
    id: str
    side: Any
    players: list[Player] | None


class Segment(TypedDict, total=False):
    type: str
    sequenceNumber: int


class Game(TypedDict, total=False):
    id: str
    paused: Any
    clock: Any
    segments: list[Segment] | None
    teams: list[Team] | None


class State(TypedDict, total=False):
    valid: bool | None
    games: list[Game] | None


class Name(TypedDict, total=False):
    name: str | None


class Entity(TypedDict, total=False):
    stateDelta: Any
    id: str | None
    state: Name | None


class Event(TypedDict, total=False):
    id: str
    type: str
    actor: Entity | None
    target: Entity | None
    includesFullState: bool
    seriesState: State | None


class Envelope(TypedDict, total=False):
    seriesId: str
    occurredAt: str
    sequenceNumber: int
    events: list[Event]


decode = msgspec.json.Decoder(Envelope).decode
