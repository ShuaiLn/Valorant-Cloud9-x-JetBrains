"""Development-only sequence selection, followed by one additional disjoint event validation."""

from collections import defaultdict
from hashlib import sha256
from pathlib import Path
from time import perf_counter, process_time

import numpy as np

from analytics.ability_sample import NAME, sequences
from analytics.ability_study import batches
from analytics.cohort import GRID_REVISION, ROOT, Index, Planner, authorize, load, save
from analytics.prefixes import INPUT, SHARD
from analytics.store import lock
from backend.fusion import digest
from benchmarks.expanded import REG
from benchmarks.phase7_review import sequence_scores
from benchmarks.utility_calibration import probabilities, stats, summary

VERSION = "phase7-order-4"


def contexts(games, vocabulary):
    """Only prior uses within the current round and counts from previous rounds of the same map."""
    k = len(vocabulary)
    table = {token: i for i, token in enumerate(vocabulary)}
    history = defaultdict(lambda: np.zeros(k + 1))
    carry = []
    windows = []
    offset = 0
    for gid, _, _, _, seq in games:
        current = np.zeros(k + 1)
        past = history[gid]
        start = offset
        for j, token in enumerate(seq):
            if not token:
                if start < offset:
                    windows.append(slice(start, offset))
                start = offset
                continue
            current[table.get(token[1], k)] += 1
            if j + 1 >= len(seq) or not seq[j + 1] or seq[j + 1][0] <= token[0]:
                continue
            # Repeated uses never imply that a charge is impossible.
            carry.append((current.copy(), past.copy()))
            offset += 1
        if start < offset:
            windows.append(slice(start, offset))
        past += current
    return np.asarray(carry), windows


def adjust(parent, context, penalty, blend):
    uses = context[:, 0, :]
    totals = context[:, 1, :]
    raw = parent * np.exp(-penalty * np.minimum(uses, 3))
    # A within-map baseline is conditional only on earlier rounds.
    raw /= raw.sum(axis=1, keepdims=True)
    empirical = (totals + 30 * raw) / (totals.sum(axis=1, keepdims=True) + 30)
    return (1 - blend) * raw + blend * empirical


def evaluate(model, params, series, choices, detail=False):
    sums = defaultdict(lambda: np.zeros(35))
    chains = defaultdict(list)
    series_count = 0
    latency = 0
    for sid, games in series:
        context, windows = contexts(games, model["vocab"])
        if not len(context):
            continue
        _, rows, y, base, factor = next(batches(model, [(sid, games)]))
        assert len(context) == len(rows) == sum(w.stop - w.start for w in windows)
        parent = probabilities(base, factor, params["power"], params["temperature"])
        series_count += 1
        for choice in choices:
            start = perf_counter()
            q = adjust(parent, context, *choice) if choice != "simple" else base
            latency += perf_counter() - start
            sums[choice] += stats(y, q)
            if detail:
                labels = q.argmax(axis=1)
                for w in windows:
                    chains[choice].append(sequence_scores(y[w], labels[w], len(model["vocab"])))
    scores = {k: summary(v) for k, v in sums.items()}
    for k, seq in chains.items():
        exact, distance = np.mean(seq, axis=0)
        scores[k].update(exact=float(exact), edit=float(distance), chains=len(seq))
    return scores, series_count, latency


def decide():
    parent = load(REG + "-frozen")["cast"]
    tune = load(NAME + "-frozen")
    data = load(INPUT)
    prior = load(NAME + "-reservation")
    excluded = set(data["events"]) | set(prior) | set(load("phase7-input")["sources"])
    pool = set(data["split"][2]) - excluded
    reserve = sorted(pool, key=lambda sid: sha256(("7106/" + sid).encode()).digest())[:32]
    assert len(reserve) == 32 and not (set(reserve) & (set(tune["train"]) | set(tune["development"])))
    if (ROOT / (VERSION + "-frozen.pack")).exists():
        frozen = load(VERSION + "-frozen")
        assert frozen["test"] == reserve and frozen["parent"] == digest(parent)
        return frozen
    dev = [(s, load(SHARD + s)["sequences"]) for s in tune["development"]]
    grid = [(penalty, blend) for penalty in (0, 0.25, 0.5, 0.75, 1) for blend in (0, 0.25, 0.5)]
    scores, n, _ = evaluate(parent, tune["tuned"], dev, grid)
    first = scores[0, 0]
    eligible = [
        k
        for k, v in scores.items()
        if v["accuracy"] > first["accuracy"]
        and v["brier"] < first["brier"]
        and v["logLoss"] < first["logLoss"]
        and v["ece"] <= 0.05
    ]
    key = min(eligible, key=lambda k: scores[k]["logLoss"]) if eligible else (0, 0)
    frozen = dict(
        train=tune["train"],
        dev=tune["development"],
        test=reserve,
        choice=list(key),
        parent=digest(parent),
        parameters=tune["tuned"],
        development=scores[key],
        base=first,
        admit=bool(eligible),
        pin=sha256(Path(__file__).read_bytes()).hexdigest(),
    )
    save(VERSION + "-frozen", frozen)
    return frozen


def acquire(frozen):
    idx = Index(rev=GRID_REVISION)
    p = Planner(idx)
    data = load(INPUT)
    assert sum(b["size"] for sid in frozen["test"] for b in idx.blobs(sid)) < 52 * 2**20
    for sid in frozen["test"]:
        authorize()
        assert idx.version(sid) == data["sources"][sid]
        key = VERSION + "-" + sid
        if not (ROOT / (key + ".pack")).exists():
            d = p.materialize(sid, ["results", "utility"], deadline=perf_counter() + 38)
            save(key, dict(source=idx.version(sid), events=sequences(idx.games[sid], d)))
    return idx.store.stats["source_bytes"]


def run(allow=False):
    authorize()
    if (ROOT / (VERSION + ".pack")).exists():
        return load(VERSION)
    frozen = decide()
    print(
        "dev",
        frozen["choice"],
        *[
            tuple(round(m[x], 5) for x in ("accuracy", "logLoss", "brier", "ece"))
            for m in (frozen["base"], frozen["development"])
        ],
        flush=True,
    )
    if not frozen["admit"] or not allow:
        return
    assert frozen["pin"] == sha256(Path(__file__).read_bytes()).hexdigest()
    cpu = process_time()
    start = perf_counter()
    transferred = acquire(frozen)
    groups = [(sid, load(VERSION + "-" + sid)["events"]) for sid in frozen["test"]]
    model = load(REG + "-frozen")["cast"]
    scores, n, t = evaluate(
        model, frozen["parameters"], groups, [tuple(frozen["choice"]), (0, 0), "simple"], True
    )
    result = dict(
        candidate=scores[tuple(frozen["choice"])],
        parent=scores[0, 0],
        simple=scores["simple"],
        count=n,
        seconds=perf_counter() - start,
        cpu=process_time() - cpu,
        transfer=transferred,
        compute=t,
        release=False,
    )
    save(VERSION, result)
    return result


if __name__ == "__main__":
    import argparse

    arg = argparse.ArgumentParser()
    arg.add_argument("--evaluate", action="store_true")
    with lock(ROOT / (VERSION + "-job")):
        out = run(arg.parse_args().evaluate)
        if out:
            for label, values in out.items():
                print(
                    label,
                    {k: v for k, v in values.items() if k != "bins"}
                    if isinstance(values, dict)
                    else values,
                )
