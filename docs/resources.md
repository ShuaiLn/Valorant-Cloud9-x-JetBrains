# Phase 0 transfer and database evidence

## Measured GRID acquisition

BM-0E-001, local Windows environment, revision af2355877299e99b27e247951415e6fb5a40fc82. Every block uses the order in the [capacity report](capacity.md). This table measures a single transfer harness process with a shared local cache. Elapsed time includes locks, verification, decompression on admission and provider waits. Rates divide measured application body bytes by elapsed seconds. Dashes mean the operation had no network payload.

| Block | Pair | N | Hits | Downloads | Bytes | Elapsed s | CPU s | Peak MiB | KiB/s |
|---:|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | Cloud9 / Sentinels | 1 | 4 | 0 | 0 | 0.012037 | 0.015625 | 72.70 | — |
| 1 | Cloud9 / Sentinels | 3 | 5 | 5 | 3923445 | 114.689758 | 8.484375 | 100.74 | 33.41 |
| 1 | Cloud9 / Sentinels | 5 | 10 | 8 | 5229591 | 76.073362 | 6.296875 | 91.55 | 67.13 |
| 1 | Cloud9 / Sentinels | 10 | 18 | 18 | 10154444 | 139.720271 | 8.609375 | 91.37 | 70.97 |
| 1 | Cloud9 GC / SEN Otters | 1 | 4 | 0 | 0 | 0.028772 | 0.046875 | 75.46 | — |
| 1 | Cloud9 GC / SEN Otters | 3 | 10 | 0 | 0 | 0.059964 | 0.125000 | 75.46 | — |
| 1 | Cloud9 GC / SEN Otters | 5 | 18 | 0 | 0 | 0.177558 | 0.218750 | 75.46 | — |
| 1 | Cloud9 GC / SEN Otters | 10 | 22 | 14 | 7816160 | 210.249278 | 10.062500 | 97.23 | 36.30 |
| 2 | Cloud9 / Sentinels | 1 | 4 | 0 | 0 | 0.011673 | 0.031250 | 72.42 | — |
| 2 | Cloud9 / Sentinels | 3 | 10 | 0 | 0 | 0.024968 | 0.078125 | 72.45 | — |
| 2 | Cloud9 / Sentinels | 5 | 18 | 0 | 0 | 0.036445 | 0.078125 | 72.54 | — |
| 2 | Cloud9 / Sentinels | 10 | 36 | 0 | 0 | 0.066845 | 0.187500 | 72.56 | — |
| 2 | Cloud9 GC / SEN Otters | 1 | 4 | 0 | 0 | 0.009400 | 0.046875 | 72.48 | — |
| 2 | Cloud9 GC / SEN Otters | 3 | 10 | 0 | 0 | 0.021841 | 0.062500 | 72.56 | — |
| 2 | Cloud9 GC / SEN Otters | 5 | 18 | 0 | 0 | 0.032871 | 0.078125 | 72.56 | — |
| 2 | Cloud9 GC / SEN Otters | 10 | 36 | 0 | 0 | 0.068088 | 0.203125 | 72.57 | — |

## Reference workload projections

The following estimates use an independent local VCT Reference workload. They do not assume permission to upload GRID. The runtime benchmark read a 40,035-byte JSON sample and produced a 1,473-byte JSON result. PostgreSQL pg_column_size measured 264 bytes for one completed job row, 157 bytes across its two usage rows and 912 bytes for its result row. The projections assume a distinct retained result per job. Shared digests reduce growth. There is no measured Supabase network traffic.

The scenario includes one submission, two worker calls, 20 unchanged polls and 20 reference window requests per job. It counts application calls only. The response column includes only the two read endpoints, using median body sizes. The database read column models one sample, one result per window and one completed-result poll as logical JSON. It omits protocol overhead, all other query data, compression, authentication and retries. The growth column omits indexes, sessions, WAL and page overhead. The poll CPU column uses aggregate local process time across the 20 polls.

| Jobs | Calls | Response MB | Logical DB reads MB | Row growth MB | Poll CPU s |
|---:|---:|---:|---:|---:|---:|
| 100 | 4300 | 1.308 | 7.097 | 0.133 | 10.938 |
| 500 | 21500 | 6.540 | 35.484 | 0.666 | 54.688 |
| 1000 | 43000 | 13.080 | 70.968 | 1.333 | 109.375 |

Use actual provider figures before making a capacity decision. MB uses decimal units. Local sample traffic and private acquisition bytes have different endpoints and cannot be added to estimate billed traffic.
