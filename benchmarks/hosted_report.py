"""Produce a public aggregate summary while keeping per-request traces on D:."""

import hashlib
import json
from pathlib import Path
from statistics import mean

from benchmarks.runtime import describe
from scripts.preview import ORIGIN, ROOT

LOGS = ROOT / "benchmarks"


def summary(matrix):
    samples = matrix["runs"]
    assert len(samples) == 20
    for x in samples:
        expected = {(mode, n) for n in (1, 3, 5, 10) for mode in ("cold", "warm", "incremental")}
        assert all({(v["mode"], v["n"]) for v in x[k]} == expected for k in ("hosted", "local"))
        assert len(x["hosted"]) == len(x["local"]) == 12
        for a, b in zip(x["hosted"], x["local"], strict=True):
            assert all(
                a[k] == b[k] for k in ("digest", "mode", "n", "rounds", "fresh", "distinct", "out_bytes")
            )
    observations = {}
    for mode in ("cold", "warm", "incremental"):
        observations[mode] = []
        for n in (1, 3, 5, 10):

            def subset(system, n=n, mode=mode):
                return [v for x in samples for v in x[system] if v["mode"] == mode and v["n"] == n]

            remote, local = subset("hosted"), subset("local")
            assert len(remote) == len(local) == 20 and len({x["digest"] for x in remote + local}) == 1
            example = remote[0]
            cpu = mean(x["cpu_s"] for x in remote)
            observations[mode].append(
                {
                    "n": n,
                    "distinct": example["distinct"],
                    "fresh": example["fresh"],
                    "rounds_across_teams": example["rounds"],
                    "cpu_mean_ms": cpu * 1000,
                    "local_wall_ms": describe([x["elapsed_s"] * 1000 for x in local]),
                    "hosted_wall_ms": describe([x["elapsed_s"] * 1000 for x in remote]),
                    "output_bytes": example["out_bytes"],
                }
            )
    network = [x["db_workload"].get("query_tcp_received") for x in samples]
    if all(network):
        assert all(x["db_body"] <= v < 4 * x["db_body"] for x, v in zip(samples, network))
    else:
        network = []
    return {
        "source": matrix["revision"],
        "started": matrix["started"],
        "recorded": matrix["recorded"],
        "scopes": observations,
        "db_before": matrix["before"],
        "db_after": matrix["after"],
        "tcp_query_bytes": sum(network) if network else None,
        "logical_query_bytes": sum(x["db_body"] for x in samples),
        "response_bytes": sum(x["response_bytes"] for x in samples),
        "client_s": matrix["client"],
        "server_wall_ms": describe([x["handler"]["app"] for x in samples]),
        "server_cpu_ms": describe([x["handler"]["process"] for x in samples]),
        "server_cpu_total_ms": sum(x["handler"]["process"] for x in samples),
        "peak_rss": max(max(x["handler"]["rss"], x["db_workload"]["rss_bytes"]) for x in samples),
    }


def render():
    patterns = (
        "hosted-matrix-*",
        "hosted-checks-*",
        "preview-*",
        "hosted-browser-*",
        "hosted-recovery-*",
    )
    files = [max(LOGS.glob(p + ".json")) for p in patterns]
    snapshots = {p.name: p.read_bytes() for p in files}
    matrix, check, runtime, browser, recovery = (json.loads(b) for b in snapshots.values())
    m = summary(matrix)
    m["evidence_sha256"] = {name: hashlib.sha256(raw).hexdigest() for name, raw in snapshots.items()}
    inv = check["inventory"]
    for record in (matrix, check, runtime, browser, recovery):
        assert record["classification"] == "MEASURED_PREVIEW"
        assert record.get("origin", check["origin"]) == ORIGIN
    assert inv["dependency_inside"] and not inv["restricted"] and not inv["symlinks"]
    assert (
        check["unauthenticated"] == 401
        and check["duplicate_nonce"] == 409
        and check["other_owner"] == 404
    )
    assert runtime["distinct_jobs"] == 1 and runtime["ack_s"]["n"] == 4
    assert runtime["rounds"] == browser["rounds"] == 736
    assert browser["first_return"] == "COMPLETED" and browser["replay"] and not browser["errors"]
    assert not browser["closed_requests"] and recovery["stale_commit_rejected"]
    for key in ("missed", "expired"):
        assert recovery[key]["state"] == "COMPLETED" and recovery[key]["cron"]["status"] == "succeeded"
    assert recovery["expired"]["usage"] == [1, 3] and recovery["expired"]["downloads"][1] == 0
    elapsed = mean(x["handler"]["app"] for x in matrix["runs"])
    m.update(
        inventory=inv,
        reference={k: runtime[k] for k in ("ack_s", "distinct_jobs", "to_observed_s", "rounds")},
        requests={
            name: {
                k: runtime[name][k] for k in ("wall_s", "body_bytes", "server_cpu_ms", "server_wall_ms")
            }
            for name in ("poll", "reference")
        },
        browser={
            k: browser[k]
            for k in ("closed_ms", "no_page_ms", "closed_requests", "first_return", "errors")
        },
        recovery={
            key: {k: recovery[key][k] for k in ("elapsed_s", "attempts", "downloads")}
            for key in ("missed", "expired")
        },
    )
    out = f"""# Hosted Phase 0 evidence

The protected [Preview]({check["origin"]}) ran Python 3.12 in {inv["region"]} with Supabase PostgreSQL 17.12 in us-west-2. All times in raw files are UTC. See [the runbook](preview.md) for commands, security and provisioning. Private benchmark files remain on D:.

## Reference job

The [VCT Reference](https://vct-reference.com/dataset) source revision was {m["source"]}. The two-step job used the 12 latest eligible series and their 736 recorded rounds. A public version call verified ordinary API access. Four concurrent submissions shared one request key and returned a single job. The deployed task root contained {inv["regular_files"]:,} regular files totaling {inv["unpacked_bytes"]:,} bytes, including the Python dependencies. This count excludes the host OS and external platform layers. The inventory found no restricted artifacts or symlinks.

| Request | N | Client median ms | Client p95 ms | Median handler process CPU ms | Response bytes |
|---|---:|---:|---:|---:|---:|
| Submission | 4 | {1000 * runtime["ack_s"]["median"]:.3f} | — | Overlapping calls | — |
"""
    for k in ("poll", "reference"):
        r = runtime[k]
        assert r["wall_s"]["n"] == 20
        out += f"| {k.title()} | 20 | {1000 * r['wall_s']['median']:.3f} | {1000 * r['wall_s']['p95']:.3f} | {r['server_cpu_ms']['median']:.3f} | {r['body_bytes']['median']:.0f} |\n"
    out += f"""
The first completion was observed after {runtime["to_observed_s"]:.3f} s. The Microsoft Edge browser submitted a queued job, closed after {browser["closed_ms"]:.0f} ms and made {browser["closed_requests"]} requests during {browser["no_page_ms"] / 1000:.3f} s without a page. The database recorded {browser["db"]["elapsed_s"]} s between job creation and completion. The first returning update contained the completed job. Window pagination, {check["rounds"]} ordered round records, signature freshness, nonce rejection, logout and access-code separation passed.

The recovery suite recorded a missed signal followed by a successful Cron recovery after {recovery["missed"]["elapsed_s"]:.3f} s. A second test staged a real first-step checkpoint locally against the cloud database and expired the following claim. Supabase Cron and Vercel completed the final step in {recovery["expired"]["elapsed_s"]:.3f} s from lease expiry, including scheduler wait. Fencing rejected the stale write. Recorded attempts 1 and 3 used {recovery["expired"]["downloads"][0]} and 0 download bytes.

## Matched local and Preview analytics

Twenty runs between {m["started"]} and {m["recorded"]}. One signed request loads one paired sample, processes all four sizes and compares cold, warm and incremental in-memory results. The source contains 19 distinct Cloud9 and Sentinels series with round outcomes and reported loadouts. Both local and hosted runs use the same adapter, round aggregation and output digest. Series shared by the two teams enter both team samples and need one extraction. Warm and incremental policies apply inside each isolated process call. Team-round counts include each team's observations. No inferred positions or intra-round timing were used.

| Mode | N each | Distinct | New | Team rounds | Local median ms | Preview median ms | Preview p95 ms | Preview mean CPU ms |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
"""
    for mode, rows in m["scopes"].items():
        for r in rows:
            out += f"| {mode} | {r['n']} | {r['distinct']} | {r['fresh']} | {r['rounds_across_teams']} | {r['local_wall_ms']['median']:.4f} | {r['hosted_wall_ms']['median']:.4f} | {r['hosted_wall_ms']['p95']:.4f} | {r['cpu_mean_ms']:.4f} |\n"
    out += f"""
Per-scope measurements above cover only in-memory processing and digest creation. All 240 scoped comparisons matched. Sampling uses the nearest-rank p95. The [original real GRID measurements](capacity.md) remain the capacity basis for the much larger local telemetry workload, including Cloud9 GC and SEN Otters. These teams were absent from the permitted VCT sample.

## Whole request and database measurements

- Client median/p95 {m["client_s"]["median"] * 1000:.3f}/{m["client_s"]["p95"] * 1000:.3f} ms, maximum {m["client_s"]["max"] * 1000:.3f} ms.
- Handler median/p95 {m["server_wall_ms"]["median"]:.3f}/{m["server_wall_ms"]["p95"]:.3f} ms. Sum of Python process CPU {m["server_cpu_total_ms"]:.3f} ms. Peak sampled RSS {int(m["peak_rss"]):,} bytes. Process CPU may include concurrent work and excludes platform startup.
- Total response bodies {m["response_bytes"]:,} bytes. PostgreSQL returned {m["logical_query_bytes"]:,} logical JSON bytes. Query TCP payload received from the pooler across those reads was {format(m["tcp_query_bytes"], ",") + " bytes" if m["tcp_query_bytes"] else "unavailable"}. The [Linux TCP counter](https://github.com/torvalds/linux/blob/master/include/uapi/linux/tcp.h) samples a single owned connection around the SELECT. It excludes login, other queries, initial connection establishment and headers outside TCP. Provider billing can differ.
- Database size changed from {m["db_before"]["db_bytes"]:,} to {m["db_after"]["db_bytes"]:,} bytes. Private tables including indexes used {m["db_after"]["schema_bytes"]:,} bytes at the end.

## Planning scenarios

Assume one complete signed 12-scope matrix per request using the mean measured handler time, one invocation and 2 GB provisioned memory for the duration. This is a bounded comparison of representative historical data. The [GRID scenarios](capacity.md) and [reference request scenarios](resources.md) are separate.

| Requests | Process CPU s | Handler GB-hours | Query TCP MB | Response MB |
|---:|---:|---:|---:|---:|
"""
    for t in (100, 500, 1000):
        tcp = f"{m['tcp_query_bytes'] * t / 20e6:.3f}" if m["tcp_query_bytes"] else "—"
        out += f"| {t} | {m['server_cpu_total_ms'] * t / 20000:.3f} | {elapsed * 2 * t / 3600000:.4f} | {tcp} | {m['response_bytes'] * t / 20e6:.3f} |\n"
    out += """
Vercel [Hobby limits](https://vercel.com/docs/plans/hobby), the [function package limit](https://vercel.com/docs/functions/limitations) and [Supabase Free allowances](https://supabase.com/pricing) are published ceilings. The [account reconciliation](account-capacity.md) uses the owner's shared dashboard readings for Active CPU and remaining resources. The measurements here describe the application only.
"""
    Path("docs/hosted.md").write_text(out, encoding="utf8")
    Path("docs/hosted.json").write_text(json.dumps(m, indent=2) + "\n", encoding="utf8")


if __name__ == "__main__":
    render()
