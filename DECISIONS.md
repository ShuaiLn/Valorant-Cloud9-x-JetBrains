# Architecture decisions
> Frozen implementation header for the archived 58-stage validator<br>
Revision 4.2 | Reviewed 2026-12-13T11:33:14-08:00 | HANDOFF-3E-001 | 22/58 | Last completed 3E

**Revision 5.0 | Phase 6 accepted · Phase 7 accepted under P7.1 | 72/78 (92.31%) | Last completed 8F | HANDOFF-8F-002 | 8F COMPLETED**

**Phase 5 approved.** Follow [Revision 5.0](MASTER_PLAN.md) and [current operations](#phase-5-operations). Planning notes and review logs below record earlier boundaries. Preserve frozen results and private archives. No paid generation, purchases, push, production or redistribution.

## Revision 5.0 planning review

All ADR-001–049 entries remain intact. The [conflict register](MASTER_PLAN.md#authority) applies the latest freeze and preserves field-level restrictions. No new implementation decision was executed. The following design records await review. Each is dated 2026-12-13, proposed, supersedes none and requires the named package tests and six-file evidence.

### ADR-050 — Versioned planning and recovery compatibility

4H · REQ-MGMT-009, REQ-MGMT-011 and owner §15–20. The current checker and recovery verifier bind Revision 4.2 and 58 stages. Preserve the frozen header and inventory alongside separately checked current data. Propose reading each revision under its own schema with archive-specific checks, avoiding edits to old proofs. Dual maintenance ends after compatibility is independently tested. E2E-31–35 and E2E-41 must detect drift and preserve prior archives.

### ADR-051 — Field-level evidence and immutable observation versions

4I–4L, 4A–4G and 5H–5I · REQ-UTILITY-006, REQ-OPERATOR-001, REQ-REPLAY-001 and owner §§4–8. Existing samples cannot prove intervening movement, active selection or effects. Extend the typed stream with independent components, field clocks, provenance, effect roles and validity masks. A single completeness flag would discard independent evidence. Extra local indexes need measured capacity and expiry. Check E2E-42–48, real observations and original decoder parity.

### ADR-052 — Separate inference and hypothetical state

7G–7P and 8G · REQ-ML-003 and owner §§9–10. Favor interpretable conditional baselines, comparable rounds, legal transitions and seeded durable chunks. Evaluate more complex candidates only under their data and cost gates. A free-form generative simulator cannot establish numeric calibration or reproducibility. Carry separate model, support, coverage and simulation uncertainty through inference and reporting. Gate by V and E2E-51–58.

### ADR-053 — Reuse reports and authorize each projection

6C–6F and 7O · REQ-AI-006, REQ-CACHE-009 and owner §§9.9–11. Generate only on authorized actions. Assemble deterministic brief and print views over immutable, attributed sections to avoid repeat charges and scope drift. Recheck rights for presentation, external processing and export independently. This may omit otherwise visible material. Verify E2E-49–50 and E2E-57–58 including revocation.

### ADR-054 — Separate eligibility and uncertainty gates

Proposed 2026-12-13 · 4I, 5H, 7A–7P and 8G · C18–C21. Candidate counts cannot establish trainability. Inventory permitted examples and labels first. Preserve probability minima with hierarchical domain checks. Keep strict and independently tested relaxed contrasts separate with series-level uncertainty. A valid engagement model cannot establish full terminal outcomes. Suppress unsupported estimates and record the independent 7P.C1 verdict. Test E2E-59–62. Extends ADR-051–052.

### ADR-055 — Separate current operation from historical acceptance

Proposed 2026-12-13 · 4H–4L, 4A–4G, 8F and 9C–9E · C22, C23, C26. Frozen results cannot certify a later build. Keep dated health evidence and require feature-level hosted checks early to expose gaps before integration. Use a separate clean final journey to verify free access without weakening development protection. Block broken dependencies and preserve dated results. Test E2E-63, 64 and 67. Extends ADR-050.

### ADR-056 — Decouple printing and measure coaching outcomes

Proposed 2026-12-13 · 6E–6F, 7A, 7F, 7O and 8D · C24–C25. A renderer is unnecessary for training or interactive analysis. Move permission-filtered HTML into 6E and isolate 6F cost while preserving full PDF acceptance. Test both paths and collect direct task evidence independently of application or model tests. Keep impact claims within the observed sample. Test E2E-65–66. Extends ADR-053.

## Register

### ADR-001 — React, TypeScript and Vite frontend

2026-12-12 · Accepted · 0A · REQ-CORE-001 · Supersedes none

The local project foundation gate requires this choice. Considered static pages. Typed reusable components. Local build required. Verify against the 0A acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-002 — Python FastAPI backend

2026-12-12 · Accepted · 0A · REQ-CORE-001 · Supersedes none

The local project foundation gate requires this choice. Considered separate language runtime. Reuse Python validation. Measure worker cost. Verify against the 0A acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-003 — Shared local and hosted Python analytics engine

2026-12-12 · Accepted · 0C · REQ-DATA-011 · Supersedes none

The shared analytical processing gate requires this choice. Considered separate engines. Comparable results. Adapter boundaries. Verify against the 0C acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-004 — PostgreSQL as the primary application database

2026-12-12 · Accepted · 0A · REQ-CORE-001 · Supersedes none

The local project foundation gate requires this choice. Considered embedded database. Durable transactions. Native server required. Verify against the 0A acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-005 — Vercel Hobby and Supabase Free infrastructure

2026-12-12 · Accepted · 0D · REQ-TEST-003 · Supersedes none

The early serverless compatibility test gate requires this choice. Considered paid hosting. Owner limits. Verify actual quotas. Verify against the 0D acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-006 — Automatic selective GRID acquisition

2026-12-12 · Accepted · 0B · REQ-DATA-001 · Supersedes none

The automatic acquisition gate requires this choice. Considered mirror. Minimize transfer. Handle partial downloads. Verify against the 0B acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-007 — Separate compressed and processed local caches

2026-12-12 · Accepted · 0B · REQ-DATA-001 · Supersedes none

The automatic acquisition gate requires this choice. Considered one bucket. Separate budgets. Two eviction policies. Verify against the 0B acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-008 — Shared streaming decompression

2026-12-12 · Accepted · 0C · REQ-DATA-011 · Supersedes none

The shared analytical processing gate requires this choice. Considered per-module streams. Lower CPU. Compare independent passes. Verify against the 0C acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-009 — Compact eligible cloud analytical-result caching

2026-12-12 · Accepted · 1D · REQ-CACHE-003 · Supersedes none

The processing dependencies and cache hardening gate requires this choice. Considered raw telemetry. Minimize storage. Eligibility checks. Verify against the 1D acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-010 — Automatic incremental result synchronization

2026-12-12 · Accepted · 1E · REQ-CACHE-004 · Supersedes none

The automatic local-to-cloud synchronization gate requires this choice. Considered manual export. Automatic refresh. Retry outbox. Verify against the 1E acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-011 — PostgreSQL durable background queue

2026-12-12 · Accepted · 0D · REQ-TEST-003 · Supersedes none

The early serverless compatibility test gate requires this choice. Considered browser task. Durability. Lease fencing. Verify against the 0D acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-012 — Supabase Cron and `pg_net` recovery

2026-12-12 · Accepted · 0D · REQ-TEST-003 · Supersedes none

The early serverless compatibility test gate requires this choice. Considered external scheduler. Independent recovery. Requires extensions. Verify against the 0D acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-013 — Monthly CPU-aware resource scheduling

2026-12-12 · Accepted · 0E · REQ-RESOURCE-002 · Supersedes none

The capacity validation gate requires this choice. Considered fixed cap. Adapt to observed usage. Account reconciliation. Verify against the 0E acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-014 — Initial authenticated polling

2026-12-12 · Accepted · 0D · REQ-TEST-003 · Supersedes none

The early serverless compatibility test gate requires this choice. Considered push. Simple authorization. Measure request cost. Verify against the 0D acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-015 — Optional secure Realtime enhancement

2026-12-12 · Accepted · 7F · REQ-JOB-010 · Supersedes none

The optional secure realtime enhancement gate requires this choice. Considered polling alone. Optional latency reduction. Requires isolation tests. Verify against the 7F acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-016 — Independent team and module match samples

2026-12-12 · Accepted · 0B · REQ-DATA-001 · Supersedes none

The automatic acquisition gate requires this choice. Considered forced intersection. Maintain coverage. Report sample sizes. Verify against the 0B acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-017 — Immutable advanced-analysis scopes

2026-12-12 · Accepted · 2C · REQ-JOB-009 · Supersedes none

The durable job queue and dependency execution gate requires this choice. Considered live filters. Reproducibility. Freeze on submission. Verify against the 2C acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-018 — Paginated time-window replay

2026-12-12 · Accepted · 0D · REQ-TEST-003 · Supersedes none

The early serverless compatibility test gate requires this choice. Considered entire replay. Bound payload. Stable cursors. Verify against the 0D acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-019 — Verified spatial observations and dashed trajectories

2026-12-12 · Accepted · 4B · REQ-MAP-003 · Supersedes none

The heatmaps and movement trajectories gate requires this choice. Considered interpolation. Preserve uncertainty. Show gaps. Verify against the 4B acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-020 — Deterministic backend numerical analytics

2026-12-12 · Accepted · 0C · REQ-DATA-011 · Supersedes none

The shared analytical processing gate requires this choice. Considered generated statistics. Reproducibility. Explicit denominators. Verify against the 0C acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-021 — Owner-managed OpenAI integration

2026-12-12 · Accepted · 6A · REQ-AI-004 · Supersedes none

The openai provider and administrator controls gate requires this choice. Considered visitor keys. Owner spending control. Disable by default. Verify against the 6A acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-022 — All third-party credentials managed through server environments

2026-12-12 · Accepted · 0A · REQ-CORE-001 · Supersedes none

The local project foundation gate requires this choice. Considered persisted keys. Prevent disclosure. Backend configuration. Verify against the 0A acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-023 — Access-code authentication and separate administrator sessions

2026-12-12 · Accepted · 0D · REQ-TEST-003 · Supersedes none

The early serverless compatibility test gate requires this choice. Considered registration. Limit access. Revocable sessions. Verify against the 0D acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-024 — Independent VOD discovery and playback

2026-12-12 · Accepted · 3E · REQ-VOD-001 · Supersedes none

The independent vod retrieval and playback gate requires this choice. Considered coupled video. Avoid dependence. Separate evidence. Verify against the 3E acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-025 — Structured-data-based analysis without video recognition

2026-12-12 · Accepted · 0C · REQ-DATA-011 · Supersedes none

The shared analytical processing gate requires this choice. Considered video recognition. Structured evidence. Incomplete data visible. Verify against the 0C acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-026 — Full local and hosted analytical feature support

2026-12-12 · Accepted · 0D · REQ-TEST-003 · Supersedes none

The early serverless compatibility test gate requires this choice. Considered local features only. Equal interfaces. Check permissions per source. Verify against the 0D acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-027 — Six-file continuous development management

2026-12-12 · Accepted · 0A · REQ-CORE-001 · Supersedes none

The local project foundation gate requires this choice. Considered chat history. Durable recovery. Validate handoffs. Verify against the 0A acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-028 — Independent monthly capacity acceptance for all four workload sizes

2026-12-12 · Accepted · 0E · REQ-RESOURCE-002 · Supersedes none

The capacity validation gate requires this choice. Considered blended workloads. Detect scaling failure. Separate projections. Verify against the 0E acceptance tests in [the plan](MASTER_PLAN.md).

### ADR-029 — Protected Preview dispatch and regional configuration

2026-12-12 · Accepted · 0D · REQ-SEC-003, REQ-JOB-004, REQ-JOB-005 · Extends ADR-012

Managed pg_net grants broad SQL access to its queue. Never place a reusable protection header in it. A dedicated Supabase Free Edge Function validates and consumes an expiring signed ticket before attaching the automation header to a single fixed HTTPS destination. Vercel independently authenticates dispatch and enforces nonce uniqueness. Risks include relay availability and another free-tier invocation. Monitor failed calls and idle schedules. Rotate signing and automation together. Keep the restricted Supavisor connection pool bounded to one retained connection and two overflow connections per function instance. A function-specific region selects sfo1. BM-0D-002 documents the latency effect.

### ADR-030 — Measure application resources and verify account usage separately

2026-12-12 · Accepted · 0E · REQ-RESOURCE-002, REQ-RESOURCE-003, REQ-RESOURCE-011 · Extends ADR-013 and ADR-028

Use identical eligible VCT input and output digests on the workstation and protected Preview. Measure handler CPU, wall time, sampled RSS, response bodies, database growth and TCP payload on an owned database connection. Use the deployed task root to measure files including installed dependencies. Keep the private GRID matrix for heavy telemetry projections. Its CPU scale differs from the VCT round aggregate. Each scope shares an invocation with the other scopes. Limit per-scope projections to its measured processing and count shared request overhead once.

Application counters exclude platform work and other account usage. Check dashboard totals and the current period separately. A rejected usage query leaves capacity verification open. Do not purchase an observability upgrade. Preserve private traces by checksum and publish aggregate data only.

### ADR-031 — Shared account budgets and partial sample handling

2026-12-12 · Accepted · 0E · REQ-RESOURCE-002, REQ-RESOURCE-003, REQ-RESOURCE-011, REQ-DATA-069 and REQ-DATA-070 · Extends ADR-013 and ADR-030

Accept the owner's dashboard readings as account evidence. Vercel's rolling 30 days and Supabase's dated billing cycle cover different periods. Deduct total shared Vercel CPU usage once and retain the full 4,320 s operating reserve. The baseline leaves 10,039 s. Compare each measured mean independently. Protect the 70%, 85% and 95% thresholds. Use project-level database ceilings and organization-wide transfer allowances. Do not combine cached and uncached egress. Rounded provider usage near zero does not invalidate measured network traffic.

Keep the heavy GRID timings separate from hosted VCT measurements and estimate the two costs independently. A partial second pairing cannot satisfy the ten-match requirement. The complete first pairing can. The mandatory 100 and optimization 500 fit all complete cases. Do not impose a fixed monthly cap. Recheck provider limits, the full feature set and the stretch case at the planned reviews.

### ADR-032 — Publish validated directory revisions atomically

2026-12-12T23:14:48-08:00 · Accepted · 1A · REQ-DATA-026, REQ-DATA-033, REQ-AI-009, REQ-UI-008, REQ-UI-019, REQ-UI-020 · Supersedes none.

Changing the active revision before metadata checks can expose a partial update. Serialize refresh, reject inconsistent identities and publish the validated pointer last. Keep game-time names apart from directory aliases. Retry on the next refresh. Verify with BM-1A-001.

### ADR-033 — Provider health and record coverage are independent

2026-12-12T23:22:41-08:00 · Accepted · 1B · REQ-DATA-027, REQ-DATA-039, REQ-DATA-040, REQ-DATA-041, REQ-DATA-042, REQ-RESOURCE-007, REQ-SEC-015, REQ-DATA-071, REQ-UI-019, REQ-UI-020 · Supersedes none.

API success does not guarantee match evidence. Share per-provider minute counters across workers, cache typed responses on D: and restrict exports to structured rows. Use a historical label for snapshot data. External account tests stay separate from isolated contract checks. Verify with BM-1B-001.

### ADR-034 — Conservative evidence alignment

2026-12-12T23:25:58-08:00 · Accepted · 1C · REQ-DATA-028, REQ-DATA-043, REQ-DATA-044, REQ-UI-019, REQ-UI-020 · Supersedes none.

A name match risks merging unrelated squads. Require exact UTC starts, ordered maps and at least four participants per side with unambiguous labels. Keep competing identities separate and exclude contradictory values. Confirm repeated upstream references count once. Verify with BM-1C-001.

### ADR-035 — Separate extraction from filtered results

2026-12-12T23:29:24-08:00 · Accepted · 1D · REQ-CACHE-003, REQ-CACHE-001, REQ-CACHE-005, REQ-DATA-036, REQ-DATA-037, REQ-CACHE-006, REQ-CACHE-007, REQ-UI-019, REQ-UI-020 · Supersedes none.

Split eligible components under a per-match lock. Rejoin a changed supplement by event identity. Project maps from shared rows and include model versions only in dependent keys. Retain previous artifacts for compatible reads and fence shared VCT by policy and audience. Verify with BM-1D-001.

### ADR-036 — Verified compact summary transfer

2026-12-12T23:35:58-08:00 · Accepted · 1E · REQ-CACHE-004, REQ-CACHE-008, REQ-DATA-044, REQ-UI-019, REQ-UI-020 · Supersedes none.

The receiver checks a closed schema against the authorized snapshot before upsert. Per-content comparisons, a signed nonce, lease fencing and expiration handle uncertain acknowledgments and stale permissions. The sender keeps independent status without transmitting credentials or raw events. Verify with BM-1E-001.

### ADR-037 — Freeze owner-scoped samples on resolution

2026-12-12T23:51:54-08:00 · Accepted · 1F · REQ-FILTER-004, REQ-FILTER-006, REQ-DATA-045, REQ-FILTER-007, REQ-FILTER-008, REQ-FILTER-009, REQ-DATA-046, REQ-FILTER-010, REQ-FILTER-012, REQ-UTILITY-005, REQ-FILTER-014, REQ-UI-019, REQ-UI-020 · Supersedes none.

Latest Actual preserves the newest completed records. Latest Complete admits eligible evidence per module, with shared intersections only on request. Persist selected dates, exclusions, budgets and versioned cursors. Expansion creates a child and rejects incompatible revisions. Never replace unknown features or current status with historical claims. Verify with BM-1F-001.

### ADR-038 — Separate administrative sessions and pre-paint appearance

2026-12-13T00:12:49-08:00 · Accepted · 2A · REQ-SEC-006, REQ-SEC-016, REQ-SEC-017, REQ-UI-015, REQ-UI-016, REQ-UI-017, REQ-UI-018, REQ-UI-019, REQ-UI-020

Use independent cookie names and salted scrypt with server-side expiry instead of sharing visitor privileges. Resolve appearance before loading React and keep only a mode string in storage. Verify with BM-2A-001 and [Phase 2 verification](docs/phase-2.md).

### ADR-039 — Backend-only provider configuration and protected status

2026-12-13T00:16:22-08:00 · Accepted · 2B · REQ-CRED-001, REQ-SEC-007, REQ-CRED-005, REQ-CRED-008, REQ-CRED-009, REQ-CRED-010, REQ-SEC-015, REQ-CRED-011, REQ-DATA-071, REQ-SEC-018, REQ-UI-017, REQ-UI-019, REQ-UI-020

Use one backend loader and allowlisted status fields. Ignore malformed optional settings independently. Restrict shared result reads through job ownership. Keep provider failures out of diagnostics. Verify with BM-2B-001 and [Phase 2 verification](docs/phase-2.md).

### ADR-040 — Commit independent map and series results under fenced leases

2026-12-13T02:03:31-08:00 · Accepted · 2C · REQ-JOB-009, REQ-DEPLOY-007, REQ-JOB-012, REQ-DATA-062, REQ-JOB-013, REQ-JOB-014, REQ-DATA-063, REQ-DATA-064, REQ-RESOURCE-010, REQ-DATA-065, REQ-DATA-066, REQ-FILTER-014, REQ-UI-019, REQ-UI-020

Extend the existing worker and immutable selection instead of maintaining two queues. Persist the aggregate checkpoint alongside bounded step results, and retain previously verified results during partial retries. Verify with BM-2C-001 and [Phase 2 verification](docs/phase-2.md).

### ADR-041 — Gate dispatch on eligible work and outstanding one-use tickets

2026-12-13T02:08:46-08:00 · Accepted · 2D · REQ-SEC-008, REQ-DATA-064, REQ-JOB-015, REQ-JOB-016, REQ-SEC-013, REQ-DEPLOY-008, REQ-JOB-018, REQ-JOB-019, REQ-UI-019, REQ-UI-020

Keep the protected relay and one worker claim per signed request. Check eligibility, owner concurrency and unconsumed tickets inside the database before sending. Recover from failed delivery through the one-minute scheduler. Verify with BM-2D-001 and [Phase 2 verification](docs/phase-2.md).

### ADR-042 — Reserve capacity against a locked UTC ledger

2026-12-13T02:13:32-08:00 · Accepted · 2E · REQ-RESOURCE-004, REQ-RESOURCE-011, REQ-DATA-068, REQ-UI-019, REQ-UI-020

Preserve 4,320 s for operations. Lock the monthly ledger in the job transaction, reconcile reservations on each fenced commit and account separately for dashboard observations above measured consumption. Use administrator-only reporting and a generic pause reason. Verify with BM-2E-001 and [Phase 2 verification](docs/phase-2.md).

### ADR-043 — Serialize per-owner changes and commit notifications with results

2026-12-13T02:27:56-08:00 · Accepted · 2F · REQ-SEC-009, REQ-DATA-065, REQ-SEC-014, REQ-DATA-067, REQ-UI-016, REQ-UI-018, REQ-UI-019, REQ-UI-020

Use one locked revision clock per code, paginated deltas and a unique atomic popup claim. Keep read status separate. Refresh only the affected job and retain the existing replay controls. Record short samples as partial even when all available steps succeed. Verify with BM-2F-001 and [Phase 2 verification](docs/phase-2.md).

### ADR-044 - Distinct grants and explicit provider verification

Keep Starter licensing, ordinary GRID account access and Cito terms separate. Test only through backend credentials, record counts and distinguish scheduled candidates from actual starts. Permit scoped judge demonstrations under the Starter grant. Keep unconfirmed third-party processing gated. Exclude Loopfeed from real competition records. A single synthetic test confers no standing generation authority. See [evidence](docs/providers.md) and BM-2F-002.

### ADR-045 — Responsive application shell

2026-12-13T10:44:53-08:00 · Accepted · 3A · HANDOFF-3A-001. Keep one feed mounted and scope destinations to the session. Route changes use fragments and keep sensitive data out of browser storage. See BM-3A-001.

### ADR-046 — Independent samples and reproducible map filters

2026-12-13T10:54:09-08:00 · Accepted · 3B · HANDOFF-3B-001. Use the existing per-owner snapshot and never silently substitute missing observations. Record the exact projected map identifiers for workers and expose filter semantics in the editor. See BM-3B-001.

### ADR-047 — Weighted coaching dashboard

2026-12-13T10:58:24-08:00 · Accepted · 3C · HANDOFF-3C-001. Aggregate underlying units and expose denominators and evidence. Keep head-to-head separate. Use the same backend fields for tables and the deferred chart. See BM-3C-001.

### ADR-048 — Independent coverage and job controls

2026-12-13T11:04:38-08:00 · Accepted · 3D · HANDOFF-3D-001. Use the selected frozen scope for explicit submissions and keep separate quick jobs. Reuse the consolidated feed. Reserve Cito attempts before network calls and deduplicate administrator checks. See BM-3D-001.

### ADR-049 — Keep official recordings independent of structured evidence

2026-12-13T11:33:14-08:00 · Accepted · 3E · HANDOFF-3E-001. Limit discovery to verified public fixtures and the official tour channel. Keep metadata bounded, separate recording and chapter status, and use explicit publisher offsets only. Preserve external links and visit-scoped highlights on player failure. No inference from game clocks, video processing or hosted key transfer. See BM-3E-001 and VERIFY-008.

## Review log

0A opened with 28 accepted baseline decisions.

HANDOFF-0A-001 · 0A · ADR-001, ADR-002, ADR-004, ADR-022, ADR-027. Used a project-only PostgreSQL cluster on D: with SCRAM, limited runtime role and a separate migration connection. No new architectural decisions. Evidence BM-0A-001.

HANDOFF-0B-001 · 0B · ADR-006, ADR-007, ADR-016. No new architectural decisions. Cache dependency versions use file identities. A changed source cannot resolve the old result. Evidence BM-0B-001.

HANDOFF-0C-001 · 0C · ADR-003, ADR-008, ADR-020. The typed JSON projection preserves omitted fields and bypasses unused nested data. Shared analytical semantics unchanged. Evidence BM-0C-001.

HANDOFF-0D-001 · 0D · ADR-011, ADR-012, ADR-014, ADR-018, ADR-023. Use a bounded pool locally after measured latency, retaining stateless preview connections. Project VCT series starts separately from GRID observations. Source roles remain separate. Evidence BM-0D-001.

HANDOFF-0E-001 · 0E · ADR-008, ADR-013, ADR-014, ADR-016, ADR-028. Preserve the initial three runs including slow samples, then add three repetitions after acquisition. Use the arithmetic mean of all six local CPU measurements for each size. Keep the partial historical workload separate. No change to the architecture. Evidence BM-0E-001.

HANDOFF-0D-002 · ADR-029. Actual protected Preview verified. A bounded live connection pool supersedes the initial no-pool Preview implementation. No durable application state lives in the worker.

HANDOFF-0E-002 · 0E reviewed ADR-008, ADR-013, ADR-014, ADR-016, ADR-028 and ADR-029. Added ADR-030 after BM-0E-010 through BM-0E-014. ISSUE-002 remains open. No change to the original data restrictions.

HANDOFF-0E-003 · Reviewed ADR-013, ADR-028, ADR-029 and ADR-030. Adopted ADR-031. BM-0E-015 and BM-0E-016 close ISSUE-002. No change to hosting or data authorization.

Updated 4.0–4.2 approved at Phase 1 entry. REQ-UI-015 through REQ-UI-020 and E2E-36 through E2E-40 apply progressively. Preserve Phase 0 measurements and verify Phase 1 display contracts with each service.

HANDOFF-1A-001 · 1A COMPLETED · REQ-DATA-026, REQ-DATA-033, REQ-AI-009, REQ-UI-008, REQ-UI-019, REQ-UI-020. ADR-032, BM-1A-001. Blockers none.

HANDOFF-1B-001 · 1B COMPLETED · REQ-DATA-027, REQ-DATA-039, REQ-DATA-040, REQ-DATA-041, REQ-DATA-042, REQ-RESOURCE-007, REQ-SEC-015, REQ-DATA-071, REQ-UI-019, REQ-UI-020. ADR-033, BM-1B-001. Blockers none.

HANDOFF-1C-001 · 1C COMPLETED · REQ-DATA-028, REQ-DATA-043, REQ-DATA-044, REQ-UI-019, REQ-UI-020. ADR-034, BM-1C-001. Blockers none.

HANDOFF-1D-001 · 1D COMPLETED · REQ-CACHE-003, REQ-CACHE-001, REQ-CACHE-005, REQ-DATA-036, REQ-DATA-037, REQ-CACHE-006, REQ-CACHE-007, REQ-UI-019, REQ-UI-020. ADR-035, BM-1D-001. Blockers none.

HANDOFF-1E-001 · 1E COMPLETED · REQ-CACHE-004, REQ-CACHE-008, REQ-DATA-044, REQ-UI-019, REQ-UI-020. ADR-036, BM-1E-001. Blockers none.

HANDOFF-1F-001 · 1F COMPLETED · REQ-FILTER-004, REQ-FILTER-006, REQ-DATA-045, REQ-FILTER-007, REQ-FILTER-008, REQ-FILTER-009, REQ-DATA-046, REQ-FILTER-010, REQ-FILTER-012, REQ-UTILITY-005, REQ-FILTER-014, REQ-UI-019, REQ-UI-020. ADR-037, BM-1F-001. Blockers none.

HANDOFF-2A-001 · 2A COMPLETED · REQ-SEC-006, REQ-SEC-016, REQ-SEC-017, REQ-UI-015, REQ-UI-016, REQ-UI-017, REQ-UI-018, REQ-UI-019, REQ-UI-020. ADR-038, BM-2A-001. Blockers none.

HANDOFF-2B-001 · 2B COMPLETED · REQ-CRED-001, REQ-SEC-007, REQ-CRED-005, REQ-CRED-008, REQ-CRED-009, REQ-CRED-010, REQ-SEC-015, REQ-CRED-011, REQ-DATA-071, REQ-SEC-018, REQ-UI-017, REQ-UI-019, REQ-UI-020. ADR-039, BM-2B-001. Blockers none.

HANDOFF-2C-001 · 2C COMPLETED · REQ-JOB-009, REQ-DEPLOY-007, REQ-JOB-012, REQ-DATA-062, REQ-JOB-013, REQ-JOB-014, REQ-DATA-063, REQ-DATA-064, REQ-RESOURCE-010, REQ-DATA-065, REQ-DATA-066, REQ-FILTER-014, REQ-UI-019, REQ-UI-020. ADR-040, BM-2C-001. Blockers none.

HANDOFF-2D-001 · 2D COMPLETED · REQ-SEC-008, REQ-DATA-064, REQ-JOB-015, REQ-JOB-016, REQ-SEC-013, REQ-DEPLOY-008, REQ-JOB-018, REQ-JOB-019, REQ-UI-019, REQ-UI-020. ADR-041, BM-2D-001. Blockers none.

HANDOFF-2E-001 · 2E COMPLETED · REQ-RESOURCE-004, REQ-RESOURCE-011, REQ-DATA-068, REQ-UI-019, REQ-UI-020. ADR-042, BM-2E-001. Blockers none.

HANDOFF-2F-001 · 2F COMPLETED · REQ-SEC-009, REQ-DATA-065, REQ-SEC-014, REQ-DATA-067, REQ-UI-016, REQ-UI-018, REQ-UI-019, REQ-UI-020. ADR-043, BM-2F-001. Blockers none.

HANDOFF-2F-002 - 2F provider supplement - ADR-044, BM-2F-002. [Verification and permissions](docs/providers.md). No production or Phase 3 authorization.

HANDOFF-3A-001 · 3A COMPLETED · ADR-045, BM-3A-001. Responsive application shell. Blockers none.

HANDOFF-3B-001 · 3B COMPLETED · ADR-046, BM-3B-001. Independent samples and reproducible map filters. Blockers none.

HANDOFF-3C-001 · 3C COMPLETED · ADR-047, BM-3C-001. Weighted coaching dashboard. Blockers none.

HANDOFF-3D-001 · 3D COMPLETED · ADR-048, BM-3D-001. Independent coverage and job controls. Blockers none.

HANDOFF-3E-001 · 3E COMPLETED · ADR-049, BM-3E-001. Independent VOD discovery, playback and integrated regression. Blockers none.

## Phase 4 operations

2026-12-13T15:47:14-08:00 · 4H IN_PROGRESS · Owner approved Revision 5.0, all nine amendments and Phase 4 only. 3E archive and approved review verified. Direct prerequisites 0E, 1F, 2F and 3A–3E accepted. Scope includes document compatibility, recovery and the release veto.

HANDOFF-4H-001 · ADR-050 accepted 2026-12-13T15:53:42-08:00. Separate archive verification and active tracking preserve original bytes and line locators. Replacing the historical denominator would break recovery. Explicit grants and dated health observations govern each release scope. Approval does not imply a runtime pass.

### Acceptance of ADR-051 · Field eligibility and audience-specific measurement

HANDOFF-4I-001 · Accepted. Use observable and valid counts by field with a private resumable campaign and authenticated scoped reads. Reject whole-round substitution, inferred prior-frame landings and cross-audience transfer. Keep 250 ms bounded anchors separate from exact points. Apply C11 and §3.3 to record active process time in both runtimes and require separate periodic account reconciliation. A missing platform reading withholds capacity and release. It cannot certify or invalidate the measured VCT masks. Revisit after decoder, purpose, entitlement or deployment changes.

2026-12-13T16:42:50-08:00 · 4A and 4J IN_PROGRESS. Dependencies verified. 4I ZIP b39ab08a81847bc8207cee44c1780b2c33ec892a04e5851eae9ba89e0f080b31. Preserve 4I budgets. Limit observation pages to 512 KiB, 100 events. Require independent holdouts and confirmed floors before overlays. Group compatible Preview checks.

### ADR-057 Catalog reference and calibration fallback

HANDOFF-4A-001 · Accepted. Separate catalog and feed bases. Hold out the three shaded reference regions, reject mismatched patch and floor. Never infer polygons from an icon.

### ADR-058 Field clocks and observation pages

HANDOFF-4J-001 · Accepted. Reduce in feed order, sort for inspection separately, close gaps and bind unpadded signed cursors to scope and query. Keep existing URL validation.

2026-12-13T17:02:13-08:00 · 4B and 4K IN_PROGRESS. Prerequisites and recovery verified. Movement exposure and event ledgers. No unsupported calibration. Retain O1, 512 KiB windows and 4I budgets.

### ADR-059 Sampling density and position evidence

HANDOFF-4B-001 · Accepted. Select at most one point per participant per time bin. Exclude unsupported clocks and unverified geography. Use a separate time strip to expose missing bins.

### ADR-060 Historical game action ledgers

HANDOFF-4K-001 · Accepted. Use independent event keys for attempts and completions. Preserve conflicting terminal evidence and unknown player effects. A win cannot establish an objective action.

2026-12-13T17:20:22-08:00 · 4C and 4D IN_PROGRESS. Prerequisites and recovery verified. Ability and equipment projections. Retain field-specific uncertainty. Retain O1, 512 KiB windows and 4I budgets.

### ADR-061 Cast and placement evidence

HANDOFF-4C-001 · Count only full observed kit opportunities. Exclude ambiguous prior links and require an independent landing event.

### ADR-062 In-game equipment history

HANDOFF-4D-001 · Deduplicate team rounds across carriers. Exclude unsupported duration and acquisition claims.

2026-12-13T21:05:51-08:00 · 4L IN_PROGRESS. Prior checkpoint and dependencies verified. Use direct lifecycle links and withhold unsupported impact. Preserve O1 and 4I budgets.

### ADR-063 Ability stages and interaction evidence

HANDOFF-4L-001 · Censor incomplete intervals. Keep measured, geometrically possible and estimated contact distinct. Require a direct source for actual impact.

2026-12-13T21:15:08-08:00 · 4E IN_PROGRESS. Prior checkpoint and dependencies verified. Bounded historical replay and hosted availability. Preserve O1 and 4I budgets.

### ADR-064 Bounded ten-player replay

HANDOFF-4E-001 · Recheck grants and verified source partitions on reads. Stop at gaps. Keep summary and full-match acceptance separate.

2026-12-13T21:59:54-08:00 · 4E resumed from verified archive 001. Owner authorized an on-device implementation subject to source permission. Original release veto retained pending measurement.

### ADR-065 Bounded ten-player replay

HANDOFF-4E-002 · Keep restricted data on eligible participants' devices. Use verified source bytes and an independent local reference. Reject unlicensed server processing or redistribution.

2026-12-13T22:10:57-08:00 · 4F IN_PROGRESS. Prior checkpoint and dependencies verified. Kill inspection, bounded signed evidence and historical participant lanes. Preserve O1 and 4I budgets.

### ADR-066 Kill moment inspection

HANDOFF-4F-001 · Bind the event to the authorized series and map. Preserve coincident samples and clip both directions at breaks. Show observed roles only.

2026-12-13T22:19:19-08:00 · 4G IN_PROGRESS. Prior checkpoint and dependencies verified. Death evidence, five-second trade checks and comparable independent series. Preserve O1 and 4I budgets.

### ADR-067 Death evidence and cross-series comparison

HANDOFF-4G-001 · Require a directionally linked response within five seconds for an observed trade. Limit recurrence to distinct player-rounds with matching historical identity, team, side, patch, map and agent across independent series. Use encrypted device rounds for map summaries.

## Phase 5 operations

2026-12-13T22:50:29-08:00 · Owner approved HANDOFF-4G-001 and Phase 5 only. This section supersedes earlier stops and permission holds for the two [confirmed GRID purposes](docs/phase-5-authorization.json). Authorized judges may download and process historical data directly on device for evaluation. Local predictive training is permitted within this project at its Phase 7 stages. No model execution in Phase 5. No public access, redistribution, commercial or post-hackathon use, new hosting, production, purchases, paid generation or push.

5A IN_PROGRESS · 0C, 1C, 4D and 4G accepted. Verified all 332 recovery members and sidecar before changes. Scope covers targeted access checks and evidence-backed round economy. Preserve separate validation, quality, feasibility and resource gates.

### ADR-068 Scoped GRID evaluation and predictive training

Preserve the original pinned license and record the owner-relayed organizer confirmation separately. Use a purpose-bound code digest on schema 015. An editable label or self-declared role cannot authorize downloads. Keep the 4E browser worker and encrypted cache. Separate project-local training permission from model eligibility, inference, hosting and release.

### ADR-069 Team and player economy on authorized devices

HANDOFF-5A-001 · Use the verified historical boundaries and require complete team coverage. Treat unmatched inventory, changes of balance and incomplete spending as separate observations.

2026-12-13T23:11:03-08:00 · 5B IN_PROGRESS. Prior checkpoint and dependencies verified. WP-5B · Versioned buy classification, coordination, efficiency and loss-streak recovery. Reuse verified device partitions, withhold unsupported economic categories and check actual historical support. Preserve O1 and 4I budgets.

2026-12-13T23:23:38-08:00 · Owner authorizes GitHub synchronization on development/phase-5 and grouped protected Vercel Preview verification through Phase 5. This supersedes earlier push restrictions for that branch only. Check staged bytes for credentials and restricted data. Preserve main, production, private recovery, quotas and the approved roadmap. No Phase 6. Starting remote main a4812d2 already contains 5A and the 5B start record.

### ADR-070 Buy categories and recovery

HANDOFF-5B-001 · Require a matched evidence version and keep unresolved outcomes censored.

2026-12-13T23:52:44-08:00 · 5C IN_PROGRESS. Prior checkpoint and dependencies verified. Open acceptance of the integrated 5C work. Compare opening balances, earlier observed budgets and legal alternatives. Preserve O1 and 4I budgets.

### ADR-071 Individual and team budgets

HANDOFF-5C-001 · Rank bounded combinations with participant limits and a shared integer cap. Require a matching historical catalog.

2026-12-13T23:52:50-08:00 · 5H IN_PROGRESS. Prior checkpoint and dependencies verified. Open acceptance of the integrated 5H work. Separate timed associations, strict decision matching, possession and attributed use. Preserve O1 and 4I budgets.

### ADR-072 Utility and Operator comparisons

HANDOFF-5H-001 · Use different-series controls without replacement, a five-second clock bin and pre-outcome context. Keep wider matching withheld.

2026-12-13T23:52:56-08:00 · 5I IN_PROGRESS. Prior checkpoint and dependencies verified. Open acceptance of the integrated 5I work. Inspect ordered actions, examples, contrasting rounds and subsequent ten-second windows. Preserve O1 and 4I budgets.

### ADR-073 Sequences and observed follow-up

HANDOFF-5I-001 · Separate lineup, side, patch and phase. Require three nonoverlapping occurrences in at least two series for recurrence.

2026-12-13T23:53:02-08:00 · 5D IN_PROGRESS. Prior checkpoint and dependencies verified. Open acceptance of the integrated 5D work. Compare paired radar tables, map trends, agents, survival and attributed equipment outcomes. Preserve O1 and 4I budgets.

### ADR-074 Player profiles and trends

HANDOFF-5D-001 · Separate unknowns and zero observations. Use rate axes unless an independent eligible role cohort supports ranks.

2026-12-13T23:53:07-08:00 · 5E IN_PROGRESS. Prior checkpoint and dependencies verified. Open acceptance of the integrated 5E work. Evaluate each selected team and its players against disjoint earlier series. Preserve O1 and 4I budgets.

### ADR-075 Team and participant findings

HANDOFF-5E-001 · Keep conditional opportunities separate. Suppress effects below coverage, comparability and series minima.

2026-12-13T23:53:12-08:00 · 5F IN_PROGRESS. Prior checkpoint and dependencies verified. Open acceptance of the integrated 5F work. Separate form, roster and style summaries from shared direct encounters. Preserve O1 and 4I budgets.

### ADR-076 Independent opponent scouting

HANDOFF-5F-001 · Use independent immutable selections and intersect series, map and round only for shared meetings.

2026-12-13T23:53:18-08:00 · 5G IN_PROGRESS. Prior checkpoint and dependencies verified. Open acceptance of the integrated 5G work. Compare map picks, player preferences, lineup outcomes and eligible same-roster alternatives. Preserve O1 and 4I budgets.

### ADR-077 Composition and historical alternatives

HANDOFF-5G-001 · Exclude mirrored agent picks from non-mirror outcomes and respect assignment, map and patch constraints.

### HANDOFF-5G-001-S1 - Phase 5 supplement - 2026-12-14

Retain ADR-072 and the strict series and balance gates. Screen on verified pre-cast context. Compare raw event coordinates without inferring floors or paths. Require index and observed patch agreement for the generated nominal price table. Preserve separate spending, legal bundle and carryover evidence. See the [supplement](docs/phase-5-supplement.md).

### HANDOFF-5G-001-S2 - Phase 5 integration supplement - 2026-12-14

Use source-specific scope projections under one Team Explorer selection. Keep uncertain identities separate and restrict queries to selected maps and independent teams. Reuse normalized rounds and compact device features. Use 500 ms midpoint sampling, 200-unit cells, separate exact XY and time estimates, and the existing historical calibration veto. [Decision evidence](docs/phase-5-integration.md).

### Production authentication maintenance · 2026-12-14

Require matching application and Vercel environments. Production trusts only the HTTPS origin of `VERCEL_PROJECT_PRODUCTION_URL`. Preview keeps the configured `APP_BASE_URL`. Derive a separate Production session key under the existing secret to isolate cookies and login counters on the shared database. Keep the scrypt verifier, access-code digests, permissions and deadlines unchanged.

### Heatmap and replay maintenance · 2026-12-14

[Spatial evidence rules](docs/heatmap-evidence.md) preserve exact XY and field timestamps. Positive health adds bounded life evidence only. Unknown or contradictory life cannot support sampled living density. Clip at life and phase boundaries. Use 500 ms and 200 source units by default. Count visits once per player-round and cell. Smooth cell shares only in the display. Reuse encrypted inputs under their earliest expiry and keep the two comparison samples independent.

### Historical map and replay maintenance · 2026-12-14

[Cross-version registration](docs/spatial-compatibility.md) requires historical geometry and artwork identity, independent controls and holdouts, verified floor and units. Known layout changes veto reuse. The robust camera never qualifies an invalid extent. Preserve raw positions, separate observation trails from label leaders and break trails at missing or uncertain evidence.

### HANDOFF-5G-001-S3 · Historical overlays · 2026-12-14

Keep independent controls, historical compatibility, units and floor mandatory for Verified Overlay. Permit [approximate display](docs/spatial-compatibility.md) only with a confirmed screened patch, supporting axes and scale, no recorded layout break, pinned catalog geometry and art, valid extent and explicit opt-in. Exclude approximate placement from precise analysis, floor analysis and prediction.

### Historical overlay coverage and Gaussian density · 2026-12-15

[Display and eligibility rules](docs/spatial-density.md) separate strict registration from approximate placement. Require patch-specific start and plant support, reviewed orientation, scale and asset pins. Preserve layout vetoes. Clip intersecting cells without moving their centers. Bound and disclose omitted locations, preserve the source index and denominators, and use complete replay extrema. Pool automatic display settings across comparison panels. No estimated density enters evidence.

### PHASE-6-LOCAL-001 · 2026-12-15

For [6A through 6F](docs/phase-6.md) use the existing provider environment, transactional settings lock and durable queue. Limit interpretation to validated action selections. Keep private player and death evidence on the authorized device. Rebuild saved projections from scoped references and reject drift. HTML and the isolated PDF writer share one permission filter. Re-rendering a small document on redemption avoids storing a transferable copy. Retain the master plan unchanged and place local status in the implementation register.

### PHASE-6-ACCEPTANCE-001 · 2026-12-15

Use [server-authored fictional cases](docs/phase-6.md) with a separate pin and no historical inputs. Bind temporary spend to one code, cost version and cumulative ceiling. Count unresolved costs at full reservation across UTC boundaries. Preserve disabled defaults, explicit actions and historical denials.

### PHASE-6-ACCEPTANCE-002 · 2026-12-15

### ADR-078 Deployment-specific discovery and bounded acceptance

Use OPENAI_API_KEY directly. Scope Preview discovery to the deployment so a stale denial cannot mask a corrected credential. Expose only allowlisted status and category in [administrator diagnostics](docs/phase-6.md). Preserve the approved plan as a pinned baseline and validate the six current records separately against its dependencies.

HANDOFF-6A-001 · HANDOFF-6B-001 · HANDOFF-6C-001 · HANDOFF-6D-001 · HANDOFF-6E-001 · HANDOFF-6F-001

### ADR-079 Bind worker claims and delivery to the application environment

Require an inherited restricted login and matching transaction context for each hosted queue. Intersect environment and existing owner policies at the database. Keep account limits shared under the original claim lock and serialize AI budget admission across policies. Sign separate relay and worker messages for a single authorized origin. Preserve existing local synchronization leases and bind each outbox entry and signature to one destination. See [rollout and recovery](docs/worker-routing.md).

Hosted application of ADR-079 · 2026-12-15. Enable each route only after its scoped application passes authentication. Both live consumers inherited the existing grants, so direct login to the parent role was retired. Preserve the single minute schedule and recover forward with a compatible application and relay. Keep local sender activation separate from worker activation. The Production pricing approval passed validation while the administrator policy kept paid and automatic generation off.

## Phase 7 operations

2026-12-15T16:55:46-08:00 · Phase 7 authorized through 7P only. Start 7A and independent 7F. Verified 1B–1D, 2B, 2F, 5D and 6E dependencies, prior 443-member archive, schema 017 baseline and local training purpose. Group dependent implementation in graph order. Keep generation, synchronization, publication and Production disabled. Preserve the approved plan unchanged.

### PHASE-7-LOCAL-001 · 2026-12-15T17:24:37-08:00

### ADR-080 Keep local statistical diagnostics separate from the scenario worker

Use the project grant, a pinned private cohort and authenticated numeric artifacts. The existing scopes store immutable manual versions under an environment-specific namespace without a search cursor. Retain the 017 job queue, fenced steps, account reservations and notification history. A 32-draw commit can be recovered by index. Avoid a second queue or browser database login. Realtime has no measured benefit under an approved subscription grant. Retain polling. Only explicit timing assumptions can run in the Lab until the graph, labels and model gates qualify. Preserve combat censoring. See the [Phase 7 report](docs/phase-7.md) and [work register](docs/phase-7.json).

### PHASE-7-STUDY-002 · 2026-12-15T21:40:14-08:00

### ADR-081 Separate directory, event and utility holdouts

Reuse the pinned directory without downloading a stream for every map. Share normalized event components and preserve a time gap between the three folds. Keep technical model selection on training and development. The second ability study uses 36 previously uninspected utility streams and the original fitting partitions. Model diagnostics stay on the local workstation. The existing protected scenario worker can execute hypothetical charge reservations because their inputs and constraints are explicit. Never convert reservation readiness into a game forecast.

See the [expanded study](docs/phase-7-study.md), [Phase 7 baseline](docs/phase-7.md) and [work register](docs/phase-7.json).

### PHASE-7-GATES-003 · 2026-12-15T22:27:06-08:00

HANDOFF-7A-001 · HANDOFF-7F-001 · See the [gate report](docs/phase-7-gates.md), [Phase 7 history](docs/phase-7.md) and [register](docs/phase-7.json).

### ADR-082 Separate cohort acceptance from predictive release

Accept the reproducible training infrastructure with date, source, missingness, duplicate and grant checks. Keep the two new diagnostic samples outside the frozen evaluations. The registered map adjustment failed subgroup calibration and the ordered utility method lost whole-chain accuracy. Preserve both findings without promotion. Use only linked, eligible final stages for landing estimates.

### ADR-083 Close the optional delivery evaluation with polling

The existing scoped revision feed and durable history passed disconnection, isolation, revocation and duplicate-claim checks. The measured local delay comparison cannot establish quota or hosted transport benefit. Do not activate private subscriptions. Retain the current fallback, session checks and one feed.

### PHASE-7-CONTINUATIONS-004 · 2026-12-15T22:53:17-08:00

See [local results and resumption criteria](docs/phase-7-continuations.md), [Phase 7 history](docs/phase-7.md) and the [register](docs/phase-7.json).

### ADR-084 Bound new analysis by evidence

Keep acceptance fixed at 7A and 7F. End experiments on an exhausted population, a failed bounded comparison or absent external evidence. Require material new support before resuming. Keep observed cast timing and local hypothetical edits separate. Count exact manual schedules without introducing game priors. Preserve the approved plan and previous denials.

### PHASE-7-PRACTICAL-005 · 2026-12-16T00:10:05-08:00

See [P7.1 acceptance and recovery](docs/phase-7-practical.md), [original record](docs/phase-7.md) and [package trace](docs/phase-7-trace.csv).

### ADR-085 Practical research delivery under P7.1

The owner approved targeted replacement of fourteen package deliverables and dependencies. Preserve original advanced requirements and the 7A and 7F decisions. Accept observed frequencies, deterministic scenarios and gated experimental estimates separately. Use only past-available model features, maintain original tests and deny unsupported predictions. Keep GRID local and transient reports off print and external paths. Negative feasibility counts only for 7P, never as successful predictive performance.

HANDOFF-7B-001 · HANDOFF-7C-001 · HANDOFF-7D-001 · HANDOFF-7E-001 · HANDOFF-7G-001 · HANDOFF-7H-001 · HANDOFF-7I-001 · HANDOFF-7J-001 · HANDOFF-7K-001 · HANDOFF-7L-001 · HANDOFF-7M-001 · HANDOFF-7N-001 · HANDOFF-7O-001 · HANDOFF-7P-001

## Phase 8 operations

2026-12-16 Pacific · PHASE-8-INTEGRATION-001 · [Report](docs/phase-8.md) · [Register](docs/phase-8.json)

HANDOFF-8A-001 · HANDOFF-8B-001 · HANDOFF-8C-001 · HANDOFF-8D-001 · HANDOFF-8E-001

### ADR-086 · Keep owner instructions within budget and preserve history

Preserve every historical handoff and original identifier in its authoritative record. Consolidate time-specific operating notes into the plan, provider and phase references. Validate the compact active contract separately from the 58-stage projection. Keep the 32,768-byte setting unchanged. The Phase 8 overlay identifies replacements against the owner-approved 521-member PHASE-7-PRACTICAL-005. Preserve the approved plan, five mutable live records and earlier archive bytes. Rewriting old packages would invalidate their verification.

### ADR-087 · Separate device evaluation from server study access

Use a request-scoped expiring participant grant and deny by default. A judge evaluates approved files on the device. Do not infer server rights from a successful access-code login or a visible route. Clip study lifetime at the earliest cutoff, compare device identity in memory and preserve legitimate local study links. A shared server history grant would widen the permitted audience. BM-8A-001, BM-8B-001 and BM-8E-001.

### ADR-088 · Keep evidence and release decisions independent

Apply ADR-084 and ADR-085 unchanged. A measured local subset cannot fill a missing monthly hosted cell. A scoring fixture cannot supply independent human outcomes. Preserve the 8C and 8D holds, withheld registry, separately verified rollback and original advanced objectives. No additional deployment under this authorization. Resume only the affected verification on material new evidence. BM-8C-001 and BM-8D-001.

## Phase 8 acceptance under P8.1

2026-12-16T14:56:24-08:00 to 2026-12-16T15:09:07-08:00 PHASE-8-ACCEPTANCE-002

[Acceptance and health](docs/phase-8-acceptance.md) / [Register](docs/phase-8-amendment.json) / [Trace](docs/phase-8-trace.csv)

HANDOFF-8C-002 / HANDOFF-8D-002 / HANDOFF-8G-001 / HANDOFF-8F-001

### ADR-089 · Use P8.1 for measurement and numerical acceptance

The owner approved PHASE-8-INTEGRATION-001 and the targeted amendment. Supersede only the 8C and 8D package holds in ADR-088. Preserve the original W8 requirements and prior transitions. Accept BM-8C-002 on measured subsets, resource and application counters. Full monthly capacity remains unknown. Accept BM-8D-002 on numerical reproduction and evidence trace. Preserve 8D.C1 as optional research and the impact veto. Repeating the measurements or synthesizing a study would supply no missing independent evidence.

### ADR-090 · Record the negative release decision and retain the access gate

BM-8G-001 accepts the verified withholding matrix, including the independent combat and terminal vetoes. No forecast, artifact, export, generalization or paid generation authorized. BM-8F-001 accepts the internal rollback evidence only. The protected endpoint requires platform access, so 8F remains blocked on O2. Weakening protection or redeploying the same topology would not verify independent access. Preserve the rehearsal and the separate final URL gate.

## Phase 8 completion

2026-12-16T15:28:12-08:00 to 2026-12-16T15:30:50-08:00 / PHASE-8-FINAL-003 / HANDOFF-8F-002

[Final acceptance](docs/phase-8-completion.md) / [Register](docs/phase-8-amendment.json) / [Trace](docs/phase-8-trace.csv)

### ADR-091 · Accept the protected 8F rehearsal and defer independent access

The owner approved PHASE-8-ACCEPTANCE-002 and amended P8.1 for 8F only. Supersede the 8F hold in ADR-090. Accept BM-8F-002 on the existing internal rehearsal, migration, rollback, security and recovery evidence. Repeating a protected deployment cannot prove judge access. Keep ISSUE-008, VERIFY-037, E2E-67 and O2 for the actual release target. Preserve protection, all forecast restrictions and the six earlier acceptances. No release or Phase 9 authorization.
