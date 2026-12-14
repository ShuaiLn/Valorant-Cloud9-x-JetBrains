"""Run every requested sample independently. Reuse only verified compressed sources on cold runs."""

import argparse
import gc
import hashlib
import time
from collections import Counter
from datetime import UTC, datetime
from pathlib import Path
from tempfile import TemporaryDirectory

import orjson

from analytics.index import PAIRS, Index
from analytics.store import read, save
from analytics.stream import ALGORITHM, MODULES, analyze, cache_key, pack, unpack
from backend.config import settings
from backend.metrics import measurement
from benchmarks.transfer import PIN, SIZES

ROOT = settings.root
FILE = ROOT / "benchmarks/capacity.json"


def summarize(result):
    return {
        "maps": result["results"]["maps"],
        "counts": {
            "events": result["events"],
            "kills": len(result["kills"]),
            "casts": len(result["utility"]),
            "linked": sum(x[3] is not None for x in result["utility"]),
            "economy": len(result["economy"]),
            "position_batches": len(result["positions"]),
            "players": sum(len(v) for v in result["players"].values()),
            "ten": sum(len(e["after"]) == 10 for e in result["kills"]),
            "malformed": result["anomalies"].get("malformed", 0),
            "maps": len(result["results"]["maps"]),
            "conflicts": sum(not m["verified"] for m in result["results"]["maps"].values()),
        },
    }


def aggregate(data, groups, ids, filter_name=None):
    output = []
    for tid, sample in zip(ids, groups):
        wins = rounds = games = 0
        for sid in sample:
            for game in data[sid]["maps"].values():
                if not game["verified"] or (filter_name and game["name"] != filter_name):
                    continue
                if tid not in [team["id"] for team in game["teams"]]:
                    continue
                wins += sum(winner == tid for _, winner, _ in game["rounds"])
                rounds += len(game["rounds"])
                games += 1
        output.append([games, wins, rounds, wins / rounds if rounds else None])
    return output


def batch(idx, pair, n, root, mode):
    gc.collect()
    idx.store.stats.clear()
    counts = Counter()
    outputs = {}
    steps = []
    with measurement() as m:
        groups = idx.pair(pair, n)
        distinct = list(dict.fromkeys(groups[0] + groups[1]))
        team_ids = [idx.resolve(t) for t in pair]
        for sid in distinct:
            started = time.perf_counter()
            key = cache_key(idx, sid)
            small = root / (key + ".summary")
            if small.exists():
                result = unpack(small)
                counts["hits"] += 1
            else:
                stats = {}
                raw = analyze(idx, sid, stats=stats, root=root)
                result = summarize(raw)
                counts["passes"] += stats["event_passes"]
                counts["compressed_results"] += (root / (key + ".pack")).stat().st_size
                del raw
                pack(small, result)
            steps.append(time.perf_counter() - started)
            counts.update(result["counts"])
            outputs[sid] = result
        rates = aggregate(outputs, groups, team_ids)
        digest = hashlib.sha256(orjson.dumps([rates, outputs], option=orjson.OPT_SORT_KEYS)).hexdigest()
    m.update(
        mode=mode,
        n=n,
        actual=list(map(len, groups)),
        distinct=len(distinct),
        pair=list(pair),
        digest=digest,
        max_step=max(steps),
        counts=dict(counts),
        network=idx.store.stats["source_bytes"],
        input_bytes=sum(f["size"] for sid in distinct for f in idx.blobs(sid)),
    )
    assert all(x[2] > 0 for x in rates) and all(v["maps"] for v in outputs.values()), (
        "Missing verified data"
    )
    assert counts["malformed"] == 0 and counts["conflicts"] == 0, (mode, n, counts)
    assert counts["passes"] + counts["hits"] == len(distinct)
    if mode == "cold":
        assert counts["passes"] == len(distinct)
    if mode == "warm":
        assert counts["passes"] == 0
    # Reaggregate using the selected map name, keeping the original scope frozen.
    target = next(iter(next(iter(outputs.values()))["maps"].values()))["name"]
    with measurement() as filters:
        for _ in range(100):
            sample = aggregate(outputs, groups, team_ids, target)
    assert sample[0][2] > 0
    m["filter100"] = filters
    print(
        pair[0],
        n,
        mode,
        round(m["cpu_s"], 3),
        round(m["elapsed_s"], 3),
        counts["passes"],
        counts["hits"],
        flush=True,
    )
    return m


def run(repeats=3, resume=False):
    index = Index(rev=PIN)
    state = read(FILE) if resume else None
    if state is None:
        if FILE.exists():
            history = FILE.with_name("capacity-" + str(time.time_ns()) + ".json")
            history.write_bytes(FILE.read_bytes())
        state = {
            "version": ALGORITHM,
            "pin": PIN,
            "modules": MODULES,
            "started": datetime.now(UTC).isoformat(),
            "repeats": repeats,
            "records": [],
        }
    assert state["version"] == ALGORITHM and state["pin"] == PIN and state["repeats"] <= repeats
    if "finished" in state:
        if state["repeats"] == repeats:
            print("Complete matrix already recorded")
            return
        FILE.with_name("capacity-" + str(time.time_ns()) + ".json").write_bytes(FILE.read_bytes())
        state.setdefault("extensions", []).append(
            {
                "prior_finish": state.pop("finished"),
                "completed_repeats": state["repeats"],
                "start": datetime.now(UTC).isoformat(),
            }
        )
    state["repeats"] = repeats
    rows = state["records"]
    for k in range(repeats):
        for n in SIZES:
            for pair in PAIRS:
                if any(
                    x["pair"] == list(pair) and x["n"] == n and x["mode"] == "warm" and x["rep"] == k
                    for x in rows
                ):
                    continue
                ids = {sid for sample in index.pair(pair, n) for sid in sample}
                if not all(index.store.path(b).exists() for sid in ids for b in index.blobs(sid)):
                    index.fetch(ids)
                with TemporaryDirectory(dir=ROOT / "processed") as folder:
                    a, b = [batch(index, pair, n, Path(folder), mode) for mode in ("cold", "warm")]
                assert a["digest"] == b["digest"] and a["network"] == b["network"] == 0
                assert all(
                    x["digest"] == a["digest"] for x in rows if x["n"] == n and x["pair"] == list(pair)
                )
                rows.extend([dict(a, rep=k), dict(b, rep=k)])
                save(FILE, state)
    for pair in PAIRS:
        if any(x["mode"] == "incremental" and x["pair"] == list(pair) for x in rows):
            continue
        with TemporaryDirectory(dir=ROOT / "processed") as folder:
            results = []
            previous = 0
            for n in SIZES:
                m = batch(index, pair, n, Path(folder), "incremental")
                assert m["counts"].get("hits", 0) == previous
                previous = m["distinct"]
                assert m["digest"] == next(
                    x["digest"] for x in rows if x["pair"] == list(pair) and x["n"] == n
                )
                results.append(m)
            rows.extend(results)
            save(FILE, state)
    state["finished"] = datetime.now(UTC).isoformat()
    save(FILE, state)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--resume", action="store_true")
    parser.add_argument("--repeats", type=int)
    args = parser.parse_args()
    prior = read(FILE, {}) if args.resume else {}
    run(args.repeats or prior.get("repeats", 3), args.resume)
