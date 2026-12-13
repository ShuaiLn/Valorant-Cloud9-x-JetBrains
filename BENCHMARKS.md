# Performance and resource evidence

Revision 4.2 | Reviewed 2026-12-12T18:40:09-08:00 | HANDOFF-0E-001 | 3/58 | Last completed 0C

## Method

Use local process CPU seconds separately from elapsed time. Preview billing requires provider observations. Report medians and nearest-rank p95 for sufficiently large samples. Omitted fields are unmeasured unless explicitly inapplicable. Planning estimates stay in the plan.

## Measurements

BM-0A-001 through BM-0E-009 record Phase 0 local evidence. The [capacity matrix](docs/capacity.md), [resource report](docs/resources.md) and [checkpoint report](docs/phase-0.md) describe scope and limitations. Actual preview measurements remain NOT_RUN.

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
