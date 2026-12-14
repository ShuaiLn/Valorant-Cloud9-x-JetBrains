# Phase 0 implementation report

> Archived local checkpoint. The [hosted follow-up](phase-0-hosted.md) contains the later 0D and 0E results.

December 12, 2026, Pacific time · HANDOFF-0E-001 · Revision 4.2

**Phase 0 remains open.** Three of five sub-phases passed their acceptance gates. The local work for 0D and 0E is complete. Both still require evidence from an isolated preview. No Phase 1 work, paid calls, production releases or remote pushes occurred.

## Acceptance and evidence

| Sub-phase | Status | Evidence |
|---|---|---|
| 0A · Local foundation | Completed | React, TypeScript, Vite, FastAPI, shared Python package, native PostgreSQL, reversible migrations, configuration checks, redacted logging and resource probes. Local restart and proxy health verified. |
| 0B · Automatic acquisition | Completed | Pinned manifest, lazy metadata, bounded search, selective streaming downloads, integrity checks, resumable transfers, cache limits and invalidation. Empty initialization fetched no historical event files. |
| 0C · Shared processing | Completed | Historical selection opens verified maps and rounds. Selecting an elimination shows available states before and after, with a paginated observation window. One shared pass matched six independent passes and a full-object decoder. |
| 0D · Serverless test | Partially completed | Access-code sessions, private schema, two-step jobs, signed dispatch, recovery SQL, checkpoints, polling, reference window and preview packaging tested locally. Live Vercel and Supabase verification is outstanding. |
| 0E · Capacity | Partially completed | All eight matrix rows ran. The seven complete workloads passed local processing limits. Provider usage, package and capacity comparison remain outstanding. |

The [six-file handoff](../PROGRESS.md) records 3 of 58 sub-phases and 0 of 10 full phases. See the [requirement register](../MASTER_PLAN.md), [decisions](../DECISIONS.md) and [benchmark records](../BENCHMARKS.md).

## Development environment

The project and module SDK entries both resolved to `D:\envs\env\Scripts\python.exe`, an isolated CPython 3.12.8 interpreter. The compatibility check covered 125 installed packages. No global Python or npm installation was used. Local frontend dependencies are under frontend/node_modules. The final build used Node 22.12.0 and npm 10.9.0.

The dedicated PostgreSQL 17.12 cluster listens on 127.0.0.1 port 55439. Its binaries, cluster, local credentials, caches, private benchmark logs and input archive are under `D:\ValorantIntelligenceData`. Application and migration roles are separate. Local Git uses main without a remote or initial commit. The inaccessible empty repository created under the initial sandbox identity was preserved under the ignored .git-empty-sandbox path.

Use the [Windows runbook](../README.md) to start PostgreSQL, launch the application, open http://127.0.0.1:5173 and sign in privately. See the [JetBrains record](jetbrains.md) for verified tool use.

## Historical evidence and limitations

The [GRID Starter repository](https://github.com/cloud9esports/stl-hackathon-2026-grid-starter) at revision `af2355877299e99b27e247951415e6fb5a40fc82` contains 857 indexed series with 856 supplements. Eligible candidates in the four team directories numbered 19, 27, 9 and 23. The matrix used 36 distinct series and 36 supplements. A separate invalid-session test used one more historical file. See the [source terms](https://github.com/cloud9esports/stl-hackathon-2026-grid-starter/blob/main/LICENSE.md). Private source objects and player-level artifacts stay outside the repository and preview.

- The first four selected series required 6,910,106 bytes of compressed input. A real interrupted transfer resumed at byte 65,536. Reuse of the same eight files transferred zero bytes.
- The Cloud9 audit covered 5,405 events, 61 rounds and 440 elimination events in three maps. It found ten observed post-event positions per elimination and 4,400 earlier health fields. Earlier observations carry their own times. The 2,192 matched casts and 207 supplement-only records remain separate. Coordinates alone cannot establish a landing point or continuous movement.
- Both standalone single-map series had invalid sessions. The test rejected an invalid example and independently isolated a valid map from a multi-map series. An eligible standalone positive case remains unverified.
- An interrupted run restored a 407,628-byte checkpoint and reproduced the uninterrupted output. Repeated decompression of 2,606 lines took 0.203125 CPU seconds. The typed shared extraction used 2.8125 CPU seconds against 10.3125 for six independent passes. These are single comparisons.

## Paired capacity

Each scope used six cold and six warm analytical runs and one incremental measurement. The 104 records cover results, players, economy, utility, positions and eliminations. The compressed inputs were verified and present before cold analytical timing. Warm runs used compact summaries. Each expansion sequence reused 2, 5 and 9 existing series and added 3, 4 and 9 passes. Scope digests matched across all modes.

| Teams | N each | Actual | Distinct | Mean cold CPU s | Median cold wall s | Median warm wall ms | Projected analyses |
|---|---:|---|---:|---:|---:|---:|---:|
| Cloud9 / Sentinels | 1 | 1 + 1 | 2 | 2.336 | 2.382 | 17.1 | 4,315 (CPU only) |
| Cloud9 / Sentinels | 3 | 3 + 3 | 5 | 5.938 | 4.242 | 27.1 | 1,697 (CPU only) |
| Cloud9 / Sentinels | 5 | 5 + 5 | 9 | 7.000 | 7.049 | 46.6 | 1,440 (CPU only) |
| Cloud9 / Sentinels | 10 | 10 + 10 | 18 | 15.940 | 11.934 | 65.3 | 632 (CPU only) |
| Cloud9 GC / SEN Otters | 1 | 1 + 1 | 2 | 1.727 | 1.696 | 15.2 | 5,838 (CPU only) |
| Cloud9 GC / SEN Otters | 3 | 3 + 3 | 5 | 3.591 | 3.619 | 25.3 | 2,806 (CPU only) |
| Cloud9 GC / SEN Otters | 5 | 5 + 5 | 9 | 7.208 | 5.397 | 41.3 | 1,398 (CPU only) |
| Cloud9 GC / SEN Otters | 10 | 9 + 10 | 18 | 10.380 | 10.449 | 63.5 | 971 (partial) |

Only the first pairing qualifies at ten per team. The estimate divides the roadmap's 10,080-second analysis allowance by mean cold process CPU and rounds down. Download, initial validation, hosted overhead, competing usage, later features and AI costs are excluded. The longest processing step was 5.330 seconds. Peak sampled RSS was 135.6 MiB. The targets are below 60 seconds per step and 1 GB RSS.

The complete ten-per-team workload projects to 1,594.0 CPU seconds at 100, 7,970.1 at 500 and 15,940.1 at 1,000. It clears the first two local targets. The stretch target exceeds the allowance. The first three runs alone projected to 498. The six-run estimate includes the slowest 36.765625-second CPU observation. See the [full matrix](capacity.md), [aggregate results](capacity.json) and [transfer and database projections](resources.md).

## Concurrency, interface and resources

Two access codes requested the same cold match simultaneously. One extraction ran and the second request used the published result. All 60 later detail, snapshot and replay requests hit the cache. Local authenticated replay requests over ±10 seconds had a median of 81.027 ms and a nearest-rank p95 of 89.690 ms across 20 samples. The largest response was 25,293 bytes. One Edge JavaScript heap reading after navigation was 8,299,532 bytes.

The separate [VCT Reference](https://vct-reference.com/dataset) sample has 12 real series with 736 rounds. A public [Valorant-API version request](https://valorant-api.com/v1/version) exercised ordinary network access. Series starts support bounded windows. This sample lacks intra-round positions and event timestamps. Four simultaneous same-key submissions produced one job. Completion was observed after 2.275 s. Twenty unchanged polls measured 4.945 ms median, 6.399 ms p95 and 54 bytes per response. Browser closure, expired leases, stale writes, missed dispatch, retries and restoration from a stored step were exercised locally. SQL stand-ins verified the signing and scheduling contract. Actual Supabase Cron remains untested.

The allowlisted preview ZIP contained 21 inputs, 32,570 compressed bytes and 106,024 unpacked bytes. The estimate for Python source plus 24 unpacked Linux wheels was 38,515,241 bytes. The deployed runtime must be measured separately. The Vite output was 239,569 bytes. Proxy startup took 2.209 s.

## Fixes and optimization backlog

- Corrected the decoder window, retained file identity verification and rejected corrupt transfers. Typed decoding reduced CPU while maintaining parity. Bounded local database connection reuse reduced median acknowledgments from 1.402183 s to 0.074914 s. Preview connections remain stateless.
- A provider timeout exposed slow retries. The scheduler now uses the next due time. Polling uses the last change timestamp. A stored reference result exposed a test counting rows in two tables. The updated check targets the player evidence table.
- The first transfer block overlapped the capacity process. It recorded only its own requests, at 33.41–70.97 KiB/s and up to 210.249 s per multi-file batch. The initial download limit was per process. File locks now enforce the shared limit. The warm verification block transferred zero bytes. Run transfers separately before future capacity measurements.
- Investigate repeated artifact decoding during replay. Recheck complete sizes against measured hosted overhead and reassess the stretch target. The full-feature matrix remains assigned to Phase 8.

## Final verification

All 36 Python tests, one frontend unit test and both Edge workflows passed. Ruff, TypeScript, Vite, PostgreSQL restart, dependency compatibility, preview input checks, frontend artifact checks, matrix resumption and six-file validation passed. AnyIO and Starlette emitted deprecation warnings. The browser runner reported an output-color warning. OpenAI was unconfigured and spending disabled.

## External dependencies and next action

[ISSUE-001 and ISSUE-002](../KNOWN_ISSUES.md) remain open. No designated preview, connected account or hosted settings were available. The owner needs to make isolated free development targets available, authorize their use and configure private preview and Vault settings through the [preview runbook](preview.md). Keep credentials out of chat and the frontend. Player-level hosted replay requires permitted structured observations.

Resume 0D with the actual preview. Measure job processing, browser-independent completion, Cron recovery after interruption, replay windows and the deployed package. Then reconcile 0E against Active CPU, invocation counts, provisioned memory, database growth, egress and remaining quotas. Preserve this local record and create new provider records. Phase 1 remains closed.
