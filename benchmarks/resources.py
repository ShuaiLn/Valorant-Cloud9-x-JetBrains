"""Summarize recorded transfer attempts and project a separate reference workload."""

import json
from pathlib import Path

from backend.auth import transaction
from backend.config import settings
from benchmarks.transfer import PIN, SIZES


def report():
    assert settings.local
    directory = settings.root / "benchmarks"
    transfers = json.loads((directory / "transfer.json").read_bytes())
    runtime = json.loads((directory / "runtime.json").read_bytes())
    assert runtime["classification"] == "MEASURED_LOCAL"
    assert len(transfers) >= 8 and len(transfers) % 8 == 0
    body = f"""# Phase 0 transfer and database evidence

## Measured GRID acquisition

BM-0E-001, local Windows environment, revision {PIN}. Every block uses the order in the [capacity report](capacity.md). This table measures a single transfer harness process with a shared local cache. Elapsed time includes locks, verification, decompression on admission and provider waits. Rates divide measured application body bytes by elapsed seconds. Dashes mean the operation had no network payload.

| Block | Pair | N | Hits | Downloads | Bytes | Elapsed s | CPU s | Peak MiB | KiB/s |
|---:|---|---:|---:|---:|---:|---:|---:|---:|---:|
"""
    for i, x in enumerate(transfers):
        assert x["revision"] == PIN and x["n"] == SIZES[i % 4]
        hits, downloads = x.get("hits", 0), x.get("downloads", 0)
        assert hits + downloads == 2 * x["distinct"]
        rate = f"{x['bytes'] / 1024 / x['elapsed_s']:.2f}" if x["bytes"] else "—"
        body += f"| {i // 8 + 1} | {' / '.join(x['pair'])} | {x['n']} | {hits} | {downloads} | {x['bytes']} | {x['elapsed_s']:.6f} | {x['cpu_s']:.6f} | {x['rss_bytes'] / 2**20:.2f} | {rate} |\n"

    with transaction() as db:
        rows = db.execute("""SELECT pg_column_size(j.*) AS job,pg_column_size(r.*) AS result,
                    (SELECT sum(pg_column_size(u.*)) FROM private.usage u WHERE u.job=j.id) AS usage_bytes
                    FROM private.jobs j JOIN private.results r ON j.result=r.digest
                    WHERE j.state='COMPLETED' AND j.attempts=2
                    ORDER BY j.changed DESC LIMIT 1""").fetchone()
    if not rows:
        raise RuntimeError("Complete a local two-step browser job before measuring stored rows")
    body += f"""
## Reference workload projections

The following estimates use an independent local VCT Reference workload. They do not assume permission to upload GRID. The runtime benchmark read a {runtime["logical_db_input_bytes"]:,}-byte JSON sample and produced a {runtime["result_bytes"]:,}-byte JSON result. PostgreSQL pg_column_size measured {rows["job"]} bytes for one completed job row, {rows["usage_bytes"]} bytes across its two usage rows and {rows["result"]} bytes for its result row. The projections assume a distinct retained result per job. Shared digests reduce growth. There is no measured Supabase network traffic.

The scenario includes one submission, two worker calls, 20 unchanged polls and 20 reference window requests per job. It counts application calls only. The response column includes only the two read endpoints, using median body sizes. The database read column models one sample, one result per window and one completed-result poll as logical JSON. It omits protocol overhead, all other query data, compression, authentication and retries. The growth column omits indexes, sessions, WAL and page overhead. The poll CPU column uses aggregate local process time across the 20 polls.

| Jobs | Calls | Response MB | Logical DB reads MB | Row growth MB | Poll CPU s |
|---:|---:|---:|---:|---:|---:|
"""
    for n in (100, 500, 1000):
        payload = 20 * (
            runtime["poll"]["body_bytes"]["median"] + runtime["reference"]["body_bytes"]["median"]
        )
        read_bytes = runtime["logical_db_input_bytes"] + 21 * runtime["result_bytes"]
        body += f"| {n} | {n * 43} | {n * payload / 1e6:.3f} | {n * read_bytes / 1e6:.3f} | {n * sum(rows.values()) / 1e6:.3f} | {n * runtime['poll']['process_cpu_s']:.3f} |\n"
    body += """
Use actual provider figures before making a capacity decision. MB uses decimal units. Local sample traffic and private acquisition bytes have different endpoints and cannot be added to estimate billed traffic.
"""
    Path("docs/resources.md").write_text(body, encoding="utf8")


if __name__ == "__main__":
    report()
