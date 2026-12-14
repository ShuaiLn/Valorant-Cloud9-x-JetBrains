"""Reconcile saved dashboard totals with Phase 0 evidence. Read-only with respect to the providers."""

import hashlib
import json
import math
from pathlib import Path

DOCS = Path(__file__).resolve().parents[1] / "docs"
TARGETS = (100, 500, 1000)


def load(name):
    return json.loads((DOCS / f"{name}.json").read_bytes())


def available(metric):
    used, limit = metric
    if used < 0 or limit is None or limit <= 0:
        raise ValueError("Invalid usage or missing limit")
    return max(0, limit - used)


def cpu_budget(metric):
    reserve = math.ceil(metric[1] * 0.30)
    return reserve, max(0, available(metric) - reserve)


def band(used, ceiling):
    pct = 100 * used / ceiling
    if pct > 100:
        return "over quota"
    if pct > 95:
        return "suspend optional work"
    if pct >= 85:
        return "prioritize active jobs"
    if pct >= 70:
        return "prefer cache"
    return "normal"


def local_row(row, account):
    v = account["vercel"]
    _, budget = cpu_budget(v["active_cpu_s"])
    unit = row["mean_cpu"]
    if unit <= 0:
        raise ValueError("Missing CPU measurement")
    cap = math.floor(budget / unit)
    hours = row["mean_wall"] * 2 / 3600
    work = row["distinct"] + 1
    ceiling = min(
        cap,
        math.floor(available(v["memory_gb_h"]) / hours),
        math.floor(available(v["invocations"]) / work),
        math.floor(available(account["supabase"]["edge_invocations"]) / work),
    )
    return {
        "id": row["id"],
        "n": row["n"],
        "pair": row["pair"],
        "observed": row["observed"],
        "complete": row["complete"],
        "mean_cpu": unit,
        "cpu_capacity": cap,
        "ceiling_with_work_limits": ceiling,
        "max_step": row["max_step_s"],
        "peak_rss": row["rss_bytes"],
        "scenarios": [
            {
                "analyses": t,
                "cpu_s": t * unit,
                "remaining_s": budget - t * unit,
                "potential_gb_h": t * hours,
                "work_calls": t * work,
                "cold_source_gb": t * row["input_bytes"] / 1e9,
                "cpu_band": band(v["active_cpu_s"][0] + t * unit, v["active_cpu_s"][1]),
                "within_estimated_limits": t <= ceiling,
                "eligible_pass": row["complete"]
                and t <= ceiling
                and row["max_step_s"] < 45
                and row["rss_bytes"] < 850 * 2**20,
            }
            for t in TARGETS
        ],
    }


def service_estimate(h, w):
    # Replay the observed request mix in arithmetic, without assigning account CPU to a job.
    assert (
        w["classification"] == "MEASURED_PREVIEW"
        and w["evidence_sha256"] in h["evidence_sha256"].values()
    )
    assert w["steps"] == 2 and w["longest_step_s"] < 45 and w["peak_bytes"] < 850 * 2**20
    poll, window = (h["requests"][k] for k in ("poll", "reference"))
    n = h["client_s"]["n"]
    polls = w["polls_to_completion"]
    assert n == poll["wall_s"]["n"] == window["wall_s"]["n"] == 20
    cpu = (
        w["worker_cpu_s"]
        + (
            w["submit_cpu_ms_max"]
            + h["server_cpu_total_ms"] / n
            + (n + polls) * poll["server_cpu_ms"]["median"]
            + n * window["server_cpu_ms"]["median"]
        )
        / 1000
    )
    seconds = (
        w["completion_s"]
        + (
            w["submit_wall_ms_max"]
            + h["server_wall_ms"]["median"]
            + (n + polls) * poll["server_wall_ms"]["median"]
            + n * window["server_wall_ms"]["median"]
        )
        / 1000
    )
    assert h["tcp_query_bytes"] and w["sample_json_bytes"] > 0
    return {
        "process_s": cpu,
        "gb_h": 2 * seconds / 3600,
        "calls": 1 + w["steps"] + polls + 2 * n + 1,
        "relays": w["steps"],
        "logical_reference_bytes": w["sample_json_bytes"] + (n + 1) * w["result_json_bytes"],
        "query_tcp_bytes": h["tcp_query_bytes"] / n,
        "response_bytes": n * (poll["body_bytes"]["median"] + window["body_bytes"]["median"])
        + h["response_bytes"] / n,
        "row_bytes": w["job_bytes"] + w["usage_bytes"] + w["result_bytes"],
    }


def calculate():
    a, grid, h, w = (load(s) for s in ("dashboard", "capacity", "hosted", "worker"))
    v, s = a["vercel"], a["supabase"]
    reserve, budget = cpu_budget(v["active_cpu_s"])
    rows = [local_row(r, a) for r in grid["local"]]
    assert len(rows) == 8 and {r["n"] for r in rows if r["complete"]} == {1, 3, 5, 10}
    usage = service_estimate(h, w)
    hosted = []
    for t in TARGETS:
        u = {k: value * t for k, value in usage.items()}
        db_payload = u["logical_reference_bytes"] + u["query_tcp_bytes"]
        checks = {
            "operational_cpu": u["process_s"] <= reserve,
            "memory": u["gb_h"] <= available(v["memory_gb_h"]),
            "invocations": u["calls"] <= available(v["invocations"]),
            "edge": u["relays"] <= available(s["edge_invocations"]),
            "cdn_request_comparison": u["calls"] <= available(v["cdn_requests"]),
            "database_warning": s["project_database_mb"][0] + u["row_bytes"] / 1e6 < 300,
            "database_ceiling": u["row_bytes"] / 1e6 <= available(s["project_database_mb"]),
            "approx_egress": db_payload <= available(s["approx_egress_gb"]) * 1e9,
            "data": u["response_bytes"] <= available(v["data_bytes"]),
            "origin": u["response_bytes"] <= available(v["origin_bytes"]),
        }
        hosted.append({"count": t, "estimates": u, "checks": checks})
    return {
        "reserve": reserve,
        "analysis_s": budget,
        "local": rows,
        "preview_model": hosted,
        "mandatory": all(r["scenarios"][0]["eligible_pass"] for r in rows if r["complete"])
        and all(hosted[0]["checks"].values()),
    }


def render():
    # Frozen report text describes this evidence only. Recalculate freely via calculate().
    snapshots = [load(s) for s in ("dashboard", "capacity", "hosted", "worker")]
    fingerprint = hashlib.sha256(json.dumps(snapshots, sort_keys=True).encode()).hexdigest()
    if fingerprint != "e1f76211d59cd98bcd6c82bc9483aa3fdf2819abad13ae544bb490dc0be9482e":
        raise ValueError("Evidence changed. Review the snapshot commentary before writing a new report.")
    data = calculate()
    a = load("dashboard")
    v, s = a["vercel"], a["supabase"]
    b = data["analysis_s"]
    reserve = data["reserve"]
    text = f"""# Phase 0 capacity with shared account usage

HANDOFF-0E-003 · December 12, 2026 Pacific time. The [dashboard snapshot](dashboard.json) was supplied by the owner. Full readings are recorded in [BM-0E-015](../BENCHMARKS.md). Decimal KB, MB and GB. See the [scenario values](account-capacity.json) and [measurement sources](hosted.md).

- {a["vercel_window"]}. Active CPU used {v["active_cpu_s"][0]:,} s of {v["active_cpu_s"][1]:,} s. Remaining {available(v["active_cpu_s"]):,} s. Protect the entire {reserve:,} s operational reserve after deducting account use. This leaves **{b:,} s** for analysis. The 100, 500 and 1,000 scenarios allow {b / 100:.3f}, {b / 500:.3f} and {b / 1000:.3f} s each. Do not deduct the tests again or attribute the account total to this project.
- Available provisioned memory {available(v["memory_gb_h"]):.2f} GB-hours, {available(v["invocations"]):,} invocations, {available(v["data_bytes"]) / 1e9:.8f} GB fast data transfer, {available(v["origin_bytes"]) / 1e9:.8f} GB fast origin transfer and {available(v["cdn_requests"]):,} CDN requests.
- {a["supabase_window"]}. This project has {available(s["project_database_mb"]):.2f} MB left. Headroom to the 300 MB warning, 350 MB eviction trigger and 400 MB optional growth pause is {300 - s["project_database_mb"][0]:.2f}, {350 - s["project_database_mb"][0]:.2f} and {400 - s["project_database_mb"][0]:.2f} MB. The other database has its own limit. SQL database bytes and dashboard size use different scopes. Use the dashboard size for quota decisions.
- Shared Supabase egress and cached egress are each approximately 5 GB available. Treat the displayed near-zero readings as rounded. Keep the pools separate. {available(s["edge_invocations"]):,} Edge Function invocations remain. Current readings fall in the normal band. Keep the 70%, 85% and 95% protection levels. Recalculate if other projects consume more.

## Local GRID processing

Each column is an independent alternative. Divide {b:,} by each unrounded mean cold CPU time and round down. Retain the six measured repetitions, historical samples and independent team membership in [the original capacity matrix](capacity.md). The second ten-match request has only nine Cloud9 GC matches. Its values cannot satisfy ten-match acceptance.

| Pair | Actual matches | CPU s each | 100 CPU s | 500 CPU s | 1,000 CPU s | CPU ceiling | Targets within estimates |
|---|---:|---:|---:|---:|---:|---:|---|
"""
    for row in data["local"]:
        costs = " | ".join(f"{z['cpu_s']:,.3f}" for z in row["scenarios"])
        passed = (
            ", ".join(str(z["analyses"]) for z in row["scenarios"] if z["eligible_pass"])
            if row["complete"]
            else "partial only"
        )
        text += f"| {row['pair']} | {' + '.join(map(str, row['observed']))} | {row['mean_cpu']:.6f} | {costs} | {row['cpu_capacity']:,} | {passed} |\n"
    text += """
The JSON checks each size against remaining memory and invocation allowances using two GB for the measured mean elapsed time, one worker per distinct series and one aggregation. It counts one relay per hypothetical worker. The JSON also gives cold source traffic for each scope. GRID acquisition was local and these files never entered either hosted service. The archived source sizes remain separate from Vercel transfers and Supabase egress.

For the largest complete sample, 100 analyses leave 8,444.990 s after preserving the reserve. At 500 they leave 2,068.948 s. At 1,000 they exceed the analysis budget by 5,901.104 s. Reaching the stretch target at this usage would require reducing mean processing CPU by about 37%. Keep warm summaries and shared extractions. The seven complete measured workloads fit both 100 and 500 independently. Their CPU ceilings are planning estimates for the local algorithms, with no authorization to upload GRID.

## Preview measurements and projected support traffic

The [measured worker](worker.json) was the same two-step VCT Reference job used in [the final runtime benchmark](hosted.json). Its stored metrics show 0.036223 process CPU seconds, 0.199864 s worker elapsed, peak sampled RSS 88,227,840 bytes, and 2.371399 s from creation to completion in PostgreSQL. Submission, dispatch and scheduling contribute to the longer time. The separate browser closure test measured 1.771776 s. SQL measured 264 job bytes, 157 usage bytes, 912 result bytes, a 40,035-byte input and a 1,473-byte result in JSON text.

For sensitivity testing, one unit combines a submission, two worker calls, two polls to completion, 20 unchanged polls, 20 reference windows and one signed comparison request covering all 12 VCT scopes. This combines two measured workflows. The projections use the largest concurrent submission measurement, median poll and window costs, mean comparison CPU, median comparison duration and worker CPU. Provisioned memory uses 2 GB for the job lifetime plus other handler times. Overlapping work may be counted twice. Process CPU is compared with the operational reserve, without spending it a second time on analysis.

| Units | Process CPU s | GB-hours | Calls | Relays | Reference JSON MB | Query TCP MB | Response MB | Retained row MB |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
"""
    for scenario in data["preview_model"]:
        z = scenario["estimates"]
        text += f"| {scenario['count']:,} | {z['process_s']:.3f} | {z['gb_h']:.4f} | {z['calls']:,} | {z['relays']:,} | {z['logical_reference_bytes'] / 1e6:.3f} | {z['query_tcp_bytes'] / 1e6:.3f} | {z['response_bytes'] / 1e6:.3f} | {z['row_bytes'] / 1e6:.3f} |\n"
    text += """
Reference JSON covers one input and 21 result reads. The comparison SELECT has its own measured TCP counter. The response estimate covers 40 read bodies and one comparison body. One distinct retained result per job is assumed, although all test jobs shared a result. These estimates omit unmeasured operations including authentication, other queries, network headers, retries, sessions, indexes and WAL. They cannot predict exact provider charges. The values fit the observed remaining resources even when counted against the smaller transfer allowance and only uncached Supabase egress.

The [VCT per-size comparison](hosted.md) measures actual cold, warm and incremental processing on matching data. BM-0E-011 through BM-0E-014 project each size separately. Processing all sizes together uses one request. The separate GRID CPU model remains the basis for the heavier analytics. Full feature capacity and fresh provider limits require a later recheck under the roadmap.

Reproduce offline with the PyCharm interpreter and `-B -m benchmarks.account_capacity`. A read-only remeasurement of the worker is available via `-B -m benchmarks.preview_usage`. It explicitly loads the ignored Preview configuration, checks the original runtime trace hash and writes a new private record on D:. Preserve the existing snapshot when refreshing evidence.
"""
    if not data["mandatory"] or any(not all(x["checks"].values()) for x in data["preview_model"]):
        raise ValueError("Re-evaluate capacity before updating acceptance")
    (DOCS / "account-capacity.md").write_text(text, encoding="utf8")
    (DOCS / "account-capacity.json").write_text(json.dumps(data, indent=2) + "\n", encoding="utf8")


if __name__ == "__main__":
    render()
