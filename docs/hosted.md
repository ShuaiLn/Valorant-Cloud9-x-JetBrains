# Hosted Phase 0 evidence

The protected [Preview](https://match-room-0d-vswghpcn-ning17.vercel.app) ran Python 3.12 in sfo1 with Supabase PostgreSQL 17.12 in us-west-2. All times in raw files are UTC. See [the runbook](preview.md) for commands, security and provisioning. Private benchmark files remain on D:.

## Reference job

The [VCT Reference](https://vct-reference.com/dataset) source revision was fa192307683d87af32d690b5a3e31724eb392dcd68393e9dd2f49de53273f442. The two-step job used the 12 latest eligible series and their 736 recorded rounds. A public version call verified ordinary API access. Four concurrent submissions shared one request key and returned a single job. The deployed task root contained 2,200 regular files totaling 59,048,157 bytes, including the Python dependencies. This count excludes the host OS and external platform layers. The inventory found no restricted artifacts or symlinks.

| Request | N | Client median ms | Client p95 ms | Median handler process CPU ms | Response bytes |
|---|---:|---:|---:|---:|---:|
| Submission | 4 | 646.897 | — | Overlapping calls | — |
| Poll | 20 | 266.629 | 360.946 | 5.367 | 54 |
| Reference | 20 | 257.151 | 354.960 | 5.617 | 600 |

The first completion was observed after 3.431 s. The Microsoft Edge browser submitted a queued job, closed after 984 ms and made 0 requests during 12.089 s without a page. The database recorded 1.771776 s between job creation and completion. The first returning update contained the completed job. Window pagination, 43 ordered round records, signature freshness, nonce rejection, logout and access-code separation passed.

The recovery suite recorded a missed signal followed by a successful Cron recovery after 19.027 s. A second test staged a real first-step checkpoint locally against the cloud database and expired the following claim. Supabase Cron and Vercel completed the final step in 52.578 s from lease expiry, including scheduler wait. Fencing rejected the stale write. Recorded attempts 1 and 3 used 361 and 0 download bytes.

## Matched local and Preview analytics

Twenty runs between 2026-12-13T05:17:50.192576+00:00 and 2026-12-13T05:17:59.327832+00:00. One signed request loads one paired sample, processes all four sizes and compares cold, warm and incremental in-memory results. The source contains 19 distinct Cloud9 and Sentinels series with round outcomes and reported loadouts. Both local and hosted runs use the same adapter, round aggregation and output digest. Series shared by the two teams enter both team samples and need one extraction. Warm and incremental policies apply inside each isolated process call. Team-round counts include each team's observations. No inferred positions or intra-round timing were used.

| Mode | N each | Distinct | New | Team rounds | Local median ms | Preview median ms | Preview p95 ms | Preview mean CPU ms |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| cold | 1 | 2 | 2 | 85 | 0.1657 | 0.1247 | 0.1697 | 0.1291 |
| cold | 3 | 6 | 6 | 284 | 0.3565 | 0.2132 | 0.4093 | 0.2415 |
| cold | 5 | 10 | 10 | 500 | 0.7533 | 0.5676 | 0.7236 | 0.5385 |
| cold | 10 | 19 | 19 | 1072 | 1.4370 | 0.7208 | 1.1882 | 0.8164 |
| warm | 1 | 2 | 0 | 85 | 0.0140 | 0.0077 | 0.0180 | 0.0093 |
| warm | 3 | 6 | 0 | 284 | 0.0204 | 0.0104 | 0.0271 | 0.0126 |
| warm | 5 | 10 | 0 | 500 | 0.0318 | 0.0249 | 0.0323 | 0.0242 |
| warm | 10 | 19 | 0 | 1072 | 0.0604 | 0.0262 | 0.0466 | 0.0308 |
| incremental | 1 | 2 | 2 | 85 | 0.1108 | 0.0640 | 0.1034 | 0.0731 |
| incremental | 3 | 6 | 4 | 284 | 0.2739 | 0.1471 | 0.2618 | 0.1685 |
| incremental | 5 | 10 | 4 | 500 | 0.3278 | 0.1736 | 0.2569 | 0.1859 |
| incremental | 10 | 19 | 9 | 1072 | 0.7960 | 0.3627 | 0.6455 | 0.4189 |

Per-scope measurements above cover only in-memory processing and digest creation. All 240 scoped comparisons matched. Sampling uses the nearest-rank p95. The [original real GRID measurements](capacity.md) remain the capacity basis for the much larger local telemetry workload, including Cloud9 GC and SEN Otters. These teams were absent from the permitted VCT sample.

## Whole request and database measurements

- Client median/p95 302.920/445.537 ms, maximum 462.228 ms.
- Handler median/p95 224.303/231.979 ms. Sum of Python process CPU 218.700 ms. Peak sampled RSS 82,161,664 bytes. Process CPU may include concurrent work and excludes platform startup.
- Total response bodies 56,881 bytes. PostgreSQL returned 1,365,100 logical JSON bytes. Query TCP payload received from the pooler across those reads was 1,373,890 bytes. The [Linux TCP counter](https://github.com/torvalds/linux/blob/master/include/uapi/linux/tcp.h) samples a single owned connection around the SELECT. It excludes login, other queries, initial connection establishment and headers outside TCP. Provider billing can differ.
- Database size changed from 12,310,195 to 12,342,963 bytes. Private tables including indexes used 581,632 bytes at the end.

## Planning scenarios

Assume one complete signed 12-scope matrix per request using the mean measured handler time, one invocation and 2 GB provisioned memory for the duration. This is a bounded comparison of representative historical data. The [GRID scenarios](capacity.md) and [reference request scenarios](resources.md) are separate.

| Requests | Process CPU s | Handler GB-hours | Query TCP MB | Response MB |
|---:|---:|---:|---:|---:|
| 100 | 1.093 | 0.0126 | 6.869 | 0.284 |
| 500 | 5.468 | 0.0630 | 34.347 | 1.422 |
| 1000 | 10.935 | 0.1260 | 68.695 | 2.844 |

Vercel [Hobby limits](https://vercel.com/docs/plans/hobby), the [function package limit](https://vercel.com/docs/functions/limitations) and [Supabase Free allowances](https://supabase.com/pricing) are published ceilings. The [account reconciliation](account-capacity.md) uses the owner's shared dashboard readings for Active CPU and remaining resources. The measurements here describe the application only.
