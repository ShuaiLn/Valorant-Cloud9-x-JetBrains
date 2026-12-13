"""Acquire the incremental working set once. Preserve exact network measurements per step."""

from analytics.index import PAIRS, Index
from analytics.store import read, save
from backend.config import settings
from backend.metrics import measurement

PIN = "af2355877299e99b27e247951415e6fb5a40fc82"
SIZES = (1, 3, 5, 10)


def run():
    idx = Index(rev=PIN)
    path = settings.root / "benchmarks/transfer.json"
    data = read(path, [])
    for pair in PAIRS:
        for n in SIZES:
            a, b = idx.pair(pair, n)
            ids = list(dict.fromkeys(a + b))
            assert len(ids) == {1: 2, 3: 5, 5: 9, 10: 18}[n]
            idx.store.stats.clear()
            with measurement() as result:
                idx.fetch(ids)
            result.update(idx.store.stats)
            result.update(
                pair=pair,
                n=n,
                actual=[len(a), len(b)],
                distinct=len(ids),
                revision=PIN,
                source_size=sum(f["size"] for sid in ids for f in idx.blobs(sid)),
            )
            data.append(result)
            save(path, data)
            print(result, flush=True)


if __name__ == "__main__":
    run()
