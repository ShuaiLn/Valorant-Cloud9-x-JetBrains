"""One-cut, whole-round ability continuation diagnostics. No serving or online updates."""

from collections import Counter, defaultdict
from statistics import median_low

import numpy as np


def recorded(games):
    """Preserve the supplied order. A tie or gap censors the entire observed chain."""
    previous = {}
    end = {}
    for game, number, patch, arena, events in games:
        identity = (game, patch, arena)
        if number <= previous.get(game, 0):
            raise ValueError("Round order")
        previous[game] = number
        times = [row[0] for row in events if row]
        if times and min(times) <= end.get(game, -1):
            raise ValueError("Overlapping history")
        if times:
            end[game] = max(times)
        if not events or not all(events) or any(a >= b for a, b in zip(times, times[1:])):
            yield identity, None
            continue
        yield identity, [token for _, token in events]


class Rollout:
    """Forecast suffix length and order without observing the target length or any future token."""

    def __init__(self, frozen, length):
        self.lookup = {v: i for i, v in enumerate(frozen["vocab"])}
        self.size = len(self.lookup)
        self.table = np.asarray(frozen["transitions"], dtype=float)[:, : self.size]
        self.prior = np.asarray(frozen["prior"], dtype=float)[: self.size]
        self.length = length
        if (
            self.table.shape != (self.size + 1, self.size)
            or length < 1
            or np.any(self.table <= 0)
            or np.any(self.prior <= 0)
            or not np.all(np.isfinite(self.table))
            or not np.all(np.isfinite(self.prior))
        ):
            raise ValueError("Invalid transition table")

    def decode(self, first, prior_rounds):
        # Use only the first token and strictly earlier complete rounds of this map.
        n = min(64, median_low([self.length] * 3 + [len(r) for r in prior_rounds]))
        simple = [first]
        for _ in range(n - 1):
            simple.append(int(self.table[simple[-1]].argmax()))
        if not prior_rounds:
            return simple[1:], simple[1:], simple[1:]
        # Estimate the positional profile in relative order. Each past round contributes one vote
        # per event spread over nearby positions. Never mark a charge unavailable from frequency.
        positions = np.arange(n)
        profile = np.zeros((self.size + 1, n))
        for row in prior_rounds:
            centers = np.linspace(0, n - 1, len(row))
            weights = np.maximum(0, 3 - np.abs(centers[:, None] - positions))
            np.add.at(profile, row, weights / weights.sum(axis=1, keepdims=True))
        counts = profile.sum(axis=1) / len(prior_rounds)
        emitted = np.zeros(self.size + 1)
        emitted[first] = 1
        path = [first]
        for pos in range(1, n):
            prev = path[-1]
            density = profile[:-1, pos] + 3 * self.prior
            # Use relative transition lift, tempered and bounded to avoid rare pair domination.
            lift = np.clip(self.table[prev] / self.prior, 0.25, 4) ** 0.5
            repeat = np.exp(-2 * emitted[:-1] / np.maximum(1, counts[:-1]))
            choice = int(np.argmax(density * lift * repeat))
            path.append(choice)
            emitted[choice] += 1
        last = next((r for r in reversed(prior_rounds) if r[0] == first), prior_rounds[-1])
        return simple[1:], last[1:], path[1:]

    def stream(self, games):
        memory = defaultdict(list)
        for key, tokens in recorded(games):
            if tokens is None:
                yield None
                continue
            ids = [self.lookup.get(v, self.size) for v in tokens]
            proposals = self.decode(ids[0], memory[key])
            yield ids[0], ids[1:], proposals, len(memory[key])
            memory[key].append(ids)


def evaluate_suffix(first, observed, proposed, unknown):
    """Unknown vocabulary cannot score as a correct prediction, even when copied."""
    truth = [-1 if t == unknown else t for t in observed]
    m, n = len(truth), len(proposed)
    edit = list(range(m + 1))
    common = [0] * (m + 1)
    for i, t in enumerate(proposed, 1):
        row, matches = [i], [0]
        for j, y in enumerate(truth, 1):
            row.append(min(row[-1] + 1, edit[j] + 1, edit[j - 1] + (t != y)))
            matches.append(common[j - 1] + 1 if t == y else max(common[j], matches[-1]))
        edit, common = row, matches
    actual = Counter(zip([first] + truth, truth))
    predicted = Counter(zip([first] + proposed, proposed))
    pairs = sum((actual & predicted).values())
    return [
        float(edit[-1] == 0),
        edit[-1] / max(1, n, m),
        2 * common[-1] / (m + n) if m + n else 1.0,
        2 * pairs / (m + n) if m + n else 1.0,
        abs(n - m),
    ]
