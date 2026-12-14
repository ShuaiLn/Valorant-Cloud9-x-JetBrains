# Phase 0 capacity with shared account usage

HANDOFF-0E-003 · December 12, 2026 Pacific time. The [dashboard snapshot](dashboard.json) was supplied by the owner. Full readings are recorded in [BM-0E-015](../BENCHMARKS.md). Decimal KB, MB and GB. See the [scenario values](account-capacity.json) and [measurement sources](hosted.md).

- Vercel Hobby, Last 30 Days, all projects. Active CPU used 41 s of 14,400 s. Remaining 14,359 s. Protect the entire 4,320 s operational reserve after deducting account use. This leaves **10,039 s** for analysis. The 100, 500 and 1,000 scenarios allow 100.390, 20.078 and 10.039 s each. Do not deduct the tests again or attribute the account total to this project.
- Available provisioned memory 359.89 GB-hours, 999,626 invocations, 99.99851000 GB fast data transfer, 9.99966547 GB fast origin transfer and 999,594 CDN requests.
- Supabase Free, Ning organization, December 10, 2026 to January 10, 2027, all projects. This project has 473.46 MB left. Headroom to the 300 MB warning, 350 MB eviction trigger and 400 MB optional growth pause is 273.46, 323.46 and 373.46 MB. The other database has its own limit. SQL database bytes and dashboard size use different scopes. Use the dashboard size for quota decisions.
- Shared Supabase egress and cached egress are each approximately 5 GB available. Treat the displayed near-zero readings as rounded. Keep the pools separate. 499,692 Edge Function invocations remain. Current readings fall in the normal band. Keep the 70%, 85% and 95% protection levels. Recalculate if other projects consume more.

## Local GRID processing

Each column is an independent alternative. Divide 10,039 by each unrounded mean cold CPU time and round down. Retain the six measured repetitions, historical samples and independent team membership in [the original capacity matrix](capacity.md). The second ten-match request has only nine Cloud9 GC matches. Its values cannot satisfy ten-match acceptance.

| Pair | Actual matches | CPU s each | 100 CPU s | 500 CPU s | 1,000 CPU s | CPU ceiling | Targets within estimates |
|---|---:|---:|---:|---:|---:|---:|---|
| Cloud9 / Sentinels | 1 + 1 | 2.335938 | 233.594 | 1,167.969 | 2,335.938 | 4,297 | 100, 500, 1000 |
| Cloud9 / Sentinels | 3 + 3 | 5.937500 | 593.750 | 2,968.750 | 5,937.500 | 1,690 | 100, 500, 1000 |
| Cloud9 / Sentinels | 5 + 5 | 7.000000 | 700.000 | 3,500.000 | 7,000.000 | 1,434 | 100, 500, 1000 |
| Cloud9 / Sentinels | 10 + 10 | 15.940104 | 1,594.010 | 7,970.052 | 15,940.104 | 629 | 100, 500 |
| Cloud9 GC / SEN Otters | 1 + 1 | 1.726562 | 172.656 | 863.281 | 1,726.562 | 5,814 | 100, 500, 1000 |
| Cloud9 GC / SEN Otters | 3 + 3 | 3.591146 | 359.115 | 1,795.573 | 3,591.146 | 2,795 | 100, 500, 1000 |
| Cloud9 GC / SEN Otters | 5 + 5 | 7.208333 | 720.833 | 3,604.167 | 7,208.333 | 1,392 | 100, 500, 1000 |
| Cloud9 GC / SEN Otters | 9 + 10 | 10.380208 | 1,038.021 | 5,190.104 | 10,380.208 | 967 | partial only |

The JSON checks each size against remaining memory and invocation allowances using two GB for the measured mean elapsed time, one worker per distinct series and one aggregation. It counts one relay per hypothetical worker. The JSON also gives cold source traffic for each scope. GRID acquisition was local and these files never entered either hosted service. The archived source sizes remain separate from Vercel transfers and Supabase egress.

For the largest complete sample, 100 analyses leave 8,444.990 s after preserving the reserve. At 500 they leave 2,068.948 s. At 1,000 they exceed the analysis budget by 5,901.104 s. Reaching the stretch target at this usage would require reducing mean processing CPU by about 37%. Keep warm summaries and shared extractions. The seven complete measured workloads fit both 100 and 500 independently. Their CPU ceilings are planning estimates for the local algorithms, with no authorization to upload GRID.

## Preview measurements and projected support traffic

The [measured worker](worker.json) was the same two-step VCT Reference job used in [the final runtime benchmark](hosted.json). Its stored metrics show 0.036223 process CPU seconds, 0.199864 s worker elapsed, peak sampled RSS 88,227,840 bytes, and 2.371399 s from creation to completion in PostgreSQL. Submission, dispatch and scheduling contribute to the longer time. The separate browser closure test measured 1.771776 s. SQL measured 264 job bytes, 157 usage bytes, 912 result bytes, a 40,035-byte input and a 1,473-byte result in JSON text.

For sensitivity testing, one unit combines a submission, two worker calls, two polls to completion, 20 unchanged polls, 20 reference windows and one signed comparison request covering all 12 VCT scopes. This combines two measured workflows. The projections use the largest concurrent submission measurement, median poll and window costs, mean comparison CPU, median comparison duration and worker CPU. Provisioned memory uses 2 GB for the job lifetime plus other handler times. Overlapping work may be counted twice. Process CPU is compared with the operational reserve, without spending it a second time on analysis.

| Units | Process CPU s | GB-hours | Calls | Relays | Reference JSON MB | Query TCP MB | Response MB | Retained row MB |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 100 | 31.293 | 0.6393 | 4,600 | 200 | 7.097 | 6.869 | 1.592 | 0.133 |
| 500 | 156.465 | 3.1963 | 23,000 | 1,000 | 35.484 | 34.347 | 7.962 | 0.666 |
| 1,000 | 312.931 | 6.3925 | 46,000 | 2,000 | 70.968 | 68.695 | 15.924 | 1.333 |

Reference JSON covers one input and 21 result reads. The comparison SELECT has its own measured TCP counter. The response estimate covers 40 read bodies and one comparison body. One distinct retained result per job is assumed, although all test jobs shared a result. These estimates omit unmeasured operations including authentication, other queries, network headers, retries, sessions, indexes and WAL. They cannot predict exact provider charges. The values fit the observed remaining resources even when counted against the smaller transfer allowance and only uncached Supabase egress.

The [VCT per-size comparison](hosted.md) measures actual cold, warm and incremental processing on matching data. BM-0E-011 through BM-0E-014 project each size separately. Processing all sizes together uses one request. The separate GRID CPU model remains the basis for the heavier analytics. Full feature capacity and fresh provider limits require a later recheck under the roadmap.

Reproduce offline with the PyCharm interpreter and `-B -m benchmarks.account_capacity`. A read-only remeasurement of the worker is available via `-B -m benchmarks.preview_usage`. It explicitly loads the ignored Preview configuration, checks the original runtime trace hash and writes a new private record on D:. Preserve the existing snapshot when refreshing evidence.
