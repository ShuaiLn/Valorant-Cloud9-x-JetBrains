# Phase 3 completion report

13 December 2026 · Revision 4.2 · HANDOFF-3E-001 · 5 of 5 sub-phases · 22 of 58 overall

The approved Phase 3 gate is met. A visitor with an access code can compare two teams, inspect the samples and sources, run and recover analysis, and open official recordings independently. Unavailable timestamps leave structured evidence accessible. **Live round and kill synchronization remains unverified.** The inspected recordings had no eligible published event index. The player also returned an error on a longer seek. Details and the fallback are below.

[Protected Preview](https://match-room-0d-vswghpcn-ning17.vercel.app) · [Verification guide](phase-3.md) · [Aggregate evidence and hashes](phase-3.json) · [Progress](../PROGRESS.md) · [Phase 2 report](phase-2-report.md) · [Provider supplement](providers.md)

## Delivered functionality and acceptance

| Stage | Delivered | Evidence |
|---|---|---|
| 3A | Responsive navigation, accessible destinations, appearance and session handling, shared feedback, tables, notification dialog and chart containers. Later areas identify unavailable functionality. | Keyboard navigation, focus restoration, session expiry, route retention, contrast and first paint. Black-red, white-red and System. |
| 3B | Team Explorer, dated rosters where available, independent or shared samples, immutable selections, exact match and map choices, latest or custom counts, coverage presets, exclusions and bounded search expansion. | From a 12-series reference sample, LOUD returned 3/5 and Team Vitality 5/5. Reversing dates preserved the prior scope. The keyboard test controlled the availability of expansion and used the real continuation endpoint. Backend tests cover limits, jobs and cancellation. |
| 3C | Overview and Team Intelligence with weighted series, map and round rates, attack and defense, available player and loadout summaries, direct meetings, ECharts bar and radar views, equivalent tables and dated evidence. | A measured local comparison took 7.062 s including login. The unequal samples contained two distinct meetings. Missing fields and conflicting scores are excluded from the affected denominators. The radar restored its original image on switching back to Dark. |
| 3D | Data Center separates field coverage, processing, cache and synchronization. Analysis Manager uses existing durable jobs, history, progress, notifications, retries, cancellation and selected-scope restoration. | Six saved steps with a visible sample shortfall. The controlled budget-pause UI uses saved rows. Database tests exercise real reservations, failures, cancellation, leases and retries. |
| 3E | Official broadcast discovery, verified associations, playlist, player, corrective links, chapter navigation, visit-scoped highlights and direct return to analytics. | Six official links for the Seoul final. Live playback, short seeking, missing data and independent analytics checked. Controlled tests verify exact chapter position, bad candidates, quota failure, publisher restrictions, embed failure and missing credentials. |

The [verification guide](phase-3.md) describes filter semantics. Region depends on explicit event information, side filters select starting sides and roles use current catalog information. The dashboard weights eligible observations by their own denominators. Restricted historical data stays on the workstation. The shared reference projection does not supply the same player and economy fields. The interface discloses those differences.

## Sources and verification limits

- **GRID Open Access** supplied four completed series dated December 11–13, with two five-player rosters per series. This is a time-bounded sample. **GRID File Download** remained unavailable with HTTP 403. Automatic historical acquisition continues through the existing pinned GitHub Starter pipeline and restricted D: cache.
- **VCT Reference** supplied the [public historical dataset](https://vct-reference.com/dataset) used for the local and hosted comparison. Earlier Chiro export checks remain intact. Both sources share VLR lineage. They do not supply independent corroboration. No new redistribution of Chiro, GRID Starter or provider feeds was enabled.
- **Cito** authenticated in protected Preview on build `dpl_CezmR17Y8nxeZWu6XVSA7eAgdh9R`. The initial administrator check was uncached. A second check reused cached health and the visitor request returned HTTP 401. The final build checked the visitor boundary without repeating the live probe. Its 24-hour guard and five-per-minute maximum supplement the UTC monthly caps of 350 local and 31 Preview attempts against a 500-request allowance. Scheduled refresh skips Cito. Remaining credits, external consumption and variable credit weights are unknown.
- **YouTube** matched the [official full broadcast](https://www.youtube.com/watch?v=paXOFTp3Hx0) and five individual uploads for EDward Gaming vs Team Heretics on August 25, 2024, VCT match 378829. The live local API check used the existing owner-managed configuration. Preview offers the verified public links and embed without a hosted YouTube key. Further live discovery requires a permitted public fixture and configured backend. A user never supplies credentials.
- **OpenAI** remained disabled for generation. The archived single-use provider verification remains separate. RIB.GG and THESPIKE.GG remain contract-only. No service was purchased.

### YouTube playback and synchronization

The official player reported PLAYING before and after an appearance change. The [Haven upload](https://www.youtube.com/watch?v=gL_6uSn8qU4) advanced past five seconds. A seek back to one second returned approximately 1.12 s, then 2.04 s after switching themes. A separate 60-second seek reached the requested position and stalled on both the broadcast and map upload. The map diagnostic reported [YouTube IFrame error 5](https://developers.google.com/youtube/iframe_api_reference#onError). This remains a reproducible playback limitation in the tested headless Edge environment. Its underlying cause is unknown.

No eligible publisher round or kill index was available for these recordings. There is no live event-alignment claim. A controlled chapter at 104 seconds tested the exact player argument, external timestamp link and error fallback. This fixture is confined to tests. No event times were inferred from game clocks and no video was archived. If an embed fails, the original link and structured analytics remain available. Review VERIFY-008 with a published, matching index before relying on event-level video navigation.

## Regression and resources

| Check | Result |
|---|---|
| Windows with the project Python 3.12.8 SDK and PostgreSQL 17 | 117 Python tests passed. Ruff and dependency checks passed. Two dependency deprecation warnings remain in AnyIO and Starlette. |
| Frontend | Three Vitest tests, TypeScript and Vite build passed. The bundler ignored two icon-library client directives. The chart module loads separately. |
| Local Edge | 20 scenarios passed in 2.0 minutes. The final sample comparison took 0.915 s. Replay JS heap was 24,909,604 bytes. System appearance tracked the operating system with the radar active, retaining focus and table rows without new analysis, selection or job requests. |
| Local startup | 1.895 s wall time, API 1.453 CPU s with 113,102,848 peak bytes, Vite 0.672 CPU s with 135,458,816 peak bytes. Built frontend 792,874 bytes. Single-run figures preserve the earlier baselines. |
| Protected Preview | The uncredentialed request redirected with HTTP 302. The signed function inventory reported sfo1, 59,359,356 unpacked bytes and no restricted inputs. The dashboard response took 0.420 s and contained 7,399 bytes. The team evidence fingerprint matched local output. |
| Hosted Edge | 20 appearance checks across five views at 360 and 1366 px, 54 same-origin requests, zero page errors. Protected automation intentionally blocks third-party traffic. This run checked playlist links and return to comparison. The live media check ran locally. |
| Background processing | A 736-round reference job completed in 3.752 s with two committed steps. The page closed about 0.924 s after submission. Both closure intervals recorded zero page requests. The separate four-step advanced job restored all saved steps and the notification after reopening. |
| Capacity | The hosted guard reported a 4,320-second reserve, 30% of the 14,400-second Active CPU allocation. The historic [capacity assessment](account-capacity.md) remains frozen. No new account-wide usage, paid capacity or updated monthly workload guarantee is assumed. |

Implementation fixes included correcting a DuckDB date alias against the real VCT snapshot and narrowing the keyboard test to the exact Analysis Manager navigation link. The longer-seek diagnostic is separate from the standard regression suite.

## Deployment, security and recovery

Vercel project `ning17/valorant-cloud9-x-jet-brains` showed one Sensitive CITO_API_KEY entry scoped to Preview and Production, without a branch restriction, custom environment or Development scope. The inspection used metadata only. Provider values stayed server-side. Access-code authentication, separate administration, authenticated dispatch and database isolation are preserved. Neither registration nor API key entry is required from visitors or judges.

The final protected Preview is `dpl_GPzS5yEfdC866baaQR3esPRJkBQ3`. The previous Phase 2 Preview remains `dpl_HX9FmG2Gkm2x7QV99NeDX6Wt6Mvz`. Production stayed at `dpl_5sFDvcKUTV8kB99oVb7yaCGVjaaT`. Only the allowlisted 46 source inputs were sent for Preview. No GitHub push, production release, database migration, new hosting provider or Phase 4 work occurred.

| Checkpoint | Files | Recovery |
|---|---:|---|
| HANDOFF-2F-002 | 184 | Approved baseline, archived provider evidence preserved |
| HANDOFF-3A-001 | 189 | Shell |
| HANDOFF-3B-001 | 194 | Explorer |
| HANDOFF-3C-001 | 199 | Comparison |
| HANDOFF-3D-001 | 202 | Data Center and Analysis Manager |
| HANDOFF-3E-001 | 210 | Integrated application, runbook, report, aggregate evidence and verification scripts |

The checkpoint directory is `D:/ValorantIntelligenceData/checkpoints`. Use the matching .zip.sha256 file, then run scripts.validate and scripts.phase3_checkpoint with the documented SDK. The [evidence manifest](phase-3.json) pins three Preview captures and the five preceding source checkpoints. The verifier checks the approved planning texts, earlier evidence, six management documents, source inventory, release inputs, private-setting exclusions, archive checksums and CRCs. Private configuration, restricted datasets, database backups and the original one-use reservation remain separate.

Stop at HANDOFF-3E-001. Phase 4 requires separate authorization.
