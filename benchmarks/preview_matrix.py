"""Measure the same four real VCT scopes locally and on a protected Preview."""

import hashlib
import json
import re
import time
from datetime import UTC, datetime

import orjson

from benchmarks.hosted import client, database, save, signed
from benchmarks.runtime import describe
from scripts.preview import ROOT, load_preview


def db_measure():
    with database() as db:
        return db.execute("""SELECT pg_database_size(current_database()) AS db_bytes,
        (SELECT sum(pg_total_relation_size(oid))::bigint FROM pg_class WHERE relnamespace='private'::regnamespace
        AND relkind='r') AS schema_bytes, (SELECT count(*) FROM private.jobs) AS jobs,
        (SELECT count(*) FROM net._http_response) AS dispatch_calls,
        (SELECT count(*) FROM private.results) AS results,
        (SELECT count(*) FROM cron.job_run_details WHERE status='succeeded') AS cron_runs""").fetchone()


def run():
    load_preview(admin=True)
    from backend.preview_metrics import compare
    from scripts.reference import FILE, paired_sample

    source = paired_sample()
    rev = hashlib.sha256(FILE.read_bytes()).hexdigest()
    local = compare(source)
    counts = {x["n"]: x["distinct"] for x in local}
    previous = {1: 0, 3: counts[1], 5: counts[3], 10: counts[5]}
    for r in local:
        assert (
            r["fresh"]
            == {"warm": 0, "cold": r["distinct"], "incremental": r["distinct"] - previous[r["n"]]}[
                r["mode"]
            ]
        )
        assert len({x["digest"] for x in local if x["n"] == r["n"]}) == 1

    def identity(rows):
        return [{k: v for k, v in x.items() if k not in ("cpu_s", "elapsed_s")} for x in rows]

    key = "matrix-" + rev[:10]
    path = ROOT / "benchmarks" / (key + ".partial")
    initial = {
        "started": datetime.now(UTC).isoformat(),
        "revision": rev,
        "before": db_measure(),
        "runs": [],
    }
    state = json.loads(path.read_bytes()) if path.is_file() else initial
    assert state["revision"] == rev
    with client() as c:
        while len(state["runs"]) < 20:
            local = compare(source)
            t = time.perf_counter()
            response = c.post("/api/v1/internal/preview/measure", headers=signed("measure."))
            elapsed = time.perf_counter() - t
            response.raise_for_status()
            result = response.json()
            assert result["revision"] == rev and identity(local) == identity(result["rows"])
            timings = {
                k: float(v)
                for k, v in re.findall(
                    r"(app|process|rss);(?:dur|desc)=([0-9.]+)", response.headers["server-timing"]
                )
            }
            assert all(k in timings for k in ("app", "process", "rss"))
            entry = {
                "roundtrip_s": elapsed,
                "response_bytes": len(response.content),
                "handler": timings,
                "local": local,
                "hosted": result["rows"],
                "db_workload": result["measure"],
                "db_body": result["payload_bytes"],
            }
            state["runs"].append(entry)
            tmp = path.with_suffix(".writing")
            tmp.write_bytes(orjson.dumps(state))
            tmp.replace(path)
            print(len(state["runs"]), round(elapsed, 4), timings["app"], flush=True)
    state.update(after=db_measure(), client=describe([x["roundtrip_s"] for x in state["runs"]]))
    save("matrix", state)
    path.unlink()


if __name__ == "__main__":
    run()
