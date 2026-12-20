"""Local workload matrix. Never transfer inputs or project local CPU onto a host."""

import hashlib
import json
import sys
import time
from collections import Counter
from itertools import chain
from pathlib import Path
from tempfile import TemporaryDirectory

import orjson
import psutil

from analytics.index import PAIRS, Index
from analytics.replay import build
from analytics.stream import MODULES, extract, pack, unpack
from backend.config import require_starter, settings
from backend.metrics import measurement
from benchmarks.capacity import aggregate, summarize
from benchmarks.integration import offline
from benchmarks.transfer import PIN, SIZES

FIELDS = MODULES + ("frames", "facts", "gear", "quality")


def analyze(idx, sid, root):
    require_starter()
    p = root / (idx.version(sid) + ".pack")
    hit = p.exists()
    if hit:
        row = unpack(p)
    else:
        row = extract(idx, sid, FIELDS, checkpoint=p.with_suffix(".cp"), deadline=time.monotonic() + 38)
        pack(p, row)
    result = summarize(row)
    count = Counter(result["counts"])
    assert row["series"] == sid and row["version"] == idx.version(sid)
    assert not count["conflicts"] and not count["malformed"]
    for gid, game in row["frames"].items():
        for n, frames in game.items():
            events = build(frames, row["facts"][gid][n])["events"]
            count["replay"] += len(events)
            count["snapshots"] += sum(
                e["role"] == "Elimination" and len(e["lanes"]) == 10 for e in events
            )
    return hit, result, count, p.stat().st_size


def sample(idx, pair, size, mode, root):
    reports, steps, usage, hits, total = {}, [], Counter(), 0, 0
    with measurement() as m:
        groups = idx.pair(pair, size)
        ids = list(dict.fromkeys(chain.from_iterable(groups)))
        for sid in ids:
            start = time.monotonic()
            hit, summary, counts, length = analyze(idx, sid, root)
            reports[sid] = summary
            total += length
            hits += hit
            usage.update(counts)
            steps.append(time.monotonic() - start)
            if steps[-1] >= 60 or psutil.Process().memory_info().rss >= 850 * 2**20:
                raise RuntimeError("Local pressure threshold")
        rates = aggregate(reports, groups, [idx.resolve(t) for t in pair])
        digest = hashlib.sha256(orjson.dumps([rates, reports], option=orjson.OPT_SORT_KEYS)).hexdigest()
    assert mode == "incremental" or hits == (len(ids) if mode == "warm" else 0)
    assert idx.store.stats["source_bytes"] == 0
    return dict(
        m,
        pair=PAIRS.index(pair),
        n=size,
        mode=mode,
        actual=list(map(len, groups)),
        distinct=len(ids),
        hits=hits,
        counts=usage,
        digest=digest,
        maxStep=max(steps),
        packed=total,
    )


def run():
    sys.addaudithook(offline)
    idx = Index(rev=PIN)
    base = settings.root
    original = json.loads((base / "benchmarks/capacity.json").read_bytes())["records"]
    out = base / "benchmarks" / f"phase8-capacity-{time.time_ns()}.jsonl"
    print(out.name, flush=True)
    with out.open("x", encoding="utf8") as log:
        for pair in PAIRS:
            ids = set(chain.from_iterable(idx.pair(pair, 10)))
            assert all(idx.store.path(b).is_file() for s in ids for b in idx.blobs(s))
            with TemporaryDirectory(dir=base / "processed") as incremental:
                for size in SIZES:
                    with TemporaryDirectory(dir=base / "processed") as cold:
                        for mode in ("cold", "warm", "incremental"):
                            folder = incremental if mode == "incremental" else cold
                            row = sample(idx, pair, size, mode, Path(folder))
                            prior = next(
                                r for r in original if r["pair"] == list(pair) and r["n"] == size
                            )
                            assert row["digest"] == prior["digest"] and row["actual"] == prior["actual"]
                            print(json.dumps(row), file=log, flush=True)
                            print(row["pair"], size, mode, row["cpu_s"], row["rss_bytes"], flush=True)


if __name__ == "__main__":
    run()
