# Phase 1 completion report

**HANDOFF-1F-001 · December 12, 2026 · 11/58 sub-phases (18.97%)**

Phase 1 delivered the six data services and their English display contracts. The owner approved the updated 4.0, 4.1 and 4.2 texts. [The active register](../MASTER_PLAN.md) incorporates REQ-UI-015 through REQ-UI-020 and E2E-36 through E2E-40. This phase verifies the data used by the future interface. Appearance controls begin with authentication in 2A. System-wide theme, keyboard, responsive and visual parity scenarios remain scheduled with those views. No Phase 2 implementation, production release, Git push, paid service or new planning revision occurred.

## Results by checkpoint

| Checkpoint | Delivered and verified | Evidence |
|---|---|---|
| HANDOFF-1A-001 | REQ-DATA-026. Atomic revision publication, search, availability, historical names and lazy rosters. Real revision af23558772 had 857 series, 856 supplements, 817 series with eligible maps and 165 series with differing historical team names. Initial event transfer was zero. | BM-1A-001 |
| HANDOFF-1B-001 | REQ-DATA-027. Independent provider clients, structured exports, conditional refresh, rate limits and separate health and availability labels. Live game build 13.11.00.6022148 and VCT snapshot fa192307 verified. Optional provider exceptions are listed below. | BM-1B-001 |
| HANDOFF-1C-001 | REQ-DATA-028 and REQ-DATA-043. UTC timestamps, participating rosters, map order and field provenance. Five of five inspected candidate pairs matched. The other 43 candidates remain unreviewed. Equivalent patch labels normalize while their originals remain accessible. Conflicting test values were excluded. | BM-1C-001 |
| HANDOFF-1D-001 | REQ-CACHE-003. Match and map components, cache dependencies, versioning, coalescing, eviction and occupancy. Expanding three matches to five reused three, opened two more streams and opened zero on repeat. A model change reused underlying events. | BM-1D-001 |
| HANDOFF-1E-001 | REQ-CACHE-004 and REQ-CACHE-008. Authenticated incremental sync with automatic enqueue, retry leases, integrity checks, expiry and status. Verified 12 VCT summaries from the protected Preview after the local sender exited. Lost acknowledgment recovery uploaded no duplicates. | BM-1E-001 |
| HANDOFF-1F-001 | REQ-FILTER-004, REQ-FILTER-008 through REQ-FILTER-010, REQ-FILTER-012 and REQ-DATA-046. Per-team and per-module coverage, exact filters, shared presets, limits, cancellation and immutable expansion. Tested real local selection and matched permitted service data on Preview. | BM-1F-001 |

**Real selection findings.** Latest Complete returned 9/10 for Cloud9 GC because the source ran out of qualifying series. SEN Otters retained its independent 10/10. In the first nine matches per team, the utility preset was eligible for 8/9 and 7/9 respectively. A separate seven-match test retained incomplete Latest Actual entries. Latest Complete found seven eligible utility matches per team while the independent Default sample kept its original dates. Shared mode aligned the two modules explicitly.

## Measurements

Each local row describes one process run. CPU and elapsed time are separate. Peak memory includes the Python process and imported packages. See [aggregate records](phase-1.json), [method and checkpoint notes](../BENCHMARKS.md) and the [service guide](phase-1.md).

| Local probe | Process CPU seconds | Elapsed seconds | Peak bytes |
|---|---:|---:|---:|
| 1A metadata refresh and roster | 1.73438 | 2.13979 | 101,785,600 |
| 1B provider refresh and reference query | 22.00000 | 25.79654 | 171,220,992 |
| 1C five candidate pairs after normalization | 3.06250 | 3.39797 | 185,880,576 |
| 1D initial, expanded and warm reads | 7.23438 | 8.29244 | 182,714,368 |
| 1E two local sync passes | 0.70312 | 1.71529 | 84,865,024 |
| 1F first measured dual-team coverage search | 40.85938 | 47.49485 | 260,608,000 |
| 1F final cached search | 2.35938 | 2.49103 | 107,532,288 |

The first coverage search started from verified compressed files and some existing processed data. It inspected 18 uncached coverage candidates across the two teams, wrote 8,515,008 file bytes and downloaded zero event bytes. Warm coverage needed zero new candidate inspections. These are individual discovery runs. They do not measure monthly provider billing or replace the six-run Phase 0 throughput baseline.

The first protected synchronization sent 7,170 request body bytes including comparison. A separate 2,951-byte hash check confirmed all 12. Stored summary payloads occupied 1,876 bytes. Reading them with status consumed 4,503 body bytes. The final two-team, two-module protected scope response was 11,840 bytes, with 1.422 seconds client elapsed and 24.626 ms handler process CPU. The deployed function occupied 59,201,691 unpacked bytes. The [protected Preview](https://match-room-0d-vswghpcn-ning17.vercel.app) runs build dpl_BRtMzkHwrbSC7RCKuDjdgSrSjBpe in sfo1. Supabase migrations 004–008 are applied only to the local and designated development databases. The original Preview deployment remains available for rollback.

## Verification and recovery

- Final regression suite passed 80 Python tests, Ruff, one Vitest, TypeScript and Vite build, two local Edge scenarios, startup and artifact checks. Python emitted two dependency deprecation warnings. A worker test initially collided with a concurrent browser worker. Serial runs resolved the interference.
- Verified real provider and historical inputs, current versus historical status, renamed teams, identity ambiguity, incomplete evidence, missing credentials, schema drift, temporary provider outages, throttling, interrupted updates, cache invalidation, synchronization retries, unknown fields and scope ownership. Deliberate fault cases used controlled fixtures. No fabricated output entered the measurements.
- Protected checks covered unauthenticated and cross-owner rejection, duplicate nonce rejection, result and evidence links, identical local and hosted permitted scope fields, browser closure, job completion and paginated replay. No restricted Starter data went to the cloud.
- The workstation connection to the Supabase pool timed out during a repeated sync check. The reader now uses the independently pinned local VCT snapshot for expected values. On the final deployment, all 12 protected HTTP results matched their source version, fields and digests in 40.25 seconds including setup.
- Verified the original HANDOFF-0E-003 checksum, all five protected evidence hashes, the worker hash and equality of the frozen capacity calculation. All thirteen earlier documentation files remain byte-identical. The 4,320-second reserve and historical 10,039-second planning balance remain preserved. Recheck account usage before projecting a new workload.
- Run the [service verification procedures](phase-1.md) and the README test sequence with the PyCharm SDK. Each checkpoint is stored under D:/ValorantIntelligenceData/checkpoints with a SHA-256 sidecar. The final source archive is HANDOFF-1F-001.zip. Database data, dependencies, credentials and source caches are deliberately separate.

## Changed files

| Area | Created | Modified |
|---|---|---|
| Analytics | analytics/components.py, coverage.py, feeds.py | analytics/index.py, store.py, stream.py |
| Services | backend/cache.py, fusion.py, providers.py, scopes.py, sync.py | backend/app.py, history.py, jobs.py |
| PostgreSQL | database/004 through 008, each with up.sql and down.sql | None |
| Evidence | benchmarks/phase1.py, scope_preview.py, sync_preview.py, docs/phase-1.md, phase-1.json, phase-1-report.md | README.md |
| Tests | tests/test_components.py, test_directory.py, test_fusion.py, test_providers.py, test_scopes.py, test_sync.py | tests/test_foundation.py |
| Configuration and checks | None | .env.example, .vercelignore, scripts/artifacts.py, package.py, validate.py |
| Management | None | MASTER_PLAN.md, AGENTS.md, PROGRESS.md, DECISIONS.md, KNOWN_ISSUES.md, BENCHMARKS.md |

The updated planning texts and previously existing workspace changes were preserved. No new Python or npm dependency was needed. The private D: backend configuration and Preview-only signing setting were prepared outside Git.

## Remaining verification and owner action

Revision 4.1 §6.1 permits contract testing when ordinary provider credentials are absent. The unauthenticated and failure paths passed. REQ-DATA-039 retains partial verification. VERIFY-002, VERIFY-005, VERIFY-006 and VERIFY-007 remain open for conditional checks. To verify live current coverage, set GRID_API_KEY and CITO_API_KEY privately on the backend and confirm account quotas. Loopfeed field access, historical prices for other patches and live external exports remain unverified. Chiro, RIB.GG and THESPIKE.GG currently support structured input only. No unauthorized scraping or special access was used. The hosted scope intentionally covers the eligible VCT projection. Current unsupported data remains unavailable.

No owner intervention is required for the verified local and Preview workflows. Preserve [the handoff](../PROGRESS.md) and [known limitations](../KNOWN_ISSUES.md). The next planned task is 2A, access-code and administrator authentication, after separate authorization.
