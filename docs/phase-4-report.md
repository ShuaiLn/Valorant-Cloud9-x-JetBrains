# Phase 4 completion and current health

**Revision 5.0 · HANDOFF-4G-001 · 34/78 packages (43.59%) · Phase 4 completed, release withheld**

**Owner approval update** · HANDOFF-4G-001 accepted. [Current authorization and trace](phase-5-authorization.json) and [updated T5 report](phase-4-feasibility.md) supersede the two historical permission holds in the [original report](phase-4-snapshots/phase-4-report.md). Judge release still requires independent O2 evidence and release authorization.

All twelve Phase 4 packages have a delivery record in the [implementation overlay](phase-4.json). The [original matrix](revision-5-trace.csv), [revision changes](revision-5-changes.md), [audit](revision-5-audit.md) and the earlier [blocked replay](phase-4-status.md) remain historical. Completion applies to eligible data and verified fallbacks under the approved client-processing amendment. It does not grant judge access, certify platform capacity or approve predictions.

## Accepted scope and evidence by dependency

| Delivery and evidence | Implementation and verification | Where to use it |
| --- | --- | --- |
| [4H](phase-4-management.md) | Dual inventories, immutable 3E projection, dependency and trace checks, archive comparison, separate release veto | Restore and validate with the management runbook |
| [4I](phase-4-eligibility.md) | Field and audience eligibility, source masks, evidence links, bounded restartable inspection, VCT comparison and budgets | Data Center → Telemetry quality |
| [4A](phase-4-spatial.md) | Versioned map basis, provider transform and reference map, overlay and floor eligibility | Map catalog and projection status |
| [4J](phase-4-spatial.md) | Ordered field reconstruction, native clocks and offsets, breaks, contradictory and missing observations | Observation pages and participant inspection |
| [4B](phase-4-tracks.md) | Exact samples, segments, phases, 500 ms and one-second density, exposure and gap controls | Movement, heatmaps and on-device player summary |
| [4K](phase-4-tracks.md) | Action, damage, elimination and objective timeline with source snapshots | Combat events and Spike timeline |
| [4C](phase-4-profiles.md) | Cast evidence, timing, frequency, prior-frame links and placement eligibility | Utility Placement and Ability Analysis |
| [4D](phase-4-profiles.md) | Inventory histories, distinct carrier observations and attributed use, changes and exclusions | Operator Profiler |
| [4L](phase-4-lifecycle.md) | Lifecycle and interaction evidence, direct links and explicit unsupported stages | Select an ability and inspect source fields |
| [4E](phase-4-device.md) | Real ten-lane replay, map and round selection, speed, playback, seek, participant fields, source timeline, on-device ingestion, recovery and deletion | Match Center → On-device match replay |
| [4F](phase-4-moments.md) | 440 event anchors, role labels, adjustable adjacent windows, state comparisons and focus return | Choose Kill moment |
| [4G](phase-4-deaths.md) | Preceding states, damage, earlier movement, support and contradictory evidence, trade classification, historical recurrence and source jumps | Death evidence and recurring patterns |

Each earlier capture remains tied to its own source tree. The latest build was checked against the shared private projection. Individual packages retain their own playbooks, coverage limitations and benchmark hashes.

## Historical coverage and predictive feasibility

The [Predictive Data Feasibility Report](phase-4-feasibility.md) includes per-task counts and gates, historical team, player, map, patch, tournament, agent, side and lineup breakdowns and the source permission matrix. Of 857 directory series, 817 had eligible maps. At inspection 36 had full private inputs locally. Four teams' latest three cached series yielded ten distinct series after overlap, 26 maps, 581 rounds, 50,786 events and 507,860 player rows. This deliberately selected sample cannot establish population coverage. A separate 12-series VCT round projection supplies 736 records and cannot be added to the independent training sample.

| Field | Measured evidence |
| --- | --- |
| Position and state | 507,860 finite XY, 47,416 eligible health, 32,056 armor, 32,081 life, 29,599 inventory, 47,538 ability lists. No verified main-stream heading or equipped boolean |
| Time | Nominal millisecond stamps. 318,850 living intervals, median 534 ms, p95 7,506 ms. 55,821 gaps above three seconds |
| Exact synchronization at eligible one-second anchors | Five living teammates 1,056 of 41,602, ten living participants 524 of 16,267. At up to 250 ms earlier these increase to 5,786 and 2,257 |
| Utility | 19,628 cast candidates, 19,602 unique supplemental links. No verified placement, trajectory, spatial effect or affected-player labels in the sample |
| Events | 18,828 damage-category records, 18,666 positive deltas, 4,146 eliminations, 1,537 objective actions. Multiple actions can refer to one attempt |

Ten participant lanes track identities and missing fields. They do not establish ten contemporaneous fresh observations. The detailed 4J–4L records refine event attribution after the initial inventory. In one series the 4C and 4L checks matched 2,192 cast keys. The 4D check found 29 possession points and seven attributed uses. Missing attributed use, equipment selection and effect geometry stay unknown. No effect is inferred from proximity.

Historical retrieval remains conditional on compatible state and permission. Tactical class probabilities, individual and group movement, ability timing, placement and sequence, and combat and round forecasts lack independently validated models. Local project training is now permitted. Qualified counts remain unmeasured. Preserve the 200 independent series and 1,000 eligible observation requirements where applicable, time-separated evaluation, task-specific calibration and adaptation checks. Leave constrained Monte Carlo and What-If disabled pending navigation, rules, coverage, permissions and validation. Censor unmodeled interactions.

### Navigation

Lotus led the sample with five maps and 107 rounds. The current Valorant-API atlas uses +Y horizontally and −X vertically at signed normalized scales 0.000072 and −0.000072. The catalog version 13.11 and historical 11.00 observation do not establish compatible geometry. Preserve raw XY, map-specific evidence and historical statistics on all supported maps. Require provider, map UUID, version, patch, plane, matched control points and independent holdouts for overlays. Phase 7J still needs validated walkable areas, floors, nodes, edges, elevation, sites, choke points, barriers and special movement rules. No routes were fabricated.

## Local and hosted operation

The private installation supports its permitted server-side caches and supplements. Protected Preview serves the interface, authentication and allowed projections. An eligible participant or authorized judge can accept the license, load the pinned GitHub directory, select one series, then inspect a complete historical replay and cached analytics without a provider key. Direct credential-free CORS reads, import of a verified matching file, rejection of a changed file, encryption, interruption and restart from the verified file, reuse, and deletion were exercised. The Zstandard and JSONL worker uses a bundled decoder. No dedicated server decompression, new database or hosted reconstructable cache is needed for this path. Source files and evidence stay on the participant device.

First use requires access to GitHub or previously verified metadata for import, a valid application session, secure storage and modern browser APIs. Tested on Windows Edge 159.0.4402.55. Other engines, devices and the largest inputs remain unverified. A missing permission or source yields a reason and the permitted summary where available. The private supplemental views remain subject to their own rights. Hosted VCT round summaries alone cannot reproduce a full replay.

ISSUE-003 is resolved for eligible on-device processing. The [pinned license](https://github.com/cloud9esports/stl-hackathon-2026-grid-starter/blob/af2355877299e99b27e247951415e6fb5a40fc82/LICENSE.md) limits use to the competition grant. Organizer confirmation now permits direct judge access for project evaluation. Require a dedicated judge code and the original source on device. Never expose credentials, route source records through the app or treat access codes as license grants. Keep withdrawal, expiry and deletion controls in force. GRID File Download remains unavailable. Keep partial provider and chapter evidence, including VERIFY-008, separate from verified source access.

## Infrastructure and demand

[Measurements and four cost scenarios](phase-4-eligibility.md) cover the local cache, PostgreSQL, quotas, existing scheduler and service pricing at assessment. [Final device and server measurements](phase-4-deaths.md) include elapsed time, process CPU, memory, SQL allocation and payloads. The selected workload shows no measured need for paid capacity. It does not establish Hobby and Free capacity for the entire judging period. The historical cost comparison lists one-month base scenarios of $0, $20 for Vercel, $25 for Supabase or $45 for both before seats, additional projects and overages. Review again before any approved change. Compute cost is separate from licensing.

Keep 1 GiB compressed, 2 GiB processed and 256 MiB temporary local budgets, with prior pressure controls. In the browser cap each compressed event file at 8 MiB, expanded input at 1 GiB and individual lines at 8 MiB. Each workspace allows 18 direct requests and 32 MiB of source data. Keep up to one encrypted series within 96 MiB per code and origin, usable for up to 24 hours subject to earlier expiry. Purge expired entries on access. Reuse compact comparisons for up to ten series in worker memory until close. Reloading needs a fresh grant. Use the delete control on shared devices or clear site data after access ends. Replay responses are bounded to 100 events and 512 KiB.

Keep the 500 MB PostgreSQL budget including indexes and overhead with review at 350 MB or an earlier provider limit. Retain 30% of the 14,400 s CPU budget, checkpoint by 45 s under the 60 s step limit, apply pressure at 850 MiB and stay below 1 GB per function. Keep hosted raw GRID, new training datasets, model artifacts, prediction and simulation caches at zero until separately cleared and measured. Existing permission and version invalidation still applies.

For a sizing scenario only, 100 first-series opens like this test would consume about 767 MB of direct source bodies across users' devices. Assuming three access checks per open and the protected three-probe average, that is about 1.24 process seconds and 64.8 kB of application response bodies for access alone. At 1,000 opens multiply by ten. This excludes TLS, authentication, polling, competition for resources, retries, other endpoints and static assets. The actual judging workload is unknown. Platform Active CPU returned HTTP 402 at the earlier assessment. No new billing query or purchase was made.

## Regression and release decision

The final local gate passed 170 Python tests in 249.74 s with two warnings, seven Vitest tests and 36 Edge tests. TypeScript, Vite and Ruff passed.  The slowest Python calls were component expansion (18.79 s), failed-step recovery (16.59 s), two-series historical trades (12.88 s) and concurrent acquisition (12.24 s). Keep these independent data and recovery checks at acceptance. During development use focused tests and shared partitions, then run interactive timings separately from heavy work.

The final local and isolated Preview median round changes were 70 and 59 ms. Maximums were 104 and 91 ms including automation, round reads and rendering. The player-map calculation and display took 237 and 143 ms. Directory reads took 977 and 2228 ms. Cached selection p95 was 255 and 102 ms. The full-series digest matched in both environments.

The [health ledger](phase-4-health.json) separates feature acceptance from release permission. The loaded and isolated Preview trials are both preserved. All historical milestones remain intact. The inherited 0–3 checks have incomplete current observations. The aggregate local verdict remains UNKNOWN, protected Preview BLOCKED by the unverified 4I capacity check alongside other unassessed historical scopes, and judge UNKNOWN. No release, public redistribution or production deployment is authorized. The protected Preview still needs its protection layer. Before January 12, 2027, prioritize data rights and a safe judge journey without a hosting login, real capacity reconciliation, device variability, calibration evidence and availability of richer labels.

[JetBrains evidence](jetbrains-evidence/README.md) includes genuine PyCharm inspection findings and reproduction paths. The [4G inspection](jetbrains-evidence/4G.json) led to explicit boolean checks and clearer typing. CLI tests, benchmarks and automated Edge runs are recorded separately. Remaining manual IDE work includes sanitized synthetic breakpoint, stack, profiling, coverage and dataset examples, plus authorized SQL and HTTP Client captures as applicable. The last full local Edge run took 3.8 minutes. No new IDE subscription, AI call, manual screenshot or manual browser test is claimed.

## Recovery and stop point

The six files [MASTER_PLAN](../MASTER_PLAN.md), [AGENTS](../AGENTS.md), [PROGRESS](../PROGRESS.md), [DECISIONS](../DECISIONS.md), [KNOWN_ISSUES](../KNOWN_ISSUES.md) and [BENCHMARKS](../BENCHMARKS.md) and the trace and health overlays are promoted together. Preserve the complete ZIP and its independent SHA-256 sidecar in D:/ValorantIntelligenceData/checkpoints. A differential archive would depend on extra chain integrity and a proven restore. Keep the full snapshot and reuse verified analytical partitions outside it. No secret, provider cache, database or private measurement file belongs inside the ZIP.

Compare the sidecar and trusted digest first. Verify ZIP integrity and membership, restore into a separate empty private workspace and use the project's checked SDK and original authorized evidence store. Follow the [recovery runbook](phase-4-management.md). From the restored root run the following PowerShell commands. The health command returns a nonzero status while the inherited veto is active.

```powershell
$py = 'D:\envs\env\Scripts\python.exe'
Get-FileHash -Algorithm SHA256 -LiteralPath D:\ValorantIntelligenceData\checkpoints\HANDOFF-4G-001.zip
& $py -B -m scripts.validate --revision 4.2
& $py -B -m scripts.validate --revision 5.0
& $py -B -m scripts.recovery
& $py -B -m scripts.verify_deaths
& $py -B -m scripts.health 4G preview
```

Phase 5 is approved. Follow the [live tracker](../PROGRESS.md) after the verified 4G archive. Keep unverified transactions unresolved.
