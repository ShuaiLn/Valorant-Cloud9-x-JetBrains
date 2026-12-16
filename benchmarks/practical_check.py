"""Independent walk-forward check of the historical sequence reference and paginated search."""

from collections import defaultdict
from statistics import mean
import random
from pathlib import Path
from time import process_time, perf_counter
from hashlib import sha256

from analytics.cohort import GRID_REVISION, Index, Planner, Offline, load, save, ROOT
from analytics.components import dependencies
from analytics.practice import KEY, authenticated, prior_copy, partition
from analytics.rollout import evaluate_suffix
from analytics.store import lock
from backend.fusion import digest


def audit():
    manifest = authenticated()
    fingerprint = digest([manifest["hashes"], sha256(Path(__file__).read_bytes()).hexdigest()])
    if (ROOT / (KEY + "-pages.pack")).exists():
        prior = load(KEY + "-pages")
        if prior["fingerprint"] == fingerprint:
            return prior["evidence"]
    cpu = process_time()
    wall = perf_counter()
    parts = {}
    links = partition(manifest, "index")
    for i in range(0, len(links), 64):
        name = "page-" + str(i // 64)
        parts[name] = digest(links[i : i + 64])
        save(KEY + "-" + name, links[i : i + 64])
    # No fitted model or estimated vocabulary. Never inspect the original development or test folds.
    old = load("phase7-input")
    frozen = set(load("phase7-expanded-2")["sources"])
    idx = Index(store=Offline(), rev=GRID_REVISION)
    p = Planner(idx)
    outcomes = defaultdict(list)
    censored = 0
    for sid in old["split"][0]:
        if sid in frozen or old["sources"][sid] != idx.version(sid):
            raise ValueError("Sample overlap or drift")
        if any(not p.path(sid, m, dependencies(idx, sid)).exists() for m in ("utility", "results")):
            continue
        raw = p.materialize(sid, ["utility", "results"])
        if not raw["cache"]["hit"] or raw["cache"]["event_passes"]:
            raise ValueError("Unexpected input")
        events = defaultdict(list)
        for key, player, ability, _ in raw["utility"]:
            events[tuple(key[4:6])].append((key[1], ability if player and key[6] else None))
        for gid, r in raw["results"]["maps"].items():
            prev = []
            last = 0
            for n, _, end in r["rounds"]:
                steps = sorted(events[gid, n], key=lambda a: a[0])
                valid = (
                    steps
                    and all(last < t < end and value for t, value in steps)
                    and all(a[0] < b[0] for a, b in zip(steps, steps[1:]))
                )
                last = end
                if not valid:
                    censored += 1
                    continue
                tokens = [v for _, v in steps]
                ref = prior_copy(prev, tokens[0])
                if ref and len(tokens) > 1:
                    if ref[0] >= n:
                        raise ValueError("Non-chronological copy")
                    outcomes[sid].append(
                        [evaluate_suffix(tokens[0], tokens[1:], p[1][1:], None) for p in (ref, prev[-1])]
                    )
                prev.append((n, tokens))
    rows = [x for items in outcomes.values() for x in items]

    def average(sample, i):
        return [mean(x) for x in zip(*(r[i] for r in sample))]

    stats = dict(
        series=len(outcomes),
        n=len(rows),
        censored=censored,
        copy=average(rows, 0),
        last=average(rows, 1),
    )
    rng = random.Random(7105)
    groups = list(outcomes.values())
    reps = sorted(
        mean(r[0][1] for sample in rng.choices(groups, k=len(groups)) for r in sample)
        for _ in range(1000)
    )
    stats["range"] = [reps[24], reps[974]]
    stats.update(cpu=process_time() - cpu, seconds=perf_counter() - wall)
    save(
        KEY + "-pages",
        dict(fingerprint=fingerprint, links=manifest["hashes"]["index"], parts=parts, evidence=stats),
    )
    return stats


if __name__ == "__main__":
    with lock(ROOT / (KEY + "-job")):
        print(audit())
