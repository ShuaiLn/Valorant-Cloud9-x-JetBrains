# Performance and resource evidence
> Frozen implementation header for the archived 58-stage validator<br>
Revision 4.2 | Reviewed 2026-12-13T11:33:14-08:00 | HANDOFF-3E-001 | 22/58 | Last completed 3E

**Revision 5.0 | Phase 6 accepted · Phase 7 accepted under P7.1 | 72/78 (92.31%) | Last completed 8F | HANDOFF-8F-002 | 8F COMPLETED**

**Phase 5 approved.** Follow [Revision 5.0](MASTER_PLAN.md) and [current operations](#phase-5-operations). Planning notes and review logs below record earlier boundaries. Preserve frozen results and private archives. No paid generation, purchases, push, production or redistribution.

## Revision 5.0 measurement plan

**No performance-sensitive implementation changes.** No new benchmark, training, live API call, paid generation, build or application regression was executed for this planning review. All existing BM records below remain historical. BM-3E-001 is the latest integrated baseline. Preserve earlier cost, transfer and account windows separately. BM-0E-016 projected 629 complete 10 + 10 workloads with then-available shared CPU. No expanded application capacity follows. Consult [O](MASTER_PLAN.md#operations), [V](MASTER_PLAN.md#validation), VERIFY-009–011 and VERIFY-021–028.

| Planned review | Status | Additional measurements and gate |
|---|---|---|
| 4H | NOT_APPLICABLE for application speed | Document and archive consistency evidence only |
| 4I–4L, 4A–4G | NOT_RUN | Source/category frequency, completeness, gaps and calibration, CPU by accumulator, peak RSS, checkpoint and decode overhead, response sizes, Canvas time and memory. Compare legacy decoder counts |
| 5A–5I | NOT_RUN | Eligibility, matching overlap, censoring, interval stability, repeated patterns, independent calculation parity and cache reuse |
| 6A–6F | NOT_RUN | Authorized model latency, tokens, holds and costs separately from cached assembly. Measure PDF latency, size, redaction, print fidelity and zero paid navigation or export |
| 7A–7P | NOT_RUN | Per-task grouped holdouts, reference metrics, calibration, shift, graph validity, illegal-action tests, CPU time per draw, inference bytes, seed recovery, queue cost, optional transport comparison and feasibility decisions |
| 8A–8G | NOT_RUN | Cold, warm, incremental, concurrent, interrupted and restored 1/3/5/10 by environment, p95 when supported, 100 mandatory separately, 500 optimization, 1,000 stretch. Verify quotas, package and full UI targets, model failures and export restrictions |
| 9A–9F | NOT_RUN | Reproduction, approved smoke tests, actual judging operations, expiration, rebuild, storage recovery and continuing-resource comparison |

For every applicable row record R42 §8 fields and O controls with independent real workloads, dates, versions, permitted scope and resource reconciliation. Retain failed or insufficient model results and regressions in both registers. Only create measured BM entries with actual evidence. No new benchmark identifiers have been assigned.

### Review measurement additions · all NOT_RUN

- 4H and 4I record A3 build-specific health separately from completion and publish T5 counts, intervals, five-player synchrony, cast and landing coverage, rights and per-task bounds. The historical 19 and 9 candidates are separate inventory facts.
- 4I through 4G in W order record O1 paired local and real permitted hosted checks independently at each feature. Do not promote the historical window measurement to complete replay. Recheck inference and actual simulation budgets when available.
- 5H record strict overlap, cluster counts, unmatched strata, wider-tier validation and failures. 7A–7P and 8G record parent, subgroup, adaptation, encounter and terminal verdicts separately.
- 6E, 6F and 8C compare HTML and lightweight PDF packaging, cold and warm latency, CPU, memory, transfer, temporary storage, permission denials and absence of generation.
- 8D.C1 record six evidence classes, task accuracy, time to a first supported finding, unsuccessful attempts and limitations. 8F and 9C–9E record clean-device tests and workstation independence separately from protected development checks.

All measures require scoped evidence under [C18–C26](MASTER_PLAN.md#review). No user recruitment or production checks occurred.

## Method

Use local process CPU seconds separately from elapsed time. Preview billing requires provider observations. Report medians and nearest-rank p95 for sufficiently large samples. Omitted fields are unmeasured unless explicitly inapplicable. Planning estimates stay in the plan.

## Measurements

BM-0A-001 through BM-0E-009 record Phase 0 local evidence. The [capacity matrix](docs/capacity.md), [resource report](docs/resources.md) and [checkpoint report](docs/phase-0.md) describe scope and limitations. Protected Vercel results start at BM-0D-002. See the [hosted measurements](docs/hosted.md) and [evidence checksums](docs/hosted.json) for BM-0E-010 through BM-0E-014. BM-0E-015 and BM-0E-016 contain the owner dashboard baseline and [final account reconciliation](docs/account-capacity.md).

## Review log

0A opened.

### BM-0A-001 — 0A MEASURED_LOCAL

2026-12-12T17:32:36-08:00 · Phase 0 build 0A · Windows x64, i7-13700H (20 logical processors), CPython 3.12.8, PostgreSQL 17.12. ADR-001, ADR-002, ADR-004, ADR-022, ADR-027, VERIFY-001, VERIFY-020. Run scripts.local check, scripts.startup, pytest and npm run build per README.

One cold process startup with running database, no match or source cache. Proxy health and HTML ready in 2.179522 s, 399 response body bytes. API tree CPU 1.46875 s and Vite 0.609375 s, summed process peak working sets 91,066,368 and 123,465,728 bytes respectively. No external downloads during this probe. Database traffic and growth unmeasured. 27 runtime pins, 35 resolved development packages including runtime, 104 npm lock entries including optional platforms, 54 packages installed. Frontend output 223,274 bytes. PASS for startup and measurement.

HANDOFF-0A-001 · Existing compatible SDK retained. No global installs. Actual preview still outstanding. Initial baseline. Exclude the first launcher-only sample. No percentiles from one run.

### BM-0B-001 — 0B MEASURED_LOCAL

2026-12-12T17:37:10-08:00 · Phase 0 build 0B · Windows x64, i7-13700H (20 logical processors), CPython 3.12.8, PostgreSQL 17.12. ADR-006, ADR-007, ADR-016, VERIFY-003, VERIFY-004. Run -m benchmarks.acquisition and -m benchmarks.resume.

Real GRID af2355877299e99b27e247951415e6fb5a40fc82. One empty-cache index, 6 requests, 1,508,661 bytes, 2.530819 s wall, 1.484375 s CPU, 78,905,344 bytes peak sampled RSS. No events acquired during initialization. Warm refresh 1.598936 s wall and 1.421875 s CPU, four metadata hits and a conditional request. Four teams, one match each, four distinct series plus supplements. After correcting the decoder, 8 cold downloads with integrity validation, 6,910,106 body bytes in 6.571482 s (1.05 MB/s), 6.75 s CPU, 121,921,536 bytes peak, 2 discarded prior partials. Warm 8/8 hits, zero requests, 0.021918 s wall, 0.0625 s CPU, 79,622,144 bytes peak. One real interrupted Cloud9 transfer resumed after 65,536 bytes and received 1,267,001 remaining bytes in 1.387393 s, 1.078125 s CPU. No database calls or hosted bundle involved. PASS for selective discovery and integrity.

HANDOFF-0B-001 · Coverage describes manifest presence and valid completed maps. Unobserved fields remain unknown. First acquisition baseline, one sample per mode. Controlled corruption, capacity and validator changes use test fixtures.

### BM-0C-001 — 0C MEASURED_LOCAL

2026-12-12T18:09:53-08:00 · Phase 0 build 0C · Windows x64, i7-13700H (20 logical processors), CPython 3.12.8, PostgreSQL 17.12. ADR-003, ADR-008, ADR-020, VERIFY-003, VERIFY-004. Run -m benchmarks.correctness and npm.cmd --prefix frontend run e2e.

GRID af2355877299e99b27e247951415e6fb5a40fc82. One Cloud9 series with verified compressed files, no analytical cache. No download or DB work. Shared processing for results, players, economy, utility, positions and kills took 3.065660 s wall, 2.812500 s CPU, peak sampled RSS 118,747,136 bytes. Six independent passes took 11.433484 s wall, 10.312500 s CPU in total. The full-object decoder used 6.921875 s CPU. Exact equality passed. Recovery from a 407,628-byte checkpoint after 2606 lines used 2.25 CPU s and 2.517959 wall s, including 0.203125 CPU s for repeated decompression. Restored output equal. See private benchmarks/correctness.json on D:. PASS for parity and recovery.

HANDOFF-0C-001 · The snapshot's two single-map series are invalid. Tested rejection on a real invalid series and positive isolation on a verified single map of a multi-map series. No claim of eligible standalone single-map coverage. Single comparison on a busy workstation. Later capacity runs measure variability.

### BM-0D-001 — 0D MEASURED_LOCAL

2026-12-12T18:19:51-08:00 · Phase 0 build 0D · Windows x64, i7-13700H (20 logical processors), CPython 3.12.8, PostgreSQL 17.12. ADR-011, ADR-012, ADR-014, ADR-018, ADR-023, ISSUE-001, VERIFY-009, VERIFY-011. Run -m benchmarks.runtime, -m scripts.package and npm.cmd --prefix frontend run e2e.

Reference release fa192307 (13,905,920-byte DuckDB), live version response 361 bytes. Four simultaneous same-key submissions, one job. Initial new-connection median 1.402183 s. Retest with local pooling median 0.074914 s, max 0.247980 s. Completion observed after 2.275113 s. Step compute wall 1.316878 s and 0.000012 s, process CPU 1.218750 s and below clock resolution. Full harness 2.641179 s wall, 1.5 s CPU, 89,845,760 peak sampled bytes. DB size delta 0 bytes on repeat, 32,768 on first run. JSON sample 40,035 and result 1,473 bytes, logical sizes only. Database wire egress unmeasured. Twenty local authenticated unchanged polls median/p95 4.945/6.399 ms, 54 bytes each and 0.109375 s aggregate process CPU. Twenty series windows 5.073/5.701 ms, 600 bytes each and 0.09375 s aggregate CPU. Local ZIP 30,661 bytes, 21 inputs, 94,271 unpacked. 24 Linux wheel contents 38,492,863 bytes. ESTIMATED function inputs plus libraries 38,511,948 bytes. Actual built runtime NOT_RUN.

HANDOFF-0D-001 · VCT reports series times and round order only. No actual preview, Supabase Cron execution, hosted telemetry, bundle or billing observation. One retry run required 74.91 s to observe completion before local due-time correction. No hosted comparison.

### BM-0E-001 — 0E MEASURED_LOCAL

2026-12-12T18:40:09-08:00 · Phase 0 build 0E · Windows x64, i7-13700H (20 logical processors), CPython 3.12.8, PostgreSQL 17.12. ADR-008, ADR-013, ADR-014, ADR-016, ADR-028, ISSUE-001, ISSUE-002, VERIFY-009, VERIFY-010, VERIFY-011. Run the README sequence through -m benchmarks.capacity --resume --repeats 6, -m benchmarks.report, -m benchmarks.resources and -m scripts.artifacts.

GRID af2355877299e99b27e247951415e6fb5a40fc82, slice-2. Results, players, economy, utility, positions and kills with independent team aggregation. No network requests or DB traffic in timed analytical passes. Cold has verified compressed files and zero analytical hits. Warm uses verified summary artifacts. Baseline requires mean CPU ≤100.80 s, step wall time below 60 s and peak RSS below 1 GB locally. All seven complete rows pass. No hosted measurement. Six runs do not support p95. The [matrix](docs/capacity.md) and [raw aggregate values](docs/capacity.json) include every cold observation. Monthly figures are PROJECTED with 10,080 seconds available. See [transfers and projections](docs/resources.md) for other resources.

Two simultaneous access codes on one cold Cloud9 series, 1.1204 wall s and 1.15625 CPU s, 147,427,328 bytes RSS. One extraction and one hit. All 60 subsequent local ASGI requests hit cache. Twenty each, median/p95 in ms and maximum response bytes. Snapshot 83.998/91.115 and 17,203. Replay ±10 s 81.027/89.690 and 25,293. Match 81.700/84.803 and 2,845. Peak sampled RSS 151,990,272 bytes for those requests. One Edge heap reading after replay was 8,299,532 used JS bytes. See BM-0C-001 for repeated decompression and BM-0D-001 for reference polling.

The first transfer block shared the cache with a separate process. Its byte and elapsed counters cover that harness only. Four network batches used 33.41–70.97 KiB/s, the slowest batch elapsed 210.249278 s. The second block verified 136 file accesses including nested repeats and transferred zero bytes. Local input ZIP retest 32,570 bytes, 106,024 bytes unpacked in 21 files. Linux wheel contents plus Python source ESTIMATED at 38,515,241 bytes. Actual preview bundle, provider CPU, egress and quotas NOT_RUN. Startup retest 2.208987 s via proxy. 26 runtime pins and 105 npm lock entries.

### BM-0E-002 — 0E MEASURED_LOCAL

2026-12-12 PT. BM-0E-001 environment, source, six modules, thresholds, issues and decisions apply. Cloud9 / Sentinels, requested 1 each, actual 1 + 1 over 2 distinct series. Six cold and six warm runs, one incremental sample. Cold mean CPU 2.3359 s, median CPU 2.3359 s and median wall 2.3816 s. Peak RSS 142,139,392 bytes, longest step 1.541 s. Warm median CPU 15.63 ms and wall 17.10 ms, 100% hits. Reused 0 and processed 2 in 2.273 s, 2.250 s CPU. Filter 0.0031 ms. PROJECTED CPU seconds for 100, 500 and 1,000 jobs are 233.594, 1167.969, 2335.938 respectively, giving 4315 CPU-only analyses. PASS for local limits.

### BM-0E-003 — 0E MEASURED_LOCAL

2026-12-12 PT. BM-0E-001 environment, source, six modules, thresholds, issues and decisions apply. Cloud9 / Sentinels, requested 3 each, actual 3 + 3 over 5 distinct series. Six cold and six warm runs, one incremental sample. Cold mean CPU 5.9375 s, median CPU 4.2031 s and median wall 4.2415 s. Peak RSS 139,911,168 bytes, longest step 5.330 s. Warm median CPU 23.44 ms and wall 27.11 ms, 100% hits. Reused 2 and processed 3 in 2.112 s, 2.047 s CPU. Filter 0.0059 ms. PROJECTED CPU seconds for 100, 500 and 1,000 jobs are 593.75, 2968.75, 5937.5 respectively, giving 1697 CPU-only analyses. PASS for local limits.

### BM-0E-004 — 0E MEASURED_LOCAL

2026-12-12 PT. BM-0E-001 environment, source, six modules, thresholds, issues and decisions apply. Cloud9 / Sentinels, requested 5 each, actual 5 + 5 over 9 distinct series. Six cold and six warm runs, one incremental sample. Cold mean CPU 7.0000 s, median CPU 6.8750 s and median wall 7.0492 s. Peak RSS 140,259,328 bytes, longest step 1.560 s. Warm median CPU 39.06 ms and wall 46.57 ms, 100% hits. Reused 5 and processed 4 in 2.518 s, 2.484 s CPU. Filter 0.0101 ms. PROJECTED CPU seconds for 100, 500 and 1,000 jobs are 700, 3500, 7000 respectively, giving 1440 CPU-only analyses. PASS for local limits.

### BM-0E-005 — 0E MEASURED_LOCAL

2026-12-12 PT. BM-0E-001 environment, source, six modules, thresholds, issues and decisions apply. Cloud9 / Sentinels, requested 10 each, actual 10 + 10 over 18 distinct series. Six cold and six warm runs, one incremental sample. Cold mean CPU 15.9401 s, median CPU 11.7813 s and median wall 11.9339 s. Peak RSS 140,054,528 bytes, longest step 4.031 s. Warm median CPU 62.50 ms and wall 65.33 ms, 100% hits. Reused 9 and processed 9 in 5.011 s, 4.859 s CPU. Filter 0.0213 ms. PROJECTED CPU seconds for 100, 500 and 1,000 jobs are 1594.01, 7970.052, 15940.104 respectively, giving 632 CPU-only analyses. PASS for local limits.

### BM-0E-006 — 0E MEASURED_LOCAL

2026-12-12 PT. BM-0E-001 environment, source, six modules, thresholds, issues and decisions apply. Cloud9 GC / SEN Otters, requested 1 each, actual 1 + 1 over 2 distinct series. Six cold and six warm runs, one incremental sample. Cold mean CPU 1.7266 s, median CPU 1.6875 s and median wall 1.6956 s. Peak RSS 140,623,872 bytes, longest step 0.946 s. Warm median CPU 15.63 ms and wall 15.24 ms, 100% hits. Reused 0 and processed 2 in 1.732 s, 1.656 s CPU. Filter 0.0029 ms. PROJECTED CPU seconds for 100, 500 and 1,000 jobs are 172.656, 863.281, 1726.562 respectively, giving 5838 CPU-only analyses. PASS for local limits.

### BM-0E-007 — 0E MEASURED_LOCAL

2026-12-12 PT. BM-0E-001 environment, source, six modules, thresholds, issues and decisions apply. Cloud9 GC / SEN Otters, requested 3 each, actual 3 + 3 over 5 distinct series. Six cold and six warm runs, one incremental sample. Cold mean CPU 3.5911 s, median CPU 3.5625 s and median wall 3.6189 s. Peak RSS 138,498,048 bytes, longest step 0.984 s. Warm median CPU 15.63 ms and wall 25.35 ms, 100% hits. Reused 2 and processed 3 in 1.875 s, 1.844 s CPU. Filter 0.0039 ms. PROJECTED CPU seconds for 100, 500 and 1,000 jobs are 359.115, 1795.573, 3591.146 respectively, giving 2806 CPU-only analyses. PASS for local limits.

### BM-0E-008 — 0E MEASURED_LOCAL

2026-12-12 PT. BM-0E-001 environment, source, six modules, thresholds, issues and decisions apply. Cloud9 GC / SEN Otters, requested 5 each, actual 5 + 5 over 9 distinct series. Six cold and six warm runs, one incremental sample. Cold mean CPU 7.2083 s, median CPU 5.3516 s and median wall 5.3965 s. Peak RSS 138,981,376 bytes, longest step 2.979 s. Warm median CPU 39.06 ms and wall 41.27 ms, 100% hits. Reused 5 and processed 4 in 1.654 s, 1.641 s CPU. Filter 0.0051 ms. PROJECTED CPU seconds for 100, 500 and 1,000 jobs are 720.833, 3604.167, 7208.333 respectively, giving 1398 CPU-only analyses. PASS for local limits.

### BM-0E-009 — 0E MEASURED_LOCAL

2026-12-12 PT. BM-0E-001 environment, source, six modules, thresholds, issues and decisions apply. Cloud9 GC / SEN Otters, requested 10 each, actual 9 + 10 over 18 distinct series. Six cold and six warm runs, one incremental sample. Cold mean CPU 10.3802 s, median CPU 10.3203 s and median wall 10.4493 s. Peak RSS 139,423,744 bytes, longest step 0.990 s. Warm median CPU 62.50 ms and wall 63.51 ms, 100% hits. Reused 9 and processed 9 in 5.152 s, 5.125 s CPU. Filter 0.0072 ms. PROJECTED CPU seconds for 100, 500 and 1,000 jobs are 1038.021, 5190.104, 10380.208 respectively, giving 971 CPU-only analyses. Partial coverage. Excluded from complete workload acceptance.

HANDOFF-0E-001 · Six measurements per cache state and size per pair. Processing starts with verified compressed inputs. Database and network activity are measured separately. No real hosted usage or billable CPU data. Initial complete ten-per-team three-run mean 20.219 CPU s, six-run mean 15.940 CPU s. The observed change reflects sampling variability. No claim of a code speedup. Retain the slower runs for scheduling risk.

### BM-0D-002 — 0D MEASURED_PREVIEW

HANDOFF-0D-002 · 2026-12-12T21:15:37-08:00 · Preview dpl_3CZQKQdBBXhskNbN7yDeQN2wgcug, Vercel Python 3.12 sfo1, Supabase Free PostgreSQL 17.12 us-west-2. ADR-029, ISSUE-001, VERIFY-009 and VERIFY-011. Reproduce with [the runbook](docs/preview.md).

VCT Reference fa192307683d87af32d690b5a3e31724eb392dcd68393e9dd2f49de53273f442. Twelve historical series, 736 rounds, series windows, round summaries, one live 361-byte catalog version response per successful first step. Four identical submissions, one committed job. Database duration 2.18903 s. Two compute steps totaled 0.054380 process CPU seconds, 0.237065 elapsed seconds, peak sampled RSS 87,449,600 bytes. Job completion observed at 3.445536 s. Twenty unchanged authenticated polls median/p95 276.860/351.518 ms, 54 bytes. Twenty authenticated warm reference windows 272.987/311.857 ms. Median app process CPU 6.522 and 6.7645 ms respectively. Local comparison BM-0D-001. No paid billing counters inferred.

Median acknowledgment 2.481008 s on the first deployment, 1.406770 s with bounded pooling and reduced duplicate dispatch, 0.569926 s on the final west-coast function. Max 0.576292 s meets the 1 s target. Initial poll median/p95 1.576294/1.669689 s. Final package measured 2,200 regular files and 59,045,751 uncompressed bytes under the deployed task root with dependencies. No symlinks or restricted artifacts detected. Under 500 MB. Browser closed after 534 ms, zero requests during 12.144 s away, first return completed. Series pages and 43 ordered round records verified. Expired signature 401, duplicate nonce 409, other-owner window 404.

Cron recovered missed dispatch in 7.310123 s and an expired second claim in 56.785276 s including scheduler wait. Initial run 10.834086 and 55.813221 s. The expired-lease test saved a real initial checkpoint from the local harness using the Preview database. Preview resumed on attempt three without a new download. All ten test jobs completed and reused one result. 21/21 relay responses HTTP 200. Idle Cron execution made no new dispatch. Database size 11,155,123 bytes before initialization and 12,310,195 after the tests. Database growth includes extension and operational data. No GRID telemetry uploaded. PASS for 0D. Account usage tracked separately.

### BM-0E-010 — 0E MEASURED_PREVIEW

HANDOFF-0E-002 · 2026-12-12T21:27:16-08:00. Vercel Hobby, Python 3.12, sfo1, dpl_J8zwBiseGun1s21NZHoiN37TDvrL. Supabase Free PostgreSQL 17.12 in us-west-2. Workstation and interpreter as BM-0E-001. VCT Reference SHA-256 fa192307683d87af32d690b5a3e31724eb392dcd68393e9dd2f49de53273f442. See [runbook](docs/preview.md), [aggregates](docs/hosted.md), [source hashes and statistics](docs/hosted.json). Raw records retained on D:. REQ-DEPLOY-005, REQ-RESOURCE-002, REQ-RESOURCE-003 and REQ-RESOURCE-011. ADR-013, ADR-028, ADR-029, ADR-030. ISSUE-002.

Twenty signed requests covering 12 scopes each from 2026-12-13T05:17:50.192576+00:00 through 2026-12-13T05:17:59.327832+00:00. All 240 matched local output digests and counts. Client median/p95 302.920/445.537 ms. Handler 224.303/231.979 ms. Process CPU median/p95 10.713/13.031 ms and sum 218.700 ms. Peak sampled RSS 82,161,664 bytes. Response bodies 56,881 bytes. Owned database connection TCP receive counter 1,373,890 bytes across measured reads. Logical JSON 1,365,100 bytes. Database 12,310,195 to 12,342,963 bytes. Private tables including indexes 581,632 bytes at matrix end. Deployed function 2,200 files and 59,048,157 unpacked bytes under its task root. No restricted artifacts. Scenarios for 100, 500 and 1,000 matrix requests use 1.0935, 5.4675 and 10.935 process CPU seconds and about 6.87, 34.35 and 68.69 MB query traffic at measured rates. Process and connection counters cannot establish billed usage or remaining capacity.

Retest of BM-0D-002 on this build. Four concurrent submissions returned one job, median 646.897 ms and max 711.606 ms. Completion observed at 3.430657 s. Twenty unchanged polls median/p95 266.629/360.946 ms. Twenty reference windows 257.151/354.960 ms. Browser closed after 984 ms, zero requests for 12.089 s, database completion in 1.771776 s and first return completed. Missed dispatch recovered in 19.027353 s. Expired lease recovered in 52.578492 s after staging the first step locally against the Preview database. Stale write denied. Cumulative snapshot across Preview builds after retest showed 14/14 jobs completed, one shared result, 29/29 relay responses HTTP 200, 19/19 successful Cron runs and zero unconsumed tickets. Database 12,392,115 bytes at snapshot. Vercel runtime logs for this deployment showed six informational records and no error records in the measured window. No AI requests.

BM-0E-011 through BM-0E-014 use this same deployment, source, benchmark interval and set of runs. Each N uses 20 local and 20 hosted observations per mode. They cover in-memory round outcomes, reported loadouts, team aggregation and serialization. Cold and incremental execution read new series. Warm reuses all extracted series. Processing-only CPU projections exclude the shared invocation, database and provider overhead. Each comparison passed. Retain BM-0E-002 through BM-0E-009 for complete local GRID processing costs. The permitted VCT data had no eligible Cloud9 GC or SEN Otters samples.

### BM-0E-011 — 0E MEASURED_PREVIEW

HANDOFF-0E-002 · BM-0E-010 conditions and limitations. Cloud9 and Sentinels, 1 per team, 2 distinct series, 85 team-rounds. Local and hosted cold median 0.1657/0.1247 ms, hosted p95 0.1697 ms and mean CPU 0.1291 ms. Hosted warm median 0.0077 ms. Incremental median 0.0640 ms with 2 new series. Cold processing in 100, 500 and 1,000 requests projects to 0.01291, 0.06456 and 0.12912 CPU seconds respectively. PASS for paired output and reuse. ISSUE-002 still applies.

### BM-0E-012 — 0E MEASURED_PREVIEW

HANDOFF-0E-002 · BM-0E-010 conditions and limitations. Cloud9 and Sentinels, 3 per team, 6 distinct series, 284 team-rounds. Local and hosted cold median 0.3565/0.2132 ms, hosted p95 0.4093 ms and mean CPU 0.2415 ms. Hosted warm median 0.0104 ms. Incremental median 0.1471 ms with 4 new series. Cold processing in 100, 500 and 1,000 requests projects to 0.02415, 0.12077 and 0.24153 CPU seconds respectively. PASS for paired output and reuse. ISSUE-002 still applies.

### BM-0E-013 — 0E MEASURED_PREVIEW

HANDOFF-0E-002 · BM-0E-010 conditions and limitations. Cloud9 and Sentinels, 5 per team, 10 distinct series, 500 team-rounds. Local and hosted cold median 0.7533/0.5676 ms, hosted p95 0.7236 ms and mean CPU 0.5385 ms. Hosted warm median 0.0249 ms. Incremental median 0.1736 ms with 4 new series. Cold processing in 100, 500 and 1,000 requests projects to 0.05385, 0.26926 and 0.53853 CPU seconds respectively. PASS for paired output and reuse. ISSUE-002 still applies.

### BM-0E-014 — 0E MEASURED_PREVIEW

HANDOFF-0E-002 · BM-0E-010 conditions and limitations. Cloud9 and Sentinels, 10 per team, 19 distinct series, 1072 team-rounds. Local and hosted cold median 1.4370/0.7208 ms, hosted p95 1.1882 ms and mean CPU 0.8164 ms. Hosted warm median 0.0262 ms. Incremental median 0.3627 ms with 9 new series. Cold processing in 100, 500 and 1,000 requests projects to 0.08164, 0.40821 and 0.81642 CPU seconds respectively. PASS for paired output and reuse. ISSUE-002 still applies.

### BM-0E-015 — 0E Owner dashboard snapshot

HANDOFF-0E-003 · 2026-12-12T21:37:18-08:00. Actual account readings supplied by the owner on December 12, 2026 Pacific time. [Snapshot](docs/dashboard.json). ADR-030, ADR-031. REQ-RESOURCE-002 and REQ-RESOURCE-011. Supersedes the missing account evidence in ISSUE-002. No free-plan quota exceeded on either dashboard. Decimal KB, MB and GB. A dash means no ceiling was supplied.

**Vercel Hobby, Last 30 Days, all projects.** Rolling period reported on December 12. Exact cutoff time unspecified.

| Resource | Used | Allowance |
|---|---:|---:|
| Fluid Active CPU | 41 s | 4 h |
| Fluid provisioned memory | 0.11 GB-hours | 360 GB-hours |
| Function invocations | 374 | 1,000,000 |
| Fast data transfer | 1.49 MB | 100 GB |
| Fast origin transfer | 334.53 KB | 10 GB |
| CDN requests | 406 | 1,000,000 |
| Throttled requests | 0 | — |
| Non-Fluid function duration | 0 GB-hours | 100 GB-hours |
| Build time | 2 min | 100 h |
| Build CPU minutes | 12 min | — |
| Deployment storage | 1.44 MB | 10 GB |
| Functions storage | 0 GB | 10 GB |

**Supabase Free, Ning organization, all projects.** December 10, 2026 to January 10, 2027. Database ceilings apply per project.

| Resource | Used | Allowance |
|---|---:|---:|
| Valorant project database | 26.54 MB | 500 MB |
| Other project database, separate allowance | 37.37 MB | 500 MB |
| Organization egress | Approximately 0 GB | 5 GB |
| Cached egress | Approximately 0 GB | 5 GB |
| Storage | 0.001 GB | 1 GB |
| Edge Function invocations | 308 | 500,000 |
| Log ingestion | 0.002 GB | 1 GB |
| Log query | 0.021 GB | 100 GB |
| Monthly active users | 0 | 50,000 |
| Realtime concurrent peak connections | 0 | 200 |
| Realtime messages | 0 | 2,000,000 |

Use the dashboard database size for the 473.46 MB remaining quota. SQL database size describes the connected database at a different measurement scope. Egress is rounded. Connection traffic in BM-0E-010 remains measured. The 41 CPU seconds cover all projects. The rolling Vercel period cannot isolate the Preview deployment cost.

### BM-0E-016 — 0E MEASURED_PREVIEW and capacity reconciliation

HANDOFF-0E-003 · 2026-12-12T21:37:18-08:00. REQ-RESOURCE-002, REQ-RESOURCE-003, REQ-RESOURCE-011, REQ-DATA-069 and REQ-DATA-070. ADR-013, ADR-028, ADR-030 and ADR-031. Same source, runtime, protected build and request mix as BM-0E-010 for the worker observation. The explicitly loaded read-only benchmarks.preview_usage run verified the original runtime trace checksum and queried the exact completed job. [Worker record](docs/worker.json) collected 2026-12-13T05:32:08.186637+00:00. Two worker steps measured 0.036223 process CPU s, 0.199864 elapsed s, 0.199845 s max step and peak sampled RSS 88,227,840 bytes. Job lifetime 2.371399 s. One 361-byte provider response. Stored job, usage and result rows measured 264, 157 and 912 bytes. JSON input and output were 40,035 and 1,473 bytes. No per-job provider Active CPU is inferred.

14,400 s minus 41 s shared use minus the full 4,320 s reserve gives 10,039 s. For 100, 500 and 1,000 uncached analyses, the average ceilings are 100.390, 20.078 and 10.039 s. Remaining 359.89 GB-hours, 999,626 function calls, 99.99851 GB data and 9.99966547 GB origin transfer. Remaining 499,692 relay invocations. Normal protection band. Keep the 70%, 85% and 95% thresholds. Database warning, eviction and pause thresholds remain 300, 350 and 400 MB.

**Local GRID projections** use the eight original unrounded CPU means. Costs are seconds at each target. Each row is independent. New ceilings reflect the shared dashboard usage. Original full-budget projections remain in BM-0E-002 through BM-0E-009.

| Local evidence | Actual matches | 100 | 500 | 1,000 | CPU ceiling | Coverage |
|---|---:|---:|---:|---:|---:|---|
| BM-0E-002 | 1 + 1 | 233.594 | 1,167.969 | 2,335.938 | 4,297 | Complete |
| BM-0E-003 | 3 + 3 | 593.750 | 2,968.750 | 5,937.500 | 1,690 | Complete |
| BM-0E-004 | 5 + 5 | 700.000 | 3,500.000 | 7,000.000 | 1,434 | Complete |
| BM-0E-005 | 10 + 10 | 1,594.010 | 7,970.052 | 15,940.104 | 629 | Complete |
| BM-0E-006 | 1 + 1 | 172.656 | 863.281 | 1,726.562 | 5,814 | Complete |
| BM-0E-007 | 3 + 3 | 359.115 | 1,795.573 | 3,591.146 | 2,795 | Complete |
| BM-0E-008 | 5 + 5 | 720.833 | 3,604.167 | 7,208.333 | 1,392 | Complete |
| BM-0E-009 | 9 + 10 | 1,038.021 | 5,190.104 | 10,380.208 | 967 | Partial |

**Hosted VCT support projections** combine the two-step job, measured read requests and one paired comparison. At 100, 500 and 1,000 units the model projects 31.293, 156.465 and 312.931 process CPU seconds within the operational reserve. At 1,000 it uses 6.393 GB-hours, 46,000 estimated function calls, 2,000 relays, 70.968 MB logical reference reads, 68.695 MB comparison query TCP payload, 15.924 MB measured-body projections and 1.333 MB retained rows. These counts exclude unmeasured platform overhead. See [assumptions](docs/account-capacity.md) and [all scenarios](docs/account-capacity.json). Reproduce offline with benchmarks.account_capacity.

PASS for mandatory 100 and optimization 500 on all seven complete local workloads. Six also fit 1,000. The complete 10 + 10 exceeds the stretch budget by 5,901.104 s. Do not certify the partial sample. All modeled hosted checks passed. ISSUE-002 resolved. Verify the full application again at the planned review.

Updated 4.0–4.2 approved at Phase 1 entry. REQ-UI-015 through REQ-UI-020 and E2E-36 through E2E-40 apply progressively. Preserve Phase 0 measurements and verify Phase 1 display contracts with each service.

### BM-1A-001 — 1A MEASURED_LOCAL

HANDOFF-1A-001 · 1A COMPLETED · REQ-DATA-026, REQ-DATA-033, REQ-AI-009, REQ-UI-008, REQ-UI-019, REQ-UI-020. ADR-032, BM-1A-001. Blockers none. 2026-12-12T23:14:48-08:00. Windows, PyCharm 3.12.8, same workstation as BM-0E-001. Run python -m benchmarks.phase1 1A. Single process sample including service initialization. Peak working set is process-wide. No percentile or provider billing inferred. Local measures below supplement the preserved Phase 0 baselines.

- Live af23558772 revalidation, 1 HTTP request, 6 metadata hits, 0 event bytes. 857 series, 817 with eligible maps, 856 supplements, 165 series with different historical names and 30 roster rows in the requested sample.
- 1.73438 process CPU s, 2.13979 elapsed s, 101,785,600 peak bytes. Aggregate capture 2026-12-13T07:12:55.089307+00:00 on D:/ValorantIntelligenceData/benchmarks/phase1.jsonl.
- PASS. 48 pytest, Ruff, Vitest, build and 2 Edge scenarios. Added, removed, replaced, duplicate, missing-map, rename, partial refresh and UI data checks passed. Seven ambiguous event-stage pairs retain all candidate IDs. Directory coverage is independent of stream verification.

### BM-1B-001 — 1B MEASURED_LOCAL

HANDOFF-1B-001 · 1B COMPLETED · REQ-DATA-027, REQ-DATA-039, REQ-DATA-040, REQ-DATA-041, REQ-DATA-042, REQ-RESOURCE-007, REQ-SEC-015, REQ-DATA-071, REQ-UI-019, REQ-UI-020. ADR-033, BM-1B-001. Blockers none. 2026-12-12T23:22:41-08:00. Windows, PyCharm 3.12.8, same workstation as BM-0E-001. Run python -m benchmarks.phase1 1B. Single process sample including service initialization. Peak working set is process-wide. No percentile or provider billing inferred. Local measures below supplement the preserved Phase 0 baselines.

- Live Valorant-API 13.11.00.6022148, 3,878,134 bytes, 27 maps, 31 agents, 21 weapons and 3 gear entries. Pinned VCT fa192307, 50 final series queried, 40 player-map rows and 86 rounds on the first.
- 22.0 process CPU s, 25.79654 elapsed s, 171,220,992 peak bytes. Aggregate capture 2026-12-13T07:19:12.239265+00:00 on D:/ValorantIntelligenceData/benchmarks/phase1.jsonl.
- PASS. 58 pytest, Ruff, Vitest, build, 2 Edge scenarios. Contract tests cover GRID and Cito success, pagination, credentials, 429, timeout, schema drift, quota, typed exports, patch mismatch and partial labels. VERIFY-002, VERIFY-005, VERIFY-006 and VERIFY-007 remain pending for live ordinary accounts, Loopfeed, exact quotas, historical patch prices and external export availability. Contract checks satisfy the unconfigured-provider path in 4.1 §6.1. No live GRID OA, Cito or export access claimed.

### BM-1C-001 — 1C MEASURED_LOCAL

HANDOFF-1C-001 · 1C COMPLETED · REQ-DATA-028, REQ-DATA-043, REQ-DATA-044, REQ-UI-019, REQ-UI-020. ADR-034, BM-1C-001. Blockers none. 2026-12-12T23:25:58-08:00. Windows, PyCharm 3.12.8, same workstation as BM-0E-001. Run python -m benchmarks.phase1 1C. Single process sample including service initialization. Peak working set is process-wide. No percentile or provider billing inferred. Local measures below supplement the preserved Phase 0 baselines.

- GRID af23558772 and VCT fa192307 returned 48 exact-time and team candidates. Evaluated 5, linked 5, unresolved conflicts 0 after normalization. First run excluded 5 equivalent patch labels.
- 3.0625 process CPU s, 3.39797 elapsed s, 185,880,576 peak bytes. Aggregate capture 2026-12-13T07:25:17.112025+00:00 on D:/ValorantIntelligenceData/benchmarks/phase1.jsonl.
- PASS. 62 pytest then 6 focused tests including two additions. Ruff passed. Tested reversed teams, duplicates, ambiguous matches, roster loss, score conflicts, UTC, patch formats, repeated persistence and restricted service projection. Roster overlap and identical map order are conservative gates. Untested pairs are not counted as verified. No new view.

### BM-1D-001 — 1D MEASURED_LOCAL

HANDOFF-1D-001 · 1D COMPLETED · REQ-CACHE-003, REQ-CACHE-001, REQ-CACHE-005, REQ-DATA-036, REQ-DATA-037, REQ-CACHE-006, REQ-CACHE-007, REQ-UI-019, REQ-UI-020. ADR-035, BM-1D-001. Blockers none. 2026-12-12T23:29:24-08:00. Windows, PyCharm 3.12.8, same workstation as BM-0E-001. Run python -m benchmarks.phase1 1D. Single process sample including service initialization. Peak working set is process-wide. No percentile or provider billing inferred. Local measures below supplement the preserved Phase 0 baselines.

- GRID af23558772. Cold 3 streams, expansion to 5 reused 3 and opened 2, repeat opened 0. Compressed 44,298,797 bytes, processed 5,391,114 and temporary 0 at measurement. Shared VCT cache reused all 12.
- 7.23438 process CPU s, 8.29244 elapsed s, 182,714,368 peak bytes. Aggregate capture 2026-12-13T07:27:44.469722+00:00 on D:/ValorantIntelligenceData/benchmarks/phase1.jsonl.
- PASS. 66 pytest, Ruff, Vitest, build and 2 Edge scenarios. Concurrent readers, model-only changes, per-component upgrades, removed supplements, partial eviction, audience keys and real expansion. The real five-match pass used warm verified inputs. No hosted capacity estimate or radar model accuracy claim.

### BM-1E-001 — 1E MEASURED_LOCAL

HANDOFF-1E-001 · 1E COMPLETED · REQ-CACHE-004, REQ-CACHE-008, REQ-DATA-044, REQ-UI-019, REQ-UI-020. ADR-036, BM-1E-001. Blockers none. 2026-12-12T23:35:58-08:00. Windows, PyCharm 3.12.8, same workstation as BM-0E-001. Run python -m benchmarks.phase1 1E. Single process sample including service initialization. Peak working set is process-wide. No percentile or provider billing inferred. Local measures below supplement the preserved Phase 0 baselines.

- VCT fa192307. 12/12 summaries synchronized. Local first 7,170 body bytes, repeat comparison 2,951 and zero reuploads. MEASURED_PREVIEW on protected sfo1 via benchmarks.sync_preview deliver and verify. First 7,170 plus 2,951 verification bytes in 18.125 s. Separate reader verified all 12 after sender exit in 14.516 s and 4,503 response bytes. 1,876 stored payload bytes via SQL. Status 401 without session and unsigned transfer 403.
- 0.70312 process CPU s, 1.71529 elapsed s, 84,865,024 peak bytes. Aggregate capture 2026-12-13T07:31:27.175647+00:00 on D:/ValorantIntelligenceData/benchmarks/phase1.jsonl.
- PASS. 68 pytest, Ruff, Vitest, build, 2 Edge scenarios, package and artifact checks. Offline, lost response, reconnect, data mismatch, replay rejection, oversized and unknown fields, invalidation and independent processing labels. Body counts exclude TLS and headers. Only approved VCT series summaries transfer. No Starter transfer, production change or billing inference.

The protected 1F build verified the stored source, signed dispatch, access restrictions and replay on sfo1. In the final Edge run the page made zero requests during 12.074 s of closure. All 736 rounds were restored. The final separate sync verification used the pinned local VCT snapshot for expected values after a workstation pool timeout. It verified 12 results, 4,503 response bytes in 40.25 s including setup. Reproduce with benchmarks.hosted check, benchmarks.hosted browser and benchmarks.sync_preview verify. See [frozen captures](docs/phase-1.json).

### BM-1F-001 — 1F MEASURED_LOCAL

HANDOFF-1F-001 · 1F COMPLETED · REQ-FILTER-004, REQ-FILTER-006, REQ-DATA-045, REQ-FILTER-007, REQ-FILTER-008, REQ-FILTER-009, REQ-DATA-046, REQ-FILTER-010, REQ-FILTER-012, REQ-UTILITY-005, REQ-FILTER-014, REQ-UI-019, REQ-UI-020. ADR-037, BM-1F-001. Blockers none. 2026-12-12T23:51:54-08:00. Windows, PyCharm 3.12.8, same workstation as BM-0E-001. Run python -m benchmarks.phase1 1F. Single process sample including service initialization. Peak working set is process-wide. No percentile or provider billing inferred. Local measures below supplement the preserved Phase 0 baselines.

- GRID af23558772. Cloud9 GC 9/10 source exhausted, SEN Otters 10/10. First measured run 18 uncached candidates, 40.85938 CPU s, 47.49485 elapsed s, 260,608,000 peak bytes and zero download. Cached run below. Partial utility in 3 of the first 18 team entries. MEASURED_PREVIEW via benchmarks.scope_preview. Matched 2 teams and 2 modules on VCT fa192307. 11,840 response bytes, 1.422 s elapsed, 24.626 ms process CPU. Deployed task root 59,201,691 bytes. See [report](docs/phase-1-report.md) and [captures](docs/phase-1.json).
- 2.35938 process CPU s, 2.49103 elapsed s, 107,532,288 peak bytes. Aggregate capture 2026-12-13T07:46:59.831655+00:00 on D:/ValorantIntelligenceData/benchmarks/phase1.jsonl.
- PASS. 80 pytest, Ruff, one Vitest, build, local startup, 2 Edge scenarios, 27 package inputs, protected browser closure and replay, signed and cross-owner checks. Independent and shared selection, exact map, conflict, missing coverage, continuation, cancellation and service parity verified. VERIFY-002, VERIFY-005, VERIFY-006 and VERIFY-007 still require ordinary account or provider evidence. No verified current coverage claim. View-level E2E-36 through E2E-40 remain scheduled. No monthly billing extrapolation.

### BM-2A-001 — 2A MEASURED_LOCAL

HANDOFF-2A-001 · 2A COMPLETED · REQ-SEC-006, REQ-SEC-016, REQ-SEC-017, REQ-UI-015, REQ-UI-016, REQ-UI-017, REQ-UI-018, REQ-UI-019, REQ-UI-020. ADR-038, BM-2A-001. Blockers none. 2026-12-13T00:12:49-08:00. Windows, PyCharm Python 3.12.8, PostgreSQL 17.12. [Reproduction](docs/phase-2.md).

29 allowlisted files, 193,491 input bytes. Edge replay used 7,445,192 JS heap bytes on one real local run. Both palettes passed the 4.5 text threshold and matching login pixels after live switches at 360 and 1366 px.

PASS. 10 focused pytest, 2 Vitest, build, Ruff, artifacts, 7 Edge access checks and 2 existing history and worker checks. Revocation, expiry, retries, origins and login rotation passed. Corrected a browser-only event dependency in Vitest and stabilized an early screenshot comparison after fonts loaded. Local administrator initialized privately. Preview administration needs separate configuration.

### BM-2B-001 — 2B MEASURED_LOCAL

HANDOFF-2B-001 · 2B COMPLETED · REQ-CRED-001, REQ-SEC-007, REQ-CRED-005, REQ-CRED-008, REQ-CRED-009, REQ-CRED-010, REQ-SEC-015, REQ-CRED-011, REQ-DATA-071, REQ-SEC-018, REQ-UI-017, REQ-UI-019, REQ-UI-020. ADR-039, BM-2B-001. Blockers none. 2026-12-13T00:16:22-08:00. Windows, PyCharm Python 3.12.8, PostgreSQL 17.12. [Reproduction](docs/phase-2.md).

Live public Valorant-API 13.11.00.6022148 returned 361 bytes. 31 package inputs totaling 199,526 bytes. Three built files, zero source maps. Availability inspected in Dark and Light.

PASS. 22 pytest, Ruff, 2 Vitest, build, 7 Edge checks and artifact scan. Covered transport, redaction, browser storage, errors, URL, cache and database canaries and role boundaries. No ordinary GRID or Cito keys present. Only contract tests for those providers. VERIFY-002, VERIFY-006 and VERIFY-007 remain conditional.

### BM-2C-001 — 2C MEASURED_LOCAL

HANDOFF-2C-001 · 2C COMPLETED · REQ-JOB-009, REQ-DEPLOY-007, REQ-JOB-012, REQ-DATA-062, REQ-JOB-013, REQ-JOB-014, REQ-DATA-063, REQ-DATA-064, REQ-RESOURCE-010, REQ-DATA-065, REQ-DATA-066, REQ-FILTER-014, REQ-UI-019, REQ-UI-020. ADR-040, BM-2C-001. Blockers none. 2026-12-13T02:03:31-08:00. Windows, PyCharm Python 3.12.8, PostgreSQL 17.12. [Reproduction](docs/phase-2.md).

Real VCT 4 steps and 297 rounds, 0.092206 wall s, 0.015625 CPU s and 82,694,144 peak bytes. Local GRID 3 maps and 61 rounds, 6.780511 wall s, 5.734375 CPU s and 232,083,456 peak bytes. One sample each.

PASS. 9 focused pytest, Ruff, packaging and artifact checks. Concurrent duplicate keys, global and per-code limits, stale worker, cancellation, interruption, retry, partial module and display fields passed. Only eligible VCT data can run in Preview. Unavailable modules remain partial. The observation reducer provides evidence counts for later features.

### BM-2D-001 — 2D MEASURED_LOCAL

HANDOFF-2D-001 · 2D COMPLETED · REQ-SEC-008, REQ-DATA-064, REQ-JOB-015, REQ-JOB-016, REQ-SEC-013, REQ-DEPLOY-008, REQ-JOB-018, REQ-JOB-019, REQ-UI-019, REQ-UI-020. ADR-041, BM-2D-001. Blockers none. 2026-12-13T02:08:46-08:00. Windows, PyCharm Python 3.12.8, PostgreSQL 17.12. [Reproduction](docs/phase-2.md).

MEASURED_PREVIEW dpl_AwSvHTqrbmAnYXSe1Vug1L5UF9Tw, sfo1, 59,252,267 unpacked bytes. Cron recovered a missed signal in 44.610244 s and an expired lease in 53.497503 s. 736 rounds both times. Committed attempts 1 and 3 included a local first checkpoint and zero resumed download. Separate VCT scope acknowledged in 0.4658 s, observed after 7.2163 s, 297 rounds, 4 steps, 3,278 response bytes. Idle check showed zero tickets.

PASS. 8 focused local checks, 6 policy and queue retests, Ruff, 32 inputs and artifact checks. SQL stand-ins verified delay, duplicate signals, timeout and idle queue. Live checks rejected stale and repeated signatures and cross-owner reads. Restarted the stopped local cluster before repeat checks. Fixed an overlapping read policy in 013. No remaining security or performance warnings. Existing protected relay and separate production deployment preserved.

### BM-2E-001 — 2E MEASURED_LOCAL

HANDOFF-2E-001 · 2E COMPLETED · REQ-RESOURCE-004, REQ-RESOURCE-011, REQ-DATA-068, REQ-UI-019, REQ-UI-020. ADR-042, BM-2E-001. Blockers none. 2026-12-13T02:13:32-08:00. Windows, PyCharm Python 3.12.8, PostgreSQL 17.12. [Reproduction](docs/phase-2.md).

Local VCT 4 cached steps, 1,193 result bytes, 0.03125 process s for the probe. MEASURED_PREVIEW dpl_3M3DT31x498GTEVCR4gWEen9yPqZ, 297 rounds, 0.6676 s acknowledgment, 4 cached steps, 0.027337 worker CPU s, 0.874539 worker elapsed s, 83,021,824 peak bytes, 1,193 payload bytes and zero remaining holds.

PASS. 12 focused queue and reservation checks then 10 budget and account checks, 7 Edge checks, 2 Vitest, Ruff, build and 34 package inputs. Concurrent allocation, expiry, overrun, suspension, restoration, historical 41 s reconciliation, roles and thresholds passed. Current shared provider usage is unreported. The saved account reading is historical. Worker CPU may round to zero for short local steps. See VERIFY-010 for full workload and account review.

### BM-2F-001 — 2F MEASURED_LOCAL and MEASURED_PREVIEW

HANDOFF-2F-001 · 2F COMPLETED · REQ-SEC-009, REQ-DATA-065, REQ-SEC-014, REQ-DATA-067, REQ-UI-016, REQ-UI-018, REQ-UI-019, REQ-UI-020. ADR-043, BM-2F-001. Blockers none. 2026-12-13T02:27:56-08:00. Windows, PyCharm Python 3.12.8, PostgreSQL 17.12. [Reproduction](docs/phase-2.md).

Local startup 2.456 s. MEASURED_PREVIEW dpl_HX9FmG2Gkm2x7QV99NeDX6Wt6Mvz, sfo1. 59,284,189 unpacked bytes. Acknowledgment 0.6585 s, 4 steps and 297 rounds, unchanged feed 67 bytes. Two browser closures with zero requests, all 736 reference rounds restored. Cron recovery 53.252552 and 52.532477 s. All 12 synchronized summaries and both permitted team scopes reverified. See [captures](docs/phase-2.json) and [report](docs/phase-2-report.md).

PASS. 100 pytest in 65.49 s, Ruff, uv dependency check, 3 Vitest, build, startup, 13 Edge scenarios, 36 inputs, artifact checks and hosted regression. Verified cursor pagination, rollback, once-only popup claims across tabs, offline recovery, read history, keyboard focus and unchanged evidence in Dark and Light. A short-sample regression is covered by a one-of-three real source test. Two dependency deprecations remain. Current dashboard usage and optional authenticated data providers remain unverified. ADR-038 Preview configuration now uses a separate sensitive verifier. No warnings from final hosted security or performance checks.

### BM-2F-002 - 2F MEASURED_LOCAL

HANDOFF-2F-002 - 2F provider supplement - ADR-044, BM-2F-002. [Verification and permissions](docs/providers.md). 2026-12-13T10:18:52-08:00. PyCharm Python 3.12.8 on the existing workstation. [Aggregate observations](docs/providers.json). Real backend requests and public downloads, no hosting or billing benchmark. GRID and Cito 25 rows each. Three scheduled alignments and zero actual-time matches. Repeat response bytes 0 and 0. Official and fallback samples 4 each. GitHub 200 then 304. Chiro 440 rows each format. YouTube 10 candidates. One synthetic OpenAI result, 34 input and 12 output tokens, estimated USD 0.0000218. No replacement of preceding measurements.

### BM-3A-001 — 3A MEASURED_LOCAL

HANDOFF-3A-001 · 3A COMPLETED · ADR-045, BM-3A-001. Responsive application shell. Blockers none. 2026-12-13T10:44:53-08:00. Windows, PyCharm Python 3.12.8, PostgreSQL 17 and Edge. PASS. 14 Edge scenarios, 3 Vitest tests and TypeScript build passed. Replay heap 14,264,980 bytes. Dark and Light at 360 and 1366 px. Keyboard navigation, expiry and state retention passed. Vite ignored client directives in the icon library. Future analytical routes identify unavailable content. VERIFY-007 protected test outstanding.  Reproduce using [Phase 3 verification](docs/phase-3.md).

### BM-3B-001 — 3B MEASURED_LOCAL

HANDOFF-3B-001 · 3B COMPLETED · ADR-046, BM-3B-001. Independent samples and reproducible map filters. Blockers none. 2026-12-13T10:54:09-08:00. Windows, PyCharm Python 3.12.8, PostgreSQL 17 and Edge. PASS. 17 focused Python tests, Ruff, build, shell and Explorer Edge checks. Four completed GRID series from December 11–13. Real VCT 3/5 and 5/5. Keyboard continuation, 360 and 1366 px, both themes and invalid dates passed. Continuation availability was controlled for the keyboard test. Real bounds and continuation are tested separately. Source absence limits roster, event region, current agent roles and inventory evidence. Side filters select starting sides.  Reproduce using [Phase 3 verification](docs/phase-3.md).

### BM-3C-001 — 3C MEASURED_LOCAL

HANDOFF-3C-001 · 3C COMPLETED · ADR-047, BM-3C-001. Weighted coaching dashboard. Blockers none. 2026-12-13T10:58:24-08:00. Windows, PyCharm Python 3.12.8, PostgreSQL 17 and Edge. PASS. Two dashboard tests, Ruff, three Vitest tests, build and Edge comparison passed. 7.062 seconds including login. Unequal 3/5 and 5/5 samples. Verified two direct meetings, keyboard operation, 1366 and 360 px, both palettes and exact radar restoration. Reference snapshot lacks economy and players. GRID overtime side remains unknown. Filtered maps cannot substitute for a complete series.  Reproduce using [Phase 3 verification](docs/phase-3.md).

### BM-3D-001 — 3D MEASURED_LOCAL

HANDOFF-3D-001 · 3D COMPLETED · ADR-048, BM-3D-001. Independent coverage and job controls. Blockers none. 2026-12-13T11:04:38-08:00. Windows, PyCharm Python 3.12.8, PostgreSQL 17 and Edge. PASS. 23 Python checks, three Vitest tests, build, two activity and two manager Edge tests passed. Six real steps saved across unequal samples. Keyboard operations, 1366 and 360 px and both themes passed. Controlled pause states use real saved rows. Database tests exercise transitions. Cito counters exclude external traffic. Protected verification follows in the integrated build.  Reproduce using [Phase 3 verification](docs/phase-3.md).

### BM-3E-001 — 3E MEASURED_LOCAL and MEASURED_PREVIEW

HANDOFF-3E-001 · 3E COMPLETED · ADR-049, BM-3E-001. Independent VOD discovery, playback and integrated regression. Blockers none. 2026-12-13T11:33:14-08:00. PASS. 117 Python tests, Ruff, three Vitest tests, build, 20 local Edge scenarios and 20 protected appearance checks passed. Both themes, System, keyboard, restored jobs, absent data and video fallback passed.

- Local Windows, PyCharm Python 3.12.8, PostgreSQL 17 and Edge. Startup 1.895 s. API 1.453 CPU s and 113,102,848 peak bytes. Vite 0.672 CPU s and 135,458,816 peak bytes. Dist 792,874 bytes. Comparison 0.915 s. Replay heap 24,909,604 bytes. These individual runs do not replace earlier baselines.
- Protected Preview sfo1. The 7,399-byte dashboard response took 0.420 s with identical local and hosted team evidence. Unpacked function 59,359,356 bytes. Reserve 4,320 s. Cito authenticated and repeated from cache. 736 recorded rounds and four advanced steps survived page closure. 54 requests, no requests while closed and zero page errors.
- Local playback passed on an official upload. The 1 s seek advanced from 1.12 to 2.04 s. VERIFY-008 remains partial. No eligible live round or kill index. The short live seek passed. YouTube returned error 5 on a 60-second seek. Keep the external link and structured evidence available. The 104 s chapter is a controlled test only. See [capture hashes](docs/phase-3.json), [report](docs/phase-3-report.md) and [reproduction guide](docs/phase-3.md).

## Phase 4 operations

2026-12-13T15:47:14-08:00 · 4H IN_PROGRESS · Owner approved Revision 5.0, all nine amendments and Phase 4 only. 3E archive and approved review verified. Direct prerequisites 0E, 1F, 2F and 3A–3E accepted. Scope includes document compatibility, recovery and the release veto.

### BM-4H-001 · NOT_APPLICABLE for application speed

HANDOFF-4H-001 · 2026-12-13T15:53:42-08:00 · Local PyCharm SDK 3.12.8, CLI pytest. 26 passed, one unrelated deselected, 7.90 s, two dependency warnings. 210 restored members, 46 Preview inputs, five prior archives, three captures, 53 route declarations, 78 packages. No application, database or hosted workload. [Inspection record](docs/jetbrains-evidence/README.md).

### BM-4I-001 · MEASURED_LOCAL and MEASURED_PREVIEW · December 13, 2026

HANDOFF-4I-001 · [Scope, thresholds and resource scenarios](docs/phase-4-eligibility.md), [T5](docs/phase-4-feasibility.md), [digests](docs/phase-4-metrics.json). Six reads each. API median 10.545 / 394.76 ms, process CPU mean 7.8125 / 13.738 ms, 33,547 bytes, matching masks. Account usage unverified. Ten series inspected locally. Ruff clean. 139 Python tests and three Vitest tests passed. Two deprecation warnings. 23 local Edge tests passed. Ten targeted tests passed after adding the CPU guard. No historical comparison on this new endpoint.

2026-12-13T16:42:50-08:00 · 4A and 4J IN_PROGRESS. Dependencies verified. 4I ZIP b39ab08a81847bc8207cee44c1780b2c33ec892a04e5851eae9ba89e0f080b31. Preserve 4I budgets. Limit observation pages to 512 KiB, 100 events. Require independent holdouts and confirmed floors before overlays. Group compatible Preview checks.

### BM-4A-001 · MEASURED_LOCAL and MEASURED_PREVIEW · December 13, 2026

HANDOFF-4A-001 · 15 controls and 13 holdouts. Maximum normalized residual 1.67e-16. API median 10.17 / 426.38 ms. [Methods and limits](docs/phase-4-spatial.md). 147 Python, 3 Vitest and 25 Edge passed together. Ruff and build passed.

### BM-4J-001 · MEASURED_LOCAL and MEASURED_PREVIEW · December 13, 2026

HANDOFF-4J-001 · 115 full, 2,022 partial. Three reversals. Median 9.66 / 392.39 ms on matched round pages. [Methods and limits](docs/phase-4-spatial.md). 147 Python, 3 Vitest and 25 Edge passed together. Ruff and build passed.

2026-12-13T17:02:13-08:00 · 4B and 4K IN_PROGRESS. Prerequisites and recovery verified. Movement exposure and event ledgers. No unsupported calibration. Retain O1, 512 KiB windows and 4I budgets.

### BM-4B-001 · MEASURED_LOCAL and MEASURED_PREVIEW · December 13, 2026

HANDOFF-4B-001 · Haven 11,947 observations. 19,474-byte dense page. Keyboard pan and zoom 42–61 ms. Protected fallback median 452.69 / 422.01 ms. [Methods and limits](docs/phase-4-tracks.md). 153 Python and three Vitest passed. Edge 28/29 then all six affected and adjacent cases passed after selector repair. Build and Ruff passed.

### BM-4K-001 · MEASURED_LOCAL and MEASURED_PREVIEW · December 13, 2026

HANDOFF-4K-001 · 1,879 damage records, 1,848 positive target amounts, 43 plant completions. Protected fallback median 393.38 / 403.92 ms. [Methods and limits](docs/phase-4-tracks.md). 153 Python and three Vitest passed. Edge 28/29 then all six affected and adjacent cases passed after selector repair. Build and Ruff passed.

2026-12-13T17:20:22-08:00 · 4C and 4D IN_PROGRESS. Prerequisites and recovery verified. Ability and equipment projections. Retain field-specific uncertainty. Retain O1, 512 KiB windows and 4I budgets.

### BM-4C-001 · MEASURED_LOCAL and MEASURED_PREVIEW · 2026-12-13

HANDOFF-4C-001 · 2,192 casts matched. Protected denial median 398.604 ms. [Evidence](docs/phase-4-profiles.md). 156 Python, three Vitest and 31 Edge passed. Three targeted profile tests passed after grid changes. Build and Ruff passed.

### BM-4D-001 · MEASURED_LOCAL and MEASURED_PREVIEW · 2026-12-13

HANDOFF-4D-001 · 29 points in 12 team-rounds, seven independently attributed uses. Protected median 372.513 ms. [Evidence](docs/phase-4-profiles.md). 156 Python, three Vitest and 31 Edge passed. Three targeted profile tests passed after grid changes. Build and Ruff passed.

2026-12-13T21:05:51-08:00 · 4L IN_PROGRESS. Prior checkpoint and dependencies verified. Use direct lifecycle links and withhold unsupported impact. Preserve O1 and 4I budgets.

### BM-4L-001 · MEASURED_LOCAL and MEASURED_PREVIEW · 2026-12-13

HANDOFF-4L-001 · 2,192 casts matched. 61/61 sampled casts had readiness data. Preview medians 369.344 and 367.486 ms for unavailable layers. [Evidence](docs/phase-4-lifecycle.md). 18 targeted Python and four Edge passes. Rechecked lifecycle unit/API and expanded Edge fixture. Build and Ruff passed.

2026-12-13T21:15:08-08:00 · 4E IN_PROGRESS. Prior checkpoint and dependencies verified. Bounded historical replay and hosted availability. Preserve O1 and 4I budgets.

### BM-4E-001 · MEASURED_LOCAL and MEASURED_PREVIEW · 2026-12-13

HANDOFF-4E-001 · Local 5,389 events, 61 rounds, 78 pages, 308,648-byte maximum. Protected VCT fallback 639 bytes and 421.093 ms median. No hosted full replay. [Evidence](docs/phase-4-replay.md). 161 Python and three Vitest passed. 35 of 36 Edge initially. After the status fix all three replay Edge and four targeted Python cases passed. Build and Ruff passed.

2026-12-13T21:59:54-08:00 · 4E resumed from verified archive 001. Owner authorized an on-device implementation subject to source permission. Original release veto retained pending measurement.

### BM-4E-002 · MEASURED_LOCAL and MEASURED_PREVIEW · 2026-12-13

HANDOFF-4E-002 · 61 rounds, 5,389 ten-lane events and 78 pages matched both targets. Protected indexing 4,998 ms. Peak body 283,031 bytes. No upload. [Evidence](docs/phase-4-device.md). 163 Python, three Vitest and 36 Edge passes across two batches. Both device traversals passed. TypeScript, Vite and Ruff passed.

2026-12-13T22:10:57-08:00 · 4F IN_PROGRESS. Prior checkpoint and dependencies verified. Kill inspection, bounded signed evidence and historical participant lanes. Preserve O1 and 4I budgets.

### BM-4F-001 · MEASURED_LOCAL and MEASURED_PREVIEW · 2026-12-13

HANDOFF-4F-001 · 440 historical kill anchors. Cached inspection p95 89 ms local and 77 ms in protected Preview. Six Edge regressions passed. [Evidence](docs/phase-4-moments.md). Eight Python checks passed, including 440 historical snapshots. Both full browser passes, focus, scope isolation, build and Ruff passed.

2026-12-13T22:19:19-08:00 · 4G IN_PROGRESS. Prior checkpoint and dependencies verified. Death evidence, five-second trade checks and comparable independent series. Preserve O1 and 4I budgets.

### BM-4G-001 · MEASURED_LOCAL and MEASURED_PREVIEW · 2026-12-13

HANDOFF-4G-001 · The final local and isolated Preview median round changes were 70 and 59 ms. Maximums were 104 and 91 ms including automation, round reads and rendering. The player-map calculation and display took 237 and 143 ms. Directory reads took 977 and 2228 ms. Cached selection p95 was 255 and 102 ms. The full-series digest matched in both environments. [Evidence](docs/phase-4-deaths.md). 170 Python and seven Vitest tests, 36 Edge tests, Ruff, build and independent historical digest passed.

## Phase 5 operations

2026-12-13T22:50:29-08:00 · Owner approved HANDOFF-4G-001 and Phase 5 only. This section supersedes earlier stops and permission holds for the two [confirmed GRID purposes](docs/phase-5-authorization.json). Authorized judges may download and process historical data directly on device for evaluation. Local predictive training is permitted within this project at its Phase 7 stages. No model execution in Phase 5. No public access, redistribution, commercial or post-hackathon use, new hosting, production, purchases, paid generation or push.

5A IN_PROGRESS · 0C, 1C, 4D and 4G accepted. Verified all 332 recovery members and sidecar before changes. Scope covers targeted access checks and evidence-backed round economy. Preserve separate validation, quality, feasibility and resource gates.

Reused the verified 4G archive and T5 sample. The authorization change adds no validated model, training observation or account headroom. The scoped comparison below covers the permission change and new economy projection only.

### BM-5A-001 · MEASURED_LOCAL and MEASURED_PREVIEW · 2026-12-13

HANDOFF-5A-001 · 1,830 participant observations across 61 rounds, 180 item movements. Local and protected maximum map reads 30 and 27 ms. Median access 6.528 and 152.908 ms. [Evidence](docs/phase-5-economy.md). Six access checks, two economy unit tests, local and protected Edge, independent reference, build, private artifact scan and Ruff passed.

2026-12-13T23:11:03-08:00 · 5B IN_PROGRESS. Prior checkpoint and dependencies verified. WP-5B · Versioned buy classification, coordination, efficiency and loss-streak recovery. Reuse verified device partitions, withhold unsupported economic categories and check actual historical support. Preserve O1 and 4I budgets.

2026-12-13T23:23:38-08:00 · Owner authorizes GitHub synchronization on development/phase-5 and grouped protected Vercel Preview verification through Phase 5. This supersedes earlier push restrictions for that branch only. Check staged bytes for credentials and restricted data. Preserve main, production, private recovery, quotas and the approved roadmap. No Phase 6. Starting remote main a4812d2 already contains 5A and the 5B start record.

### BM-5B-001 · MEASURED_LOCAL and MEASURED_PREVIEW · 2026-12-13

HANDOFF-5B-001 · Both independent recovery tables matched at all three horizons. [Evidence](docs/phase-5-report.md). Mixed buys, priority, thresholds and gaps. Shared local and protected Edge checks, independent totals and artifact checks passed.

2026-12-13T23:52:44-08:00 · 5C IN_PROGRESS. Prior checkpoint and dependencies verified. Open acceptance of the integrated 5C work. Compare opening balances, earlier observed budgets and legal alternatives. Preserve O1 and 4I budgets.

### BM-5C-001 · MEASURED_LOCAL and MEASURED_PREVIEW · 2026-12-13

HANDOFF-5C-001 · At 360 px the zero cap preserved zero and a negative amount was rejected. [Evidence](docs/phase-5-report.md). Team budgets, retained items, ability constraints, invalid prices and ties. Shared local and protected Edge checks, independent totals and artifact checks passed.

2026-12-13T23:52:50-08:00 · 5H IN_PROGRESS. Prior checkpoint and dependencies verified. Open acceptance of the integrated 5H work. Separate timed associations, strict decision matching, possession and attributed use. Preserve O1 and 4I budgets.

### BM-5H-001 · MEASURED_LOCAL and MEASURED_PREVIEW · 2026-12-13

HANDOFF-5H-001 · 2,192 casts, 29 possession points, 12 team rounds, seven uses and zero matched controls. [Evidence](docs/phase-5-report.md). Sparse strata, signed survivor differences, crossover exclusion from matching criteria, balance and cluster resampling. Shared local and protected Edge checks, independent totals and artifact checks passed.

2026-12-13T23:52:56-08:00 · 5I IN_PROGRESS. Prior checkpoint and dependencies verified. Open acceptance of the integrated 5I work. Inspect ordered actions, examples, contrasting rounds and subsequent ten-second windows. Preserve O1 and 4I budgets.

### BM-5I-001 · MEASURED_LOCAL and MEASURED_PREVIEW · 2026-12-13

HANDOFF-5I-001 · 2,726 trigger records matched the independent combined sample. 1,153 had recorded follow-up. [Evidence](docs/phase-5-report.md). Duplicate rounds, roster change, disjoint segments, ties, recurrence and ten-second boundary. Shared local and protected Edge checks, independent totals and artifact checks passed.

2026-12-13T23:53:02-08:00 · 5D IN_PROGRESS. Prior checkpoint and dependencies verified. Open acceptance of the integrated 5D work. Compare paired radar tables, map trends, agents, survival and attributed equipment outcomes. Preserve O1 and 4I budgets.

### BM-5D-001 · MEASURED_LOCAL and MEASURED_PREVIEW · 2026-12-13

HANDOFF-5D-001 · Five participating players per team in the first series. Radar tables opened on both targets. [Evidence](docs/phase-5-report.md). Zero deaths, missing damage and the 29 to 30 distinct-player boundary. Shared local and protected Edge checks, independent totals and artifact checks passed.

2026-12-13T23:53:07-08:00 · 5E IN_PROGRESS. Prior checkpoint and dependencies verified. Open acceptance of the integrated 5E work. Evaluate each selected team and its players against disjoint earlier series. Preserve O1 and 4I budgets.

### BM-5E-001 · MEASURED_LOCAL and MEASURED_PREVIEW · 2026-12-13

HANDOFF-5E-001 · 43 rows per five-player sample. No comparative conclusion on two series. [Evidence](docs/phase-5-report.md). Positive, negative, mixed, overlapping and insufficient observation cases. Shared local and protected Edge checks, independent totals and artifact checks passed.

2026-12-13T23:53:12-08:00 · 5F IN_PROGRESS. Prior checkpoint and dependencies verified. Open acceptance of the integrated 5F work. Separate form, roster and style summaries from shared direct encounters. Preserve O1 and 4I budgets.

### BM-5F-001 · MEASURED_LOCAL and MEASURED_PREVIEW · 2026-12-13

HANDOFF-5F-001 · Independent histories included 109 and 48 rounds with 48 in common. [Evidence](docs/phase-5-report.md). Sparse, unequal, empty and disjoint histories. Shared local and protected Edge checks, independent totals and artifact checks passed.

2026-12-13T23:53:18-08:00 · 5G IN_PROGRESS. Prior checkpoint and dependencies verified. Open acceptance of the integrated 5G work. Compare map picks, player preferences, lineup outcomes and eligible same-roster alternatives. Preserve O1 and 4I budgets.

### BM-5G-001 · MEASURED_LOCAL and MEASURED_PREVIEW · 2026-12-13

HANDOFF-5G-001 · Five maps and four assignment sets matched cached rosters. Replay link reopened the selected series. [Evidence](docs/phase-5-report.md). Mirror picks, missing patch, ambiguous lineups and evidence navigation. Shared local and protected Edge checks, independent totals and artifact checks passed.

### HANDOFF-5G-001-S1 - Phase 5 supplement - 2026-12-14

[Measured supplement](docs/phase-5-supplement.md) across 50 series, 124 games and 2,619 usable rounds. Screened 63,547 live casts, 48 map and patch combinations and 59,472 priceable inventory rows. No matched lift or historical map calibration. Local and protected Edge matched on one series, 66 position samples, 31 cells and 1,034 team casts. See the [evidence manifest](docs/phase-5-supplement.json).

### HANDOFF-5G-001-S2 - Phase 5 integration supplement - 2026-12-14

[Measured integration](docs/phase-5-integration.md) covers 270 cached Haven player-map rows, a 20-player-map window comparison and three series in each browser run. The matched 1,215.328-second cases both contributed 74 half-second bins. Two compatible series aggregated, cancellation resumed and indexed switching used no additional event fetch. The local bundle exercised the protected API. No hosted build or account capacity claim.

### Production authentication maintenance · 2026-12-14

Production `7fde58b` returned HTTP 500 for health, anonymous session and an empty administrator request. Function logs showed `RuntimeError: Invalid environment` during configuration import. Protected Preview passed sign-in, session, secure host-only cookie and logout checks. Read-only hosted checks confirmed TLS, authentication grants, row policies and migrations 001–015. Local checks passed 31 Python and two frontend tests. Edge exercised simulated 401, 403, 429 and 500 responses at 360 and 1366 pixels. Production success remains unverified.

### Heatmap and replay maintenance · 2026-12-14

[Local evidence and reproduction](docs/heatmap-evidence.md) cover 50 series, 124 games, 13 maps and 48 map-patch combinations. With a fixed 1,805,708.820 player-second denominator, sampled exposure changed from 46,066.835 to 59,980.803 seconds. This is a pooled observation of the cache. Production was not tested. Targeted Python tests passed 21 cases and frontend tests passed 50. Local Edge passed six layout and theme checks. The maximum worker reply measured 246,075 bytes. No account or release gate changed.

### Historical map and replay maintenance · 2026-12-14

[Spatial maintenance checks](docs/spatial-compatibility.md) reused the pinned inventory and archived diagnostics without event acquisition or decoding. Of 210 keys, 48 had prior screens, 41 preferred the catalog orientation and zero passed historical registration. Eight targeted Python and 27 frontend tests passed. Edge 159.0.4402.55 passed six fixture theme and width combinations, overlay and hash checks, paging and gap controls. TypeScript and Vite passed locally. Synthetic alignment cannot establish historical calibration.

### HANDOFF-5G-001-S3 · Historical overlays · 2026-12-14

[Local verification](docs/spatial-compatibility.md) reused 48 screens across 13 maps without decoding event streams. 38 opt-in pairs on ten maps, zero verified. Eight targeted Python and 29 frontend tests passed. Edge 159 passed twelve synthetic layout and theme checks and validated ten real image and geometry pins in 13 public requests. TypeScript and Vite passed.

### Historical overlay coverage and Gaussian density · 2026-12-15

[Combined local diagnostics](docs/spatial-density.md) checked all 210 pairs across 13 maps, with 48 archived and 123 new event screens. The new screen reused 63 private partitions on repeat. 145 opt-in pairs, 65 raw only and zero verified. Edge checked ten real image and geometry pins in 13 requests. The isolated fixture passed twelve width and theme checks. Local integration exercised three cached series, a real Haven overlay, six layout and theme checks and a maximum 246,631-byte worker reply. The targeted suite passed 22 Python and 63 frontend tests. No hosted performance or release claim.

### PHASE-6-LOCAL-001 · 2026-12-15

[Local measurements and reproduction](docs/phase-6.md) cover 66 Python, 64 frontend and two Edge cases. Full authorized guide PDF output was 15,969 bytes A4 and 15,971 bytes Letter. Independent text extraction and rendering passed. Zero paid usage. No hosted capacity, historical distribution, model quality or coach impact claim.

### PHASE-6-ACCEPTANCE-001 · 2026-12-15

[Scoped evidence](docs/phase-6.md) covers 62 distinct Python, 64 frontend and two Edge journeys per environment. Three local calls used 876 input and 112 output tokens. USD 0.0003152 reconciled, zero holds. Protected report digest matched local. A4 and Letter each produced a three-page 30,510-byte synthetic PDF in under four seconds including polling. Hosted provider access denied.

### PHASE-6-ACCEPTANCE-002 · 2026-12-15

[Acceptance evidence](docs/phase-6.md) includes the prior local and protected checks. Six paid calls across both environments cost USD 0.0006304 at the recorded rates.

HANDOFF-6A-001 · HANDOFF-6B-001 · HANDOFF-6C-001 · HANDOFF-6D-001 · HANDOFF-6E-001 · HANDOFF-6F-001

### BM-6A-001 · Provider and model controls

The old value returned HTTP 401 invalid_api_key. After replacement, discovery returned 200 and listed GPT-5.4 nano. A second check reused the result.

### BM-6B-001 · UTC budget and durable dispatch

Three Preview reservations of USD 0.0011392 each settled at USD 0.0003152 total. No outstanding balance. Repeated requests reused their jobs.

### BM-6C-001 · Scouting and citations

Local and protected reports matched on 33 permitted findings. Hosted synthetic scouting returned four cited actions.

### BM-6D-001 · Counter-strategy and death review

Four synthetic counter actions and one death explanation retained evidence and caveats on Preview. Cached repeats incurred no cost.

### BM-6E-001 · Coach Briefing Mode and HTML

All 13 reference priorities matched. The hosted live brief retained its saved sections. A4 and Letter HTML passed independently.

### BM-6F-001 · One-use PDF

Both protected sizes produced three pages and 30,510 bytes each. Used, expired and revoked receipts were denied.

### BM-2D-002 · Worker environment isolation · MEASURED_LOCAL

2026-12-15. The [targeted tests](docs/worker-routing.md) passed 49 distinct Python cases across two batches and four Node relay cases. PostgreSQL 017 upgrade, guarded local downgrade and reapply retained 76 historical local jobs. Both simulated hosted logins completed a two-step job with two usage records and no remaining reservation. Wrong host, environment, signature, replay, stale lease, lost delivery and missing signing configuration were exercised. Vault, Cron, network delivery and provider responses were simulated. Hosted inspection was read-only. No paid generation or hosted throughput measurement.

Hosted rehearsal on 2026-12-15 preserved all 37 completed jobs with both routes disabled and rolled back to 016. The private backup covers 45 tables. Both Edge origins and Preview protection matched. Protected candidate dpl_DKjrQ4wR1zMbFGrUQc1LZVSoBtdC returned HTTP 500 during database login. Five targeted startup and credential diagnostic checks passed locally. Live worker acceptance was open at rehearsal.

### BM-2D-003 · Hosted worker cutover · 2026-12-15

Production `dpl_BaqmNXQC455uw1a8WJUaSRQVwg8j` served main `4655211`. Protected Preview `dpl_4Z31C4dcEArjwVyUkusRhbyce9UY` used the same routing implementation. Both returned HTTP 200 on health after retiring the parent login. Supabase retained the original 37 completed jobs and the single active minute schedule on schema 017 with `phase0-dispatch` v5.

| Hosted observation | Preview | Production |
|---|---:|---:|
| Completed jobs including verification | 39 | 2 |
| Attempts with route paused | 0 | 0 |
| Creation to completion with Cron recovery, seconds | 49.42 | 61.89 |
| VCT summaries checked | 12 | 12 |
| Reference job attempts / usage entries | 2 / 2 | 2 / 2 |
| Synthetic A4 PDF pages / bytes | 3 / 30510 | 3 / 30510 |
| PDF attempts / usage entries | 1 / 1 | 1 / 1 |
| Second PDF download | 404 | 404 |
| Other environment's detail / cancellation | 404 / 404 | 404 / 404 |
| Unsigned dispatch / sync with opposite environment | 401 / 403 | 401 / 403 |

One visitor submitted the same request key twice in each environment. Each pair returned one ID and the two environments issued distinct IDs. After logout the scheduler recovered both jobs. Each job produced one completion notification. All six relay responses returned 200 without timeout. No job reservations or delivery tickets remained. The verification code was revoked and its sessions were closed. The three historical AI reservation records all predated this check and corresponded to accepted requests. Production recognized the AI approval. Both policies stayed disabled, with zero new AI requests during verification. Signed sync acceptance is still open. Each timing includes the disabled interval and represents one run.

## Phase 7 operations

2026-12-15T16:55:46-08:00 · Phase 7 authorized through 7P only. Start 7A and independent 7F. Verified 1B–1D, 2B, 2F, 5D and 6E dependencies, prior 443-member archive, schema 017 baseline and local training purpose. Group dependent implementation in graph order. Keep generation, synchronization, publication and Production disabled. Preserve the approved plan unchanged.

### PHASE-7-LOCAL-001 · 2026-12-15T17:24:37-08:00

See the [Phase 7 report](docs/phase-7.md) and [work register](docs/phase-7.json) for the measurement boundaries, environment, test instructions and detailed metrics. These are local observations only. No extrapolation to hosted costs, traffic, monthly capacity or model validity.

### BM-7A-001 · WP-7A local evidence

10 series, 26 maps, 581 rounds. 36 cached components, no new event pass. 109 Python regression checks, 16 overlapping final checks, 65 frontend checks, Edge integration and build passed.

### BM-7B-001 · WP-7B local evidence

7,274 nonterminal event states. Held-out logistic log loss 0.4503 and Brier 0.1458. Series floor failed.

### BM-7C-001 · WP-7C local evidence

555 post-loss examples. Log loss 0.6786 exceeded 0.6654 baseline. No qualified buys.

### BM-7D-001 · WP-7D local evidence

16 map examples. Held-out accuracy 1/3. K-Means stability 0.4945. No released forecast.

### BM-7E-001 · WP-7E local evidence

871 candidate local highlight groups. Device rank and duplicate boundaries tested separately.

### BM-7F-001 · WP-7F local evidence

Existing receipts, session isolation, recovery and polling exercised. No private subscription or measured Realtime gain.

### BM-7G-001 · WP-7G local evidence

Clock, cut, sparse tier, manual score and series cap fixtures. Independent rankings unavailable.

### BM-7H-001 · WP-7H local evidence

Observable and unknown predicates tested. No blinded reference labels.

### BM-7I-001 · WP-7I local evidence

Conditional smoothing, masks, empirical pooling and mass tested. No validated tactical output.

### BM-7J-001 · WP-7J local evidence

Constraint fixtures exercised. Zero approved historical graphs.

### BM-7K-001 · WP-7K local evidence

Joint life and endpoint checks tested at fixture level. Zero calibrated paths for displacement claims.

### BM-7L-001 · WP-7L local evidence

3,099 scored cast pairs with 99 abstentions. Log loss 4.9656 vs 4.8545. Conditional time MAE 2.519 s.

### BM-7M-001 · WP-7M local evidence

Manual 64, 256 and 1,024 draws. Identical digests across chunk sizes. No simulated win probability.

### BM-7N-001 · WP-7N local evidence

Edge at 360, 768 and 1366 px. Paired manual comparison and keyboard controls passed.

### BM-7O-001 · WP-7O local evidence

Manual briefing opened in the integrated browser check. Interpretation denial verified. No paid request.

### BM-7P-001 · WP-7P local evidence

Boosting and clustering compared locally. Advanced sequence work deferred. Both 7P.C1 gates ineligible.

### PHASE-7-STUDY-002 · 2026-12-15T21:40:14-08:00

### BM-7A-002 · Expanded private cohorts and validation

map 794 series / 1926 observations / 0.6537 loss · match 794 series / 794 observations / 0.6554 loss · round 221 series / 135849 observations / 0.4742 loss · recovery 221 series / 10566 observations / 0.6401 loss · opening 221 series / 10455 observations / 0.6270 loss. Calibrated next recorded ability over 48753 test pairs achieved 3.2321 loss, 0.9346 Brier and 0.0478 ECE. The aggregate numerical comparisons do not establish release. Per-task filters, comparisons, drift, uncertainty, calibration, runtime and study caveats are linked below.

### BM-7M-002 · Manual coordination and protected checks

The local application and the approved protected build exercised saved versions, paired draws, charge availability, deadlines, evidence boundaries and recovery. The fixed alias points to dpl_8yEZFCN5BwiysjGkzfdFZp4Nmh9L. Both scoped Preview visitors were revoked. 27 distinct targeted Python checks passed. Reuse prior regression results only on unaffected paths. Browser tests caught and resolved implicit form submission. Hosted billing totals were not measured.

See the [expanded study](docs/phase-7-study.md), [Phase 7 baseline](docs/phase-7.md) and [work register](docs/phase-7.json).

### PHASE-7-GATES-003 · 2026-12-15T22:27:06-08:00

HANDOFF-7A-001 · HANDOFF-7F-001 · See the [gate report](docs/phase-7-gates.md), [Phase 7 history](docs/phase-7.md) and [register](docs/phase-7.json).

### BM-7A-003 · Training infrastructure acceptance and research

BM-7A-001 and BM-7A-002 are retained. Independent checks agreed on 794 match and 1,926 map targets. 13 extra outcomes verified. 32 new event test series yielded 45,900 recorded ability pairs. Accuracy 17.55%, loss 2.9962, Brier .92134 and ECE .03635. Exact chain accuracy .108% remains below the .162% parent. Transfer checks used 4,631 native life segments across 170 rounds. See the gate report for masks, timing, subgroup, release and regression evidence.

### BM-7F-002 · Optional transport evaluation acceptance

BM-7F-001 remains the initial implementation evidence. Two authorized local reads of the same revision returned 613 bytes each. One followed an immediate request in 41 ms and one followed a deliberate five-second delay in 5,066 ms. No hosted push measurement or new subscription. Polling and UI reconnection passed.

### PHASE-7-CONTINUATIONS-004 · 2026-12-15T22:53:17-08:00

See [local results and resumption criteria](docs/phase-7-continuations.md), [Phase 7 history](docs/phase-7.md) and the [register](docs/phase-7.json).

### BM-7L-002 · Complete recorded suffixes and map symmetry

The one-pass offline job used 3.328 CPU seconds and 211,812,352 bytes peak working set. Across 982 development sequences the previous round scored .76425 edit distance, the new profile .78028 and first order .90487. All three scored zero exact. Across 256 maps symmetric ECE was .050044 with defender regression. No promotion.

### BM-7M-003 · Exact coordination and local replay edits

Median .879 ms at the tested upper request and jitter bounds. Exhaustive small-case comparisons passed. The affected Python checks passed after the manual clock correction. 67 frontend tests and both local browser checks passed. See the linked report for verification scope and limitations.

### PHASE-7-PRACTICAL-005 · 2026-12-16T00:10:05-08:00

See [P7.1 acceptance and recovery](docs/phase-7-practical.md), [original record](docs/phase-7.md) and [package trace](docs/phase-7-trace.csv).

### BM-7P-002 · P7.1 application and evidence review

All fourteen revised decisions are scoped to local functionality. Existing initial BM identifiers remain historical. The signed data audit checked 10,270 paired events, 1,478 queries with comparables, 2,576 route transitions and 119 origins supporting two empirical distributions. Seven separate series provided 258 suffix comparisons. The grouped boundary passed 294 distinct Python and 70 frontend checks, the authenticated local browser journey, fixture component checks, TypeScript, Vite and the 78-package validator. See the linked measurements, CPU, working set, page sizes, browser and regression scope.

HANDOFF-7B-001 · HANDOFF-7C-001 · HANDOFF-7D-001 · HANDOFF-7E-001 · HANDOFF-7G-001 · HANDOFF-7H-001 · HANDOFF-7I-001 · HANDOFF-7J-001 · HANDOFF-7K-001 · HANDOFF-7L-001 · HANDOFF-7M-001 · HANDOFF-7N-001 · HANDOFF-7O-001 · HANDOFF-7P-001

## Phase 8 operations

2026-12-16 Pacific · PHASE-8-INTEGRATION-001 · [Report](docs/phase-8.md) · [Register](docs/phase-8.json)

HANDOFF-8A-001 · HANDOFF-8B-001 · HANDOFF-8C-001 · HANDOFF-8D-001 · HANDOFF-8E-001

### BM-8A-001 · Integrated verification

Python 3.12.8, schema 017, local build and one protected candidate. 306 Python and 70 Vitest checks passed. Seven local Edge checks, four protected candidate checks, two device exercises and one rollback browser journey passed across the scoped runs. Independent VCT samples 3/5 and 5/5 retained the same team digest. Theme switching produced no extra analysis. A4 and Letter browser print samples 71,349 and 71,312 bytes per target. The initial fixture, selector and device failures and retests are in the report. No paid generation.

### BM-8B-001 · Exposure and session audit

Six individually absent provider settings, concurrent roles, expired sessions, revoked codes in both themes, scoped links, retries, export rechecks, browser storage, admin controls and request isolation passed. No credential matches in the release inputs, ten built files, 1,131 reachable Git objects, two local logs or 42 local tables with 66 policies. One retained Preview info entry was available. Older hosted logs unavailable. No private fields recorded.

### BM-8C-001 · Workload and quota boundary

Two real pairs × four sizes × cold, warm and incremental. All 24 reference digests matched. One 9+10 partial retained separately. First pair cold CPU 8.328, 16.922, 28.234 and 48.906 seconds. Max observed per-series step under 5.17 s and RSS 223,670,272 bytes. Local cached search p95 39.91 ms, kill snapshot 85.20 ms and worst ten-lane hover 23.2 ms. Protected overview warm p95 394.51 ms. See the report for sample sizes, measured CPU, bytes, bundle and limitations. ISSUE-004 prevents a monthly pass at any size.

### BM-8D-001 · Correctness, practical validation and study

Five signed chronological evaluations, 119 strata and 500 whole-series bootstrap repetitions per evaluation reproduced the stored metrics and intervals. Round-state accuracy 76.48% on 26,842 observations from 43 series. All 47 registered prediction tasks withheld. Manual 64/256/1024 draws were identical across chunk sizes. Two protected 64-draw jobs completed in 8.390 and 4.297 seconds including polling. Coach Evaluation NOT_RUN under ISSUE-005. No refit, extra labels or user impact claim.

### BM-8E-001 · Grant and artifact inventory

Pinned device checks on three original files per environment. Nine successful grant reads, six layout checks, 193 points and 699 unmatched casts per target. Final prohibited requests zero. The protected 105-file package excludes local study and history code. The local UI correction changes three source files, recorded separately. Private settings, raw data, training artifacts and restricted exports excluded.

### Independent release and recovery preparation

No package transition for 8G or 8F. The disposable 001–017 installation preserved version 16 on an injected failure and restored 66 policies and the committed result after local down/up. Protected alias rollback preserved the four-step result, scope, session and 47 cards. Returning-browser acknowledgment 830 ms. Eight temporary Preview codes revoked and checked across the campaign. Account-free O2 access remains untested.

## Phase 8 acceptance under P8.1

2026-12-16T14:56:24-08:00 to 2026-12-16T15:09:07-08:00 PHASE-8-ACCEPTANCE-002

[Acceptance and health](docs/phase-8-acceptance.md) / [Register](docs/phase-8-amendment.json) / [Trace](docs/phase-8-trace.csv)

HANDOFF-8C-002 / HANDOFF-8D-002 / HANDOFF-8G-001 / HANDOFF-8F-001

### BM-8C-002 · P8.1 performance acceptance

Reuse BM-8C-001 and all 24 local rows with the 9 + 10 partial kept explicit. Protected warm overview p95 394.51 ms. Application ledger 2.508048 seconds accounted, zero held and 4,320 reserved. Account CPU absent. Monthly capacity UNKNOWN at all four sizes. The original 100 complete uncached analyses per size remain a future verification objective.

### BM-8D-002 · P8.1 numerical acceptance

Reuse BM-8D-001. Five signed evaluations and 119 strata, clustered intervals, baselines, subgroup checks and evidence links accepted. Coach Evaluation NOT_RUN. The [optional protocol](docs/phase-8.md#8dc1-protocol-v1-and-evidence-classes) stays independent of numerical correctness.

### BM-8G-001 · W8 release review

Signed prefix-1 registry and [task decisions](docs/phase-8-release.csv) agree. Three local role records × 47 holds, protected 47 withheld. No authorized inference deployment. Seeded manual recovery at 64, 256 and 1,024 local draws. Two protected 64-draw timings only. Denial checks cover expired, changed, thin and incompatible inputs. Both 7P.C1 vetoes stand.

### BM-8F-001 · W8 internal rehearsal

Reuse the installation, 017 rollback, protected restoration and source recovery above. An offline interrupted copy of the actual Preview ZIP failed validation halfway. Completing the copy restored the original hash and 105-file manifest. No live deployment interruption. ISSUE-008 leaves O2 unverified. No new platform call.

## Phase 8 completion

2026-12-16T15:28:12-08:00 to 2026-12-16T15:30:50-08:00 / PHASE-8-FINAL-003 / HANDOFF-8F-002

[Final acceptance](docs/phase-8-completion.md) / [Register](docs/phase-8-amendment.json) / [Trace](docs/phase-8-trace.csv)

### BM-8F-002 · Final acceptance of the existing protected rehearsal

Reuse BM-8F-001, BM-8B-001 and PHASE-8-ACCEPTANCE-002. The 105-file protected package, failed 017 migration recovery, 66 policies, preserved four-step result, role and session isolation, eight revoked codes and interrupted offline transfer meet amended P8.1. The predecessor matched all 544 source members. No new performance, deployment or independent judge-access measurement. VERIFY-037 remains unverified.
