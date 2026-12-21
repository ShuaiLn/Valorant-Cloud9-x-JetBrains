# Development instructions
> Frozen implementation header for the archived 58-stage validator<br>
Revision 4.2 | Reviewed 2026-12-13T11:33:14-08:00 | HANDOFF-3E-001 | 22/58 | Last completed 3E

**Revision 5.0 | Phase 6 accepted · Phase 7 accepted under P7.1 | 72/78 (92.31%) | Last completed 8F | HANDOFF-8F-002 | 8F COMPLETED**

## Authority and scope

Use [Revision 5.0](MASTER_PLAN.md#authority), the [P7.1 amendment](MASTER_PLAN.md#p71-practical-amendment) and current [progress](PROGRESS.md). Read [Phase 8 operations](#phase-8-operations) for this authorization. Earlier status, next-action and permission statements in archived material apply only to their own checkpoints.

- Keep all active requirements. Apply C01–C26, the nine [review items](MASTER_PLAN.md#review), A2, A3, S, T, U, P, V, D, I, O, E and W together with applicable inherited clauses. Resolve conflicts in the order in A. Read each [package card](MASTER_PLAN.md#work) with its detailed phase section, direct and inherited dependencies, management table, UI and acceptance tests.
- Use the [trace matrix](docs/revision-5-trace.csv), [change report](docs/revision-5-changes.md) and [audit](docs/revision-5-audit.md) as indexes. Keep approved planning sources, review matrix and original package assignments immutable. Record implementation and approved changes in versioned overlays. Retain every historical REQ, ADR, VERIFY, ISSUE, BM, WP, E2E and handoff ID. Use REQ-VISION group and item numbers for new owner requirements.
- Freeze 0A–0E, 1A–1F, 2A–2F and 3A–3E. Never restart, rewrite, reopen or revalidate those decisions. Keep the application, interfaces, database, tests and evidence intact. Isolate new compatibility failures in authorized 4+ work with justification, regression tests, evidence and fallback. Preserve every completed phase. Assign extensions to later work.
- Use English for code, comments, interfaces, evidence, manuals, presentations and reports. Keep the established architecture, feature set and dependencies. Preserve behavior when refactoring. Shared local and hosted features must use equivalent controls and calculations for identical permitted inputs.
- This application supports offline research and preparation. No live competitive assistant, game client connection, screen capture, automated media extraction, OCR, computer vision or live action advice. Keep hypothetical work offline and isolated from historical records.

## 4.2 Mandatory session-start procedure

1. Read this file, then the current summary, health, handoff and next action in [PROGRESS.md](PROGRESS.md).
2. Review the active requirements, graph, gates and relevant sub-phase in [MASTER_PLAN.md](MASTER_PLAN.md). Read applicable [decisions](DECISIONS.md), open [issues](KNOWN_ISSUES.md) and relevant [benchmarks](BENCHMARKS.md), in that order.
3. Inspect the workspace, Git state and relevant running processes. Reconcile the tracker with actual implementation, including untracked work. Preserve prior changes, unrelated processes and private environments. Do not reconstruct a working image from HEAD alone.
4. Identify the next independently executable task. Continue from the latest verified checkpoint, checking changed inputs or missing evidence. Preserve earlier work across sessions. Confirm authorization, record start time, dependency evidence, scope and versioned inputs before implementation.

### Feasibility stop-loss

Implement and integrate first. Reuse signed inputs, cached features, existing models, measurements, tests, scripts and verified checkpoints when versions, scope, permissions and assumptions match. Batch compatible verification. Use targeted checks while developing and comprehensive regression at mandatory acceptance boundaries. Do not repeat whole suites, context reconstruction, recovery checks, provider investigations or documentation merely because a session changed.

Apply [the feasibility decision](DECISIONS.md#adr-084-bound-new-analysis-by-evidence) and [the resumption criteria](docs/phase-7-continuations.md). Stop a line of work when its eligible population is exhausted, a bounded comparison fails, or required access, coverage, independent evidence or capability is confirmed absent. Record the finding once with the attempted scope, evidence, limit, affected claims, fallback and material change needed to resume. Redirect effort to feasible tasks. Do not reduce thresholds, widen permissions, consume held-out labels or drop failed attempts. Repair actual bugs and retest affected paths. Keep every mandatory gate.

## 4.3 Permanent development instructions

### Credentials and access

- Load provider credentials exclusively from backend environment variables. Use the shared backend credential where applicable. Never implement BYOK, API key fields or credential editing through administrator settings. Missing optional configuration disables only the dependent integration.
- Never expose credentials, code values, session cookies, signed grants, bypass material or private settings through browser bundles, responses, database records, queues, errors, logs, tool output, screenshots, reports, exports or public files. Keep service and administrative URLs separate. Use ignored private configuration only through the established backend loaders. Do not retrieve secrets for document review.
- Preserve access-code-only authentication for visitors and judges, independent administration, secure session and origin checks, least privilege and row-level security. Recheck owner, audience, purpose, revocation and expiry on reads, links, job steps, writes, retries, exports and cache hits. Keep personal settings, job history, costs and notifications isolated. Test cross-code denials and stale links.
- Inspect tracked and proposed files, source history, deployment allowlist, compiled assets, source maps, requests, errors, database exposure, internal endpoints and export paths as applicable. Use sanitized counts and synthetic sentinels. Keep all private data, configuration, archives, captures, keys, models and reconstructable derivatives out of Git and deployment packages.

### Sources, acquisition and retention

- Use [source policy](MASTER_PLAN.md#sources), [capability evidence](docs/phase-1.md), [provider scope](docs/providers.md) and the effective grant. Check source, interface, field, version, historical span, audience, purpose, location, precision, quota, expiry and lineage independently. Intersect permissions across all inputs and derivatives. Unknown permission disables the affected operation. Do not assume public availability permits training, cloud storage, AI, exports or redistribution.
- Automatically discover and acquire requested history. Never require manual match preparation or fetch the entire event collection on initialization. Check caches first. Use content pins, locks, bounded structured downloads, streaming decompression, incremental synchronization and the existing shared extraction. Distinguish integrity decoding from measured analytical passes. Keep restricted caches, GRID outputs, directory labels and lazy rosters outside the repository on D:. Avoid permanent uncompressed copies. Preserve original decoder parity and independent reference calculations.
- Retain documented ordinary access only. No scraping, special GRID application or undocumented interface. Recheck fields and limits only when access or evidence changes. Respect quota guards and scheduled-refresh exclusions. Keep File Download unavailable without entitlement. Directory and delayed state samples, Loopfeed tests and roster matches do not establish event coverage. Use publisher-provided offsets alone for video chapters. Keep VERIFY-008 partial. Do not infer offsets from seeking or fixtures.
- Preserve signed, idempotent, audience-checked transfers and the existing compact VCT allowlist. At most 12 series and 16 KiB per sync batch, re-derived on receipt, seven-day cache with early invalidation. No expansion to private data, prompts, models or reports. Keep automatic local sync disabled. Preserve independent outboxes and route credentials. A stale sender or missing signature needs explicit configuration work before verification.
- Invalidate dependent observations, summaries, indexes, artifacts, explanations, saved references, exports and cached results on changes, expiry or withdrawal. Enforce the earliest cutoff at use and on restoration. Follow the purge and retention rules for private storage and backups. Never revive an expired result from an older release.

### Analytical integrity

- Compute numerical results deterministically in the shared backend or expressly approved device implementation. Never fabricate statistics, observations, probabilities, ratings, placements or missing evidence. Keep actual historical identities and dates, per-field provenance, clocks, precision, uncertainty and exclusions. Preserve differences between unknown, absent, blocked, conflicting, failed, partial, untested and verified zero.
- Team Explorer owns selection. Freeze independent team samples, filters, inclusion order and child scopes. Keep Latest Actual results visible even when incomplete. Never silently substitute older complete matches. Split independent team evidence from direct encounters. Preserve raw patch observations separately from comparability. Invalidate stale views and links on scope changes. Keep the isolated 500-unit benchmark outside operational samples.
- Preserve eligibility, matched denominators, support, weighting, intervals, alternative explanations and counterexamples. Treat series as clusters. Distinguish event order, possession, selection, attributed use and impact. Strict matching and exploratory associations are separate. Wider comparison tiers require independent evaluation. Never imply intent, an unsupported path, definitive death cause or causal effect.
- Keep observed, reconstructed, associated, estimated, hypothetical and generated material visibly distinct. Gate probabilities by task and domain. Verify adaptation independently. Censor unmodeled combat. Show historical alternatives or clear abstention where evidence fails. Never use generated text as numerical evidence or publish an ineligible session.

### Worker, budget and reliability

- Retain the Python/FastAPI engine, typed interfaces, React/TypeScript/Vite, shared UI tokens and charts, PostgreSQL durable jobs, local scheduler, Supabase Free queue and Vercel Hobby. Preserve wire fields, units, signatures, schema compatibility and earlier clients. Use additive migrations and adapters. No alternative worker or new hosting provider.
- Use immutable job inputs and policy digests, transactional reservations, fenced leases and authenticated dispatch. Recheck cancellation and permissions around each slice. Atomically commit output, checkpoint, counters, reconciled holds and terminal notification. Reject stale commits, replay and duplicate work. Recover from the last committed boundary after interruption, process only missing steps and retain eligible results after cancellation. Count repeated decoding and never rebill.
- Preserve the original [operating limits](MASTER_PLAN.md#operations), including checkpoints by 45 seconds, steps under 60 seconds, memory below 1 GB with pressure control at 850 MiB, heartbeat 15 seconds, lease 150 seconds, three attempts, two global jobs and one per code. Keep 90-second dispatch and 75-second HTTP timeout. Stop earlier on pressure. Bound work by measured time, bytes, quotas and simulation counters.
- Reuse only identical compatible products. Include source content, scope, filters, masks, clocks, method versions, rights, audience and relevant model, scenario, report and seed inputs in dependency keys. Exclude cosmetic settings. Preserve legacy signatures, cross-code policy checks, authenticated consolidated polling, original intervals and durable notifications. No private subscription activation.
- Reserve CPU, storage, calls and quotas first. Apply the strictest current, authorized and measured limits. Pause or deny heavy work when constrained. Keep basic and eligible cached functionality. Preserve the 30% Active CPU reserve of 4,320 seconds from 14,400. Account once for existing use and outstanding holds. For each workload divide remaining nonnegative seconds by that size's measured mean uncached CPU, round down and enforce all non-CPU caps. Check actual allocations and billing windows before relying on historical estimates.

### UI, reporting and acceptance

- Apply REQ-UI-015 through REQ-UI-020, R42 §14.4 and E2E-36 through E2E-40 on every service and view. Verify English display contracts, light and dark tokens, saved and system modes, first paint, responsive reflow, contrast, visible keyboard focus, reduced motion, text alternatives and evidence parity. Check denied and partial states. Appearance changes must add no requests, computation, jobs or charges and store only an allowed preference.
- Deliver approved printable HTML before lightweight PDF. Keep ordinary displays, prediction and core coaching independent of the renderer. Recheck sources and grants at assembly and download. Deny unsupported sections and stale exports. Preserve citations, uncertainty, limitations and deterministic alternatives. No implicit generation from navigation, exports, themes or playback. What-If interpretation always requires explicit authorization and action.
- Apply [A2 and A3](MASTER_PLAN.md#authority) and [E2E-01–67](MASTER_PLAN.md#acceptance) at the applicable stage. Require the row-specific checks, full Definition of Done, independent dated real-data comparisons, exceptional fixtures, negative tests, appropriate resource measurements, integration and recovery. Never substitute a fixture, archived build, summary transfer or local projection for a required real or hosted run.
- Keep Unit Test, Integration Test, E2E Test, Real-data Validation, Model Validation and Coach Evaluation separate per build, role, feature and claim. Record PASS, FAIL, BLOCKED, NOT_RUN or justified NOT_APPLICABLE with evidence. Follow [V2](MASTER_PLAN.md#review-9) for the timed and independently scored protocol. Require suitable authorization and consent for outreach, real studies, sharing and release checks. No user impact claim without a study.

## Local verification

Use the previously checked PyCharm SDK at D:\envs\env\Scripts\python.exe, Python 3.12.8. Check against the approved SDK record before use. Do not collect additional IDE evidence. Never install globally. Keep PostgreSQL, caches and temporary measurement data on D: and npm dependencies in frontend. Use [README](README.md) and the matching runbooks. Run pytest and Edge sequentially. Check ports before scripts.startup and include Windows launcher children in measurements.

Run python -B -m scripts.validate with that interpreter. Confirm the graph, unique inventory, dependencies and phase counts separately. The default checker covers 78 packages and the frozen 58-stage projection. Use --revision 4.2 only for the original schema. Use scripts.phase3_checkpoint only on the exact restored 3E tree under authorization for its private-setting and six-file checks. Never run it on revised documents or change an archive to fit a later plan. Later checkpoint-specific commands likewise belong to their exact trees.

### Completion and recovery

- Follow the [management contract](MASTER_PLAN.md#work) and [historical compatibility record](docs/phase-4-management.md). Verify dependency completion first. Track authorized transitions and prior blocked attempts. Count COMPLETED only, once per package, over 78 packages and ten phases. Pending and failed gates earn no credit. Use the regression and new-requirement procedure for mutable work. Verify reopening in disposable copies.
- At each delivery review all six management files together, retaining an explicit no-change review where applicable. Preserve the approved master plan and use implementation overlays for status and evidence. Keep instructions current and concise. Record decisions and alternatives, issues with reproduction and resolution, benchmark scope and measurements. Update progress last. Include start and stop, objective, components, schema/API/environment effects, tests, evidence, limitations, dependencies, release holds, owner actions and next executable task.
- Check ID integrity, assignments, transitions, checksums, trace rows, references, blockers, counts, security and matching handoff before promotion and again afterward. Preserve previous measurements and document corrections alongside them. At a safe stop persist versioned inputs, committed boundary, outstanding work, commands, methods, cursor, limitations and reproducible evidence. Keep private recovery checksums. No automatic promotion.
- Keep Historical Completion separate from Current Health. For each affected capability record build, environment, grant, schema, configuration, dependencies, timestamp, expected and observed behavior, evidence, issue, impact, workaround, owner and retest trigger. Use HEALTHY only after current checks. Preserve DEGRADED, FAILED, BLOCKED, UNKNOWN and justified NOT_APPLICABLE. Propagate the worst required finding through consumers. Missing required evidence vetoes affected release. Isolate optional failures only with tested fallback. Link a successful retest on the target and regress affected consumers before clearing a failure.
- Create exclusive source-only recovery archives from an explicit allowlist. Include the matching management transaction, including valid untracked inputs. Preserve every predecessor and sidecar. Verify SHA-256, CRCs, safe unique relative members, expected inventory and source bytes. Restore into a new empty private directory and compare every byte. Keep databases, backups, settings, provider reservations, quota ledgers, caches, signed study inputs and evidence captures separate. Use matching readers and policy versions. Recheck permissions before restored data becomes available.
- Preserve the protected build for rollback. Drain jobs or resume at committed checkpoints. Restore compatible code, migrations, registry, roles and management evidence together. Verify isolation, continued eligible results and appearance before resuming.

## Review log

Use [the indexed handoffs](PROGRESS.md) for prior decisions and reproduction scope.

- [Foundation and hosted evidence](docs/phase-0-hosted.md) · HANDOFF-0A-001 · HANDOFF-0B-001 · HANDOFF-0C-001 · HANDOFF-0D-001 · HANDOFF-0E-001 · HANDOFF-0D-002 · HANDOFF-0E-002 · HANDOFF-0E-003. Before reusing [hosted measurements](docs/hosted.md), verify the five input hashes in docs/hosted.json. Preserve distinct account periods and use [the frozen capacity assessment](docs/account-capacity.md) only at its stated scope.
- [Data and scope](docs/phase-1-report.md) · HANDOFF-1A-001 · HANDOFF-1B-001 · HANDOFF-1C-001 · HANDOFF-1D-001 · HANDOFF-1E-001 · HANDOFF-1F-001.
- [Security and jobs](docs/phase-2-report.md) · HANDOFF-2A-001 · HANDOFF-2B-001 · HANDOFF-2C-001 · HANDOFF-2D-001 · HANDOFF-2E-001 · HANDOFF-2F-001 · HANDOFF-2F-002. Preserve [verification order](docs/phase-2.md) and the separate provider supplement.
- [Application and playback](docs/phase-3-report.md) · HANDOFF-3A-001 · HANDOFF-3B-001 · HANDOFF-3C-001 · HANDOFF-3D-001 · HANDOFF-3E-001.

## Phase 4 operations

[Overlay](docs/phase-4.json) [Rights](docs/phase-4-feasibility.md). T5/4I only. No downloads. Per invocation cap at 12 memberships, 96 MiB added writes, 120 CPU seconds and 300 elapsed seconds. Retain slice and cache limits. Separate account and feature gates.

- [Spatial](docs/phase-4-spatial.md) [tracks](docs/phase-4-tracks.md) · HANDOFF-4H-001 HANDOFF-4I-001 HANDOFF-4A-001 HANDOFF-4J-001 HANDOFF-4B-001 HANDOFF-4K-001. Pages ≤512 KiB and 100 events. Retain native coordinates, gaps, life boundaries and fallback.
- [Profiles](docs/phase-4-profiles.md) [lifecycle](docs/phase-4-lifecycle.md) · HANDOFF-4C-001 HANDOFF-4D-001 HANDOFF-4L-001. Require direct attribution. Separate cast, deployment, landing, status and target.
- [Replay](docs/phase-4-replay.md) [Device](docs/phase-4-device.md) [inspection](docs/phase-4-moments.md) [Deaths](docs/phase-4-deaths.md) · HANDOFF-4E-001 HANDOFF-4E-002 HANDOFF-4F-001 HANDOFF-4G-001. Preserve both replay decisions. Summaries and reference windows cannot qualify ten-player replay. Test offsets, interruptions, recovery and missing layers.

## Phase 5 operations

[GRID scope](docs/phase-5-authorization.json) · 2026-12-13T22:50:29-08:00. Judge-device evaluation and designated local training only. Preserve source pins, notices and validation, quality, feasibility and resource gates. No public, commercial, post-hackathon, external processing, redistribution, hosted raw data or models, or restricted exports. Stop at withdrawal, revocation, disqualification, termination or February 3, 2027 at 15:00 Pacific, whichever comes first.

Admin-issued participant or judge codes only. No generic or legacy GRID access. Keep private directory, history and replay on device. Use original source and verified partitions. One AES-GCM encrypted series per code and origin, ≤24 hours subject to earlier cutoffs. Enforce revocation on open, restore and expiry.

- [Economy](docs/phase-5-economy.md) [Comparison](docs/phase-5-report.md) · HANDOFF-5A-001 HANDOFF-5B-001 HANDOFF-5C-001 HANDOFF-5H-001 HANDOFF-5I-001 HANDOFF-5D-001 HANDOFF-5E-001 HANDOFF-5F-001 HANDOFF-5G-001. Withhold unsupported buys. Separate balances, receipts and hypotheses. Keep benchmark series disjoint.
- [Supplement](docs/phase-5-supplement.md) [Integration](docs/phase-5-integration.md) [Auth](tests/test_production_auth.py). Preserve S1–S4 and historical image pins.
- [heatmap](docs/heatmap-evidence.md) [geometry](docs/spatial-compatibility.md) [density](docs/spatial-density.md). Separate life, reconstructed support and cells. Verify registration independently with historical controls, holdouts, units, floors, rights and pinned signed geometry. Apply EchoCore §6.1 for display. Smoothing, clipping and approximation confer no analytical evidence.

## Phase 6 operations

[Coaching and export](docs/phase-6.md) · HANDOFF-6A-001 HANDOFF-6B-001 HANDOFF-6C-001 HANDOFF-6D-001 HANDOFF-6E-001 HANDOFF-6F-001. Retain separate 6F and PHASE-6-ACCEPTANCE-002. Synthetic and live testing closed. Offline evidence only. Preserve generation, AI, export and budget holds.

[Routing 017](docs/worker-routing.md) [Issues](KNOWN_ISSUES.md) · BM-2D-003. Preserve scoped origins, logins, one-use grants, shared caps, local isolation, Cron, post-commit eligibility, signed fixed relay and protected NOLOGIN parent. Vault only for internal dispatch. No queued bypass. Use scripts.preview on the authorized fixed origin. Check configuration issues before direct access. Recover only affected routes. No reprovisioning or shared changes for rehearsals.

## Phase 7 operations

PHASE-7-PRACTICAL-005 accepted under P7.1 including 7A and 7F. [Acceptance](docs/phase-7-practical.md) [register](docs/phase-7.json) [trace](docs/phase-7-trace.csv) [history](docs/phase-7.md) [study](docs/phase-7-study.md) [gates](docs/phase-7-gates.md) [Objectives](docs/phase-7-amendment.json). Reserve scripts.phase7_practical for that image. Retain advanced objectives.

HANDOFF-7A-001 HANDOFF-7F-001 HANDOFF-7B-001 HANDOFF-7C-001 HANDOFF-7D-001 HANDOFF-7E-001 HANDOFF-7G-001 HANDOFF-7H-001 HANDOFF-7I-001 HANDOFF-7J-001 HANDOFF-7K-001 HANDOFF-7L-001 HANDOFF-7M-001 HANDOFF-7N-001 HANDOFF-7O-001 HANDOFF-7P-001

ADR-084 and ADR-085. Keep signed experiments participant-local. Exclude both sealed tests, T5 holdout and 13 supplemental outcomes from fitting. Preserve past-only grouped temporal splits, uncertainty, orientation, paired order, abstention and provenance. Private interpretation is transient, screen-only and session-checked for at most five minutes or grant expiry. Allow Level 2 observed edges, schematic manual coverage and constrained timing only. No inferred landing, joint trajectory, causal swing, encounter or terminal win. Retain 7P.C1 veto, per-task minima of 200 independent series and 1,000 observations, baseline, calibration and independent validation. No qualified prediction release.

## Phase 8 operations

### Current authority · EchoCore Revision 3.3 amended

**Authorized stage C0–C8.** Root 72/78 is historical. Override earlier workflow and UI conflicts. Preserve safeguards. Start with Progress.md for status and handoffs. Automatically consult applicable specifications before each implementation and verification step. Except for the root plan, these authorities live in EchoCore-Engineering-Specs/.

- [UIUX plan](UIUX%20plan.md) governs product, UX and reconstruction throughout. Design complete responsive compositions first. Rebuild one independent frontend around validated logic and services. No legacy UI, CSS, renderers or page fallbacks. Preserve selection semantics. Use glass controls over flat content. Unify Analysis, map and timeline. Follow §6.1. Automatically approximate when defensible. Keep reference art without unsupported marks. Raw XY only if no suitable art renders.
- EchoCore-Pre-EC-05-Correction-Plan.md defines correction scope and recovery. Delivery-and-Acceptance.md sets gates and tests. Follow Delivery-Graph.json hard edges within batches C0 → C1/C2/C3 → C4/C5 → C6/C7 → C8. Require C8 acceptance and owner resumption before EC-05, then EC-08 through EC-12.
- Endpoint-Matrix.md governs service and Worker contracts, Metric-Registry.md calculations and eligibility, EchoCore-Requirements-Traceability.md requirement and test coverage.
- Evidence-and-Storage.md governs evidence, rights and persistence. C2 permits necessary automatic additive migrations (018 onward), metadata imports, Storage changes and licensed logo uploads on existing shared Supabase. No separate environment or per-change confirmation. Preserve data, access controls, readers and recovery. Verify affected changes only.
- Batch implementation and targeted checks. Reuse matching evidence and benchmarks. Run comprehensive correction acceptance once at C8 with representative browser and automated checks. Measure changed paths and disclose device limits. Avoid exhaustive manual matrices and capture campaigns. Update the EchoCore ledger last.
- Work locally on `celeste-eureka`. Owner alone pushes and manages release PRs to `main`. Vercel Git handles deployment. Never push, merge, deploy or promote.

### Archived Phase 8

[P8.1](docs/phase-8-acceptance.md) [Register](docs/phase-8-amendment.json) [W8](MASTER_PLAN.md#phase-8) [Initial](docs/phase-8.json) [Recovery](docs/phase-8.md) [Grants](#phase-5-operations). Preserve ADR-084, operating limits and protected predecessor. Preview and rollback closed. Phase 8 grants no new operations, purchases, provider probes, paid generation, sync, configuration changes or IDE evidence.

[O1](MASTER_PLAN.md#review-6). Batch matched authorized checks. Retain 8C subset, 8D audit, unverified 100 monthly uncached analyses per size and 500/1,000 goals. No metric probes. Keep discovery within grants and sender limits. Coach study NOT_RUN. No recruitment or benefit claims. Preserve all 47 prediction holds.

8F accepted under [amended P8.1](docs/phase-8-completion.md) [O2](MASTER_PLAN.md#review-10) on protected rehearsal only. ISSUE-008 and VERIFY-037 remain open. Require free code-only access through judging without platform login, bypass, workstation, local worker or setup. No protection changes, new domains or Phase 9.

Match scripts.phase8_final to PHASE-8-FINAL-003, scripts.phase8_recovery to PHASE-8-ACCEPTANCE-002 and scripts.phase8_checkpoint to PHASE-8-INTEGRATION-001 only.

HANDOFF-8A-001 HANDOFF-8B-001 HANDOFF-8C-001 HANDOFF-8D-001 HANDOFF-8E-001 HANDOFF-8C-002 HANDOFF-8D-002 HANDOFF-8G-001 HANDOFF-8F-001 HANDOFF-8F-002
