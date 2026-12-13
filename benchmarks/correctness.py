"""Measure separate full passes, shared pass and recovery on the same pin."""

import json

from analytics.index import Index
from analytics.store import save
from analytics.stream import MODULES, Interrupted, extract
from backend.metrics import measurement


def run():
    index = Index()
    sid = index.candidates("Cloud9")[0]
    stats = {}
    with measurement() as shared:
        expected = extract(index, sid, stats=stats)
    from analytics import stream

    decode = stream.decode
    try:
        stream.decode = stream.orjson.loads
        with measurement() as reference:
            original = extract(index, sid)
        assert original == expected
        del original
    finally:
        stream.decode = decode
    assert stats["event_passes"] == 1 and stats["supplement_passes"] == 1
    report = {
        "revision": index.rev,
        "reference": reference,
        "shared": shared,
        "passes": stats,
        "independent": {},
    }
    print(shared, flush=True)
    for k in MODULES:
        with measurement() as m:
            one = extract(index, sid, [k])
        assert one[k] == expected[k] and one["events"] == expected["events"], k
        report["independent"][k] = m
        print(k, m, flush=True)
    assert all(x["verified"] for x in expected["results"]["maps"].values())
    report["counts"] = {k: len(expected[k]) for k in MODULES}
    report["counts"].update(
        events=expected["events"],
        rounds=sum(len(r["rounds"]) for r in expected["results"]["maps"].values()),
        ten=sum(
            len(e["after"]) == 10
            and all(p.get("position") is not None and p["offset_ms"] == 0 for p in e["after"])
            for e in expected["kills"]
        ),
        pre_health=sum("currentHealth" in p for e in expected["kills"] for p in e["before"]),
        matched=sum(v[-1] is not None for v in expected["utility"]),
        additional=expected["extra_casts"],
    )
    gid = next(iter(expected["results"]["maps"]))
    single = extract(index, sid, map_id=gid)
    assert single["results"]["maps"] == {gid: expected["results"]["maps"][gid]}
    assert single["kills"] == [k for k in expected["kills"] if k["key"][4] == gid]
    invalid = next(
        k
        for k, v in __import__("collections")
        .Counter(g["series_id"] for g in index.csv("meta/games"))
        .items()
        if v == 1 and k not in index.games
    )
    rejected = extract(index, invalid, ["results", "kills"])
    assert (
        not rejected["results"]["maps"] and not rejected["kills"] and rejected["anomalies"]["ineligible"]
    )
    path = index.store.root / "checkpoints" / "audit.cp"
    path.unlink(missing_ok=True)
    with measurement() as partial:
        try:
            extract(index, sid, checkpoint=path, interrupt=expected["lines"] // 2)
        except Interrupted:
            pass
        else:
            raise AssertionError("Missing interruption")
    report["checkpoint_bytes"] = path.stat().st_size
    details = {}
    with measurement() as resumed:
        actual = extract(index, sid, checkpoint=path, stats=details)
    assert not path.exists() and actual == expected
    report.update(partial=partial, resumed=resumed, details=details)
    save(index.store.root / "benchmarks/correctness.json", report)
    print(json.dumps(report))


if __name__ == "__main__":
    run()
