import json

from analytics.index import PAIRS, TEAMS, Index
from analytics.store import save
from backend.metrics import measurement


def run():
    with measurement() as init:
        index = Index(force=True)
    store = index.store
    init.update(store.stats)
    report = {
        "revision": index.rev,
        "files": len(index.files),
        "series": len(index.series),
        "events": len(index.events),
        "supplements": len(index.supplements),
        "games": len(index.games),
        "teams": len(index.teams),
        "initial": init,
    }
    print(json.dumps(report), flush=True)
    ids = []
    report["candidates"] = {}
    for team in TEAMS:
        selected = index.candidates(team)
        report["candidates"][team] = len(selected)
        print(
            team,
            len(selected),
            index.series[selected[0]]["scheduled_start"][:7] if selected else None,
            flush=True,
        )
        ids += selected[:1]
    for pair in PAIRS:
        for n in [1, 3, 5, 10]:
            a, b = index.pair(pair, n)
            print(
                pair,
                n,
                len(a),
                len(b),
                len(set(a + b)),
                round(sum(x["size"] for sid in set(a + b) for x in index.blobs(sid)) / 2**20, 2),
            )
    for mode in ("cold", "warm"):
        store.stats.clear()
        with measurement() as result:
            index.fetch(ids)
        result.update(store.stats)
        report[mode] = result
        print(mode, result, flush=True)
    save(store.root / "benchmarks/acquisition.json", report)


if __name__ == "__main__":
    run()
