"""Phase 1 acceptance probes. Only aggregate measurements leave private storage."""

import json
import sys
from datetime import UTC, datetime
from time import perf_counter, process_time

import psutil

from backend.config import settings


def index_probe():
    from analytics.index import Index

    i = Index(force=True)
    assert not i.store.stats["source_bytes"]
    assert len(i.availability) == len(
        i.series.keys() | i.events.keys() | i.supplements.keys() | i.all_games.keys()
    )
    assert i._rosters is None
    records = [i.record(s) for s in i.availability]
    renamed = sum(any(t["directoryName"] != t["name"] for t in row["teams"]) for row in records)
    count = len(i.roster(i.candidates("Cloud9")[0]))
    return dict(
        revision=i.rev,
        series=len(records),
        with_maps=len(i.games),
        events=len(i.events),
        supplements=len(i.supplements),
        historical_name_changes=renamed,
        roster_rows=count,
        event_bytes=i.store.stats["source_bytes"],
        **i.store.stats,
    )


def measure(stage, probe):
    start, cpu = perf_counter(), process_time()
    metrics = probe()
    result = {
        "stage": stage,
        "utc": datetime.now(UTC).isoformat(),
        "wall_s": round(perf_counter() - start, 5),
        "cpu_s": round(process_time() - cpu, 5),
        "peak_bytes": psutil.Process().memory_info().peak_wset,
        "metrics": metrics,
    }
    print(json.dumps(result))
    with (settings.root / "benchmarks" / "phase1.jsonl").open("a", encoding="utf8") as f:
        f.write(json.dumps(result) + "\n")


def provider_probe():
    from analytics.feeds import Reference
    from backend.providers import Assets, report, status

    ref = Reference()
    matches = ref.matches()
    sample = ref.statistics(matches[0]["id"])
    report("VCT Reference", "Available", "Partial")
    api = Assets()
    catalog = api.catalog(refresh=True)
    assert sample["players"] and sample["rounds"]
    return {
        "assets": {k: len(v) for k, v in catalog.items() if k != "version"},
        "version": catalog["version"],
        "bytes": api.received,
        "reference": ref.version,
        "matches": len(matches),
        "roster": len(sample["players"]),
        "rounds": len(sample["rounds"]),
        "health": {r["source"]: r["health"] for r in status()},
    }


def fusion_probe():
    from datetime import datetime

    from analytics.feeds import Reference
    from analytics.index import Index
    from backend.fusion import resolve

    idx, ref = Index(), Reference()
    rows = ref.query(
        """SELECT epoch_ms(utc_timestamp) ms,l.team_name a,r.team_name b
        FROM matches JOIN teams l ON team0_id=l.team_id JOIN teams r ON team1_id=r.team_id
        WHERE status='final' AND utc_timestamp IS NOT NULL""",
        [],
    )
    pairs = {(r["ms"], frozenset([r["a"].casefold(), r["b"].casefold()])) for r in rows}
    candidates = [
        s
        for s in idx.games
        if (
            int(datetime.fromisoformat(idx.series[s]["scheduled_start"]).timestamp() * 1000),
            frozenset(t["name"].casefold() for t in idx.record(s)["teams"]),
        )
        in pairs
    ]
    results = [resolve(idx, s, ref) for s in candidates[:5]]
    assert len(results) == 5 and any(len(r["evidence"]) == 2 for r in results)
    assert all(not set(r["values"]) & set(r["conflicts"]) for r in results)
    return {
        "candidate_pairs": len(candidates),
        "evaluated": len(results),
        "linked": sum(len(r["evidence"]) > 1 for r in results),
        "fields_excluded": sum(len(r["conflicts"]) for r in results),
        "source": idx.rev,
        "ref": ref.version,
    }


def reuse_probe():
    from pathlib import Path
    from tempfile import TemporaryDirectory

    from analytics.components import Planner, occupancy
    from analytics.index import Index
    from backend.auth import transaction
    from backend.cache import reference_batch

    idx = Index()
    ids = idx.candidates("Cloud9")[:5]
    with TemporaryDirectory(dir=settings.root / "processed") as folder:
        planner = Planner(idx, root=Path(folder))
        first = planner.batch(ids[:3])
        second = planner.batch(ids)
        warm = planner.batch(ids)
        assert first["passes"] == 3 and second["passes"] == 2 and warm["passes"] == 0
        size = occupancy()
    with transaction() as db:
        row = db.execute("SELECT revision,payload FROM private.sample").fetchone()
    reference_batch(row["revision"], row["payload"])
    shared = reference_batch(row["revision"], row["payload"])["cache"]
    assert shared["processed"] == 0
    return {
        "first": first["passes"],
        "expanded": second["passes"],
        "reused": second["reused"],
        "warm": warm["passes"],
        "occupancy": size,
        "shared": shared,
        "revision": idx.rev,
    }


def sync_probe():
    import os
    from unittest.mock import patch

    from backend import sync
    from backend.auth import transaction

    with transaction() as db, db.connection.transaction(force_rollback=True):
        from contextlib import contextmanager

        @contextmanager
        def nested():
            with db.connection.transaction():
                yield db

        db.execute("DELETE FROM private.sync_outbox")
        db.execute("DELETE FROM private.sync_records")
        source = db.execute("SELECT revision,payload FROM private.sample").fetchone()
        values = [sync.cache.summary(x) for x in source["payload"]]
        with (
            patch.object(sync, "transaction", nested),
            patch.dict(os.environ, {"SYNC_SIGNING_SECRET": os.urandom(32).hex()}),
        ):
            sync.enqueue(db, source["revision"], values)
            first = sync.drain(sync.receive)
            db.execute("UPDATE private.sync_outbox SET state='Pending',due=now()")
            again = sync.drain(sync.receive)
            assert first["uploaded"] == first["accepted"] == len(values) and not again["uploaded"]
            return {"version": source["revision"], "first": first, "repeat": again}


def coverage_probe():
    from uuid import UUID

    from backend.auth import issue, transaction
    from backend.scopes import Selection, expand, resolve

    owner, _ = issue()
    try:
        q = Selection(
            teams=["Cloud9 GC", "SEN Otters"],
            mode="Latest Complete",
            n=10,
            modules=["Results", "Default"],
        )
        first = resolve(q, owner)
        current = first
        for _ in range(3):
            if not any(m["canExpand"] for t in current["teams"].values() for m in t["modules"].values()):
                break
            current = expand(UUID(current["id"]), owner)
        samples = {
            k: {name: [v["summary"], v["reason"], v["used"]] for name, v in t["modules"].items()}
            for k, t in current["teams"].items()
        }
        print(samples, flush=True)
        assert (
            samples["Cloud9 GC"]["Results"][0] == "9/10"
            and samples["SEN Otters"]["Results"][0] == "10/10"
        )
        return {
            "samples": samples,
            "initial": {k: t["modules"]["Results"]["used"] for k, t in first["teams"].items()},
        }
    finally:
        with transaction() as db:
            db.execute("DELETE FROM private.codes WHERE id=%s", (owner,))


if __name__ == "__main__":
    measure(
        sys.argv[1],
        {
            "1A": index_probe,
            "1F": coverage_probe,
            "1E": sync_probe,
            "1D": reuse_probe,
            "1C": fusion_probe,
            "1B": provider_probe,
        }[sys.argv[1]],
    )
