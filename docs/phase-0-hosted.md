# Phase 0 verification report

December 12, 2026, Pacific time · Revision 4.2 · HANDOFF-0E-003

**Phase 0 passed all five gates.** The owner’s dashboard readings resolved the remaining account check. The mandatory 100 and optimization 500 monthly analysis scenarios fit all seven complete local workloads. The 1,000 stretch target remains out of reach for the complete ten-match comparison. See the [recalculation](account-capacity.md) and [measurement register](../BENCHMARKS.md). Phase 1 remains closed. No production deployment, remote push, paid upgrade or external AI call was made during this work.

| Sub-phase | Decision | Evidence |
|---|---|---|
| 0A | Completed | Existing PyCharm environment, React and FastAPI application, local PostgreSQL, startup and proxy tests. |
| 0B | Completed | Selective acquisition, interrupted transfer resumed at byte 65,536, cached repeat transferred zero bytes. |
| 0C | Completed | Real GRID event processing, checkpoint recovery, shared and independent decoding parity, replay of recorded observations. |
| 0D | Completed | Authenticated Preview, deployment protection, real VCT job, automated dispatch, browser closure, lease recovery, owner isolation, windows and replay. |
| 0E | Completed | Eight historical scopes, including one partial sample. Four matched local and Preview scope sizes. Measured package size and application resources. Shared account limits reconciled with the operating reserve. |

## Preview access and boundaries

Open the [protected Preview](https://match-room-0d-vswghpcn-ning17.vercel.app) using your Vercel account. Enter the private MATCH_PREVIEW_CODE from the ignored project-root .env.preview.local file. Its initial expiry is December 19 at 8:57 PM Pacific. Keep this file local. [Provisioning and rollback](preview.md) covers the deployment, settings and test commands.

Vercel project valorant-cloud9-x-jet-brains has five Ready Preview builds from this verification. The tested build is `dpl_J8zwBiseGun1s21NZHoiN37TDvrL`. The production URL still points to `dpl_5sFDvcKUTV8kB99oVb7yaCGVjaaT`. The original production session endpoint reported Invalid environment. The application deliberately rejects an unconfigured production runtime. Production was left unchanged.

Both MCP connections worked. Supabase project vswghpcnggjehzbrrtgg has seven recorded migrations including application versions 001–003. The restricted match_app login uses the TLS transaction pooler. The local provisioning script set the password using a SCRAM verifier and placed the internal dispatch value in Vault. Vercel has two plain settings and four sensitive settings scoped to Preview. Administrator credentials remained local. The existing development file and original Preview credential backup are separate.

The managed pg_net queue can be read by other database roles. A small Supabase Edge Function therefore consumes a single-use signed ticket before sending a protection header to the fixed alias. The ticket expires. The worker verifies dispatch authentication independently. The reusable header stays out of the queue. Cron checks for work once a minute and sends nothing while idle. This is the only added hosted component outside the Vercel application and PostgreSQL database.

## Results and performance

[Hosted measurements](hosted.md) and [aggregate JSON with evidence hashes](hosted.json) describe the latest run. The [local checkpoint](phase-0.md), [GRID capacity matrix](capacity.md) and [transfer and database measurements](resources.md) retain the original scope and results.

- The initial 2.481 s median acknowledgement exceeded the one-second goal. Bounded database pooling and avoiding duplicate dispatch reduced it to 1.407 s. Moving the function to sfo1 near the database reduced it to 0.570 s. The final instrumented build measured 0.647 s with a 0.712 s maximum across four concurrent submissions. All four resolved to one job.
- The reference job processed 12 series and 736 rounds. The client observed completion after 3.431 s. During a separate browser test the job finished in 1.772 s in the database. The closed page made zero requests over 12.089 s. The first update on return showed completion.
- Twenty polls measured 267 ms median and 361 ms p95. Twenty reference windows measured 257 ms median and 355 ms p95. Pagination and 43 ordered rounds were checked. Credentials, stale signatures, repeated nonces and requests for another user's result were tested.
- Cron recovered a missed signal in 19.027 s. A second test computed the first step locally against Supabase, deliberately expired the next claim and let the hosted worker resume. Recovery took 52.578 s, including scheduler wait. No second download occurred. The stale worker could not commit.
- At the final database snapshot, 14 jobs shared one result, all 29 relay requests had succeeded and all 19 recorded Cron runs had succeeded. The database occupied 12,392,115 bytes. The deployed task root including Python dependencies contained 59,048,157 bytes in 2,200 regular files. No restricted content or symlinks were detected.
- Across 20 signed matrix requests, 240 matched local and hosted comparisons passed. Median/p95 round-trip time was 303/446 ms. Python process CPU totaled 218.700 ms. Peak sampled process RSS was 82,161,664 bytes. TCP payload received during the measured queries totaled 1,373,890 bytes, including 1,365,100 logical JSON bytes. Client response bodies totaled 56,881 bytes.

## Capacity decision

The local GRID workload processed six analytical modules, including the larger event streams. Restricted files stayed on D:. The protected Preview used a separate [VCT Reference](https://vct-reference.com/dataset) sample with actual series, round results and reported loadouts. Each of the four sizes ran locally and on the Preview using the same VCT input, with cold, warm and incremental policies. The largest comparison used 19 distinct series for two ten-match samples. No positions or intra-round times were inferred. The second pair was absent from the VCT sample.

The following projections divide the remaining 10,039-second analysis budget by each unrounded local mean CPU cost. They use 14,400 seconds minus 41 seconds already consumed across all projects and the full 4,320-second operational reserve. These estimates describe local processing. The separate Preview scenario checks measured traffic, memory, storage and calls.

| Matches per team | Cloud9 vs Sentinels mean CPU s | Projected analyses | Cloud9 GC vs SEN Otters mean CPU s | Projected analyses |
|---:|---:|---:|---:|---:|
| 1 | 2.336 | 4,297 | 1.727 | 5,814 |
| 3 | 5.938 | 1,690 | 3.591 | 2,795 |
| 5 | 7.000 | 1,434 | 7.208 | 1,392 |
| 10 | 15.940 | 629 | 10.380 for 9 + 10 | 967 partial |

All seven complete local cases fit the 100 and 500 scenarios. The complete ten-per-team case exceeds the 1,000 stretch budget by about 5,901 CPU seconds. Its mean would need to fall from 15.940 to 10.039 s, a reduction of about 37%. Priorities remain avoiding repeated decoding, reusing shared series, isolating expensive steps and measuring again with the full feature set. The partial case cannot establish ten-per-team acceptance. A positive standalone single-map case also remains unavailable in the pinned GRID source.

## Account verification and resumption

The Vercel observability query required paid access and the billing API supplied no costs. Supabase MCP exposed no organization-wide egress balance. The owner supplied the [dashboard readings](dashboard.json) on December 12, 2026. Vercel covers all projects over the last 30 days. Supabase covers the Ning organization from December 10, 2026 to January 10, 2027. No provider indicated a quota overrun. [ISSUE-002](../KNOWN_ISSUES.md) is resolved. Account readings cannot isolate the CPU cost of a single Preview job.

The dashboard database size of 26.54 MB is the basis for quota planning. It leaves 473.46 MB under the project cap. The other project's database has an independent cap. Both Supabase egress categories displayed approximately zero usage. The measured query bytes remain real even when rounded dashboard values appear as zero. At 1,000 combinations of the measured VCT workflows, the separate support model projects 312.931 process CPU seconds, 6.393 GB-hours, 46,000 calls, 2,000 relays and 1.333 MB of retained rows. The projection excludes unmeasured overhead. See the [full model and assumptions](account-capacity.md).

Local verification passed 45 Python tests, one Vitest test, TypeScript and Vite build, two Edge browser scenarios, Ruff and the deployment artifact checks. Two Python dependency deprecation warnings and a terminal color warning remain. All six [management documents](../PROGRESS.md) passed validation. The project is on main at 432779b with local changes. The source archive and SHA-256 sidecar are under D:/ValorantIntelligenceData/checkpoints/HANDOFF-0E-003.zip and .zip.sha256. Stop here unless the owner authorizes more work. Do not push main, promote production or begin Phase 1.
