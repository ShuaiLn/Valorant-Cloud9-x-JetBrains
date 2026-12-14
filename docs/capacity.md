# Phase 0 capacity evidence

Local process measurements on Windows x64, i7-13700H, CPython 3.12.8, PostgreSQL 17.12. Started 2026-12-13T02:21:31.608963+00:00 and finished 2026-12-13T02:35:07.701971+00:00. GRID revision af2355877299e99b27e247951415e6fb5a40fc82, extraction slice-2. Use the README benchmark commands. The files under the private D: benchmarks directory preserve the raw run history.

## Measured local workloads

Each row uses 6 independent cold and warm analytical runs. Compressed inputs were present and verified. The cold path reads streams, resolves supplements, computes results, players, economy, utility, positions, kills, writes compressed local results and aggregates independent team samples. The warm benchmark reads compact summaries and repeats aggregation, distinct from the HTTP match-detail test. No wide-area network traffic, database writes or AI calls occur in either path. File transfer and database-backed HTTP workloads are measured separately. Peaks are process RSS sampled at 20 ms and at the boundaries. Timings include local filesystem and scheduling overhead. The per-step maximum covers one distinct series. The full paired workload runs sequentially.

| ID | Teams | Request | Actual | Distinct | Cold CPU mean s | Cold CPU median s | Cold wall median s | Peak MiB | Max step s | Warm wall median ms | Warm CPU median ms |
|---|---|---:|---|---:|---:|---:|---:|---:|---:|---:|---:|
| BM-0E-002 | Cloud9 / Sentinels | 1 | 1 + 1 | 2 | 2.336 | 2.336 | 2.382 | 135.6 | 1.541 | 17.1 | 15.6 |
| BM-0E-003 | Cloud9 / Sentinels | 3 | 3 + 3 | 5 | 5.938 | 4.203 | 4.242 | 133.4 | 5.330 | 27.1 | 23.4 |
| BM-0E-004 | Cloud9 / Sentinels | 5 | 5 + 5 | 9 | 7.000 | 6.875 | 7.049 | 133.8 | 1.560 | 46.6 | 39.1 |
| BM-0E-005 | Cloud9 / Sentinels | 10 | 10 + 10 | 18 | 15.940 | 11.781 | 11.934 | 133.6 | 4.031 | 65.3 | 62.5 |
| BM-0E-006 | Cloud9 GC / SEN Otters | 1 | 1 + 1 | 2 | 1.727 | 1.688 | 1.696 | 134.1 | 0.946 | 15.2 | 15.6 |
| BM-0E-007 | Cloud9 GC / SEN Otters | 3 | 3 + 3 | 5 | 3.591 | 3.562 | 3.619 | 132.1 | 0.984 | 25.3 | 15.6 |
| BM-0E-008 | Cloud9 GC / SEN Otters | 5 | 5 + 5 | 9 | 7.208 | 5.352 | 5.397 | 132.5 | 2.979 | 41.3 | 39.1 |
| BM-0E-009 | Cloud9 GC / SEN Otters | 10 | 9 + 10 | 18 | 10.380 | 10.320 | 10.449 | 133.0 | 0.990 | 63.5 | 62.5 |

The last sample has 9/10 Cloud9 GC matches and 10/10 SEN Otters. Only the first pairing supplies a complete ten-per-team result. For each scope the independently computed outputs, warm hits and incremental expansions matched by digest. Small samples do not justify p95. The 20-request endpoint tests in BENCHMARKS.md report nearest-rank p95. CPU readings can round to zero at the Windows timer resolution.

## Incremental reuse and local storage

Each pairing has one continuous expansion run. The filter column measures reaggregation of a single observed map on the same in-memory scope, using the median of all cold and warm 100-call batches divided by 100. Input size is the pinned compressed size. Output size is the compressed private extraction artifact before the compact summary. The bytes are local and do not measure provider egress.

| ID | Reused | New passes | Wall s | CPU s | Filter ms | Input MiB | Output MiB | Events |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| BM-0E-002 | 0 | 2 | 2.273 | 2.250 | 0.0031 | 3.66 | 1.62 | 12699 |
| BM-0E-003 | 2 | 3 | 2.112 | 2.047 | 0.0059 | 7.59 | 3.34 | 26956 |
| BM-0E-004 | 5 | 4 | 2.518 | 2.484 | 0.0101 | 12.58 | 5.59 | 44189 |
| BM-0E-005 | 9 | 9 | 5.011 | 4.859 | 0.0213 | 22.26 | 9.92 | 78610 |
| BM-0E-006 | 0 | 2 | 1.732 | 1.656 | 0.0029 | 2.93 | 1.31 | 10603 |
| BM-0E-007 | 2 | 3 | 1.875 | 1.844 | 0.0039 | 6.48 | 2.87 | 24033 |
| BM-0E-008 | 5 | 4 | 1.654 | 1.641 | 0.0051 | 9.91 | 4.39 | 36847 |
| BM-0E-009 | 9 | 9 | 5.152 | 5.125 | 0.0072 | 19.61 | 8.77 | 72033 |

## Monthly projections

For each scenario divide the 10,080-second analysis allowance by mean local cold process CPU and round down. The time columns multiply the measured mean by each target. The CPU-only capacity assumes identical costs, no competing usage beyond the 30% reserve, and reuse of compressed files. It excludes acquisition and initial integrity decoding, operational traffic, cloud overhead and future modules. Each complete size must independently fit 100. The estimates cannot establish Vercel Active CPU or actual hosted capacity. No deployment of Starter content is implied.

| ID | Estimated CPU s for 100 | For 500 | For 1,000 | CPU-only analyses | Local baseline |
|---|---:|---:|---:|---:|---|
| BM-0E-002 | 233.6 | 1168.0 | 2335.9 | 4315 | Within local budget |
| BM-0E-003 | 593.8 | 2968.8 | 5937.5 | 1697 | Within local budget |
| BM-0E-004 | 700.0 | 3500.0 | 7000.0 | 1440 | Within local budget |
| BM-0E-005 | 1594.0 | 7970.1 | 15940.1 | 632 | Within local budget |
| BM-0E-006 | 172.7 | 863.3 | 1726.6 | 5838 | Within local budget |
| BM-0E-007 | 359.1 | 1795.6 | 3591.1 | 2806 | Within local budget |
| BM-0E-008 | 720.8 | 3604.2 | 7208.3 | 1398 | Within local budget |
| BM-0E-009 | 1038.0 | 5190.1 | 10380.2 | 971 | Partial coverage |

Use the provider's actual available quotas for any deployment decision. The remote invocation count, billable memory, remaining database space, egress and competing usage are unverified. VCT series windows and GRID player-level observations have different workloads and cannot be substituted for one another. Repeat in Phase 8 with all features.

## Local validation across scopes

Map scores and winners were checked against the manifest. The extraction emits only available states. A ten-player row count does not prove every field has a contemporaneous reading. Linked casts count event matches to the ability supplement. Position batches contain one or more reported coordinates. The table contains nested workloads, so its rows cannot be added together.

| ID | Maps | Eliminations | Ten post-event rows | Casts | Linked | Position batches | Economy rows |
|---|---:|---:|---:|---:|---:|---:|---:|
| BM-0E-002 | 7 | 1040 | 1040 | 5259 | 5259 | 12665 | 438 |
| BM-0E-003 | 14 | 2144 | 2144 | 10667 | 10641 | 26792 | 915 |
| BM-0E-004 | 24 | 3600 | 3600 | 18033 | 18007 | 43965 | 1536 |
| BM-0E-005 | 44 | 6374 | 6374 | 31603 | 31525 | 78245 | 2744 |
| BM-0E-006 | 6 | 924 | 924 | 3976 | 3976 | 10585 | 384 |
| BM-0E-007 | 12 | 2002 | 2002 | 8961 | 8961 | 23994 | 828 |
| BM-0E-008 | 20 | 3109 | 3109 | 13458 | 13443 | 36780 | 1287 |
| BM-0E-009 | 40 | 6224 | 6224 | 27380 | 27336 | 71888 | 2583 |

## Additional planning scenarios

These are arithmetic projections based on local observations. The first column of values assumes an empty compressed cache on every request. It gives source traffic before protocol overhead and retries. A fully cached source needs zero transfer bytes. The memory column assumes a 2 GB allocation for the mean elapsed time. The work column assumes one dispatch per distinct series plus one aggregation. These assumptions describe an equivalent workload with eligible data. Restricted local outputs stay on disk and add no rows to the hosted database. No remote use or actual billed resources are inferred.

| ID | Analyses | Source GB | GB-hours | Work invocations |
|---|---:|---:|---:|---:|
| BM-0E-002 | 100 | 0.383 | 0.132 | 300 |
| BM-0E-002 | 500 | 1.917 | 0.660 | 1500 |
| BM-0E-002 | 1000 | 3.833 | 1.321 | 3000 |
| BM-0E-003 | 100 | 0.796 | 0.347 | 600 |
| BM-0E-003 | 500 | 3.981 | 1.737 | 3000 |
| BM-0E-003 | 1000 | 7.962 | 3.474 | 6000 |
| BM-0E-004 | 100 | 1.319 | 0.395 | 1000 |
| BM-0E-004 | 500 | 6.596 | 1.973 | 5000 |
| BM-0E-004 | 1000 | 13.191 | 3.946 | 10000 |
| BM-0E-005 | 100 | 2.335 | 0.919 | 1900 |
| BM-0E-005 | 500 | 11.673 | 4.595 | 9500 |
| BM-0E-005 | 1000 | 23.346 | 9.189 | 19000 |
| BM-0E-006 | 100 | 0.308 | 0.097 | 300 |
| BM-0E-006 | 500 | 1.538 | 0.483 | 1500 |
| BM-0E-006 | 1000 | 3.077 | 0.966 | 3000 |
| BM-0E-007 | 100 | 0.679 | 0.202 | 600 |
| BM-0E-007 | 500 | 3.397 | 1.008 | 3000 |
| BM-0E-007 | 1000 | 6.795 | 2.016 | 6000 |
| BM-0E-008 | 100 | 1.039 | 0.420 | 1000 |
| BM-0E-008 | 500 | 5.194 | 2.100 | 5000 |
| BM-0E-008 | 1000 | 10.387 | 4.199 | 10000 |
| BM-0E-009 | 100 | 2.056 | 0.584 | 1900 |
| BM-0E-009 | 500 | 10.280 | 2.921 | 9500 |
| BM-0E-009 | 1000 | 20.560 | 5.842 | 19000 |
