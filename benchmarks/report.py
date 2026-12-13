"""Derive public, aggregate-only evidence from the private local run log."""

import json
import math
import statistics
from pathlib import Path

from .capacity import ALGORITHM, FILE, MODULES, PAIRS, PIN, SIZES

CPU = 10080
TARGETS = (100, 500, 1000)


def summary(state):
    assert state.get("finished") and state["repeats"] >= 3
    assert state["version"] == ALGORITHM and state["pin"] == PIN
    rows = state["records"]
    assert len(rows) == len(PAIRS) * len(SIZES) * (2 * state["repeats"] + 1)
    results = []
    for pair in PAIRS:
        for n in SIZES:

            def find(mode, n=n, pair=pair):
                return [x for x in rows if x["n"] == n and x["pair"] == list(pair) and x["mode"] == mode]

            cold, warm, steps = map(find, ["cold", "warm", "incremental"])
            assert len(cold) == len(warm) == state["repeats"] and len(steps) == 1
            step = steps[0]
            for batch in (cold, warm):
                assert sorted(x["rep"] for x in batch) == list(range(state["repeats"]))
            assert step["distinct"] == {1: 2, 3: 5, 5: 9, 10: 18}[n]
            assert step["counts"].get("hits", 0) == {1: 0, 3: 2, 5: 5, 10: 9}[n]
            assert all(
                x["actual"] == step["actual"]
                and x["distinct"] == step["distinct"]
                and x["input_bytes"] == step["input_bytes"]
                for x in cold + warm
            )

            assert len({x["digest"] for x in cold + warm + steps}) == 1
            assert all(
                x["network"] == 0 and not x["counts"]["conflicts"] and not x["counts"]["malformed"]
                for x in cold + warm + steps
            )
            assert all(x["counts"]["passes"] == x["distinct"] for x in cold)
            assert all(x["counts"]["hits"] == x["distinct"] for x in warm)
            assert step["counts"].get("hits", 0) + step["counts"]["passes"] == step["distinct"]
            med = statistics.median

            def median(items, key):
                return statistics.median(x[key] for x in items)

            avg = statistics.mean(x["cpu_s"] for x in cold)
            assert avg > 0
            peak = max(x["rss_bytes"] for x in cold + warm + steps)
            longest = max(x["max_step"] for x in cold + warm + steps)
            actual = step["actual"]
            assert actual == ([9, 10] if n == 10 and pair == PAIRS[1] else [n, n])
            record = {
                "id": f"BM-0E-{len(results) + 2:03d}",
                "pair": " / ".join(pair),
                "n": n,
                "observed": actual,
                "distinct": step["distinct"],
                "complete": actual == [n, n],
                "repetitions": len(cold),
                "mean_cpu": avg,
                "median_cpu": median(cold, "cpu_s"),
                "median_wall": median(cold, "elapsed_s"),
                "cold_cpu": [x["cpu_s"] for x in cold],
                "cold_wall": [x["elapsed_s"] for x in cold],
                "rss_bytes": peak,
                "max_step_s": longest,
                "warm_wall": median(warm, "elapsed_s"),
                "warm_cpu": median(warm, "cpu_s"),
                "incremental_wall": step["elapsed_s"],
                "incremental_cpu": step["cpu_s"],
                "incremental_hits": step["counts"].get("hits", 0),
                "incremental_misses": step["counts"]["passes"],
                "filter_ms": med(x["filter100"]["elapsed_s"] for x in cold + warm) * 10,
                "input_bytes": step["input_bytes"],
                "result_bytes": cold[0]["counts"]["compressed_results"],
                "events": step["counts"]["events"],
                "passes": step["distinct"],
                "coverage": {
                    k: step["counts"][k]
                    for k in ("maps", "kills", "ten", "casts", "linked", "position_batches", "economy")
                },
                "mean_wall": statistics.mean(x["elapsed_s"] for x in cold),
                "projected_capacity": math.floor(CPU / avg),
                "cpu_projection": [round(avg * t, 3) for t in TARGETS],
                "local_within_limits": longest < 60 and peak < 1_000_000_000 and avg <= 100.8,
            }
            results.append(record)
    return results


def generate():
    state = json.loads(FILE.read_bytes())
    out = summary(state)
    report = Path("docs/capacity.md")
    body = f"""# Phase 0 capacity evidence

Local process measurements on Windows x64, i7-13700H, CPython 3.12.8, PostgreSQL 17.12. Started {state["started"]} and finished {state["finished"]}. GRID revision {PIN}, extraction {ALGORITHM}. Use the README benchmark commands. The files under the private D: benchmarks directory preserve the raw run history.

## Measured local workloads

Each row uses {state["repeats"]} independent cold and warm analytical runs. Compressed inputs were present and verified. The cold path reads streams, resolves supplements, computes {", ".join(MODULES)}, writes compressed local results and aggregates independent team samples. The warm benchmark reads compact summaries and repeats aggregation, distinct from the HTTP match-detail test. No wide-area network traffic, database writes or AI calls occur in either path. File transfer and database-backed HTTP workloads are measured separately. Peaks are process RSS sampled at 20 ms and at the boundaries. Timings include local filesystem and scheduling overhead. The per-step maximum covers one distinct series. The full paired workload runs sequentially.

| ID | Teams | Request | Actual | Distinct | Cold CPU mean s | Cold CPU median s | Cold wall median s | Peak MiB | Max step s | Warm wall median ms | Warm CPU median ms |
|---|---|---:|---|---:|---:|---:|---:|---:|---:|---:|---:|
"""
    for r in out:
        body += f"| {r['id']} | {r['pair']} | {r['n']} | {' + '.join(map(str, r['observed']))} | {r['distinct']} | {r['mean_cpu']:.3f} | {r['median_cpu']:.3f} | {r['median_wall']:.3f} | {r['rss_bytes'] / 2**20:.1f} | {r['max_step_s']:.3f} | {1000 * r['warm_wall']:.1f} | {1000 * r['warm_cpu']:.1f} |\n"
    body += """
The last sample has 9/10 Cloud9 GC matches and 10/10 SEN Otters. Only the first pairing supplies a complete ten-per-team result. For each scope the independently computed outputs, warm hits and incremental expansions matched by digest. Small samples do not justify p95. The 20-request endpoint tests in BENCHMARKS.md report nearest-rank p95. CPU readings can round to zero at the Windows timer resolution.

## Incremental reuse and local storage

Each pairing has one continuous expansion run. The filter column measures reaggregation of a single observed map on the same in-memory scope, using the median of all cold and warm 100-call batches divided by 100. Input size is the pinned compressed size. Output size is the compressed private extraction artifact before the compact summary. The bytes are local and do not measure provider egress.

| ID | Reused | New passes | Wall s | CPU s | Filter ms | Input MiB | Output MiB | Events |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
"""
    for r in out:
        body += f"| {r['id']} | {r['incremental_hits']} | {r['incremental_misses']} | {r['incremental_wall']:.3f} | {r['incremental_cpu']:.3f} | {r['filter_ms']:.4f} | {r['input_bytes'] / 2**20:.2f} | {r['result_bytes'] / 2**20:.2f} | {r['events']} |\n"
    body += """
## Monthly projections

For each scenario divide the 10,080-second analysis allowance by mean local cold process CPU and round down. The time columns multiply the measured mean by each target. The CPU-only capacity assumes identical costs, no competing usage beyond the 30% reserve, and reuse of compressed files. It excludes acquisition and initial integrity decoding, operational traffic, cloud overhead and future modules. Each complete size must independently fit 100. The estimates cannot establish Vercel Active CPU or actual hosted capacity. No deployment of Starter content is implied.

| ID | Estimated CPU s for 100 | For 500 | For 1,000 | CPU-only analyses | Local baseline |
|---|---:|---:|---:|---:|---|
"""
    for r in out:
        body += (
            f"| {r['id']} | "
            + " | ".join(f"{v:.1f}" for v in r["cpu_projection"])
            + f" | {r['projected_capacity']} | "
            + (
                "Partial coverage"
                if not r["complete"]
                else "Within local budget"
                if r["local_within_limits"]
                else "Requires optimization"
            )
            + " |\n"
        )
    body += """
Use the provider's actual available quotas for any deployment decision. The remote invocation count, billable memory, remaining database space, egress and competing usage are unverified. VCT series windows and GRID player-level observations have different workloads and cannot be substituted for one another. Repeat in Phase 8 with all features.
"""
    body += """
## Local validation across scopes

Map scores and winners were checked against the manifest. The extraction emits only available states. A ten-player row count does not prove every field has a contemporaneous reading. Linked casts count event matches to the ability supplement. Position batches contain one or more reported coordinates. The table contains nested workloads, so its rows cannot be added together.

| ID | Maps | Eliminations | Ten post-event rows | Casts | Linked | Position batches | Economy rows |
|---|---:|---:|---:|---:|---:|---:|---:|
"""
    for r in out:
        body += f"| {r['id']} | " + " | ".join(map(str, r["coverage"].values())) + " |\n"
    body += """
## Additional planning scenarios

These are arithmetic projections based on local observations. The first column of values assumes an empty compressed cache on every request. It gives source traffic before protocol overhead and retries. A fully cached source needs zero transfer bytes. The memory column assumes a 2 GB allocation for the mean elapsed time. The work column assumes one dispatch per distinct series plus one aggregation. These assumptions describe an equivalent workload with eligible data. Restricted local outputs stay on disk and add no rows to the hosted database. No remote use or actual billed resources are inferred.

| ID | Analyses | Source GB | GB-hours | Work invocations |
|---|---:|---:|---:|---:|
"""
    for r in out:
        for t in TARGETS:
            body += f"| {r['id']} | {t} | {r['input_bytes'] * t / 1e9:.3f} | {r['mean_wall'] * t * 2 / 3600:.3f} | {t * (r['distinct'] + 1)} |\n"
    report.write_text(body, encoding="utf8")
    Path("docs/capacity.json").write_text(
        json.dumps({"version": ALGORITHM, "revision": PIN, "local": out}, indent=2) + "\n"
    )
    print(body)
    if not all(r["local_within_limits"] for r in out if r["complete"]):
        raise RuntimeError("Baseline failed")


if __name__ == "__main__":
    generate()
