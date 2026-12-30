# EchoCore 2.0 Spark — Master Implementation Plan · Revision 3.5.1 with wall-mask and UI amendments

**Contents**

1. [Authority and how to use this plan](#authority-and-how-to-use-this-plan)
2. [Architecture and shared state](#architecture-and-shared-state)
3. [Dashboard and deliberate selection](#dashboard-and-deliberate-selection)
4. [Replay, media and isolated exploration](#replay-media-and-isolated-exploration)
5. [Spatial display and evidence](#spatial-display-and-evidence)
6. [Spatial modes and analytical time](#spatial-modes-and-analytical-time)
7. [Findings, evidence and briefing](#findings-evidence-and-briefing)
8. [Radar and round-based analysis](#radar-and-round-based-analysis)
9. [Operator Profiler](#operator-profiler)
10. [Operator analysis and historical comparison](#operator-analysis-and-historical-comparison)
11. [Utility statistics and method control](#utility-statistics-and-method-control)
12. [Utility interface and event graph](#utility-interface-and-event-graph)
13. [Cast Density and Utility presentation](#cast-density-and-utility-presentation)
14. [Interaction quality and delivery](#interaction-quality-and-delivery)
15. [Conflict and supersession register](#conflict-and-supersession-register)
16. [Screenshot and visual regression register](#screenshot-and-visual-regression-register)
17. [UI removal and preservation register](#ui-removal-and-preservation-register)
18. [Implementation roadmap](#implementation-roadmap)
19. [Resource budgets and recurring capacity checkpoints](#resource-budgets-and-recurring-capacity-checkpoints)
20. [Engineering risk register](#engineering-risk-register)
21. [Acceptance test register](#acceptance-test-register)
22. [Browser validation and integrated journeys](#browser-validation-and-integrated-journeys)
23. [Definition of Done and recovery](#definition-of-done-and-recovery)
24. [Source reconciliation and cell trace](#source-reconciliation-and-cell-trace)
25. [Independent coverage audit](#independent-coverage-audit)
26. [Document verification report](#document-verification-report)

## Authority and how to use this plan

**Revision 3.5.1 · 26 December 2026 · Planning only · celeste-eureka** · **Owner amendment · 27 December 2026.** The wall-mask rule in REQ-VISION-48-753–754 supersedes conflicting fallback language only, including C-E and the dependent Standard, Death and Utility heatmap contracts. Apply it at G8A, G8B, G13, G14 and subsequent reuse. Preserve Raw XY, projection confidence, eligibility, release holds and all other requirements. The document checks and byte counts below describe the pre-amendment plan.

**Owner UI amendment · 28 December 2026 · UI-001.** Apply the seven corrective references in order to Replay (1), analytical intervals (2), metric, attribution and Round controls (3–5), map nodes (6) and history completion (7). These decisions take precedence within that scope. Existing S01–S29 retain their original source identities. The local development exception to REQ-VISION-48-641 ends at this corrective checkpoint. G1 and Production remain BLOCKED. No additional phase or operation is authorized. Historical planning statuses and measurements retain their original dates. See [corrective acceptance](docs/echocore/spark/UI-001.json) and [progress](EchoCore-Engineering-Specs/Progress.md).

The product helps a coach select dated matches, inspect recorded play, test a tactical observation against contrary evidence and build a briefing with a route back to each source. Design the complete journey for a small screen and a desktop before coding. Keep one Analysis workspace even for sparse, mixed-source or partially prepared selections.

Use the phase table to pick the next gate. Each module below contains its part of the requirements traceability matrix. Read its acceptance scenarios, the applicable screenshot rows and the shared contracts together. The source reconciliation, audit and verification sections close the plan. Consult the progress ledger for implementation status. P and NR in the registers refer to the original planning gates.

### Inventory and revision history

| Key | Input and role | Physical finding |
|---|---|---|
| U | Owner's pasted restoration task, §§1–41, SHA-256 0d3848075a9c6da5622ebb4676fbc65d54d5bb106548c5f0c1af765c23c0d6c8 | Governs the 3.5.0 reconstruction and explicit conflict resolutions. |
| D | 2.0 echocore spark.docx, 10,392,130 bytes, SHA-256 6c6bc78f8a85f78303389a13a405f7bf2dae1584884cd7b1210af8f54ac2edac | 798 direct body paragraphs, 166 paragraphs in 10 tables, 964 in reading order. 29 PNGs in 29 drawing references. No additional text in header, footer, footnotes or endnotes. |
| E | EchoCore 2.0 Spark.md before 3.5.0, 29,271 bytes, SHA-256 ca3db364d0f20f5092c1013c231393ca8896d1d55205dff0da18c1473207d371 | Revision 3.4.4 correction report, one level-two heading and nine numbered level-three headings. Recoverable method IDs, window fixture, gates, costs, risks, constraints and preservation instructions. |
| H | Implementation Plan Revision 3.4.3 and the larger 3.4.4 described by E | Neither recovered from this workspace, matching local planning inputs or reachable project history. No separate 3.4.2 is relied on. Sizes and claimed inspections in E do not establish their content. |
| R | Local reference at 6baee49cd4b99252c736a136cbe5001f1e092470 | EchoCore-Engineering-Specs/Metric-Registry.md, Delivery-and-Acceptance.md, Progress.md, docs/heatmap-evidence.md, spatial-compatibility.md, 3.3 analysis handoff and frontend producers named below supply compatibility detail. |
| 3.5.0 | In-place reconstruction started 2026-12-26 19:56 Pacific | Rebuilds the missing master plan, preserves recoverable E constraints, separates alternatives from defaults and supplies new executable design choices and tests. No change to application, schema, grants, prior acceptance or release status. |
| AM | Owner’s Implementation Plan Amendment §§1–11, 26 December 2026 | Supersedes conflicting behavior only for startup, access, recovery and spatial controls. §8 specifies transitions, §9 assigns phases, §10 assigns tests and §11 limits this edit to the plan. |
| 3.5.1 | In-place amendment started 2026-12-26 20:40 Pacific on the saved 333,497-byte Revision 3.5.0, SHA-256 84ac2591ef5abd966bf4a3a4ba82c566a9f6a375de6f4c0e78e2fb93730c1e3e | Retains all 485 prior requirement identities and adds REQ-VISION-48-1121 through REQ-VISION-48-1161. All SP work and application tests remain outstanding. |

Apply AM first for the changes it specifies. Otherwise resolve conflicts in order U and subsequent direct decisions, D including annotated images, compatible E engineering, then R and design decisions in this revision. A screenshot illustrates a state, defect or example. Its incidental text does not authorize an operation. Earlier implementation and file delivery instructions have their historical scope. No live assistant, client connection, capture, media analysis, OCR, computer vision, unsolicited model call, new data right, provider investigation or release is part of this plan. Preserve historical 72/78 separately from the EchoCore ledger and new SP gates. Release remains blocked, including ISSUE-008 and VERIFY-037. No SP completion follows from an earlier acceptance.

### Reading the integrated matrix

P numbers count direct body paragraphs from one. F numbers include table paragraphs in document order. Tn.r means table n, row r, all cells left to right including translated labels and values. S numbers map to exact drawings below. AM, U and E numbers identify sections of those inputs. Where a row cites several inputs its effective rule applies to their intersection. The source intent column is an English précis. The right-hand rule is the test oracle, extended by the named owner, module text, shared contracts and any conflict decision. Independent outcomes have separate rows. Repeated instructions, examples and inseparable field groups share the rule they constrain.

Use full REQ-VISION identifiers as printed. Short numeric references elsewhere expand by the unique suffix in this matrix. E identifies REQ-VISION-46-402 through REQ-VISION-46-604 and REQ-VISION-47-605 through REQ-VISION-47-636 as legacy **ranges**. Reserve all 203 + 32 = 235 slots, including the explicitly identified REQ-VISION-47-619. The suffix 619 alone has an individual recoverable obligation. No reliable per-row mapping exists for the other 234. Do not assign reconstructed clauses to those identities. Reconcile by text and evidence if the predecessor returns. The reported 27 chapters and ten approvals are unverified historical claims. Group 48 starts at 637. Amendment rows follow their owning module’s earlier rows, so document order differs from numeric order. Keep these IDs stable in subsequent revisions.

Each module header supplies the module, owning phase, dependency and retained data columns for every row beneath it. The last column reads **documentation / supersession / implementation / verification**. F = fully specified, K = conflict resolved with a specified rule, N = no supersession, C-* = see conflict disposition, P = planned work, NR = NOT_RUN. A pending alternative does not leave an ambiguous default. Acceptance IDs are expanded below. Each AT case asserts every mapped row, including guard conditions. All UI rows require browser and visual evidence under the browser matrix. The registers index the same obligations without counting them twice.

**Amendment priorities.** P0 covers refresh, route validity, GRID loss and reload, initial progress, legacy access removal and persistent access (AM §§1–5, 7). P1 covers removal of Camera & Layers and automatic spatial setup (AM §6). The shared phase and verification duties inherit the priority of the behavior they test. All documentation and interface text remain English-only.

## Architecture and shared state

Keep the existing Python/FastAPI engine, typed API v1 and schema 020, React/TypeScript/Vite UI, device Worker, PostgreSQL durable jobs, local scheduler, Supabase Free queue and Vercel Hobby boundaries. Use additive typed adapters behind current capability checks. Keep legacy clients, signatures, units and storage readers. No new endpoints, migrations, credentials or hosting are presumed. Do numerical work deterministically in the authorized runtime. Never send private device data away for computation. Preserve independent personal settings, costs, jobs and notifications.

### Wire and ownership contracts

| Immutable record | Required fields | Validation and lifetime |
|---|---|---|
| SourceRef | provider, interface, source revision and content digest, stream partition, origin (device/server), audience, code-bound opaque scope, purpose, policy revision and earliest cutoff | Origin is independent of provider. Recheck rights on read, resume, cache hit, evidence open, job step, projection, download and restore. Unknown rights block the affected operation. |
| Membership | historical team ID, roster as of play, own/opponent role, ordered explicit series set per team, inclusion/exclusion, direct encounter flag, cutoff and filters | Deduplicate exact membership, keep independent samples separate. Freeze order and incomplete Latest Actual. Never replace with an older complete series. |
| GameRef | source + series ID + match ID + game/map instance ID, canonical map, ordinal, raw patch, comparability key, teams, dated start | A series is a provider contest. Match is the selected contest record, with a documented one-to-one alias when the source exposes only series. A map is one played game. Neither name, index, score nor date is a primary key. |
| RoundRef / EventRef | GameRef + regulation or OT round identity + session/segment, event ID, exact source tick, sequence and ordinal, actors, attributed item, life, precision and evidence handles | Order by integer nanoseconds, sequence, ordinal, stable ID. Transfer ticks as decimal strings. Keep conflicting ties unresolved. Use half-open intervals except inclusive response endpoints and selected point ranges. |
| AnalysisScope | Membership + active team, GameRef, round set, player IDs, Agent, side, phase, ability, item, family, evidence layer, range, scope kind, historical cutoff and comparable members | Current Map, Selected Matches and Historical have separate populations. Include compatible source masks, algorithms, policy, relevant model, scenario, report and seed inputs in dependency keys. A focus change reorders compatible facts. Exclude appearance and camera from analytical keys. |
| Request / Preparation | workspace, worker generation, monotonic intent epoch, scoped key digest, operation, attempt, cursor, reservation ID, completed and total units if known, stage, outcome and reason | Compare all ownership fields before replacing state, including cache and background responses. A→B→A has three epochs. Never infer completion from percentage. |
| Projection / View | GameRef, asset, geometry, transform, mask, floor and method pins, quality level, bounds, uncertainty, forward/inverse pair, consumer-local camera, mode, range and cursor | Invalidate incompatible picks, overlays and tooltips together. Store navigation state separately from source observations. |
| Result / Return | scope digest, contribution IDs, eligibility and exclusions by field, counters, coverage, method and policy versions, evidence resolver, tab, filters, expansions, focus target, scroll and viewport | Resolve exact evidence through a typed in-app action. Validate internal returns under a fresh intent. On actual access expiry remove affected protected state and explain the available action in plain English. Cache expiry alone affects data readiness. |
| Navigation intent | document instance, entry kind, target, bound workspace and scope, current intent epoch, validated return handle | A new document cannot inherit an active workspace from a route string, history entry, saved selection, grant or cache. Only a validated live context can resolve an internal destination. |
| Access and availability | authentication, device authorization, effective data rights, required GRID partitions, cache validity per partition, Worker readiness and active Analysis context | Check each independently. A cache hit grants no rights. A missing file, disconnection or absent context provides no evidence of revocation. Unknown rights suspend protected operations. |
| Recovery attempt | current Request identity, interrupted operation, required content pins, missing units, last committed cursor, compatible Result / Return reference and progress owner | Keep one current attempt per operation and one visible recovery dialog for the active workspace. Retain bounded references under existing permissions. No new private copy or persisted authorization material. |

### Lifecycle inherited by every module

1. Resolve the document entry and route before mounting a destination. Validate and freeze input. An explicit change increments intent, cancels obsolete readers and invalidates affected selections, calculations, links, saved references and displays. Retain compatible tabs, controls, evidence and independently valid results. Rebuild only missing products. Filter controls and rendered data commit under one identity.
2. Idle shows the next action. Pending reserves final dimensions with a labeled skeleton and busy state. Disable only dependent actions. Initial GRID work uses the top bar. Start Analysis alone uses full-viewport measured progress and reachable cancellation. Show actual stage and units when total is unknown. A stalled read reaches timed recovery, including at 14%. Navigation never starts expensive work implicitly.
3. Ready renders checked results. Empty names the active scope and offers change or clear. For expected coverage gaps, Partial lists available items and relevant omissions, without silently changing scopes. Show known zero only with complete eligible evidence. Unknown uses “—” and a short reason. Distinguish absent, conflicting, unsupported, withheld, failed and pending. A denominator of zero yields no rate. A missing optional module cannot remove siblings. On unexpected loss of a required input, withhold every dependent result until recovery.
4. Transient failure retains valid content and targeted Retry. Permanent absence disables retry until inputs or capabilities change. Cancellation releases work after the committed cursor. Within a valid workspace Back restores authorized controls first, then content, local scroll, focus and camera without implicit reanalysis. If only a child selection is incompatible, show its selector in place and require a new choice. A missing workspace follows the route guard. A missing GRID input in a live workspace follows data recovery.
5. A module exits only after the assigned cases, negative register, image comparisons, source and resource checks succeed on that build. Require evidence of empty, error, partial, denied, recovery and compatible return in its normal layout. A stale commit, wrong identity, missing evidence, unexplained numerical drift or inaccessible essential control fails the gate.

### Entry, access and recovery transitions

Classify navigation before processing persisted state or dispatching destination reads. A full document reload always resolves to Selection. For other entries validate the active workspace, audience, source, selected membership and requested target at the precision required by the route. A valid context identifies the intended analysis even if its Worker or data is unavailable. Never reconstruct that intent from a cache hit. A real access restriction always blocks protected content, including while a route is being resolved.

| Scenario | Required transition and visible outcome | Requirement IDs | Acceptance |
| --- | --- | --- | --- |
| Refresh on Selection | Stay on Selection with valid preferences and access. | 1143–1145 | AT-REFRESH |
| Refresh on Replay | Open Selection directly at any match, map, round, event or cursor. | 1143–1145 | AT-REFRESH |
| Refresh on Detailed Analysis | Open Selection directly from any module, including an open detail view. | 1143–1145 | AT-REFRESH |
| Refresh on Coach Briefing | Open Selection directly, without restoring a briefing or its source workspace. | 1143–1145 | AT-REFRESH |
| Direct `#analysis/replay` without context | Replace the invalid destination with Selection before rendering. | 1146–1147 | AT-ROUTE-GUARD |
| Other invalid Analysis destination | Apply the same guard to every context-dependent route and restored history entry. | 1146–1147 | AT-ROUTE-GUARD |
| Valid internal Replay navigation | Resolve the intended match, game, round and event, pause there and preserve Return. | 715–717, 1148 | AT-ROUTE-GUARD |
| Initial GRID work begins | Show the top bar immediately through initialization, restoration or acquisition. | 1129–1132 | AT-GRID-PROGRESS |
| Valid cached GRID data | Reuse verified permitted units without downloading them again. | 1128, 1134 | AT-ACCESS-SEPARATION, AT-GRID-RELOAD |
| Required GRID input disappears during Analysis | Withdraw affected output, recover automatically and show one reload dialog only if still needed. Stay in Analysis. | 1133, 1136–1140 | AT-GRID-LOSS |
| GRID reload succeeds | Validate pins and intent, then automatically resume the interrupted operation once if still current. | 1134–1135, 1141–1142 | AT-GRID-RELOAD |
| Temporary Worker failure | Restart from checked resources and the committed cursor, without an access prompt. | 1124, 1138 | AT-ACCESS-RESTORE, AT-GRID-LOSS |
| Valid access after refresh | Restore silently while Selection remains the destination. | 1123–1125 | AT-ACCESS-RESTORE |
| Cached data expires with valid access | Enforce deletion at cutoff. Recover required units under the existing grant without prompting again for access. | 1126–1128, 1134 | AT-ACCESS-SEPARATION, AT-GRID-RELOAD |
| Authorization genuinely revoked | Block use immediately, invalidate affected material and offer only permitted recovery guidance. | 1125, 1151 | AT-ACCESS-RESTORE, AT-LEGACY-ACCESS-REMOVAL |
| Enter Replay | Set camera, orientation, projection and eligible recorded layers automatically. | 1154–1156 | AT-AUTO-LAYERS |
| Enter Heatmap | Initialize the applicable metric and evidence layers automatically, including Death Heatmap. | 1155–1157 | AT-AUTO-LAYERS |
| Legacy Camera & Layers | Never mount or expose the panel in any mode or state. | 1152–1153 | AT-CAMERA-REMOVAL |
| Legacy Device access ended interface | Never mount or expose the notification or any of its parts. | 1149–1151 | AT-LEGACY-ACCESS-REMOVAL |

### Engineering foundations

**SP-00** · Depends on source pins and current handoff. Retain original readers, evidence, scope and authorization.

| Requirement ID | Source | Type | Source intent | Effective requirement and acceptance oracle | Test | Status |
| --- | --- | --- | --- | --- | --- | --- |
| REQ-VISION-48-637 | E §2.3 | PRESERVE | Compatibility | Keep API v1, schema 020 and typed records above. Register every producer, consumer and reader revision before modifying them. | AT-BASE | F / N / P / NR |
| REQ-VISION-48-638 | U §33 | TEST | Baseline | Pin source inventory, test fixtures, identity graph, measurements and rollback image before SP changes. | AT-BASE | F / N / P / NR |
| REQ-VISION-48-639 | E §2.3 | SECURITY | Authorization | Require access code, separate admin, origin/session and row checks. Keep backend secrets out of settings, bundles, logs, errors, screenshots, queues and exports. | AT-BASE | F / N / P / NR |
| REQ-VISION-48-640 | U §32 | DATA | Analytical boundaries | Preserve signed clocks, original observations, exclusions, eligibility, uncertainty and occurrence IDs through every projection. | AT-BASE | F / N / P / NR |
| REQ-VISION-48-641 | U §32 | SECURITY | Isolation | Grants intersect across inputs. Purge revoked and expired derivatives, links and backups under existing retention rules. Never restore them from old caches. | AT-BASE | F / N / P / NR |
| REQ-VISION-48-642 | U §32 | PRESERVE | Runtime | Retain Python/FastAPI, typed API v1, schema 020, React/TypeScript/Vite and existing Worker boundaries. No alternative runtime to bypass grants. | AT-BASE | F / N / P / NR |
| REQ-VISION-48-643 | U §32 | SECURITY | Scope | Recheck read, write, cache, denial and restore across two codes, origins and purposes using synthetic sentinels. | AT-BASE | F / N / P / NR |
| REQ-VISION-48-644 | U §32 | DATA | Clock | Preserve integer source ticks, session boundaries, source order and conflicting precision through independent calculations. | AT-BASE | F / N / P / NR |
| REQ-VISION-48-1121 | AM §9 | TEST | Startup baseline | Document the current first render, route handling, authentication, device access, storage lifetime, Worker restart, recovery and legacy UI paths on cold and warm entry. Record actual behavior separately from these target transitions. | AT-BASE | F / N / P / NR |

### Worker capacity

**SP-01A** · Depends on G1 baseline and source readers. Retain unique compact contributions and evidence references.

| Requirement ID | Source | Type | Source intent | Effective requirement and acceptance oracle | Test | Status |
| --- | --- | --- | --- | --- | --- | --- |
| REQ-VISION-48-645 | E §5 | PERFORMANCE | Separate storage | Apply every class and threshold in the capacity section. Record exclusive and shared ownership at allocation, transfer and release. | AT-BUDGET | F / N / P / NR |
| REQ-VISION-48-646 | E §5.3 | TEST | Recurring checkpoints | Run CAP-01 through CAP-09 in their assigned phases using M and Q. Estimates may inform design only. | AT-BUDGET | F / N / P / NR |
| REQ-VISION-48-647 | E §5.7 | ANALYTICAL | Exact equivalence | Union canonical opportunities before summing counts. Preserve identical results for any supported order and batch size. | AT-BUDGET | F / N / P / NR |
| REQ-VISION-48-648 | P792 | PERFORMANCE | Compact Worker | Use event IDs, shared dictionaries, paged resolvers and on-demand detail. Do not retain full event objects in each module. | AT-BUDGET | F / N / P / NR |
| REQ-VISION-48-649 | E §5.8 | RECOVERY | Capacity breach | Gate publication, keep eligible work, reclaim inactive projections and retest consumers. No silent population reduction. | AT-BUDGET | F / N / P / NR |
| REQ-VISION-48-650 | E §5.1 | PERFORMANCE | Serialization | Reject envelopes over 524,288 bytes and split event pages above 100 events even below byte limit. | AT-BUDGET | F / N / P / NR |
| REQ-VISION-48-651 | E §5.2 | PERFORMANCE | Headroom | Investigate measured analytical use above 7,168 KiB. Never publish above 8,192 KiB. | AT-BUDGET | F / N / P / NR |
| REQ-VISION-48-652 | E §5.6 | PERFORMANCE | Growth | Measure ≥20 complete settled cycles per applicable interaction family. Diagnose unbounded growth and orphaned objects. | AT-BUDGET | F / N / P / NR |
| REQ-VISION-48-653 | E §5.7 | ANALYTICAL | Pooling | Compare eligible identities and exact 10/12 pooled reference against naive averaging under permutations and restarts. | AT-BUDGET | F / N / P / NR |
| REQ-VISION-48-1122 | AM §9 | PERFORMANCE | Recovery overhead | Measure recovery references, pending work, progress listeners and replacement Workers against each existing limit. Account for peak overlap, release after cancellation and settled growth. Preserve the original M and Q checks. | AT-BUDGET | F / N / P / NR |

### Acquisition and replacement

**SP-01B** · Depends on G2 and CAP-01. Retain original streams, compact history and verified commit cursor.

| Requirement ID | Source | Type | Source intent | Effective requirement and acceptance oracle | Test | Status |
| --- | --- | --- | --- | --- | --- | --- |
| REQ-VISION-48-654 | E §5.1 | PERFORMANCE | Bounded intake | Preflight the manifest, lock content pins, stream bounded pages, check compressed caches first and share extraction. No eager event collection or manual preparation. | AT-ACQUIRE | F / N / P / NR |
| REQ-VISION-48-655 | E §7 | RECOVERY | Restart ledger | Persist authorized counters and reservations outside the Worker for this logical workspace. On uncertainty reconcile before spending, never reset on reload or replacement. | AT-ACQUIRE | F / N / P / NR |
| REQ-VISION-48-656 | E §7 | RECOVERY | Foreground swap | Prepare B metadata and compact pages separately. Validate the intended manifest and grant, fence readers, release A residency before materializing B, publish only a complete verified swap. | AT-ACQUIRE | F / N / P / NR |
| REQ-VISION-48-657 | E §7 · AM §3 | PRESERVE | Late failure | Keep an authorized labeled A render snapshot and its recovery handle until commit while its evidence remains valid. Failed B remains pending or failed separately. If required A data is lost, withhold the affected render and recover A under current rights. | AT-ACQUIRE | K / C-U / P / NR |
| REQ-VISION-48-658 | U §32 | SECURITY | Storage lifecycle | One encrypted series per code and origin with authenticated binding and at most 24 hours. Recheck consent and earliest cutoff on reopen. No cross-code reuse. | AT-ACQUIRE | F / N / P / NR |
| REQ-VISION-48-659 | E §5.6 | RECOVERY | Eviction | Evict least recently used inactive reconstructable history on item eleven. Keep membership and compact provenance for repeatable page reconstruction. Pause when reconstruction is unavailable. | AT-ACQUIRE | F / N / P / NR |
| REQ-VISION-48-660 | E §5.1 | PERFORMANCE | Quota | Reserve attempts, bytes and time before streaming. Stop at the strictest live cap even for 25 or 50 selected series. | AT-ACQUIRE | F / N / P / NR |
| REQ-VISION-48-661 | E §5.1 | PERFORMANCE | Residency | One full series, ten compact histories, compressed position class ≤32 MiB, encrypted source class ≤96 MiB. Never pool budgets. | AT-ACQUIRE | F / N / P / NR |
| REQ-VISION-48-662 | U §32 | RECOVERY | Active ownership | Protect active references during compaction. If cancellation interrupts eviction, preserve the last verified manifest and remove incomplete derivatives. | AT-ACQUIRE | F / N / P / NR |
| REQ-VISION-48-1123 | AM §7 | SECURITY | Silent startup | Restore valid authentication and device authorization independently at startup, including after refresh. Use established silent renewal when supported and allowed. Recheck effective permissions before exposing data. | AT-ACCESS-RESTORE | K / C-T / P / NR |
| REQ-VISION-48-1124 | AM §7 | PRESERVE | Access continuity | Retain valid access across Selection, navigation, module switches, Worker restarts and compatible session restoration. No extra confirmation, artificial timeout or new grant solely because the app restarted. | AT-ACCESS-RESTORE | F / N / P / NR |
| REQ-VISION-48-1125 | AM §5, 7 | SECURITY | Genuine access boundary | Enforce existing expiry, explicit logout, invalid credentials, provider requirements and revocation. Stop protected use and apply existing purge rules. Never renew around a denial or reauthenticate after logout without user intent. | AT-ACCESS-RESTORE | K / C-T / P / NR |
| REQ-VISION-48-1126 | AM §7 | DATA | Independent checks | Represent authentication, device permission, effective source rights, required GRID availability, local cache availability and active Analysis context independently. Check missing, invalid and temporarily unverifiable states separately. | AT-ACCESS-SEPARATION | K / C-T / P / NR |
| REQ-VISION-48-1127 | AM §7 | RECOVERY | Temporary interruption | Treat network, Worker, storage and cache failures as availability or verification problems. Retry the failed check when possible. Never infer access expiry or demand authorization from those failures. | AT-ACCESS-SEPARATION | K / C-T / P / NR |
| REQ-VISION-48-1128 | AM §1, 7 | SECURITY | Cache lifetime | Reuse valid authorized data on demand. Purge expired or invalid units and affected derivatives without revoking valid device access. Preserve all earlier cutoffs, including the 24-hour maximum. No lifetime reset on read, restart or renewal. | AT-ACCESS-SEPARATION | K / C-T / P / NR |
| REQ-VISION-48-1129 | AM §4 | UI | Initial GRID loading | Show a slim, clearly visible horizontal bar at the application’s top edge as soon as GRID initialization, restoration or acquisition starts. Keep it visible across stages through validated completion. Use the existing EchoCore red accent. | AT-GRID-PROGRESS | K / C-V / P / NR |
| REQ-VISION-48-1130 | AM §4 | UX | Truthful progress | Animate smoothly between measured values only. Without a meaningful total use an indeterminate indicator and stage text. Respect reduced motion. Never simulate progress or infer success from a percentage. | AT-GRID-PROGRESS | K / C-V / P / NR |
| REQ-VISION-48-1131 | AM §4 | PRESERVE | Separate progress | Keep unrelated controls interactive. Disable only unavailable dependencies. Preserve the separate full-viewport Start Analysis experience, its progress, recovery and cancellation. | AT-GRID-PROGRESS | K / C-V / P / NR |
| REQ-VISION-48-1132 | AM §4 | RECOVERY | Bar ownership | Only the current generation can advance, cancel, fail, retry or finish its bar. Clear on success or cancellation. On failure or timeout replace the bar with an actionable Retry or Reload state. Never leave a stalled indicator. | AT-GRID-PROGRESS | K / C-V / P / NR |
| REQ-VISION-48-1133 | AM §3, 5 | UI | GRID Data Unavailable | When automatic recovery cannot supply required GRID data and access permits reload, present the single accessible dialog specified below. Offer Reload GRID Data and Return to Selection. | AT-GRID-RELOAD | K / C-U / P / NR |
| REQ-VISION-48-1134 | AM §3, 7 | RECOVERY | Selective reload | Validate current grants, manifest and committed units before acquisition. Reuse intact partitions. Reload only absent or invalid units at the smallest supported granularity under existing reservations and limits. | AT-GRID-RELOAD | K / C-U / P / NR |
| REQ-VISION-48-1135 | AM §3 | RECOVERY | Resume intent | Retain the interrupted operation and compatible interaction state. After successful validation automatically resume exactly once at the last committed boundary if the original context still owns the request. | AT-GRID-RELOAD | K / C-U / P / NR |

**Initial progress.** Start the indicator with the first GRID operation, including a warm restore. Do not manufacture a load just to show the bar. Use a named progressbar with completed and total units for a stable measured stage. Label stage changes, omit a percentage and numeric accessibility value for unknown totals and use a static status under reduced motion. A completed transfer can still require validation. Keep the bar active with the correct stage until commit. On loss of forward progress use the existing operation deadlines and show recovery. Never apply the initial counter to Start Analysis or reset Start’s clock.

**Recovery dialog.** Use EchoCore’s existing spacing, typography, surfaces, contrast and action hierarchy in both themes. Announce the title and description together, focus the primary action and keep keyboard focus within the open dialog. Fit both actions on narrow screens. Escape closes to a safe paused state with a reachable way to reopen recovery. Restore focus to the interrupted control when valid.

> **GRID Data Unavailable**
>
> Some required match data is no longer available on this device. Reload the data to continue your analysis.
>
> **Reload GRID Data** (primary) · **Return to Selection** (secondary)

Reload requests data within the app. It never refreshes the document. Show real progress on that attempt and re-enable the action on a recoverable failure in the same dialog. If the provider supports repair only for a complete source unit, reacquire that unit within the original caps. An entitlement, quota or permanent source block keeps the affected action unavailable with an explanation and the next permitted step. Return to Selection explicitly abandons the interrupted intent, fences outstanding work and preserves valid access, eligible caches and committed accounting.

### Series loading priority

**SP-01C** · Depends on G3 and immutable scope. Retain explicit selection, preload queue and navigation snapshot.

| Requirement ID | Source | Type | Source intent | Effective requirement and acceptance oracle | Test | Status |
| --- | --- | --- | --- | --- | --- | --- |
| REQ-VISION-48-663 | P55 · P445 · AM §1–2 | UX | Explicit match | The last deliberate choice wins within a valid workspace, including restoration of a still-valid explicit selection. A full refresh opens Selection and never resumes Analysis from that choice. | AT-RACE | K / C-D / P / NR |
| REQ-VISION-48-664 | P55 · AM §2 | UX | Ready-first loading | Prioritize a readily available member only for bounded background preparation. Invite a game choice on Selection or inside a valid workspace needing a child selection. Guard Analysis routes without context before any prompt. Show requested game progress in place. | AT-RACE | K / C-D / P / NR |
| REQ-VISION-48-665 | P447 | REMOVE | Wrong default | Remove first-map redirects across series, including on slow, missing and failed targets. | AT-RACE | K / C-D / P / NR |
| REQ-VISION-48-666 | U §5 | DATA | Identity checks | Recheck full game, patch, historical membership, request generation and rights at every publish. Incompatible responses cannot write the active store. | AT-RACE | F / N / P / NR |
| REQ-VISION-48-667 | P440 · P446 | PRESERVE | Cross-module state | Carry only compatible selections between views. An invalid player clears locally without changing the match or scope. | AT-RACE | F / N / P / NR |
| REQ-VISION-48-668 | P448 | RECOVERY | Failed choice | Preserve intended match, game, filters and tab for recovery. Never retitle the previous render with the new selection. | AT-RACE | F / N / P / NR |

### Retry and loading recovery

**SP-01C** · Depends on G3, generation fencing and commit ledger. Retain active Replay, job cursor, filters, scroll and completed modules.

| Requirement ID | Source | Type | Source intent | Effective requirement and acceptance oracle | Test | Status |
| --- | --- | --- | --- | --- | --- | --- |
| REQ-VISION-48-669 | P21 · S06 | RECOVERY | Findings still absent after Retry | Retry the failed scoped Findings read, or its missing producer step if absent. Clear rejected promises, stale error, timeout and incomplete projection. Keep compatible verified pages. | AT-RETRY | F / N / P / NR |
| REQ-VISION-48-670 | U §7 | UX | Repeated clicks | Coalesce by scope, failed operation and cursor. Disable while pending, announce progress, then re-enable on recoverable failure with reason and next action. | AT-RETRY | F / N / P / NR |
| REQ-VISION-48-671 | U §7 · AM §5, 7 | RECOVERY | Distinguish outcomes | Distinguish missing source, no observations, denial and revocation. Recheck permissions before resume and restore valid access silently. Seek user action only when access truly requires it. Never retry permanent absence in a loop. | AT-RETRY | K / C-T / P / NR |
| REQ-VISION-48-672 | P794 | RECOVERY | Cancellation and resumption | Abort stale work on filters. Reattach to the committed boundary on restart. Do not rebill or rewind compatible results. | AT-RETRY | F / N / P / NR |
| REQ-VISION-48-673 | P794 | RECOVERY | Stalled Start | Measure stage progress, detect disconnect and timeout, expose recovery and cancellation. Forbid a silent return to Selection. | AT-START | F / N / P / NR |
| REQ-VISION-48-674 | E §6 | TEST | Reproduction | Reproduce independently from a clean browser state and a restored profile. Record timing, observed scope and why an unreproduced failure stays open. | AT-START | F / N / P / NR |
| REQ-VISION-48-675 | P794 · AM §1–3 | RECOVERY | Start routing | Keep the active journey on stage failure. Explicit Retry resumes failed Start work. During that journey only deliberate cancellation, editing or Return to Selection reopens Selection. Full reload and invalid route entry follow their own guards. | AT-START | K / C-S / P / NR |
| REQ-VISION-48-1136 | AM §3 | DATA | Detect unexpected loss | Check required units against the pinned manifest at restoration, read, resume, Worker failure and before publish. Detect missing or evicted data, invalidation, failed restore, corruption and unrecoverable Worker state. | AT-GRID-LOSS | F / N / P / NR |
| REQ-VISION-48-1137 | AM §3 | RECOVERY | Protect visible results | Immediately stop affected reads and hide invalid, incomplete or unrelated outputs and actions. Keep the intended workspace and independent valid results. Never silently return to Selection on loss. | AT-GRID-LOSS | K / C-U / P / NR |
| REQ-VISION-48-1138 | AM §3, 7 | RECOVERY | Automatic recovery | First revalidate access, reconnect or replace the Worker when needed and reconstruct from eligible existing resources. Resume automatically on success without a prompt or duplicate work. | AT-GRID-LOSS | K / C-U / P / NR |
| REQ-VISION-48-1139 | AM §3 | RECOVERY | Single interruption | If required data remains unavailable after bounded automatic recovery, present one reload dialog. Merge repeated failures for the current scope. No stacked dialogs or automatic retry loop. | AT-GRID-LOSS | K / C-U / P / NR |
| REQ-VISION-48-1140 | AM §3, 7 | RECOVERY | Distinguish causes | Keep optional absence, true zero, unsupported evidence, normal first acquisition, temporary connectivity loss and genuine access denial distinct from loss of expected GRID data. Use the applicable local state. | AT-GRID-LOSS | K / C-T / P / NR |
| REQ-VISION-48-1141 | AM §3–4 | RECOVERY | Retry coordination | Coalesce repeated Reload and Retry actions for the same failed operation and cursor. Retry only the missing work under a fresh attempt, with preserved accounting and usable failure feedback. | AT-GRID-RELOAD | K / C-U / P / NR |
| REQ-VISION-48-1142 | AM §3–4 | RECOVERY | Reject obsolete events | Fence old attempts at loss, restart, cancellation, intent change and successful recovery. Reject late progress, results, errors, dialog updates and cleanup from superseded requests, including A→B→A. | AT-GRID-RELOAD | K / C-U / P / NR |

**Recovery order.** On a required read failure or a loss signal, compare the authorized manifest with verified resident and stored units. Recheck on foreground return and before exposing restored content. Validate integrity, source revision, reader, owner, origin and cutoff. Quarantine suspect input from use. Preserve independently valid evidence only. Loss of an optional layer or a redundant copy with all required units intact never triggers the dialog.

Keep the intended series, match, GameRef, round, player, event, filters, module, timeline range and cursor, compatible camera, focus, expansion, scroll and return path as bounded references. Fence the failed reader before rebuilding. Reconcile reservations and try authorized local recovery before asking for reload. Validate the repaired data and compare the live document, workspace, scope, intent, Worker generation, operation, attempt and cursor before committing or clearing progress. Resume only the interrupted, still-authorized operation. A newer choice wins even if the same map is selected again. Discard obsolete callbacks without erasing the new attempt’s error, progress or result.

## Dashboard and deliberate selection

Keep the workspace entry path and evidence destinations distinct from the six analysis tabs. Put Own Team (optional) and Opponent (required) on either side of a centered versus label. Below, place team-specific history tabs, filters, multi-row matches with map chips, then Analysis Focus and Start Analysis. Keep accessible labels and stable widths while assets load. Maintain a separate draft for each team. Selection identifies members. Opening a game sets the foreground target.

**Before first paint.** Resolve a full browser reload to Selection even with a valid prior workspace, pending recovery, saved hash or late session restore. Replace any incompatible history entry before mounting a page or starting destination effects. Start valid access restoration silently in parallel. Do not wait on the old match to display Selection. No Analysis flash, confirmation, recovery interstitial or missing-context prompt. The same rule covers cold and warm reloads.

For direct entry, bookmarks, new tabs, history traversal and restored URLs, guard every context-dependent Analysis route, including `#analysis/replay`. Replace an invalid target once with Selection. Back and Forward must not bounce between entries. Normal internal navigation, including a compatible browser history return, revalidates the destination and preserves state. An unauthorized or stale evidence handle within an otherwise valid workspace keeps the scoped explanation required by AT-LINKS. It cannot open another target. Loss of data for an identified active workspace goes to recovery in place.

**Access presentation.** Remove the entire legacy notification. Its exact negative test strings are “Device access ended.”, “The private selection was cleared.”, “Authorization expired.”, “Review access” and its own “Dismiss”. Remove its banners, dialog, wrappers, borders, icons, gaps, dedicated components and event paths. Keep unrelated dismissal actions and security enforcement. Never expose internal authorization terms, technical codes or storage internals during ordinary use. For a genuine access requirement show only the permitted next action, for example “Sign in to continue” when sign-in can resolve it. Do not offer a data reload as a way around lost permission.

### Dashboard

**SP-02** · Depends on G4 and G5, membership and preparation state. Retain history, selected IDs, team roles, active focus and parallel team samples.

| Requirement ID | Source | Type | Source intent | Effective requirement and acceptance oracle | Test | Status |
| --- | --- | --- | --- | --- | --- | --- |
| REQ-VISION-48-676 | P1 · S01 | REPLACE | Expanded navigation | Show Selection, Analysis and Coach Briefing as direct entries. Collapse intelligence destinations into Analysis. Retain settings and notifications outside this group. | AT-MENU | F / N / P / NR |
| REQ-VISION-48-677 | P1 · S01 · AM §2 | REMOVE | Green-boxed affordance | Delete the Selection disclosure chevron and redundant nested expanders. Each valid destination opens directly. An Analysis entry without a valid context goes directly to Selection. | AT-MENU | K / C-S / P / NR |
| REQ-VISION-48-678 | P4 · S02 | REMOVE | Calendar | Remove calendar icon and date-range summary as the match presentation. Retain advanced date filters. | AT-MENU | F / N / P / NR |
| REQ-VISION-48-679 | P4 · S02 | UI | History | Show multiple dated competition / participants / map-score rows inline by default. Search and filter without obscuring the active choice. | AT-MENU | F / N / P / NR |
| REQ-VISION-48-680 | P4 · S02 | UX | Active choice | After team change clear its incompatible matches. Require an explicit eligible selection per included sample before Start. Empty list offers filter reset. | AT-MENU | K / C-D / P / NR |
| REQ-VISION-48-681 | P4 · S02 | REMOVE | Recent 3 default | Never preselect Recent 3 or any history on a fresh team. Render no misleading recent badge. | AT-MENU | F / N / P / NR |
| REQ-VISION-48-682 | P8 · S03 | HIDE | Selected Historical Series | Suppress whole duplicate block, heading, rows and whitespace on Selection and redundant detail views. Retain primary selection rows. | AT-MENU | F / N / P / NR |
| REQ-VISION-48-683 | P12 · S05 | REPLACE | Analysis Focus | Replace modal with an anchored single-select dropdown. Default General Analysis. Offer Attack Patterns, Defensive Patterns, Operator Intelligence, Utility Coordination, Economy and Agent Composition. Arrow, Enter, Escape and touch operate without page reload. | AT-MENU | K / C-G / P / NR |
| REQ-VISION-48-684 | P4 · S02 | UX | Unselected and disabled | Unchecked rows have no selected fill. Unavailable matches show reason and cannot be chosen. Skeleton rows have no hit target. Selection uses check plus outline. | AT-MENU | F / N / P / NR |
| REQ-VISION-48-685 | U §5 · S02 | UI | Team layout | Own Team optional and Opponent required surround centered versus. Maintain readable baselines with a missing logo and a long Unicode name. | AT-MENU | F / N / P / NR |
| REQ-VISION-48-686 | P12 · S05 | UX | Keyboard focus | Opening Focus must not change selection. Escape or outside restores prior value. Enter commits one focus and returns focus to trigger. | AT-MENU | F / N / P / NR |
| REQ-VISION-48-687 | U §5 · S28 | PRESERVE | History tools | Keep advanced From/Through dates, competition, participant and map search, Find direct encounters, per-team Recent 1/3/5/10/Custom, Clear and Done. Shortcuts act only on activation. After committing and validating Recent 1/3/5/10, display the other configured team in the same Match History region only if its independent selection is incomplete. Preserve each team’s filters, mode, maps, matches and scope. Never auto-select, start analysis or switch on restoration, a late response or manual navigation. | AT-SELECT | F / N / P / NR |
| REQ-VISION-48-688 | U §5 · S28 | UX | Toggle rules | Choose a series to include its permitted maps, toggle chips to narrow or extend, clear last chip to deselect. Show count and checked outline distinct from hover. Custom edits advance under 687 only on Done. Checkbox, chip and count edits stay on the current team. Cancel restores the draft. Direct encounters, a missing optional side and two valid sides require no switch. | AT-SELECT | F / N / P / NR |
| REQ-VISION-48-689 | P286 · S17 | UI | One shell | Use the same workspace frame across device, server and mixed inputs. Do not mount a notebook in place of missing capability. | AT-SELECT | F / N / P / NR |
| REQ-VISION-48-690 | P286 · P592 · S17 | PRESERVE | Six tabs | Center Match Overview, Team Intelligence, Agent Composition, Utility Analysis, Operator Profiler and Economy Analysis. Scroll tablist locally on narrow screens. No dropdown or legacy notebook fallback. | AT-SELECT | K / C-G / P / NR |
| REQ-VISION-48-691 | P286 · S17 | DATA | Sources | Display provider and source coverage at team selection, before Start. | AT-SELECT | F / N / P / NR |
| REQ-VISION-48-692 | P286 · S17 | UX | Partial support | Disable only evidence-dependent functions with an adjacent reason. Keep nonspatial analysis usable when positions are missing. | AT-SELECT | F / N / P / NR |
| REQ-VISION-48-693 | P441 · P449 | FUNCTIONAL | Spike Intelligence | Use an independent pressed toggle outside filter controls. Default off. Retain per compatible session. Switching cannot alter match, player, side or scope. | AT-SELECT | F / N / P / NR |
| REQ-VISION-48-694 | E §2.3 | PRESERVE | Refilter | Use frozen history, active team, map, player and tab across compatible modules. Focus changes relevance only. No repeat downloads or extraction. | AT-SELECT | F / N / P / NR |
| REQ-VISION-48-695 | P286 · S17 | PRESERVE | Tab persistence | Change a match with Team Intelligence open. Preserve frame and active tab even with no player positions. | AT-SELECT | F / N / P / NR |
| REQ-VISION-48-696 | P286 · S17 | DATA | Mixed origin | Do not route a mixed-source selection to a generic report. Partition data by historical team, provider and grant. | AT-SELECT | F / N / P / NR |
| REQ-VISION-48-697 | P286 · S17 | UI | Capabilities | Show Replay, Heatmap and What-If entitlement per match separately from readiness. | AT-SELECT | F / N / P / NR |
| REQ-VISION-48-1143 | AM §1 | FUNCTIONAL | Full refresh | Every full browser refresh opens the Selection homepage, regardless of page, analysis module, match, game, round or Replay position. Never automatically reopen the previous workspace. | AT-REFRESH | K / C-S / P / NR |
| REQ-VISION-48-1144 | AM §1 | UX | First visible page | Resolve the refresh destination before mounting content. No previous Analysis frame, intermediate recovery, missing-context page, confirmation dialog or later redirect back into Analysis. | AT-REFRESH | K / C-S / P / NR |
| REQ-VISION-48-1145 | AM §1, 7 | PRESERVE | Reuse after refresh | Preserve valid authentication, authorization, reusable GRID data and compatible preferences. Do not clear valid storage, repeat downloads or restart analysis as a side effect of routing. | AT-REFRESH | F / N / P / NR |
| REQ-VISION-48-1146 | AM §2 | FUNCTIONAL | Route validation | Guard #analysis/replay and every other context-dependent Analysis route on direct URL entry, bookmarks, new tabs and invalid restoration. No match selection, workspace restore or device access interstitial. | AT-ROUTE-GUARD | K / C-S / P / NR |
| REQ-VISION-48-1147 | AM §2 | REPLACE | Invalid destination | Replace the invalid route with Selection before render. Prevent Back loops, empty Analysis, blank map, stale match or previous results, even during delayed restoration. | AT-ROUTE-GUARD | K / C-S / P / NR |
| REQ-VISION-48-1148 | AM §1–2 | PRESERVE | Intentional navigation | Preserve compatible module changes, evidence navigation and returns. Open exact internal Replay targets from Findings, Evidence, Operator Profiler, Utility Analysis, Match Overview and Coach Briefing. | AT-ROUTE-GUARD | K / C-S / P / NR |
| REQ-VISION-48-1149 | AM §5 | REMOVE | Device access ended | Delete the legacy notification, all associated copy, actions, containers, ornament, spacing and exclusive rendering components listed above. No hidden or focusable remnants. | AT-LEGACY-ACCESS-REMOVAL | K / C-T / P / NR |
| REQ-VISION-48-1150 | AM §5 | TEST | No reappearance | Check startup, refresh, restoration, Worker restart, navigation, recovery and denial in all layouts and themes. No legacy variant or technical details may surface. | AT-LEGACY-ACCESS-REMOVAL | K / C-T / P / NR |
| REQ-VISION-48-1151 | AM §5, 7 | REPLACE | Access guidance | Restore valid access automatically. Use the GRID recovery dialog for required missing data after failed recovery. Offer concise, actionable guidance only for actual access requirements. Keep every privacy and revocation check. | AT-LEGACY-ACCESS-REMOVAL | K / C-T / P / NR |

### Screenshot defects and safe navigation

**SP-02** · Depends on G4 and G5, permission-checked route resolver. Retain team identity, full manifest, authorized reports and return targets.

| Requirement ID | Source | Type | Source intent | Effective requirement and acceptance oracle | Test | Status |
| --- | --- | --- | --- | --- | --- | --- |
| REQ-VISION-48-698 | P303–304 · S26 | UI | Team displacement | Use symmetric logo slots and baselines flanking score. Keep map centered below. Wrap long names without overwriting adjacent badge or arrows. Separate sample-team switch from historical participants. | AT-HEADER | F / N / P / NR |
| REQ-VISION-48-699 | P305–306 · S26 · S27 | DATA | Intermittent map list | Join complete manifest by series and game instance in play order. Reconcile pages idempotently. Show known unavailable games with reason and pending inventory explicitly. Never infer missing maps. | AT-HEADER | F / N / P / NR |
| REQ-VISION-48-700 | P308–309 · P439 · S28 · S29 | DATA | A loads B | Atomically bind picker check, score, date, teams, roster, map, event timeline, analysis and Replay to the selected instance. Reject stale source or same-name map. | AT-HEADER | F / N / P / NR |
| REQ-VISION-48-701 | P438 · S16 | UI | Map labels | Use map, opponent and score with consistent match date basis. Remove unexplained trailing ordinal. Distinguish repeat maps by named game number when needed. | AT-HEADER | F / N / P / NR |
| REQ-VISION-48-702 | P303 · S26 | UX | Stable center | Keep independent team-switch button keyboard accessible, with an explicit name distinct from actual opponents. No overlay on score, map or logo. | AT-HEADER | F / N / P / NR |
| REQ-VISION-48-703 | P306 · S27 | RECOVERY | Partial maps | Retain valid map rows while fetching additional pages. Expose per-map retry, explicit unplayed or missing state and verified total where available. | AT-HEADER | F / N / P / NR |
| REQ-VISION-48-704 | P289–292 · S18 · S19 · S20 | REPLACE | Players and series evidence | Open a dated in-app series summary with team, source, result and map actions. Separate link, VCT Reference label and outcome visually. | AT-LINKS | F / N / P / NR |
| REQ-VISION-48-705 | P290 · S18 | REPLACE | Direct encounters | Resolve the exact shared series in an encounter view with both roles. Keep independent team samples intact. | AT-LINKS | F / N / P / NR |
| REQ-VISION-48-706 | P290 · S18 | REPLACE | Video & Highlights | Open the authorized recording view with publisher availability. Retain approved external playback links within it. | AT-LINKS | F / N / P / NR |
| REQ-VISION-48-707 | P290 · S18 | REPLACE | Data Coverage | Open a readable coverage breakdown with exclusions and Limitations. | AT-LINKS | F / N / P / NR |
| REQ-VISION-48-708 | P290 · S18 | REPLACE | Analysis Manager | Open the user's scoped preparation status and recovery controls without starting a job. | AT-LINKS | F / N / P / NR |
| REQ-VISION-48-709 | P290 · S18 | REPLACE | Storage | Open a scoped storage summary with expiry and capacity. Navigation cannot clear data or display secrets. | AT-LINKS | F / N / P / NR |

## Replay, media and isolated exploration

Use the checked central match selector above the workspace. Place round arrows and round picker to the left, What-If and Replay / Spatial / Heatmap to the right, then a single primary canvas, compact team legend and Players, followed by Timeline & Highlights. Key Tactical Findings sits before Detailed Analysis. Replay starts stationary. A recorded event time and a video offset are independent clocks.

**Map controls.** Remove Camera & Layers completely. Enter Replay with the eligible recorded frame already oriented and fitted, or restore a compatible consumer view. Expose Zoom, Pan, Fit, Fullscreen and supported 2D/2.5D switching directly. Keep analytical choices adjacent to their task, such as trail inspection in Replay, player and life filters in Routes, the Formation cursor, Heatmap metrics, Utility abilities and isolated What-If edits. The renderer manages projection and layer setup internally. No setup step or replacement settings panel is allowed.

### Replay and YouTube

**SP-03** · Depends on G6, GameRef and evidence resolver. Retain recorded moments, analytical controls, death links, licensed recordings and highlight handles.

| Requirement ID | Source | Type | Source intent | Effective requirement and acceptance oracle | Test | Status |
| --- | --- | --- | --- | --- | --- | --- |
| REQ-VISION-48-710 | P39 · S10 | RESTORE | Timeline player | Restore the Replay-only Timeline from 6baee49cd4b99252c736a136cbe5001f1e092470. Retain its controls, play, pause, restart, first, previous, next, last, speed, phase track, scrubbing and keyboard behavior. Start paused. Keep manual highlights, synchronized evidence, round actions and a single independent YouTube entry. | AT-MANUAL | K / C-B / P / NR |
| REQ-VISION-48-711 | P130 · S13 | PRESERVE | Main modes | Keep Replay, Spatial and Heatmap access, zoom, pan, Fit, fullscreen, round arrows and centered selectable Round number without a chevron, team key, player list and concise offscreen count with Fit. | AT-MANUAL | F / N / P / NR |
| REQ-VISION-48-712 | P44 · S13 · S14 · AM §6 | REMOVE | Position key | Remove the Position key disclosure, long legend and duplicate reference map. Initialize layers automatically. Preserve meaningful layer and trail choices as essential Replay actions only, with notices and Limitations reachable. Never recreate Camera & Layers. | AT-MANUAL | K / C-W / P / NR |
| REQ-VISION-48-713 | E §2.3 · S10 | PRESERVE | Manual inspection | Retain chronological highlights, count clusters with individual choices, event filter, Inspect and previous/next elimination. Click seeks exact observation. No wrapping timestamps or scroll seeking. | AT-MANUAL | F / N / P / NR |
| REQ-VISION-48-714 | E §2.3 | DATA | Death evidence | Preserve anchored drawer and paused return. Another teammate must kill the original killer within (0,5000] ms of opposing death in continuous play. Keep attempts separate. Withhold unsupported trade outcomes. No definitive cause. | AT-MANUAL | F / N / P / NR |
| REQ-VISION-48-715 | P70 · P408 | FUNCTIONAL | Watch Replay | Resolve series, game, player, round and exact event. Pause and focus it. If time is missing, offer clearly labeled round-only entry. Never substitute adjacent events. | AT-MANUAL | F / N / P / NR |
| REQ-VISION-48-716 | P409 · AM §1–2 | UX | Return | For a valid internal return revalidate the original intent under a fresh epoch. Restore score, player, tab, controls, range, expanded items, focus and scroll. Keep the return stack through Finding Detail and response inspection. Never restore Analysis on full refresh. | AT-MANUAL | K / C-S / P / NR |
| REQ-VISION-48-717 | U §9 | PRESERVE | Replay return | Pause Replay through detours to video, detail and isolated scenarios. Restore the confirmed event and speed without automatic playback. | AT-MANUAL | F / N / P / NR |
| REQ-VISION-48-718 | P39 · S11 | REMOVE | Repeated bottom links | Remove redundant Video & Highlights footers across interfaces. Keep Limitations and the scoped Utility entry defined below. | AT-VIDEO | K / C-A / P / NR |
| REQ-VISION-48-719 | P39 · S10 · S12 | UI | YouTube access | Place a YouTube link at the left of Timeline & Highlights. Open the matching recording view, enlarge and center the responsive 16:9 player within the content width. | AT-VIDEO | K / C-A / P / NR |
| REQ-VISION-48-720 | P39 · S12 | PRESERVE | Recording controls | Keep Recording for selector, official title/link, metadata and publisher status, Full broadcast, valid map choices, Watch on YouTube, player status, Add to highlights, Browse highlights and Return to analytics. | AT-VIDEO | F / N / P / NR |
| REQ-VISION-48-721 | U §9 | FUNCTIONAL | Synchronization | Seek only explicit publisher offsets under the correct recording. Scope a failed embed separately from missing recording rights. Allow an official fallback where permitted. | AT-VIDEO | F / N / P / NR |
| REQ-VISION-48-722 | U §9 | UX | Highlight round trip | User action adds a scoped authorized reference, deduplicate by recording and source anchor. Browse resolves it again. Stop media on exit. Never infer timing from duration, a seek or a fixture. | AT-VIDEO | F / N / P / NR |
| REQ-VISION-48-723 | E §6 | PRESERVE | What-If | Open only from explicit action on eligible inputs. Copy a hypothetical scenario separately, version by source, edits, policy and seed. Support recorded-edge review, manual coverage and constrained timing only. Restore historical frame on close. | AT-VIDEO | F / N / P / NR |
| REQ-VISION-48-724 | U §32 | SECURITY | Generation hold | Require separate authorization and action for interpretation. No live advice, inferred trajectory, win prediction or unrequested generation through any view, export or playback. | AT-VIDEO | F / N / P / NR |
| REQ-VISION-48-725 | P39 · S12 | UX | Video size | Use width min(100%, 1200 CSS px) with proportional height and auto margins. Keep centered after orientation change. | AT-VIDEO | F / N / P / NR |
| REQ-VISION-48-726 | U §9 | RECOVERY | Missing synchronization | Disable unsupported seek targets explicitly. An available recording with no index remains playable. No fallback to a different match. | AT-VIDEO | F / N / P / NR |
| REQ-VISION-48-727 | E §6 | RECOVERY | Scenario exit | Close a hypothetical review without publishing edits into history, retaining the exact recorded event and return context. | AT-VIDEO | F / N / P / NR |
| REQ-VISION-48-1152 | AM §6 | REMOVE | Camera & Layers | Remove the heading, expandable container, nested configuration, redundant controls, disclosure icons, separators and space in every mode and state. Never relocate the panel to a menu, modal, sidebar or settings. | AT-CAMERA-REMOVAL | K / C-W / P / NR |
| REQ-VISION-48-1153 | AM §6 | PRESERVE | Direct interaction | Retain Zoom, Pan, Fit, Fullscreen, supported 2D/2.5D switching and essential mode-specific tools. Preserve the camera, renderer, coordinate transforms, projection, evidence and internal layer management. | AT-CAMERA-REMOVAL | K / C-W / P / NR |
| REQ-VISION-48-1154 | AM §6 | FUNCTIONAL | Replay entry | Automatically initialize camera, projection, orientation and eligible player, event and trail layers for the paused Replay. Initialize isolated What-If overlays on explicit entry only. Restore the recorded frame on exit. | AT-AUTO-LAYERS | K / C-W / P / NR |

## Spatial display and evidence

Use one immutable source plane and renderer with independent camera, selected entities and picks per consumer. A projected observation may be useful at limited confidence. A verified density field needs independent geometry evidence. Preserve the original source value through every display change.

### Projection and historical compatibility

**SP-04** · Depends on G7, pinned source and authorized artwork catalog. Retain raw coordinates, signed axes, compatibility and evidence indices.

| Requirement ID | Source | Type | Source intent | Effective requirement and acceptance oracle | Test | Status |
| --- | --- | --- | --- | --- | --- | --- |
| REQ-VISION-48-728 | P253–256 · P278 · S27 | REPLACE | Reference Only | Remove mandatory Reference Only display restrictions. Attempt every eligible fallback for valid GRID coordinates even with patch mismatch or incomplete calibration. Suppress misleading overlays on unrelated art. | AT-PROJECT | K / C-E / P / NR |
| REQ-VISION-48-729 | P257–262 | DATA | Projection order | Verified → Approximate → Compatible Historical Projection → Estimated → Raw XY. Pick the first eligible mapping using the table below. | AT-PROJECT | F / N / P / NR |
| REQ-VISION-48-730 | P263 | UX | Default overlays | Enable Approximate and Estimated automatically, without user opt-in. Show concise confidence beside the affected map. | AT-PROJECT | F / N / P / NR |
| REQ-VISION-48-731 | P264 | DATA | Stability | Pin map-specific origin, axes, scale and bounds for the revision. Never refit transform parameters to each round's observed extrema. | AT-PROJECT | F / N / P / NR |
| REQ-VISION-48-732 | P265–272 | PRESERVE | Shared rendering | Apply the same mapping to Replay markers and trails, Spatial, Standard and Death Heatmap, kills, deaths, ability casts and isolated What-If overlays. | AT-PROJECT | F / N / P / NR |
| REQ-VISION-48-733 | P273 | TEST | Coverage | Plan separate map/patch, floor and asset validation rows for all 13 maps and 210 indexed combinations, with dedicated Pearl, Corrode and Sunset probes. | AT-PROJECT | F / N / P / NR |
| REQ-VISION-48-734 | P274 | PERFORMANCE | Alignment | Compose identical transforms in 2D and 2.5D. Test equivalent anchors and inverse picks within one CSS pixel independently of historical error. | AT-PROJECT | F / N / P / NR |
| REQ-VISION-48-735 | P275–276 | PRESERVE | Original evidence | Preserve GRID values and analytical eligibility. Display displacement, clipping, smoothing and missing floors supply no analytical evidence. | AT-PROJECT | F / N / P / NR |
| REQ-VISION-48-736 | P277 | UI | Confidence | Show concise Verified, Approximate or Estimated status. Identify historical reuse under Approximate and label Raw XY separately. | AT-PROJECT | F / N / P / NR |
| REQ-VISION-48-737 | P279 | DELIVERY | Planning override | Apply this display rule as the Spark overlay to earlier UIUX and engineering Reference Only guidance. Synchronize versioned implementation guidance before rollout. Keep approved predecessors intact. | AT-PROJECT | K / C-E / P / NR |
| REQ-VISION-48-738 | P258 | DATA | Verified | Require independent controls and holdouts, signed transformation, pin and supported floor before verified label. | AT-PROJECT | F / N / P / NR |
| REQ-VISION-48-739 | P259 | DATA | Approximate | Allow screened map-specific current placement with visible uncertainty on mismatched historic patch. | AT-PROJECT | F / N / P / NR |
| REQ-VISION-48-740 | P260 | DATA | Compatible historical | Try reviewed historical transition after ordinary approximation fails, recording donor version. | AT-PROJECT | F / N / P / NR |
| REQ-VISION-48-741 | P261 | DATA | Estimated | Enable stable lower-confidence estimate on identified compatible map before native fallback. | AT-PROJECT | F / N / P / NR |
| REQ-VISION-48-742 | P262 | DATA | Native final fallback | If no art mapping qualifies, use the native plane with direct marks. Never restore a raw coordinate list. | AT-PROJECT | K / C-L / P / NR |
| REQ-VISION-48-743 | P280 | TEST | Actual visibility | Verify rendered point, route and heat evidence for each supported map and patch. Loading art alone earns no credit. | AT-PROJECT | F / N / P / NR |
| REQ-VISION-48-1155 | AM §6 | FUNCTIONAL | Automatic projection | Resolve the first eligible projection under 729–742 on entry or pin change. Automatically enable Approximate Overlay or Estimated Overlay when its level applies. Preserve confidence, mask, evidence and fallback rules. | AT-AUTO-LAYERS | K / C-W / P / NR |
| REQ-VISION-48-1156 | AM §6 | FUNCTIONAL | Mode initialization | Select the appropriate layer set, orientation and fitted camera for each consumer and game without setup. Preserve compatible views. Invalidate incompatible layers, picks and tooltips before exposing the next mode. | AT-AUTO-LAYERS | K / C-W / P / NR |

### Consumer readiness and phase ownership

SP-04 validates camera and inverse transforms with representative positions, routes and densities on each permitted map. SP-05 checks actual route, Formation and Heatmap behavior on the same inventory. SP-13 adds Utility, and SP-14 repeats coverage by consumer. Tests spanning phases run their owned assertions at each boundary. No earlier gate waits for a future interface, and no representative input counts as an actual consumer run.

**Automatic view selection.** At G7 use the current renderer to verify Replay entry and direct interaction. At G8A use the shared projection order below. Derive orientation and extent from the chosen plane, apply eligible mode layers, then fit or restore a compatible camera. Switch plane, visible evidence, hit testing and confidence together. Reuse compatible transforms for filter changes. A new mode must not inherit another consumer’s marks. Never force a calibration, orientation, layer or projection decision to reveal available evidence. G8B and G13 verify actual consumers, including fallback, loading, error, data-limited, restored and narrow layouts.

### Projection qualification

Every candidate needs authorized evidence, known map identity, finite coordinates, a reproducible mapping and a current grant. Store raw and candidate patches separately, asset digest/version, transform basis, residual or unknown, bounds, floor evidence and reason for each rejection. A failed asset, changed pin, noninvertible transform or incompatible orientation disqualifies that candidate. Select the next immediately. Revalidate and redraw on better evidence, keeping the native anchor. Invalidate affected cells and hits before reuse.

| Level | Coordinate and metadata gate | Indication and allowed marks | Claims withheld |
|---|---|---|---|
| Verified | Reviewed registration binding provider revision, observed patch, units, floor, licensed signed art and scale, ≥3 noncollinear controls and independent holdouts. Fit largest-area control triangle. Signed orientation and forward/scaled inverse residuals ≤0.000001 normalized units for controls, catalog and holdouts. Validate bounds and extent. | Verified. Points, observed links, qualified layers on registered plane. | Wall containment without an independently suitable mask, unseen motion or unobserved floors. |
| Approximate | Screened map-specific catalog affine mapping, pinned art and signed axes, plausible extent. Exact historical alignment or floor uncertain. | Approximate. Show bounded points, observed connectors, density from eligible anchors under 753–754 and permitted visual overlays. | Calibrated distances, verified zone membership, path or wall fidelity based on display. |
| Compatible Historical Projection | Reviewed adjacent or compatible patch transition with documented common layout, units, orientation and reusable historical parameters. No borrowing by date alone. | Approximate · historical. Same display rights as screened approximation. Include donor revision in Limitations. | Transfer of floor, registration or mask certification by version similarity. |
| Estimated | Stable defensible map-specific estimate from licensed known-plane correspondences or compatible pinned transform and art. Record fit assumptions, bounds and uncertainty. No per-round guess. | Estimated. Show observations, qualified connections and density under 753–754. | Metric precision, inferred coordinates or verified alignment. |
| Raw XY | No usable art mapping. Native X right, Y up on stable equal-scale map extent. No spatial display if source points themselves are absent. | Raw XY. Neutral shared point canvas with eligible connectors and point intensity. Utility uses the same point layer without a standalone grid. | No basemap placement, coordinate labels, list, abstract grid heatmap, target inference or geometry claim. |

Project normalized artwork points with the signed catalog transform, then the plane-to-view matrix including tilt, camera and device scale. Invert in reverse order on the same plane. Round only for rasterization. Clip to valid extent without clamping observations to edges. Offer Fit or native mode for outside points, count exclusions and retain their evidence. Restore on context loss with fresh pins. If a usable point cannot be placed on art, show it in the labeled native view. Keep legal notices visible. An unsupported artwork layer alone receives no hits.

Historical inventory from docs/heatmap-evidence.md totals 210 across Abyss 13, Ascent 18, Bind 17, Breeze 11, Corrode 9, Fracture 14, Haven 30, Icebox 10, Lotus 26, Pearl 24, Split 26, Summit 2 and Sunset 10. The earlier 48 original-stream checks and 162 other indexed pairs confer no current verification. Maintain one result per map, patch, floor, renderer, mode and evidence class with pin, anchors, visible/eligible counts, fallback reason and mask decision. Never extrapolate to untested pairs.

### Map players, avatars and logos

**SP-04** · Depends on G7, scoped roster and renderer transforms. Retain native anchors, asset grants and player identities.

| Requirement ID | Source | Type | Source intent | Effective requirement and acceptance oracle | Test | Status |
| --- | --- | --- | --- | --- | --- | --- |
| REQ-VISION-48-744 | P15 · S04 | UI | Colored anchors | Use small stable player-colored dots with team shape and ring, blue circles versus violet squares as in S04. Keep player color consistent with list, trail and selected indicator. Add a separate selected halo and text. | AT-MARK | F / N / P / NR |
| REQ-VISION-48-745 | P16 · P53 · S04 | DATA | Portraits | Resolve official Agent avatars automatically by historical Agent using approved pinned assets. Reuse bounded public asset cache, omit credentials and referrer, deny redirects and respect 20-request ceiling. Fall back to legible initials and accessible identity. | AT-MARK | F / N / P / NR |
| REQ-VISION-48-746 | P16 · S04 | UI | Team marks | Resolve licensed team logos by historical team, never current affiliation alone. Show by name in selector and expanded marker. Use a team monogram when unavailable. Keep the same identity visible in the permanent team key. | AT-MARK | F / N / P / NR |
| REQ-VISION-48-747 | P15 · S04 | UX | Radial Node Expansion | Hover or focus identifies player and Agent. Click, tap or Enter fans out name and supported tags such as kills, health or loadout. | AT-MARK | F / N / P / NR |
| REQ-VISION-48-748 | U §6 · S04 · S13 | UX | Overlap | Keep observation fixed and offset labels only. Draw leaders, separate collisions in stable roster order, group into an accessible picker if space runs out. Keep screen-size targets while zooming. Reflow at edges. | AT-MARK | F / N / P / NR |
| REQ-VISION-48-749 | U §6 · S14 | PRESERVE | Evidence state | Dashed outline denotes reconstructed life, faded plus state text denotes dead or unknown. Interrupt trails at gaps. Limit fading history to 40 earlier eligible observations per player in the chosen window. | AT-MARK | F / N / P / NR |
| REQ-VISION-48-750 | U §6 | FUNCTIONAL | Mode semantics | Replay shows the selected frame. Routes show selected endpoints and observed links. Formation shows synchronized players only. Heat and Utility pick evidence at hotspots without implying permanent player positions. What-If marks remain distinct. | AT-MARK | F / N / P / NR |
| REQ-VISION-48-751 | U §6 | UX | Collapse | Escape, repeat or background closes and restores marker focus. New pick replaces old. Zoom repositions the fan without moving evidence. | AT-MARK | F / N / P / NR |

### Containment infrastructure

**SP-04** · Depends on G7 and scoped transform. Retain geometry pins, eligible weighted samples and source-cell links.

| Requirement ID | Source | Type | Source intent | Effective requirement and acceptance oracle | Test | Status |
| --- | --- | --- | --- | --- | --- | --- |
| REQ-VISION-48-752 | P25 · S07 | ANALYTICAL | Traversable mask | Trace and review permitted map boundaries against artwork and authoritative geometry offline. Pin revision, units, floor, source rights and independent validation. No automated screen analysis or gameplay capture. | AT-WALL | K / C-E / P / NR |
| REQ-VISION-48-753 | U §8 | ANALYTICAL | Kernel containment | When a reliable mask is available, use wall-aware diffusion. Exclude walls, holes, voids and disconnected surfaces. Require line and connectivity checks per contribution and clip the final raster. Never blur across the mask. | AT-WALL | K / C-E / P / NR |
| REQ-VISION-48-754 | U §8 | UX | Missing geometry | On eligible artwork with a missing, unavailable, invalid or unverified wall mask, retain normal heatmap diffusion. Heat may cross walls. Label the field “Density · walls unverified”. Preserve the direct point layer on Raw XY. Withhold affected samples if bounds or floors are unsafe. | AT-WALL | K / C-E / P / NR |
| REQ-VISION-47-619 | E §4 | TEST | Staged density | Verify both masked and unmasked diffusion on representative Standard, Death and Utility fixtures at G8A, real Standard and Death integration at G8B, Utility at G13 and regression at G14. | AT-WALL | K / C-R / P / NR |

### Containment algorithm and fixtures

Review wall candidates against the licensed plan at native scale and tilted view. Require an independently checked boundary and mask digest, known units and floor, and fixture disagreement tests before enforcing wall containment. With a qualifying mask, use a reviewed walkable polygon or conservative raster per supported floor in source coordinates. Preserve holes and closed boundaries. Rasterize conservatively, forbid corner cutting and label connected walkable components. For each real eligible anchor require a valid cell and floor. Evaluate a truncated Gaussian only at reachable points of that component within radius, with a fully walkable supercover segment from the source. Forbid a shortcut across an internal wall even if a distant doorway joins the same component. Reject ambiguous cells or split by actual sample positions. Normalize surviving weights per anchor before summing where presenting conserved mass. Clip again after resampling and projection, with no post-mask blur. Color never creates evidence. Use exact raw shares for inspection. If a masked kernel has no valid support keep a disclosed point, never move it. **With no reliable mask** on a usable artwork plane, apply the ordinary truncated Gaussian to the same eligible native locations with the selected width, radius and scale. Ignore all rejected mask data, including its spacing and boundaries. Allow spread across walls while clipping to the valid plot. Preserve explicit smoothing controls, floor and sample eligibility, source totals and actual anchor picks. Shading alone never supplies evidence. Keep Raw XY direct and non-diffusing. Invalidate stale pixels and hits when mask eligibility changes.

| Probe for AT-WALL | Positive control | Negative assertion |
|---|---|---|
| Thin divider x=5, y=1…9 with source (4,5), radius 3 | (3,5) positive | (6,5) zero even with route around the end |
| Diagonal contact, both orthogonal neighbors blocked | Source retains mass | No diagonal crossing or corner glow |
| One-cell open corridor | Next reachable cell positive | Both flanking walls transparent |
| Courtyard hole and detached island in radius | Same-side cell visible | Hole and island zero |
| Edge of map and stacked floors | Interior visible and clipped | Exterior and other floor zero |
| Wrong historical patch, missing or corrupted mask, unknown floor | Reliable control contains heat. With rejected masks ordinary diffusion reaches both sides of the fixture divider from eligible artwork anchors | No stale clipping, ineligible samples, inferred hits, Raw XY diffusion or containment claim |
| Approximate and Estimated, then zoom 2×, tilt and Fit | Same native pick, counts and status after each change | No upgraded certainty or new evidence |

## Spatial modes and analytical time

### Standard and Death Heatmaps

**SP-05** · Depends on G8A and actual eligible contributions. Retain nine metrics, native cells, death attribution and replay links.

| Requirement ID | Source | Type | Source intent | Effective requirement and acceptance oracle | Test | Status |
| --- | --- | --- | --- | --- | --- | --- |
| REQ-VISION-48-755 | P26 · S07 | UX | Hotspots | Click, tap or keyboard-select the nearest supported visible hotspot within the hit target and compatible region. Expand value, unit, sample, team, player and relative time with evidence action. Dismiss on repeat, outside or Escape. | AT-HEAT | F / N / P / NR |
| REQ-VISION-48-756 | P36 · S09 | REMOVE | Duplicate maps | Remove both notebook maps, separate Fracture reference and duplicate density panel. Use the one primary Heatmap surface with its analytical filters. | AT-HEAT | K / C-H / P / NR |
| REQ-VISION-48-757 | P297 · P299 · S22 · S23 | REMOVE | Raw evidence | Delete the entire Spatial evidence band, ISO range, source-cell instructions, Death Heatmap evidence disclosure, Raw cell / Share rows and leftover space. Retain on-demand inspection. | AT-HEAT | F / N / P / NR |
| REQ-VISION-48-758 | P300 · S24 · AM §6 | REPLACE | Advanced filters | Group Side, Phase, Agent, Ability, Item, Cell width and Scale under Filters & layers. Align labels in a responsive grid. Keep team, player, compare, smoothing and direct map controls readily available. Disable inapplicable fields with reasons. This analytical group must not contain camera or projection setup. | AT-HEAT | K / C-W / P / NR |
| REQ-VISION-48-759 | P301 · S25 | REPLACE | Metric panel | Replace oversized blocking chooser with compact anchored list. Keep the full active metric title clickable without a trailing or wrapped arrow or spacer. Preserve the keyboard check and all nine choices. Preserve projection, notices and current compatible filters. | AT-HEAT | F / N / P / NR |
| REQ-VISION-48-760 | E §2.3 | ANALYTICAL | Metrics | Offer all nine metric choices, compatible intervals, cell widths and evidence layers below. Label units and eligibility. | AT-HEAT | F / N / P / NR |
| REQ-VISION-48-761 | E §4 | TEST | Integration | Verify real supported Standard and Death products, independent comparison cameras and hotspot links under G8B and CAP-02. Verify reliable masks contain diffusion and unsupported masks retain ordinary diffusion on eligible artwork. Raw XY stays direct. | AT-HEAT | F / N / P / NR |
| REQ-VISION-48-762 | P26 · S07 | HIDE | Resting points | No permanently rendered evidence markers on the heat field. Show selected evidence only through the shared radial overlay in 1162. | AT-HEAT | F / N / P / NR |
| REQ-VISION-48-763 | U §8 | ANALYTICAL | Eligibility | Resample occupancy and exposure by current selected interval and evidence validity. Keep raw event metrics independent of visual weighting. | AT-HEAT | F / N / P / NR |
| REQ-VISION-48-764 | U §8 | TEST | Geometry failures | Test holes and thin internal barriers independently from disconnected components in actual Standard and Death rendering with reliable masks. Repeat without reliable masks and verify ordinary diffusion across the fixture barriers. | AT-HEAT | F / N / P / NR |
| REQ-VISION-48-1157 | AM §6, 9 | TEST | Heatmap entry | Verify automatic Standard and Death Heatmap initialization with the selected metric, range, eligible evidence, automatic masked or unmasked diffusion under 753–754 and independent comparison views. Keep filters, legend and hotspot actions without legacy setup. | AT-AUTO-LAYERS | K / C-W / P / NR |
| REQ-VISION-48-1162 | UI-001 §4.2, §5 · references 4 and 6 | UX | Analytical map nodes | Use one over-map radial expansion for Heatmap, Historical Routes and Formation. Center on the selected projected observation. Branch with individual connectors to distinct measured cards for supported values, identity, round and time, life or sample evidence and scoped View Replay. Keep legends and confidence visible. Remove conditional details and attribution below the map. Keep the linked notice in Settings. | AT-MAP-NODES | F / N / P / NR |

**Shared analytical map contract · 1162.** Keep a single active expansion per map. Reproject independently on orientation, zoom, pan, resize and fullscreen. Adapt the ring to a semicircle or inward fan using measured bounds. Keep the anchor, labels, controls and actions visible without collisions or changes to camera, coordinates, viewport, surrounding layout or page scroll. Switch or clear stale selections atomically. Support pointer, touch, keyboard traversal of overlapping samples, activation, Escape, Close and empty-space dismissal. Isolate overlay input and animate branches and connectors together with a reduced-motion alternative. Use only the selected analytical product and authorized evidence identity. Preserve both wall-mask paths, Raw XY and independent comparison panels. No external calls.

### Heatmap producers and picking

Default to the full active round, both teams where permitted, all players, all phases, 200-unit cells and 500 ms windows. Allow 50/100/200/300/400/500 source-unit cells by mathematical floor and 100/250/500/1000 ms sampling. Keep Exact life and Exact + reconstructed alive separate. A recent explicit positive state or health supports at most three seconds from its own tick, clipped at full reset, nonpositive evidence, gaps, phase boundary or death. Only explicit renewed life reopens a dead segment. Never infer life from a cast or coordinates. Reject contradictory simultaneous samples and invalid player-round boundaries.

| Metric | Eligible contribution and denominator |
|---|---|
| Estimated exposure time | One eligible position nearest each player-window midpoint, earlier tie. Weight by supported seconds clipped to selected interval, freeze end, plant and support limits. Show eligible roster-time separately including dead and unknown time. |
| Sampled occupancy | Same selection with equal weight per supported window. Missing windows stay empty. |
| Visit frequency | Distinct eligible player-rounds per cell, once per cell per player-round. No inferred return across gaps. |
| Reported XY · all states | One compatible player and timestamp, without life or duration credit. |
| Opposing kills | One opposing elimination at killer position. |
| Deaths | Recorded death at victim position. |
| Ability casts | Attributed activation at caster position. |
| Damage dealt events | Positive attributed damage event at actor position. No shot count. |
| Completed plants | Completed objective at planter position. |

At rest draw the supported density field without per-observation dots. Apply 753–754 to each panel. Preserve normal diffusion across unverified walls on artwork. In Raw XY suppress extra markers and draw only nonspreading intensity at each supported anchor. For each panel show share of its located eligible weight and coverage against its own eligible opportunities. Keep team denominators independent, compare with a common legend peak. Support raw bands, linear, square-root and log scaling, opacity and qualified smoothing with radius 1–6 cell widths, sigma radius/3, bounded 320-square display raster. Preserve any 4,096-cell and 512-marker presentation budgets with disclosed paging or tiling and full evidence retrieval. Never silently truncate analytical totals. Pick by inverse projection, then nearest actual occupied anchor within 12 CSS px, tied by distance then canonical ID. Reject hits blocked by a reliable mask. Provide keyboard traversal of actual hotspots. Changing the camera only reprojects. A range removing one of three equal contributions recomputes the remaining two to 50% each.

### Historical Routes

**SP-05** · Depends on G8A, roster and relative timeline. Retain ordered observation points, life partitions and player colors.

| Requirement ID | Source | Type | Source intent | Effective requirement and acceptance oracle | Test | Status |
| --- | --- | --- | --- | --- | --- | --- |
| REQ-VISION-48-765 | P82 · P131 | UI | Roster | On the right show every selected team's player with Agent avatar, name and stable color. Default current team, no routes until selection. Mark players lacking points unavailable with a reason. | AT-ROUTE | F / N / P / NR |
| REQ-VISION-48-766 | P83 | FUNCTIONAL | Multi-select | Select several players to display their routes simultaneously. No selection prompts a choice. Keep isolated valid observations for partial data. | AT-ROUTE | F / N / P / NR |
| REQ-VISION-48-767 | P84 | UI | Lines | Connect consecutive eligible observed positions with straight segments in time order. | AT-ROUTE | F / N / P / NR |
| REQ-VISION-48-768 | P86 | UX | Team scope | Allow either actual team or Both teams. Update rows immediately. Suspend out-of-scope picks and restore them only in the same valid game. | AT-ROUTE | F / N / P / NR |
| REQ-VISION-48-769 | P87 | UI | Exact life only | Place the checkbox immediately right of team selector on one row. Default off with bounded supported life. On excludes reconstructed points and breaks affected links. | AT-ROUTE | F / N / P / NR |
| REQ-VISION-48-770 | P88 | ANALYTICAL | Continuity | Only connect same player, life, floor where known, segment and round at positive gaps ≤3000 ms without missing evidence, pause, reset, conflicting order, death or unsupported jump. No bridge through excluded points or known barriers. | AT-ROUTE | F / N / P / NR |
| REQ-VISION-48-771 | P103 · P107 | FUNCTIONAL | Filters | Intersect team, player, life and inclusive timeline range before rendering. No extrapolated endpoints. Clear stale paths on map change and revalidate roster and life on round change. | AT-ROUTE | F / N / P / NR |
| REQ-VISION-48-772 | P88 · P135 | PRESERVE | Interpretation | Explain that links join observations only. Never assert a traversed path, interpolate gaps or infer positions. Put detailed limitations in Limitations. | AT-ROUTE | F / N / P / NR |
| REQ-VISION-48-773 | P83 | UX | Toggle off | Deselect one of several players without disturbing remaining lines or cursor. | AT-ROUTE | F / N / P / NR |
| REQ-VISION-48-774 | P85 | UI | Matching legend | Persist individual colors between roster and map even on team switch. Use a second visual channel for opposing teams. | AT-ROUTE | F / N / P / NR |
| REQ-VISION-48-1158 | AM §6, 9 | TEST | Historical Routes entry | Verify automatic route layer setup. Retain team, player, life and time controls. Draw only selected eligible observations and links. Initialization never selects all players or bridges a gap. | AT-AUTO-LAYERS | K / C-W / P / NR |

### Formation

**SP-05** · Depends on G8A and exact synchronized observations. Retain team roster, relative ticks and pair distances.

| Requirement ID | Source | Type | Source intent | Effective requirement and acceptance oracle | Test | Status |
| --- | --- | --- | --- | --- | --- | --- |
| REQ-VISION-48-775 | P90 | UI | Team controls | Show both named teams directly in right rail. Default active team. Toggle either or both. Last deselection leaves a team prompt. Keep route player choices independent. | AT-FORM | F / N / P / NR |
| REQ-VISION-48-776 | P91 · P93 · P132 | FUNCTIONAL | Dynamic analysis | On each valid cursor tick update the map and team descriptions together from one immutable frame. No analyze button, reload or camera reset. | AT-FORM | F / N / P / NR |
| REQ-VISION-48-777 | P92 | UI | English description | Under each selected name describe observed count, concentration, spacing, distribution, shape and supported implication. Mention missing members. Use zones only with registration. | AT-FORM | F / N / P / NR |
| REQ-VISION-48-778 | P94 | ANALYTICAL | Shape | Use one documented observation index and tick. Compute pairwise Euclidean gaps in source units, mean and nearest pair. Draw a team-colored link for a pair, a hull for ≥3 noncollinear points and distinct strokes per side. No inferred coverage. | AT-FORM | F / N / P / NR |
| REQ-VISION-48-779 | P95 | ANALYTICAL | Valid time | Minimum two distinct supported players at one instant per selected team. Intersect simultaneous support when both are selected. | AT-FORM | F / N / P / NR |
| REQ-VISION-48-780 | P98 | PERFORMANCE | Wording | Use deterministic templates, for example “Two of five observed together, five units apart. Wider coverage unknown.” Use relative concentration only with a comparable distribution. No per-tick generation. Any separate optional rewrite inherits Findings permissions. | AT-FORM | K / C-Q / P / NR |
| REQ-VISION-48-781 | P96 | UX | Snapping | A singleton instant is unreachable. Skip invalid gaps on drag, keyboard and programmatic restore. | AT-FORM | F / N / P / NR |
| REQ-VISION-48-782 | P97 | DATA | No stitching | Only use simultaneous supported player records. Never borrow a nearby sample for a missing member. | AT-FORM | F / N / P / NR |
| REQ-VISION-48-1159 | AM §6, 9 | TEST | Formation entry | Verify automatic synchronized position and shape layers at a valid instant. Keep team choices and the independent cursor. Unsupported frames show no invented geometry. | AT-AUTO-LAYERS | K / C-W / P / NR |

### Timeline and Highlights

**SP-05** · Depends on G8A, Replay clock and mode-specific valid sets. Retain round-relative support, highlights and evidence navigation.

| Requirement ID | Source | Type | Source intent | Effective requirement and acceptance oracle | Test | Status |
| --- | --- | --- | --- | --- | --- | --- |
| REQ-VISION-48-783 | P100–102 · P117–118 | REPLACE | Movement range | Remove title, From, Through, two independent sliders and observation readouts. Share a dual-handle slider across Routes, Formation and Heatmap. Center circular handles on one track, initially at the first and last valid times. Render selected red, neutral gray outside and distinct striped gaps. Use the same geometry for dragging and drawing. Show the live interval above and nonoverlapping elapsed ticks below. Preserve focus, disabled, hover and drag states in both themes. | AT-TIME | K / C-B / P / NR |
| REQ-VISION-48-784 | P104 | UX | Formation cursor | Keep both handles and a separately operable Formation time cursor on the same rail. Advance the cursor independently of range size. | AT-TIME | K / C-B / P / NR |
| REQ-VISION-48-785 | P107 · U §13 | FUNCTIONAL | Range invariants | Maintain left ≤ cursor ≤ right in Formation. Clamp handles at each other. Coincident handles mean one tick. Tab selects each thumb. Arrows step valid times and Home/End respect neighbors. | AT-TIME | F / N / P / NR |
| REQ-VISION-48-786 | U §13 | FUNCTIONAL | Transitions | Intersect retained range with new valid support. Snap endpoints inward. If disjoint reset to full valid range and announce it. Empty support disables controls. New round resets full range and first valid cursor. Restore on compatible Back. | AT-TIME | F / N / P / NR |
| REQ-VISION-48-787 | U §13 | PRESERVE | Manual modes | Routes and Heatmap use both ends. Formation adds cursor. Replay has its own playback Timeline under 710 and retains manual highlights and event selection. Never couple media playback to the rail. Missing relative origin disables time claims. | AT-TIME | F / N / P / NR |
| REQ-VISION-48-788 | P105 | UI | Relative labels | Show 0:15, 0:30 and 1:05 from verified round start. Never label by UTC or raw observation number. | AT-TIME | F / N / P / NR |
| REQ-VISION-48-789 | P106 | UX | Disabled intervals | Shade gaps, explain unavailable times and snap to nearest valid instant, earlier on ties. With no common instant disable selection and explain why. | AT-TIME | F / N / P / NR |
| REQ-VISION-48-790 | P109 | REMOVE | Observed transitions | Delete whole change list, counts, proportions and More transitions. | AT-CLEAN | F / N / P / NR |
| REQ-VISION-48-791 | P110 | REMOVE | Grid explanations | Delete technical cell-change descriptions and endpoint-order copy. | AT-CLEAN | F / N / P / NR |
| REQ-VISION-48-792 | P111 | REMOVE | Compare across rounds | Delete transition counts, distinct pairs, raw pairs, cross-round frequencies and More pairs. | AT-CLEAN | F / N / P / NR |
| REQ-VISION-48-793 | P112 | REMOVE | Compare players | Remove disclosure in favor of visible route roster. | AT-CLEAN | F / N / P / NR |
| REQ-VISION-48-794 | P113 | REMOVE | Observation rows | Remove player-name and observation-count rows. | AT-CLEAN | F / N / P / NR |
| REQ-VISION-48-795 | P114 | REMOVE | Show everyone | Remove bulk control. Use explicit roster selection. | AT-CLEAN | F / N / P / NR |
| REQ-VISION-48-796 | P115 | REMOVE | Choose an observation | Remove raw dropdown. Use timeline and manual event choices. | AT-CLEAN | F / N / P / NR |
| REQ-VISION-48-797 | P116 | HIDE | Coordinates | Suppress raw position, grid and transition coordinates throughout ordinary views. | AT-CLEAN | K / C-L / P / NR |
| REQ-VISION-48-798 | P119–120 | HIDE | Internal time | Suppress observation numbers and raw UTC / ISO timestamps. Preserve exact ticks internally. | AT-CLEAN | F / N / P / NR |
| REQ-VISION-48-799 | P123 | REMOVE | Status band | Remove the full round/index/time/support breaks/dots disclaimer row and its whitespace. Preserve essential cautions at affected results. | AT-CLEAN | F / N / P / NR |
| REQ-VISION-48-800 | P125–127 | PRESERVE | Quality checks | Keep algorithms, data quality, observations, evidence links and centralized Limitations. Show necessary short caveats beside the affected content. | AT-CLEAN | F / N / P / NR |
| REQ-VISION-48-801 | P130 · P133–135 | PRESERVE | Modes and fluency | Keep all three modes, English copy and responsive controls without repeated work or fabricated observations. | AT-CLEAN | F / N / P / NR |
| REQ-VISION-48-802 | P121 | HIDE | Support breaks | Suppress break count on the canvas. Put material quality explanations in Limitations. | AT-CLEAN | F / N / P / NR |
| REQ-VISION-48-803 | P122 | HIDE | Dots explanation | Remove repeated observation-only disclaimer beneath the map. Preserve coverage meaning in Limitations. | AT-CLEAN | F / N / P / NR |
| REQ-VISION-48-804 | P124 | REMOVE | Deprecated render paths | Delete handlers and obsolete components, including their empty containers. CSS hiding alone fails. | AT-CLEAN | F / N / P / NR |

## Findings, evidence and briefing

### Key Tactical Findings

**SP-06** · Depends on G8B, scoped contributions and resolvers. Retain all supported and contrary observations, ranking inputs, evidence and briefing relationships.

| Requirement ID | Source | Type | Source intent | Effective requirement and acceptance oracle | Test | Status |
| --- | --- | --- | --- | --- | --- | --- |
| REQ-VISION-48-805 | P58–60 | UI | Compact findings | One concise natural-language tactical summary and a right-aligned score such as 48/100 per entire clickable row. | AT-TOP | F / N / P / NR |
| REQ-VISION-48-806 | P60 | HIDE | Compact clutter | Remove titles, subtitles, tags, supporting counts, metric lists, technical fields, warnings and controls from row chrome. Qualify wording or withhold misleading claims. | AT-TOP | F / N / P / NR |
| REQ-VISION-48-807 | P62–64 | ANALYTICAL | Value screen | Require a supported, reviewable tactical distinction before priority ranking. Exclude routine purchases, isolated lineup listings and redundant raw facts. Prefer supported weaknesses, trade issues, attack patterns, defensive gaps, coordination or counter opportunities through eligibility and focus. | AT-TOP | F / N / P / NR |
| REQ-VISION-48-808 | P63 | ANALYTICAL | Composition priority | Admit a lineup to the priority pool only with supported repetition, meaningful tactical contrast or grounded preparation value. Retain basic lineups in Observed Lineups. No undocumented score penalty. | AT-TOP | F / N / P / NR |
| REQ-VISION-48-809 | P64 · E §2.3 | ANALYTICAL | Score | Apply reference-v2 below unchanged. Compare complete eligible set before display limits. Preserve exact components, supported zero, rounding and tie order. | AT-TOP | K / C-M / P / NR |
| REQ-VISION-48-810 | P65 | DATA | Merge | Union equivalent predicates and overlapping opportunity IDs before scoring. Keep every contributing reference, conflicting evidence and distinct meanings. | AT-TOP | F / N / P / NR |
| REQ-VISION-48-811 | P78 | PRESERVE | Placement and expansion | Fix between Timeline & Highlights and Detailed Analysis. Show up to three. View all expands the same minimal list. Show less restores three and focus. Hide toggle when unnecessary. | AT-TOP | K / C-I / P / NR |
| REQ-VISION-48-812 | P61 · P67 | UI | Finding Detail | Open one focus-trapped modal. Describe what happened, why it may matter and what to review. Include meaningful statistics, supporting and contrary observations, counter options and limitations. | AT-DETAIL | F / N / P / NR |
| REQ-VISION-48-813 | P66 | REPLACE | Score copy | Show only “Score 48/100” style in detail. Put priority definition, support and calculation in Limitations. Never present a probability. | AT-DETAIL | F / N / P / NR |
| REQ-VISION-48-814 | P68 | HIDE | Boilerplate | Remove routine explanations of event multiplicity from visible body text. Preserve necessary definitions in Limitations. | AT-DETAIL | F / N / P / NR |
| REQ-VISION-48-815 | P69–70 | UX | Evidence | Each sentence identifies the relevant dated match, map, round, player and event as available and explains support or contradiction. Resolve exact moment on activation. Keep raw handles private. | AT-DETAIL | F / N / P / NR |
| REQ-VISION-48-816 | P73 | ANALYTICAL | Units | Separate occurrences, unique rounds, maps and series. Never treat repeated observations in one game as independent maps. | AT-DETAIL | F / N / P / NR |
| REQ-VISION-48-817 | P74 | FUNCTIONAL | Related Findings | Exclude self and duplicates. Require shared tactical predicate or supported relationship via subject, phase and evidence. Use plain language. Omit empty section. | AT-DETAIL | F / N / P / NR |
| REQ-VISION-48-818 | P75 | PERFORMANCE | Deterministic first | Use structured results, deterministic natural language and context-specific templates before any optional wording service. | AT-DETAIL | F / N / P / NR |
| REQ-VISION-48-819 | P77 | SECURITY | Grounding | Keep facts, associations and optional preparation suggestions distinct. Reject ungrounded actors, causality, win changes or strategic certainty. Fall back to deterministic copy without external access. | AT-DETAIL | F / N / P / NR |
| REQ-VISION-48-820 | P79 | PRESERVE | Actions | Keep View Replay, Open Analysis, Add to briefing, Limitations and Related Findings. Resolve scoped targets, deduplicate briefing by canonical finding. Close or Escape returns to invoking row and scroll. | AT-DETAIL | F / N / P / NR |
| REQ-VISION-48-821 | P66 | HIDE | Score prose | Remove lengthy Reference score sentence from detail. Keep definition in Limitations. | AT-DETAIL | F / N / P / NR |
| REQ-VISION-48-822 | P71 | HIDE | Raw identifiers | Do not expose internal Agent assignments and patch mappings in summary, evidence or recommendations. | AT-DETAIL | F / N / P / NR |
| REQ-VISION-48-823 | P72 | HIDE | Default disclaimer | Suppress boilerplate about absent counterexamples. Surface material actual contradictions. | AT-DETAIL | F / N / P / NR |
| REQ-VISION-48-824 | P76 | SECURITY | Optional provider | Only authorized supplementary wording when needed. Batch, validate and cache by evidence digest, language, policy, audience, prompt and model version. Invalidate on change. Never call on open or revisit. | AT-DETAIL | K / C-Q / P / NR |
| REQ-VISION-48-825 | P79 | UX | Close and return | Dismissal restores previous filter set, expansion, evidence highlight, invoking row, focus and scroll. | AT-DETAIL | F / N / P / NR |
| REQ-VISION-48-826 | P79 | FUNCTIONAL | Briefing | Add one checked reference per canonical finding, retaining evidence, scope, qualifiers and the current access cutoff. | AT-DETAIL | F / N / P / NR |
| REQ-VISION-48-827 | E §2.3 | TEST | Numerical ranking | Compare masks, thresholds, order, membership, evidence multiplicity and all text fixtures with an independent reference. | AT-SCORE | F / N / P / NR |

### Canonical score and opportunity rules

Keep frontend/src/echocore/findings/reference.ts and Metric-Registry.md semantics. First validate identity, grant, required fields, positive support and applicable evidence coverage. Group by family and method, subject and team, compatible analysis scope and layout, side, phase and normalized predicate, ordered sequence, zone or unordered composition. Normalize approved synonyms only. Union positive, negative and eligible sets by registered opportunity identity, preserving source multiplicity separately. A shared timestamp, category or high text similarity alone cannot merge. Compare normalized keys plus evidence identity and store a canonical representative with traceable aliases. For an equivalent summary choose the earliest supported example then stable ID, preserving contrary cases. Resolve contradictory outcomes before use. Compute once on the whole frozen scope. For common evidence retain different predicates such as first death and observed response.

| Component | Assigned weight | Value in 0…100 |
|---|---:|---|
| Impact I | 30 | Absolute signed percentage-point difference of an already qualified matched comparison. Preserve direction separately. Require disjoint matched arms, ≥20 opportunities and ≥5 series per arm, ≥80% coverage, balance and registered stability. Otherwise null. |
| Evidence E | 20 | For distinct positive units n per independent series, effective support N = (Σn)² / Σ(n²). E = 100N/(N+5). Zero positive support is ineligible. |
| Frequency F | 20 | 100 × distinct positive opportunities / distinct known comparable opportunities. No denominator means null. |
| Relevance R | 15 | Classified General 50. Otherwise maximum supported focus relation, direct 100, contextual 50, known unrelated 0. Unclassified null. |
| Data Quality Q | 15 | 100 × minimum measured applicable coverage fraction. Missing optional measurement is null. Missing a required eligibility field still vetoes that claim. |

Score requires E and either F or qualified I. Keep all components and reasons. L = Σ(weight × present value / 100). Audit upper bound = L + missing weights. Completeness = 100 minus those weights. Do not redistribute. Sort by exact rational L, completeness, effective support, frequency presence then value, all descending, then ASCII ID ascending. Round half-even only for display. A known zero beats missing on a presence tie. Keep unscored facts with null score/rank in evidence, chronological then ID. Pending batches cannot publish a final ranking or automatic briefing. Require three distinct occurrences across two independent series plus original gates to claim recurrence. A single anchored instance can be described as such. Distinguish suggestions from evidence even in compact prose. If an observation requires an essential qualifier, include the qualifier in the sentence or suppress it.

AT-SCORE component inputs (I,E,F,R,Q) = (20,70,90,80,100) give 6+14+18+12+15 = 65. Missing I yields L=59, upper=89. Only E=50 and F=40 give 18. Five equal positive series give E=50. 2.5 rounds to 2 and 3.5 to 4. Compare all masks by summing only present contributions. Rank 48.49 ahead of 48.01 even when both display 48. For continuous comparisons apply absolute and relative tolerance 1e-9 each unless a stricter producer rule exists. IDs, masks, counts and order are exact.

| AT-SCORE text fixture, illustrative only | Opportunity and expected example | Reject |
|---|---|---|
| Composition | Two distinct Lotus team-maps with one lineup. “Cloud9 used the same five-agent lineup in both observed Lotus maps. Review this composition in preparation.” A supplied display score of 48/100 tests formatting separately. | A long-term habit inferred from two maps |
| Opening and attack | Four of six complete attacking rounds lost first contact. “They conceded the opening kill in four of six attack rounds.” | Four lost rounds inferred |
| Defense and objective | Two of five known defending post-plants ended in defuse. “They defused twice in five observed post-plants.” | Intent or unseen retake |
| Death and trade | One opposing death per life, three of five complete responses converted within five seconds. “Teammates traded three of five observed deaths.” | Missing coverage called a missed trade |
| Space | Two teammates in a supported cell within two seconds on three of six team-rounds. “Two defenders converged in three of six rounds.” Require a supported two-second span for a hold. | Verified room names without registration or a path through gaps |
| Utility | Four of ten eligible casts followed by a team kill in three seconds. “A team kill followed four of ten casts within three seconds.” Count coordinated motifs per qualified team-round separately. | Assist or causal effect |
| Operator and Economy | Two holder-lives and one verified purchase. “The player held an Operator twice. Only one purchase is confirmed.” Use agreed snapshot per economic team-round. | Two purchases inferred |
| Counter | A supported defensive concentration. “Review an alternative entry in preparation.” Keep the supporting observation and a contrary round in detail. | Guaranteed advantage |

### Cross-module Findings policy

Filter the complete compatible candidate set first, merge by canonical meaning and opportunities, apply tactical eligibility, then order by reference-v2 before limiting. Do not rank the current response page. All ranked lists use this rule. Module filters do not mutate the global pool. No user-facing pagination in these lists. Full populations can be windowed internally while preserving keyboard access. Standard rows show sentence and score only. Standard detail means the shared modal with evidence, return and Add to briefing. Empty messages name the current filter without filler.

| Surface | Initial / maximum | Additional relation | Expansion | Row, actions and empty behavior |
|---|---|---|---|---|
| Key Tactical Findings | 3 / all eligible | Active analysis and focus | View all / Show less | Standard row and detail. “No supported tactical findings.” |
| Player Profile | 5 / 5 | Direct selected player and active rounds | None | Standard. No related player finding message. |
| Match Overview | 5 / 5 | Selected game and round set | None | Standard. No matching event pattern message. |
| Agent Composition | 5 / 5 | Team, lineup and scope | None | Standard. No lineup finding message. |
| Operator Tactical Insights | 3 / all eligible, show up to five initially when four or five qualify | Direct selected holder and OP predicate | View More for remaining rows | Include sample, matches, rounds, coverage, evidence and Replay. Score only in standard detail. Hide module if empty. |
| Utility | 5 / 5 | Direct ability and Utility context | None | Standard. Title Top 5 Linked Findings. Empty scoped explanation. |
| Related Findings | 4 / 4 per detail | Supported tactical relationship, unique, exclude self | No list expander | Standard rows open replacement detail with Back. Omit when empty. |
| Counter-Strategy | All supported unique counters / all | Distinct observed pattern and response, ordered by supporting finding then stable counter ID | Evidence opens on demand | No independent score. Direct evidence, linked detail and Add to Briefing. Withhold unsupported cards. |

## Radar and round-based analysis

### Radar Chart

**SP-07** · Depends on G9, eligible current and prior opportunities. Retain independent series, factors and supporting round links.

| Requirement ID | Source | Type | Source intent | Effective requirement and acceptance oracle | Test | Status |
| --- | --- | --- | --- | --- | --- | --- |
| REQ-VISION-48-828 | P29 · P51 · P144 · S08 · S16 | REMOVE | Missing axes | Delete direction and label only when unsupported or absent from both series. Redistribute remaining axes equally clockwise in original order. | AT-RADAR | K / C-C / P / NR |
| REQ-VISION-48-829 | P145 · S08 | UI | Closed outlines | Close meaningful contours through actual vertices. Dash across missing factors without inventing vertices. | AT-RADAR | K / C-C / P / NR |
| REQ-VISION-48-830 | P138 · S16 | REMOVE | Adjacent report | Remove entire Factor / Observed / Earlier table, date and Rounds survived headings. | AT-RADAR | F / N / P / NR |
| REQ-VISION-48-831 | P141–142 · S16 | UI | Chart layout | Center and enlarge chart in freed width. Use red solid nodes for Current Match and contrasting slate hollow nodes for Overall. Reserve label space. | AT-RADAR | F / N / P / NR |
| REQ-VISION-48-832 | P142 | DATA | History | Use pooled eligible earlier series from same team, map, exact patch, lineup, side filter and same player/Agent for player comparison. Exclude active and future series. Show n and small-sample caution in detail. | AT-RADAR | F / N / P / NR |
| REQ-VISION-48-833 | P139 | REMOVE | Contributing rounds | Remove adjacent round disclosure without deleting supporting round IDs. | AT-RADAR | F / N / P / NR |
| REQ-VISION-48-834 | P140 | HIDE | Earlier sample text | Move historical eligibility and dashed-line explanation to Limitations. No obsolete “axes stay open” wording. | AT-RADAR | F / N / P / NR |
| REQ-VISION-48-835 | P143 | UI | Legend | Compact corner legend contains only Current Match and Overall. Distinguish series even without color. | AT-RADAR | F / N / P / NR |
| REQ-VISION-48-836 | P146 | UX | Sparse chart | Fewer than three supported directions use labeled compact values. No meaningless polygon. | AT-RADAR | F / N / P / NR |
| REQ-VISION-48-837 | P147–149 | UX | Node actions | Every actual point is a button with series, factor and value on hover/focus. Click or Enter animates short spokes and information nodes unless motion is reduced. | AT-RADIAL | F / N / P / NR |
| REQ-VISION-48-838 | P150–152 | UX | Factor content | Show factor-specific counts, percentage and supported difference. Use explicit series picker for coincident markers, including center zeroes. No raw events. | AT-RADIAL | F / N / P / NR |
| REQ-VISION-48-839 | P153 | UX | Dismissal | Only one expanded factor. Selecting another replaces it, clicking blank space or Escape closes it. | AT-RADIAL | F / N / P / NR |
| REQ-VISION-48-840 | P152 | UX | Collision | When two actual data points coincide, expose explicit Current Match and Overall choices before expanding a series. | AT-RADIAL | F / N / P / NR |
| REQ-VISION-48-841 | P154 | UI | Bounds | Keep fan nodes within chart and free of important labels. Dock at small widths. | AT-RADIAL | F / N / P / NR |

### Radar arithmetic

Use fixed 0–100% radius, center zero, equal 25-point guides, twelve o'clock first axis. Each axis uses 100 × true / known for that opportunity, with one decimal on display. Keep normalization fixed across scopes. Show n/N on focus. Unknown denominator has no point. Use solid measured edges and subtle distinct translucent fills only for fully supported nondegenerate polygons. A valid series with one or two measured factors uses labeled points and compact values, never a fictitious polygon. No comparable data leaves Overall inactive with explanation. One prior series may be descriptive only, with explicit small sample. Never close a comparison through the origin unless zero was observed.

| Player order | True / eligible | Expansion content |
|---|---|---|
| Kill | Clean participating rounds with a kill / clean observed rounds | Kill rounds, kills and eligible rounds |
| Opening | Participated as actor or target / rounds with unambiguous opener | Entries, first kills and first deaths |
| Survival | Alive / known round-end life states | Survived, known endings |
| Assist | Rounds with confirmed assists / clean observed rounds | Assist rounds and recorded assists |
| Cast | Rounds with an attributed cast / clean observed rounds | Casting rounds and cast count |
| Clutch | Won / supported last-player opportunities | Conversions and attempts |

Preserve team axes separately in order Win (known outcomes), Opening (won observed opener), Lead (recorded advantage), Clutch (converted opportunities), Cast (clean rounds with a cast) and Operator (wins in recorded holder rounds). Supply each factor's true and known counts on expansion. In S16 player Kill 12/23 = 52.2%, Opening 8/23 = 34.8%, Assist 0/23 = 0.0%, Cast 19/23 = 82.6%. Omit missing Survival and Clutch in both. No factor recomputes from displayed values.

### Team Intelligence and Player Profile

**SP-08** · Depends on G10A, roster and shared factors. Retain KDA event links, death, trade and per-round results.

| Requirement ID | Source | Type | Source intent | Effective requirement and acceptance oracle | Test | Status |
| --- | --- | --- | --- | --- | --- | --- |
| REQ-VISION-48-842 | P170–171 · P173 · S21 | REPLACE | Recorded Performance | Replace the Recorded Performance table with the shared horizontal strip of separate near-square buttons. | AT-STRIP | F / N / P / NR |
| REQ-VISION-48-843 | P174 | UI | Overview position | Sticky first Overview with all-map total. Preserve independent per-game identity for each round. | AT-STRIP | F / N / P / NR |
| REQ-VISION-48-844 | P178–182 | UX | Selection reducer | Give every active tile an independent visible border, checked state and accessible text. | AT-STRIP | F / N / P / NR |
| REQ-VISION-48-845 | P185 | UI | Results | Show round name, Kills, Deaths, Assists and KDA Ratio only. No repeated name or raw evidence. | AT-STRIP | F / N / P / NR |
| REQ-VISION-48-846 | U §14 | FUNCTIONAL | Context changes | New map resets Overview. New player retains only valid participating rounds in same game or Overview. Restore exact set and strip scroll after Replay. Other modules retain separate sets. | AT-STRIP | F / N / P / NR |
| REQ-VISION-48-847 | P172 | REMOVE | Evidence column | Remove Evidence and raw timestamps from Player Profile performance presentation. | AT-STRIP | F / N / P / NR |
| REQ-VISION-48-848 | P175 | DATA | Overtime | Render every actual round in numerical order, using game-specific round identity through OT. Reset on new game without matching solely by round number. | AT-STRIP | F / N / P / NR |
| REQ-VISION-48-849 | P176 | UI | Kill chips | Show skull, count and round. Overview uses total kills. Unknown is distinct from zero. | AT-STRIP | F / N / P / NR |
| REQ-VISION-48-850 | P177 | UX | Horizontal overflow | Keep Overview first and maintain readable tile dimensions. Scroll active tile into view without scrolling the page. | AT-STRIP | F / N / P / NR |
| REQ-VISION-48-851 | P178 | UX | Overview | Clicking Overview clears every selected round and shows only full-map aggregate. | AT-STRIP | F / N / P / NR |
| REQ-VISION-48-852 | P179–180 | UX | Noncontiguous selection | Selecting first ordinary tile exits Overview. Subsequent clicks add or remove independent rounds. | AT-STRIP | F / N / P / NR |
| REQ-VISION-48-853 | P181–182 | UX | Nonempty default | Initial and last-deselected state is Overview alone. | AT-STRIP | F / N / P / NR |
| REQ-VISION-48-854 | P183–184 | UI | Sorted cards | Stack independent KDA cards vertically in ascending round order, even after reverse selection. Never combine selected rounds. | AT-STRIP | F / N / P / NR |
| REQ-VISION-48-855 | P295 · S21 | UI | Post-match reference | Use the reference strip, active cue and prominent KDA. Render English labels with product colors. | AT-STRIP | F / N / P / NR |
| REQ-VISION-48-856 | P186 · S21 | ANALYTICAL | Ratio | Overview pools distinct confirmed events across the selected game before dividing (K+A)/D. Each round uses its own totals and the same ratio at two decimals. Count opposing kills, recorded deaths and attributed assists separately. D=0 gives “— · no deaths”. Missing field stays unknown, partial counts labeled, never divide incomplete totals. | AT-KDA | F / N / P / NR |
| REQ-VISION-48-857 | P155–156 | REMOVE | Deaths and trade responses | Remove heading, death count, statistics and every per-round row from this section. | AT-KDA | F / N / P / NR |
| REQ-VISION-48-858 | P159 | PRESERVE | Downstream trade evidence | Keep death and trade inputs for Trade Analysis, Findings, counters and Replay. | AT-KDA | F / N / P / NR |
| REQ-VISION-48-859 | P161–162 · P165 | REPLACE | Player Linked Findings | Top five by shared ranking, sentence and score only. Prioritize actual player-specific tactical value. | AT-KDA | K / C-I / P / NR |
| REQ-VISION-48-860 | P187–193 | PRESERVE | Formal presentation | English red/black Analysis components and existing motion tokens in every state. Reuse structured metrics without AI. Preserve sibling tabs, Replay, Spatial, Heatmap and Briefing. | AT-KDA | F / N / P / NR |
| REQ-VISION-48-861 | P157–158 | REMOVE | Death event report | Remove raw death events, timing, XY and response fields. Do not replace with a table or disclosure. | AT-KDA | F / N / P / NR |
| REQ-VISION-48-862 | P160 | REMOVE | Empty space | Delete obsolete death renderer and spacer. | AT-KDA | F / N / P / NR |
| REQ-VISION-48-863 | P163 | HIDE | Findings count | Heading Linked Findings alone, no original total. | AT-KDA | F / N / P / NR |
| REQ-VISION-48-864 | P164 | REMOVE | Findings pages | Remove pagination and Next in Player Profile, including keyboard reachability. | AT-KDA | F / N / P / NR |
| REQ-VISION-48-865 | P166–167 | ANALYTICAL | Relevance | Only directly supported player content can occupy these five positions. Merge duplicates before ranking. | AT-KDA | F / N / P / NR |
| REQ-VISION-48-866 | P168–169 | UX | Detail and short results | Open unified detail for each. Leave fewer than five when evidence is sparse. | AT-KDA | F / N / P / NR |

### Match Overview

**SP-09** · Depends on G10B and shared strip, outcome and moment records. Retain historical result perspective, linked moments and prior modules.

| Requirement ID | Source | Type | Source intent | Effective requirement and acceptance oracle | Test | Status |
| --- | --- | --- | --- | --- | --- | --- |
| REQ-VISION-48-867 | P195–198 · P235–236 | REPLACE | Round History | Remove table. Reuse Player strip reducer, square tiles and horizontal scroll. Overview first with map outcome. | AT-OUTCOME | F / N / P / NR |
| REQ-VISION-48-868 | P202–206 | FUNCTIONAL | State | Overview exclusive on first load, last deselection and map change. Allow noncontiguous selection and stack separate ascending cards including OT. | AT-OUTCOME | F / N / P / NR |
| REQ-VISION-48-869 | P207 | UI | Round card | Only Round, Side, Outcome and Score from chosen team's perspective through that round. Use observed sides and known score, never assume missing winners. | AT-OUTCOME | F / N / P / NR |
| REQ-VISION-48-870 | P208 | ANALYTICAL | Overview | Show final map score, known wins and losses, Attack and Defense W/L with eligible counts and unknowns separate. Count OT once using actual sides. | AT-OUTCOME | F / N / P / NR |
| REQ-VISION-48-871 | P209 | HIDE | Evidence fields | Hide raw evidence columns, timestamps and event numbers. Keep underlying resolvers. | AT-OUTCOME | F / N / P / NR |
| REQ-VISION-48-872 | P286 · S17 | FUNCTIONAL | Recent form | Integrate Recent form in Overview. Show dated selected historical results per team in chronological order and known W/L totals, distinct from direct encounters. | AT-OUTCOME | F / N / P / NR |
| REQ-VISION-48-873 | P199–200 | UI | Result colors | Use W green, L red and unknown neutral instead of kill counts. Focus and selected state use separate styling. | AT-OUTCOME | F / N / P / NR |
| REQ-VISION-48-874 | P201 | UX | Overtime access | Keep every played round independently selectable by horizontal scroll including overtime. | AT-OUTCOME | F / N / P / NR |
| REQ-VISION-48-875 | P210–214 · P237 | REPLACE | Key Events | Delete table. Use independent vertical timeline with centered spine, ascending round nodes and alternating left/right branches, one per actual key event. | AT-BRANCH | F / N / P / NR |
| REQ-VISION-48-876 | P215 · P217–218 | UI | Branch details | Allow multiple branches per round. Use kill, first-death, plant and defuse icons with plain sentences such as “Marceline secured the opening kill.” Preserve event order and label ties as simultaneous. | AT-BRANCH | F / N / P / NR |
| REQ-VISION-48-877 | P219 | UX | Layout | Measure cards and stagger branch heights to avoid crossings, collisions and dead space. Collapse to one side on narrow screens. Align focus order with chronology. | AT-BRANCH | F / N / P / NR |
| REQ-VISION-48-878 | P220 | FUNCTIONAL | Branch click | Open exact event in Replay or scoped evidence when unseekable. Back restores rounds and scroll. Unordered events stay in separately labeled evidence. | AT-BRANCH | F / N / P / NR |
| REQ-VISION-48-879 | P221–222 | HIDE | Noise | Hide coordinates, observation gaps, IDs, UTC and raw deltas. Exclude routine position samples and duplicate observations. | AT-BRANCH | F / N / P / NR |
| REQ-VISION-48-880 | P224–225 · P228–229 | REPLACE | Linked Findings | Five most valuable scoped patterns maximum, prioritizing openings, trades, attack, defense and utility. English sentence and score only. | AT-BRANCH | K / C-I / P / NR |
| REQ-VISION-48-881 | P238–241 | PRESERVE | Other analysis | Keep Cumulative rounds won, Counter-Strategy and Similar Round Retrieval. Reuse existing deterministic data and English theme. No model calls for statistics or timeline. | AT-BRANCH | F / N / P / NR |
| REQ-VISION-48-882 | P216 | DATA | Event order | Sort by actual time within round before allocating sides to branches. Type never determines order. | AT-BRANCH | F / N / P / NR |
| REQ-VISION-48-883 | P223 | FUNCTIONAL | Branch filter | Overview shows all applicable moments. Round selection restricts branch and linked-finding membership. | AT-BRANCH | F / N / P / NR |
| REQ-VISION-48-884 | P226 | HIDE | Findings total | Show only Linked Findings as the Match Overview heading. Remove the original total. | AT-BRANCH | F / N / P / NR |
| REQ-VISION-48-885 | P227 | REMOVE | Findings pagination | No Next, pagination or load more in Match Overview. | AT-BRANCH | F / N / P / NR |
| REQ-VISION-48-886 | P230–231 | ANALYTICAL | Finding engine | Use shared merger and scoring. Require a direct match and active-round relationship. | AT-BRANCH | F / N / P / NR |
| REQ-VISION-48-887 | P232–233 | UX | Finding detail | Click only available rows to open shared detail without padding short results. | AT-BRANCH | F / N / P / NR |

### Agent Composition

**SP-09** · Depends on G10B, compatible roster and canonical map keys. Retain observed lineup evidence, team roles, map and round identities.

| Requirement ID | Source | Type | Source intent | Effective requirement and acceptance oracle | Test | Status |
| --- | --- | --- | --- | --- | --- | --- |
| REQ-VISION-48-888 | P243 | REMOVE | Recorded Composition | Remove full repeated per-round report including heading, Round, Observed, Event and Linked moments. No collapsed copy. | AT-LINEUP | F / N / P / NR |
| REQ-VISION-48-889 | P244 | REPLACE | Linked Findings | Maximum five filtered and merged by team, lineup and analysis scope before truncation. | AT-LINEUP | K / C-I / P / NR |
| REQ-VISION-48-890 | P246 | UI | Observed Lineups | Show five official Agent portraits horizontally in both Agents and Opposing Lineup. Allow local overflow. Preserve accessible names if an asset fails. | AT-LINEUP | F / N / P / NR |
| REQ-VISION-48-891 | P247 | UX | Portrait tooltip | Hover, focus or tap shows only the English Agent name. No mappings or IDs. | AT-LINEUP | F / N / P / NR |
| REQ-VISION-48-892 | P248 | PRESERVE | Aggregates | Retain Maps as distinct game instances and Round Wins as known W/(W+L), with actual W/L. Separate unknown outcomes. Deduplicate rounds before pooling. | AT-LINEUP | F / N / P / NR |
| REQ-VISION-48-893 | P249 | ANALYTICAL | Grouping | Within comparable map, patch, roster and side scope key by ordered team roles and each side's sorted Agent multiset. Merge permutations. Preserve mirrors and side strata. Incomplete identities remain partial outside complete-pair rates. | AT-LINEUP | F / N / P / NR |
| REQ-VISION-48-894 | P250 | PRESERVE | Provenance | Retain all original observations, analytics and links despite removing duplicate UI. | AT-LINEUP | F / N / P / NR |
| REQ-VISION-48-895 | P244 | REMOVE | Findings browsing | Remove total, pagination and Next in Agent Composition. | AT-LINEUP | F / N / P / NR |
| REQ-VISION-48-896 | P245 | UX | Row action | Show concise English and right-aligned Score XX/100. Click for shared detail and evidence. | AT-LINEUP | F / N / P / NR |
| REQ-VISION-48-897 | P249 | DATA | Partial teams | Preserve incomplete lineups as partial evidence, outside complete pair rates. | AT-LINEUP | F / N / P / NR |

## Operator Profiler

The coach should see who held the weapon, what happened and where the evidence ends without needing a map. Follow the compact post-match hierarchy in S21. Keep advanced products independent from the core.

### Operator core

**SP-10** · Depends on G10C, player identity, observed custody, kills and economy snapshots. Retain authenticated weapon evidence, all-weapon performance and round targets.

| Requirement ID | Source | Type | Source intent | Effective requirement and acceptance oracle | Test | Status |
| --- | --- | --- | --- | --- | --- | --- |
| REQ-VISION-48-898 | P310–319 | UI | Card order | Use a horizontal record card under the centered navigation. From top to bottom show avatar chooser, identity, core performance, Round Timeline, single breakdown, tactical analysis and comparison. Light surface, rounded cards and red accents with dark equivalents. | AT-PROFILE | F / N / P / NR |
| REQ-VISION-48-899 | P320 | REMOVE | Dedicated map | Remove standalone Operator map and positioning view. Keep historical Replay independently accessible. | AT-PROFILE | K / C-K / P / NR |
| REQ-VISION-48-900 | P321–324 · P454 · S21 | UI | Players | Render five player buttons for a complete team lineup with Agent portraits and names. Activate any known player to switch directly. Partial roster shows known players and coverage only. | AT-PROFILE | F / N / P / NR |
| REQ-VISION-48-901 | P327–328 | FUNCTIONAL | Player default | Prefer explicit valid choice. Otherwise most distinct confirmed possession rounds in active game, ties by canonical roster order then stable ID. With no records select first known player without suggesting possession. Empty roster disables chooser. | AT-PROFILE | F / N / P / NR |
| REQ-VISION-48-902 | P329–338 | UI | Identity | Card upper left shows Agent portrait, large bold player display ID, smaller muted team, Agent, map, final score and date. Keep matchup visible, including opponent. Pending score stays unknown. | AT-PROFILE | F / N / P / NR |
| REQ-VISION-48-903 | P339–341 · T1.1–6 · P453 · P456 | UI | Core row | Largest K / D / A at left, then OP Kills, OP First Blood, OP Damage and OP Rounds in order. Each metric exposes its definition, scope and known count on focus. | AT-PROFILE | F / N / P / NR |
| REQ-VISION-48-904 | P342–345 · P348 · P455 | UX | Full Map | Two buttons upper right. Full Map selected initially. Keep OP-specific fields alongside total performance. Indicate active side and count. | AT-PROFILE | F / N / P / NR |
| REQ-VISION-48-905 | P349–350 | UX | Operator Rounds | Operator Rounds selects only rounds with affirmative custody. Switch back to restore full totals. | AT-PROFILE | F / N / P / NR |
| REQ-VISION-48-906 | P436–444 · T4.1–7 | PRESERVE | Filters | Team from both historical sides, Match from explicit history, Map by name/opponent/score, Both sides by default or Attack/Defense, Player by portrait, Analysis Scope independent of card toggle. | AT-PROFILE | F / N / P / NR |
| REQ-VISION-48-907 | P445–449 | PRESERVE | Filter priority | Share latest compatible explicit filters, retain failed target and independent Spike toggle. Switching player invalidates only player-bound results and resolves the selected round again. | AT-PROFILE | F / N / P / NR |
| REQ-VISION-48-908 | P467 | PRESERVE | Report data | Route valid observations into profile, breakdown and OP Economy. Preserve Economy Analysis. | AT-PROFILE | F / N / P / NR |
| REQ-VISION-48-909 | P426–427 | UX | No holder | Retain full KDA and complete timeline. With no confirmed records show “No Operator rounds recorded” with missing coverage cue where needed. Empty restricted view offers Full Map. | AT-PROFILE | F / N / P / NR |
| REQ-VISION-48-910 | P428–429 | ANALYTICAL | Single holder round | Show recorded performance normally. No habit or counter inferred from a single observation. | AT-PROFILE | F / N / P / NR |
| REQ-VISION-48-911 | P430–435 | RECOVERY | Partial screen | Avatar, record and timeline skeletons reserve dimensions. Findings and artwork errors do not block any available statistics. Retry each failed dependency separately. | AT-PROFILE | F / N / P / NR |
| REQ-VISION-48-912 | P320 | PRESERVE | Position layers | Keep eligible position inspection in Replay. Do not embed its layers in Operator. | AT-PROFILE | K / C-K / P / NR |
| REQ-VISION-48-913 | P325 | UI | Active holder | Red selected border indicates current player independently of possession. | AT-PROFILE | F / N / P / NR |
| REQ-VISION-48-914 | P326 | UI | Weapon mark | Gold OP is tied to supported custody. A nonselected holder keeps gold. | AT-PROFILE | F / N / P / NR |
| REQ-VISION-48-915 | P346–347 | ANALYTICAL | Full-map KDA | Full-map totals include all weapons and abilities within active side eligibility. | AT-PROFILE | F / N / P / NR |
| REQ-VISION-48-916 | P350–351 | ANALYTICAL | Restricted KDA | Use all events in affirmative custody rounds. Never equate this with OP-only performance. | AT-PROFILE | F / N / P / NR |
| REQ-VISION-48-917 | P352–354 | UX | Restricted state | Show included count, dim excluded rounds and keep the same game and player without refresh. | AT-PROFILE | F / N / P / NR |
| REQ-VISION-48-918 | P463 | REMOVE | Old observations | Remove Operator observations as an independent table. | AT-PROFILE | F / N / P / NR |
| REQ-VISION-48-919 | P464 | REMOVE | Old custody | Remove Custody and attributed use as an independent table. | AT-PROFILE | F / N / P / NR |
| REQ-VISION-48-920 | P465–466 | REMOVE | Duplicate events | No repeated event ledger or blank Linked moments column. | AT-PROFILE | F / N / P / NR |
| REQ-VISION-48-921 | P48 · S15 | REMOVE | Purchase history | Delete general Round economy and purchasing history panel. Preserve valid data in Economy and OP detail. | AT-PROFILE | K / C-J / P / NR |
| REQ-VISION-48-922 | P355–366 · P457 · T2.1–9 · S21 | UI | Timeline | Horizontal scrollable chronological slim vertical tiles. Top to bottom round number, W/L, actual all-weapon kills as 0K, 1K… and gold OP. Do not cap at five. Unknown “—”. Green win, red loss, neutral unknown, bold selected frame. | AT-TILES | F / N / P / NR |
| REQ-VISION-48-923 | P367 · P459 | PRESERVE | Possession | Retain gold OP on known zero kills. Dim nonholders in restricted mode, with separate unknown cue. Keep every displayed tile operable. | AT-TILES | F / N / P / NR |
| REQ-VISION-48-924 | P368–373 · P458 | UI | Grouping | Segment by actual starting side into Defense and Attack in play order then Overtime. Show each segment score above, gap at switches. Preserve OT side per tile. Label unknown phases. | AT-TILES | F / N / P / NR |
| REQ-VISION-48-925 | P374–377 | UX | Single selection | Any displayed tile immediately replaces detail in place, with a clear border. Repeated click stays selected. | AT-TILES | F / N / P / NR |
| REQ-VISION-48-926 | P381–388 · P460 | UI | Breakdown | Immediately below show round, current side, result, possession state and OP opening kill state. | AT-TILES | F / N / P / NR |
| REQ-VISION-48-927 | P389–395 | DATA | Performance | Show this round's K/D/A, OP kills, OP damage, other weapon kills, loadout value and end survival with per-field evidence states. | AT-TILES | F / N / P / NR |
| REQ-VISION-48-928 | P396–397 | UX | Event expansion | Expandable event detail shows known fields with relative times and scoped evidence actions. Never infer a weapon or time from proximity. | AT-TILES | F / N / P / NR |
| REQ-VISION-48-929 | P406–409 · P461 | FUNCTIONAL | Watch Replay | Use clicked event or selected round's earliest confirmed OP event, otherwise earliest supported round event. Preserve exact player, scope toggles, filters, round, scroll and disclosures on Back. | AT-TILES | F / N / P / NR |
| REQ-VISION-48-930 | P373 | UI | Group scoring | Show actual segment score above each group and visible spacing at side changes. | AT-TILES | F / N / P / NR |
| REQ-VISION-48-931 | P378 | PRESERVE | Totals | Changing selected round affects detail only. Keep card totals stable. | AT-TILES | F / N / P / NR |
| REQ-VISION-48-932 | P379–380 | UX | Round preference | Explicit valid selection overrides first recorded holder round. Never default to unsupported R1. | AT-TILES | F / N / P / NR |
| REQ-VISION-48-933 | P398 | DATA | Custody time | Show first observed holding time, qualified as observed. | AT-TILES | F / N / P / NR |
| REQ-VISION-48-934 | P399 | DATA | Damage time | Show each known OP damage time, linked to attributed event. | AT-TILES | F / N / P / NR |
| REQ-VISION-48-935 | P400–401 | DATA | Kill details | Pair target with actual relative elimination time and attributed weapon where known. | AT-TILES | F / N / P / NR |
| REQ-VISION-48-936 | P402–405 | DATA | Death details | Pair death time with confirmed killer and weapon. Expose partial evidence without inference. | AT-TILES | F / N / P / NR |
| REQ-VISION-48-937 | P409 | UX | Scoped return | Restore player, selected round, card scope, filters, open sections and local positions after Watch Replay. | AT-TILES | F / N / P / NR |
| REQ-VISION-48-938 | P410–417 · T3.1–6 | ANALYTICAL | Mixed weapons | Round 9 example gives 3K, gold OP, one OP kill, two pistol kills, one death and one possession round. | AT-WEAPON | F / N / P / NR |
| REQ-VISION-48-939 | P418–420 | DATA | Custody | A recorded possession proves neither purchase nor exclusive use. Preserve acquisition, inventory, attributed use and loss independently. | AT-WEAPON | K / C-P / P / NR |
| REQ-VISION-48-940 | P421 | ANALYTICAL | Damage | Sum attributed known OP damage amounts once per event. Event count never estimates shots. Missing magnitude is unknown. | AT-WEAPON | F / N / P / NR |
| REQ-VISION-48-941 | P422–423 | DATA | Nullability | Render confirmed zero as 0 and incomplete or unresolved field as “—”. Retain separately labeled observed lower bounds when useful. | AT-WEAPON | F / N / P / NR |
| REQ-VISION-48-942 | P424 | ANALYTICAL | Round count | Deduplicate custody by game, player and round across multiple observations, lives and reacquisition. | AT-WEAPON | F / N / P / NR |
| REQ-VISION-48-943 | E §2.3 | TEST | Evidence fixtures | Apply the sixteen explicit evidence cases below. Historical fixture identities unavailable except source examples. Do not claim recovery of unnamed cases. | AT-WEAPON | F / N / P / NR |
| REQ-VISION-48-944 | T1.2 | ANALYTICAL | K / D / A | Distinct credited kills, recorded deaths and official assists in scope. | AT-WEAPON | F / N / P / NR |
| REQ-VISION-48-945 | T1.3 | ANALYTICAL | OP Kills | Count directly attributed Operator eliminations only. | AT-WEAPON | F / N / P / NR |
| REQ-VISION-48-946 | T1.4 | ANALYTICAL | OP First Blood | Count confirmed Operator openers in eligible rounds. | AT-WEAPON | F / N / P / NR |
| REQ-VISION-48-947 | T1.5 | ANALYTICAL | OP Damage | Sum attributable damage values, never hit frequency. | AT-WEAPON | F / N / P / NR |
| REQ-VISION-48-948 | T1.6 | ANALYTICAL | OP Rounds | One affirmative possession per unique player-round. | AT-WEAPON | F / N / P / NR |

### Operator metric dictionary and fixtures

For each scope deduplicate provider events before aggregation. Require historical player and team resolution, correct event role, weapon revision and valid ordered stream. Use exact equipment/custody state or explicit acquisition into inventory for possession. A purchase receipt, cash delta, observed use or end balance alone cannot establish a custody interval. A complete negative requires uninterrupted coverage of that predicate. Treat unknown as outside both affirmative and confirmed-negative subsets. An unqualified total stays unknown if missing inputs could change it. Preserve known subset and coverage.

| Metric | Eligible calculation and display |
|---|---|
| K / D / A | Distinct credited kills / recorded deaths / official assists as three integer counts across included rounds, all weapons and abilities. Multiple lives count actual events. Ratio only where requested in Player Profile. |
| OP Kills, other weapon kills | Distinct kills attributed to Operator versus explicitly identified other weapons. Keep ability and unknown cause separate. Do not subtract unsupported events into other weapons. |
| OP First Blood | Count rounds where player kills with Operator in first confirmed opposing elimination of whole round. Tied or missing first event unknown. Show yes/no/unknown in breakdown. |
| OP Damage, use | Sum known positive attributed weapon damage in source units. Preserve hit and kill uses by ID. A shot needs direct discharge evidence. |
| OP Rounds | Count distinct positive possession rounds. Show included count against eligible rounds and disclose coverage. No denominator for raw counts. |
| Value, survival, result | Verified round equipment snapshot in credits, end-life flag and team winner, respectively. No reconstruction from next purchase, remaining money or weapon kill. |

AT-WEAPON is parameterized by these IDs. O = Operator, P = pistol, R = rifle. Unless varied use one clean round with complete event feeds, no deaths, assists, damage, uses or kills beyond those specified. Damage is an independent feed. “?” means unknown. Output tuple is **OP Rounds / all kills / OP kills / other weapon kills / deaths / OP damage**. Show gold only with positive custody. Each final cell states the UI check and forbidden inference. OP01 derives from T3 with independent damage unknown. OP02 exercises P367. OP03–OP16 are new supplements.

| Case | Inventory, transaction, use and event input | Expected tuple | Display and negative check |
|---|---|---|---|
| OP01 | R9 held O, O kill, P twice, died, damage feed missing | 1 / 3 / 1 / 2 / 1 / ? | 3K gold. Never three OP kills. |
| OP02 | Held O, no use | 1 / 0 / 0 / 0 / 0 / 0 | 0K gold. Never erase badge. |
| OP03 | O purchase only, inventory missing | ? / 0 / 0 / 0 / 0 / 0 | Receipt only. No gold. |
| OP04 | Explicit O inventory, no acquisition record | 1 / 0 / 0 / 0 / 0 / 0 | Gold, acquisition unknown. No buy. |
| OP05 | Teammate drops tracked O, player picks up into inventory, deals 80 | 1 / 0 / 0 / 0 / 0 / 80 | Recovered, no personal purchase inferred. |
| OP06 | Held O, attributed damage 40 and 35 | 1 / 0 / 0 / 0 / 0 / 75 | Damage only. No shots inferred. |
| OP07 | Held O, kill with unknown weapon | 1 / 1 / ? / ? / 0 / 0 | 1K gold. No attributed kill count guessed. |
| OP08 | Inventory absent, O kill and 150 damage | ? / 1 / 1 / 0 / 0 / 150 | Use known. No custody badge. |
| OP09 | O then telemetry gap, kills, deaths and damage incomplete | 1 / ? / ? / ? / ? / ? | Gold and dashes. No zero fill. |
| OP10 | O seen three times, same O kill and 120 damage delivered twice with same IDs | 1 / 1 / 1 / 0 / 0 / 120 | One of each, no replay duplication. |
| OP11 | O→P→R→O, P kill, R kill, O kill | 1 / 3 / 1 / 2 / 0 / 0 | Show switches. No all-OP result. |
| OP12 | Complete non-OP inventory, P kill, died | 0 / 1 / 0 / 1 / 1 / 0 | Dimmed in OP mode, excluded from its totals. |
| OP13 | Same O tracked across end and next start, no intervening transfer, no use | 2 / 0 / 0 / 0 / 0 / 0 | Retained once. No second buy. |
| OP14 | O at consecutive starts, intervening evidence missing | 2 / 0 / 0 / 0 / 0 / 0 | Two rounds. Retention unknown. |
| OP15 | O held, tied opposing opener and O kill, damage amount missing | 1 / 1 / 1 / 0 / 0 / ? | First Blood unknown. Never break causal tie by ID. |
| OP16 | Current game R8 no O, earlier game R8 held O and O kill | 0 / 0 / 0 / 0 / 0 / 0 current, 1 / 1 / 1 / 0 / 0 / 0 earlier | No bleed into current. |

## Operator analysis and historical comparison

### Advanced Operator

**SP-11** · Depends on G11A, custody classification, historical matches and findings. Retain eligible OP evidence, signed counters, economy snapshots and original retrieval.

| Requirement ID | Source | Type | Source intent | Effective requirement and acceptance oracle | Test | Status |
| --- | --- | --- | --- | --- | --- | --- |
| REQ-VISION-48-949 | P468–474 · T5.1–6 | UI | Side preference | Operator Tendencies shows paired horizontal Attack / Defense bars per metric. Show OP rounds, kills, First Blood, damage and held-round win rate. Include eligible opportunities before describing preference. | AT-TEND | F / N / P / NR |
| REQ-VISION-48-950 | P475–482 | ANALYTICAL | Timing | Count possession in the post-pistol flag, early and late first half, early and late second half and OT using the definitions below. | AT-TEND | F / N / P / NR |
| REQ-VISION-48-951 | P484 · T6.1 | ANALYTICAL | Opening impact | Keep five opening measures distinct and explain denominator eligibility. No causal impact attribution. | AT-TEND | F / N / P / NR |
| REQ-VISION-48-952 | P485–491 | UI | Agent preference | Across multiple matches show Agent portraits and horizontal bars for possession frequency, OP kills, opening kills and held-round wins with support by Agent. | AT-TEND | F / N / P / NR |
| REQ-VISION-48-953 | U §20 | ANALYTICAL | Position tendencies | Describe repeated supported zones only with validated registration, side, timing and adequate samples. Link to Replay. Suppress guessed positions and standalone layers. | AT-TEND | K / C-K / P / NR |
| REQ-VISION-48-954 | P492–495 · T7.1 | PRESERVE | Operator Economy | Reuse Economy Analysis data. Limit this section to OP-related evidence and qualified comparison rounds. | AT-TEND | K / C-J / P / NR |
| REQ-VISION-48-955 | P496–501 | UX | Trend | Compact chart with round on horizontal axis, credits on vertical axis, separate holder and team values and gold OP markers. Gaps stay open. Activate round to view equipment and select detail. | AT-TEND | F / N / P / NR |
| REQ-VISION-48-956 | P502 | DATA | Acquisition | Require direct purchase, drop, tracked pickup or custody continuity respectively. Unknown purchase source, recovery or saving stays unasserted. Preserve available, carried, used and bought distinctions. | AT-TEND | F / N / P / NR |
| REQ-VISION-48-957 | P483 | ANALYTICAL | Streak | Expose first observed round and consecutive supported runs. Unknown gap ends streak. | AT-TEND | F / N / P / NR |
| REQ-VISION-48-958 | T6.2 | ANALYTICAL | Opening Kills | Use confirmed first opposing kills with OP. | AT-TEND | F / N / P / NR |
| REQ-VISION-48-959 | T6.3 | ANALYTICAL | Opening Deaths | Count first deaths of this player in qualifying holder rounds. | AT-TEND | F / N / P / NR |
| REQ-VISION-48-960 | T6.4 | ANALYTICAL | Opening Duel Success | Report qualified wins over known eligible opening contests. | AT-TEND | F / N / P / NR |
| REQ-VISION-48-961 | T6.5 | ANALYTICAL | First Blood Conversion | Use team wins among OP opening kills with known outcomes. | AT-TEND | F / N / P / NR |
| REQ-VISION-48-962 | T6.6 | ANALYTICAL | First Death Recovery | Use team wins among holder first deaths with known outcomes. | AT-TEND | F / N / P / NR |
| REQ-VISION-48-963 | T7.2 | DATA | First OP Round | Earliest observed possession, independent of acquisition source. | AT-TEND | F / N / P / NR |
| REQ-VISION-48-964 | T7.3–4 | DATA | Loadout | Show separate OP-round equipment and full-team equipment at the same validated snapshot. | AT-TEND | F / N / P / NR |
| REQ-VISION-48-965 | T7.5–6 | ANALYTICAL | Win comparison | Use disjoint confirmed OP and confirmed non-OP round populations with known endings. | AT-TEND | F / N / P / NR |
| REQ-VISION-48-966 | T7.7 | ANALYTICAL | Retained Operator | Require a continuous tracked instance across consecutive rounds. | AT-TEND | F / N / P / NR |
| REQ-VISION-48-967 | T7.8 | ANALYTICAL | Recovered Operator | Require tracked pickup with matching ownership transfer evidence. | AT-TEND | F / N / P / NR |
| REQ-VISION-48-968 | P503–515 | REPLACE | Rename and restrict | Replace broad Linked Findings with Operator Tactical Insights. Exclude unrelated composition, routine trades, deaths of others, purchases and ordinary events. | AT-INSIGHT | K / C-I / P / NR |
| REQ-VISION-48-969 | P516–523 | ANALYTICAL | Relevance | Only player-bound OP possession, kills, First Blood, damage, holder first deaths, held-round outcomes, directly supported OP economy and linked teammate utility qualify. | AT-INSIGHT | F / N / P / NR |
| REQ-VISION-48-970 | P524–529 | UI | Insight body | Show a concise conclusion, supporting sample, matches and rounds and coverage. Keep meaningful limitations. | AT-INSIGHT | F / N / P / NR |
| REQ-VISION-48-971 | P532 | UX | Priority | Apply Operator row of the policy. View More reveals remaining deduplicated relevant findings. | AT-INSIGHT | K / C-I / P / NR |
| REQ-VISION-48-972 | P535–542 · T8.1–7 | UI | Counters | Show Observed Pattern, Supporting Evidence, Potential Risk, Suggested Counter, Related Rounds and Add to Briefing. Require OP-specific relation and verifiable links. | AT-INSIGHT | F / N / P / NR |
| REQ-VISION-48-973 | P543–549 | ANALYTICAL | Counter eligibility | Use evidence-specific conditional risk and proposed response. Preserve the eight-of-twelve fixture and its exact supporting rounds in counter tests. | AT-INSIGHT | F / N / P / NR |
| REQ-VISION-48-974 | P530–531 | UX | Direct actions | Provide inspect evidence and exact Replay actions on each insight. | AT-INSIGHT | F / N / P / NR |
| REQ-VISION-48-975 | P533 | HIDE | Empty section | Hide Operator Tactical Insights when no qualifying observations remain. | AT-INSIGHT | F / N / P / NR |
| REQ-VISION-48-976 | P550–551 | ANALYTICAL | Specificity | Deduplicate counters and require supporting evidence for each distinct response. | AT-INSIGHT | F / N / P / NR |
| REQ-VISION-48-977 | P552 · P554 | ANALYTICAL | Insufficient support | Withhold tactical conclusions when the observation is isolated or the registered threshold fails. | AT-INSIGHT | F / N / P / NR |
| REQ-VISION-48-978 | P553 | FUNCTIONAL | Add to Briefing | Attach a scoped counter with verified sample, risk wording and related rounds once. | AT-INSIGHT | F / N / P / NR |
| REQ-VISION-48-979 | P556–558 | UX | Three scopes | Switch comparison scope independently without altering the foreground match, card or timeline. | AT-HISTORY | F / N / P / NR |
| REQ-VISION-48-980 | P562–563 · T9.1–6 | UI | Comparison | Current value, historical average and signed change for OP round share, kills, First Blood, held-round win rate and OP damage. Counts use per-map means, rates pooled. | AT-HISTORY | F / N / P / NR |
| REQ-VISION-48-981 | P564–569 | DATA | Matching | Require same historical player, prefer same map and side then comparable patch and lineup. Exclude self and later series. | AT-HISTORY | F / N / P / NR |
| REQ-VISION-48-982 | P559 | DATA | Current Map | Retain exact foreground identity and actual player participation. | AT-HISTORY | F / N / P / NR |
| REQ-VISION-48-983 | P560 | DATA | Selected Matches | Use only explicitly frozen selection, keeping incompatible groups separate. | AT-HISTORY | F / N / P / NR |
| REQ-VISION-48-984 | P561 | DATA | Historical | Exclude active, future, unauthorized or duplicate comparison memberships. | AT-HISTORY | F / N / P / NR |
| REQ-VISION-48-985 | P570–571 | UI | Comparison support | Show actual contributing match and round counts and mark sparse history. | AT-HISTORY | F / N / P / NR |
| REQ-VISION-48-986 | P572–577 | REPLACE | Similar Operator Rounds | Replace ordinary defaults. Anchor explicit eligible OP round or first holder round when unspecified. For explicit nonholder show ineligible with a choice to move to a holder round. | AT-SIMILAR | F / N / P / NR |
| REQ-VISION-48-987 | P578–584 | ANALYTICAL | Features | Use same map, side, holder relation, economy, Agent, score stage and timing with separately versioned normalization below. | AT-SIMILAR | F / N / P / NR |
| REQ-VISION-48-988 | P585–586 · T10.1–10 | UI | Result | Show Match, Map, Round, Side, Player, OP Kills, Round Result, Similarity and Watch Replay. Display coverage. Resolve original candidate round, never query round by mistake. | AT-SIMILAR | F / N / P / NR |
| REQ-VISION-48-989 | P587 | SECURITY | Team restriction | Same team only by default. Explicit per-query opt-in enables a separate authorized other-team tier. Never infer consent on restore or broaden data grants. | AT-SIMILAR | F / N / P / NR |
| REQ-VISION-48-990 | P588 | UX | No candidates | Disclose no qualifying rounds or insufficient comparable features. Keep query visible. No ordinary fallback. | AT-SIMILAR | F / N / P / NR |
| REQ-VISION-48-991 | E §2.3 | TEST | Similarity research | Validate player and round similarity independently for each team tier. Require grouped relevance and sensitivity evaluation before presenting similarity as qualified. | AT-SIMILAR | F / N / P / NR |
| REQ-VISION-48-992 | P587 | UX | Opt-in | Reset external comparison permission on independent query. Keep incompatible results outside same-team order. | AT-SIMILAR | F / N / P / NR |
| REQ-VISION-48-993 | P590–592 · P595–599 · S16 | UI | Layout | Centered six-tab row. Compact gaps, shared controls, typography and radii. Gold OP, red selection. Replace long repetitive tables. | AT-PROGRESS | F / N / P / NR |
| REQ-VISION-48-994 | P600 | RECOVERY | Progressive disclosure | Reserve correctly sized skeletons while waiting. No blank tall panel or page reflow during loading. | AT-PROGRESS | F / N / P / NR |
| REQ-VISION-48-995 | P593 | UI | Scorebar | Prevent any fixed score element covering an avatar. | AT-PROGRESS | F / N / P / NR |
| REQ-VISION-48-996 | P594 | UI | Navigation | Reserve measured inset to keep body and keyboard focus clear of sticky navigation. | AT-PROGRESS | F / N / P / NR |
| REQ-VISION-48-997 | P601 | UX | Lazy loading | Advanced panels collapsed initially. First expansion loads only that section. | AT-PROGRESS | F / N / P / NR |
| REQ-VISION-48-998 | P602 | RECOVERY | Section error | One failure cannot block other sections. Retry uses the same intention and target. | AT-PROGRESS | F / N / P / NR |
| REQ-VISION-48-999 | P603 | UX | Return state | Restore valid scope, selected round, panel expansion and scroll, revalidating rights. | AT-PROGRESS | F / N / P / NR |

### Denominators, timing and economy

Within each team, player, map, side and scope, let H mean confirmed possession and N mean confirmed absence. Exclude unknown from both. Share = H/(H+N). Held and nonheld win rates use wins among known endings within H and N independently. Display percentages with actual counts and excluded rounds. Earliest possession is first observed, never a purchase time. Compute longest and individual contiguous H runs per map. Use actual regulation phases. For an unlabeled early/late split use first and second half of scheduled rounds in that half, with midpoint rounded up, typically 1–6 and 7–12. Post-pistol means the next regulation round and is a separate overlapping flag. OT stays separate. Unknown format suppresses segmentation. Count trends descriptively. Require comparable opportunities on both sides and recurrence gates for preference language.

Opening Kills are confirmed OP First Bloods. Opening Deaths are the player's first-death events in H where the player is victim of the round opener. For Opening Duel Success restrict to unambiguous H openers involving the player, with OP-attributed win or confirmed holder opening death. Use qualifying wins / (wins + losses), disclosing excluded wins with other weapons and unknown attribution. First Blood Conversion counts team wins after OP First Blood / such rounds with known result. First Death Recovery uses the corresponding opening deaths. For three wins of five qualifying opening duels, two converted and one recovered, show 60.0% (3/5), 66.7% (2/3) and 50.0% (1/2). Unknown first contact is excluded, never an assumed loss.

Use a consistent verified equipment snapshot, normally freeze end, and same-tick complete roster sum for team value. Missing member yields no team total. Track transfers by weapon instance, historical holder and adjacent uninterrupted life/round boundaries. A supported pickup after a drop is recovery. A surviving holder keeping the same tracked item through next start without transfer is retention. Equipment presence alone establishes availability at its tick. No purchase or spending inference from price differences. Counter example P543–548, “High Defensive Operator Usage”, has eight of twelve defensive rounds (R3,4,6,7,8,9,11,12). State the observed count. If independently qualified, describe possible pressure at long opening angles and suggest preparing recon, flashes or smoke to check them. Require actual supported ranges before claiming observed long angles.

### Operator control interactions

The top team and match controls select the foreground sample. The two card buttons choose Full Map or Operator Rounds within the current map and side only. Selecting a dimmed round changes the breakdown and Replay target but never widens cumulative figures. An explicit side change retains matching rounds, otherwise chooses the first eligible OP round and announces the new context. The comparison scope changes only the adjacent comparison panel. Restore these three independent values with the selected player, detail event, open sections and scroll. Empty comparison, missing round events, missing logo and unavailable advanced data each have their own labeled state.

### Scope and retrieval contracts

| Scope | Membership and restrictions | Comparison and controls |
|---|---|---|
| Current Map | Active historical team and player, exact game instance and raw patch. Actual selected side or both. Eligible participating rounds only. | Default. Display scoped totals and active breakdown. One supported round suffices for a fact. Navigate to that round. |
| Selected Matches | Explicit frozen matches of same team and player, permission-checked game instances, selected side. Partition by map, patch family, lineup and Agent. No duplicate round memberships. | Show scoped totals per compatible group, one eligible game minimum. Mark incomplete selections. For comparison use per-map count means or pooled rates. Reveal member games and rounds. |
| Historical | Same historical player and team. Earlier completed series only, exclude all comparison targets and future or unresolved order. Prefer exact map, side, patch, Agent and lineup. | Default strict tier. Show independently qualified compatible patches or similar lineups separately with opt-in and disclosed differences. No mixed-layout estimate. Open contributing anchors and return. |

Require at least one known opportunity for each displayed statistic, one comparable map for descriptive comparison and actual n per field. Flag fewer than three independent comparable series as small in this design. Withhold unsupported tendencies and inferential claims. Normalize current minus earlier rates in percentage points and counts per eligible map in native units. No comparison or delta without both sides. Record per-scope exclusions. Switching comparison never overwrites Full Map or Operator Rounds.

**Proposed experimental scoring for this reconstruction.** Keep the existing general retrieval method and earlier first-elimination prefix separate. Filter by granted scope, same map, compatible patch, side, earlier completed distinct series, valid round, direct custody, usable identities and comparable stage. Deduplicate by historical game, player and round. Exclude self, later evidence and any post-anchor outcomes from features. Compare only a common supported horizon ending at the earlier of the two available predeclared observation cutoffs. Missing pre-cutoff possession timing remains unknown.

* Round score uses map 15, side 15, holder 20, equipment 15, Agent 10, stage 10 and first possession timing 15. Exact categories score 1, unequal 0. Use the same player for strict same-team retrieval. Separate teammate alternatives only when labeled. For opted-in cross-team retrieval replace holder identity with independently validated player similarity, never a name match. Stage combines regulation/OT equality and normalized pre-round score margin equally. Agent scores 1 for the same Agent, 0.5 for a distinct Agent in the same verified historical role and 0 for a known mismatch. Withhold the role comparison if no verified role is available.
* Continuous similarity is max(0, 1 − absolute difference / cap). Proposed caps are 6,000 credits for personal loadout, 13 for margin and 30 seconds for timing. Player similarity separately uses possession share 30, side-specific possession rates for Attack and Defense 20 each, median first possession time 15 and Agent distribution overlap 15. Use a 30-second cap for the median and a seven-feature round budget summing to 100. Use fractions on [0,1] with cap one and sum minimum paired Agent proportions. Require comparable prior player samples and independent evaluation. Never use future rounds to profile a candidate.
* Report observed weight and weighted sum on a 100-point scale without redistributing missing weight. Require at least 70 known points, positive holder evidence and all hard gates. Full agreement except half equipment similarity gives 92.5. For player similarity identical profiles score 100. If only defensive possession changes by 0.25, expect 95. Score cross-team holder similarity as its qualified player score divided by 100. Missing timing permits at most 85 for the player comparison as well. Missing timing instead of full agreement gives 85/100 with coverage 85. Sort exact score then coverage descending, then stable chronological identity. In a tie, earlier eligible series first, then stable game, round and holder IDs. Maximum two per series and five per tier. Compare order, membership, feature sensitivity and abstentions with independent reference and blinded relevance judgments by tier. Unvalidated scores remain experimental and cannot imply predictive validity.
## Utility statistics and method control

### Utility statistics

**SP-12** · Depends on G11B, anchored casts, exact ticks and eligibility masks. Retain observed casts, phase evidence, event links and window versions.

| Requirement ID | Source | Type | Source intent | Effective requirement and acceptance oracle | Test | Status |
| --- | --- | --- | --- | --- | --- | --- |
| REQ-VISION-48-1000 | P605–607 | REMOVE | General summary | Delete the single inline totals string. Preserve General heading. | AT-CARDS | F / N / P / NR |
| REQ-VISION-48-1001 | P608–610 | UI | Statistics Cards | Three horizontal equal-width, equal-height, equally spaced cards Total Casts, Pre-Plant, Post-Plant with large bold numbers and smaller titles. Use shared surface, radius and shadow. Keep readable at narrow widths. | AT-CARDS | F / N / P / NR |
| REQ-VISION-48-1002 | P611 | DATA | Unknown phase | Keep unclassified records in Total without a fourth card. Count pre and post only with known objective phase and ordering. | AT-CARDS | F / N / P / NR |
| REQ-VISION-48-1003 | P612 | FUNCTIONAL | Scope | Recompute distinct cast IDs after team, match, map, side, player and ability changes. No hardcoded samples. Preserve valid unlocated casts in nonspatial results. | AT-CARDS | F / N / P / NR |
| REQ-VISION-48-1004 | P623 | ANALYTICAL | Preserve calculation | Production baseline utility.followup · 1.0. Complete observed windows only, including verified natural closure. Preserve independent eligibility by horizon and overlap. Hidden copy has no effect. | AT-WINDOW | K / C-F / P / NR |
| REQ-VISION-48-1005 | P624 | ANALYTICAL | Observational language | Use “followed by a team kill”. Never infer hit, assist, utility success in combat or causation. | AT-WINDOW | F / N / P / NR |
| REQ-VISION-48-1006 | U §22 · E §3 | DATA | Early-success alternative | Keep utility.followup · 2.0 as a separate proposal and diagnostic comparison. No verified authority to replace the baseline. | AT-WINDOW | K / C-F / P / NR |
| REQ-VISION-48-1007 | P642–643 | DATA | Associations | For every horizon emit scoped cast ID, class, reason, closure tick, exclusions and all qualifying kill IDs alongside counters. Page exact details from the same Worker or typed API projection. | AT-WINDOW | F / N / P / NR |
| REQ-VISION-48-1008 | E §3 | RECOVERY | Cache migration | Bind each method, coverage mask and original source digest independently. Reconstruct incompatible derivatives only from still-authorized evidence. Preserve unaffected data. | AT-WINDOW | F / N / P / NR |
| REQ-VISION-48-1009 | U §22 | ANALYTICAL | Endpoints | Use strict positive delay through inclusive horizon, with complete support and confirmed natural end distinguished from truncation. | AT-WINDOW | F / N / P / NR |
| REQ-VISION-48-1010 | U §22 | ANALYTICAL | Pooling | Sum successes and eligible casts by method and window before dividing. Do not average series rates. | AT-WINDOW | F / N / P / NR |
| REQ-VISION-48-1011 | U §22 | DATA | Exact association | Deduplicate original kill IDs without discarding distinct cast-to-kill relationships. | AT-WINDOW | F / N / P / NR |
| REQ-VISION-48-1012 | E §5.3 | TEST | Migration gates | Run all probes at CAP-07 and regress complete interface and caches at CAP-08 and CAP-09. | AT-MIGRATE | F / N / P / NR |

### Production algorithm and comparison

Retain observed.ts follow semantics for valid evidence. Include each unique directly attributed cast by a member of the selected team in its own authorized round. Preserve unknown ability in unfiltered totals, never a named ability bucket. A valid clock, team and nonpaused unambiguous anchor are necessary for outcomes. Classify phase from confirmed round start and completed plant in source order. Do not infer an unknown plant. A cast phase filter acts on anchors. A later plant does not by itself break a follow-up window.

For each cast and w in {3,5,10} seconds, process the uninterrupted same-source, match, game, round, session and segment. A hit is a distinct recorded elimination of an opponent by the caster or a teammate, with exact delay **0 < Δt ≤ w**. Require actor and team validity. Keep ambiguous victims or event identity out of resolved claims. Missing required evidence censors the affected window. Use integer ticks before formatting. Treat an unresolved simultaneous team kill as unknown, never as a hit. A pause, feed break, reversal, conflicting ordering or lost coverage before closure right-censors. A trustworthy observation beyond w establishes complete coverage through w, as does an equivalent verified coverage marker. Inspect break and ordering flags before accepting the closing observation. Never treat a post-gap timestamp as proof of continuity. An event exactly at w may qualify but does not alone certify full coverage. A recorded natural round victory terminates the possible window, with only preceding eligible events. A truncated file leaves closure unconfirmed.

| Rule | 1.0 production | 2.0 proposal only |
|---|---|---|
| Complete through horizon or verified natural end | Hit → S, otherwise F | Same |
| Confirmed earlier hit then interruption before closure | U, keep event separately | S if independently valid before loss of coverage |
| Incomplete without confirmed hit | U | U |
| Invalid identity, clock or contradictory hit | Exclude from asserted success, record reason | Same. Early evidence cannot cure a bad anchor. |
| Aggregation | Count one S per cast per window, F for known no hit, U separately | Same counting with its own masks and keys |

Rate = 100 × S/(S+F). Empty denominator displays “—” with 0 eligible and unknown count, never 0%. Known failures only give 0%. Pool eligible counts over distinct compatible cast memberships. Preserve all distinct linked events even when several kills follow one cast or windows overlap. A kill can qualify separately for two casts. Round half-even to one decimal after pooling. Historical comparisons require identical version, window, cohort rules, source interpretation and coverage policy. If a future authorized migration occurs, publish a versioned reader and explicit effective date, recompute both sides, retain authorized old readers and never relabel earlier results.

### AT-WINDOW numerical oracle

All unspecified coverage reaches beyond 10 seconds. Triples are 3s / 5s / 10s. S = success, F = failure, U = unknown.

| Case | Input relative to cast | 1.0 | 2.0 |
|---|---|---|---|
| A | Kill 2s | S S S | S S S |
| B | Kill 4s | F S S | F S S |
| C | Kill 7s | F F S | F F S |
| D | Interruption 2s, no kill | U U U | U U U |
| E | Covered through 3s then interruption 4s, no kill | F U U | F U U |
| F | Kill 1s then interruption 2s | U U U | S S S |
| G | Natural end 2s, no kill | F F F | F F F |
| H | Kill 1s then natural end 2s | S S S | S S S |
| I | Kill exactly 3s | S S S | S S S |
| J | Kill exactly 5s | F S S | F S S |
| K | Kill exactly 10s | F F S | F F S |

| Window | 1.0 S/F/U | 1.0 rate | 2.0 S/F/U | 2.0 rate | Difference |
|---|---|---|---|---|---|
| 3s | 3/6/2 | 3/9 = 33.3% | 4/6/1 | 4/10 = 40.0% | +6.7 pp |
| 5s | 5/3/3 | 5/8 = 62.5% | 6/3/2 | 6/9 = 66.7% | +4.2 pp |
| 10s | 7/1/3 | 7/8 = 87.5% | 8/1/2 | 8/9 = 88.9% | +1.4 pp |

Only case F changes. For identical eligibility and nested observations, S3 ⊆ S5 ⊆ S10 and F10 ⊆ F5 ⊆ F3 imply ordered rates for positive denominators. Never impose monotonicity on unequal eligibility, changed filters or different versions. Test w−1 ns, w and w+1 ns separately at each horizon with full coverage. Expect hit, hit, miss for that horizon. A simultaneous unresolved event gives U. Exclude opposing kills and events from other rounds, maps or matches even at +1 ns. A cast at 1s and one at 2s sharing one team kill at 3s give 2/2 for a complete 3s window, even with duplicate delivery of the kill.

### Association adapter

A cast outcome page carries scope and revision, method, window, eligible and unknown counts, page cursor and ordered cast handles. Each handle resolves actor, team, ability, phase, tick, optional location and coverage end. Each association resolves the exact same-game kill, victim, killer, weapon or ability, tick and original evidence handles. Only S roots populate the Team Kill evidence slider. A row without eligible kills can contribute to F, never to its displayed positive links. A paged graph can therefore contain more edges than the numerator. Count unique positive roots across all pages and require equality to S before marking detail complete. If evidence is unavailable, keep verified summary explicitly partial and disable unsupported links. Never invent events from totals.

### Compatibility and migration

Preserve existing identities `utility.followup · 1.0-proposed`, `utility.sequence · 1.0-proposed` and `utility.location · 1.0-proposed` as registry history. Keep `scouting-1`, `device-1`, `observations-v1`, `reference-v2`, `tracks-5`, `map-quality-4`, `death-1`, `economy-1/<mapId>`, `heatVersion: 5` and `economyVersion: 2` in their respective derivation, storage, digest, rank, tracking, quality, death, economy and compatibility domains. An adapter must prove equivalent dependencies. A shared namespace alone is insufficient.

AT-MIGRATE uses new explicit probes for the thirteen cases requested by E without a historical list. For each, warm a compatible baseline, change only the indicated input, then reopen and compare to independent cold calculation.

| Probe | Mutation | Required disposition |
|---|---|---|
| M01 | Exact 1.0 repeat | Reuse after rights check |
| M02 | Only 2.0 cached | Rebuild 1.0, isolate proposal |
| M03 | Only proposed registry label | Require demonstrated equivalence or rebuild |
| M04 | Missing method version | Quarantine derivative |
| M05 | Changed source content under same name | Invalidate dependent results |
| M06 | Changed map, team or membership | Separate population and links |
| M07 | Changed window or clock precision | Recompute from ticks |
| M08 | New continuity or exclusion mask | Reclassify outcomes |
| M09 | Aggregate without event links | Rebuild detail before publishing linked results |
| M10 | Different code, origin or revoked grant | Deny reuse and purge as required |
| M11 | Expired or corrupt encrypted input | Reject restore, bounded authorized reacquisition only |
| M12 | Cancel or restart midway | Keep prior valid commit and holds, resume missing steps |
| M13 | Memory exhaustion during swap | Abort unpublished version, preserve good state, gate and remeasure |

## Utility interface and event graph

Compose one column in this exact order. Team / Match / Map / Side filters with Player and ability selection, General, three cards, interactive Team Kill Rate chart, caption, shared Coordinated Sequences / Team Kill Overview region, Sequence Slider and tree inside it, Cast Density with 2.5D map, Ability Cast Locations caption, Top 5 Linked Findings, Counter-Strategy, Similar Round Retrieval, Video & Highlights. Load only current projections. Do not duplicate the full map, event list or tree to prepare a switch.

### Team Kill Overview

**SP-13** · Depends on G12, eligible cast outcomes and graph resolver. Retain linked kills and original samples for every horizon.

| Requirement ID | Source | Type | Source intent | Effective requirement and acceptance oracle | Test | Status |
| --- | --- | --- | --- | --- | --- | --- |
| REQ-VISION-48-1013 | P613–614 | PRESERVE | Rate chart | Retain horizontal 3s, 5s and 10s bars with a fixed 0–100% axis. Hover or focus identifies a bar without selecting it. Expose percentage and fraction in the tooltip and accessible name. A zero-length bar retains a full-row hit target. | AT-BARS | F / N / P / NR |
| REQ-VISION-48-1014 | P617–620 | UI | Tooltip | Use “The team secured a kill within 3 seconds after 19.1% of casts (40/209).” Likewise 5 seconds 27.5% (44/160) and 10 seconds 43.6% (34/78), with actual values substituted. | AT-BARS | F / N / P / NR |
| REQ-VISION-48-1015 | P621 | UX | Placement | Anchor tooltip near bar. Flip and clamp to viewport without covering active data. Dismiss on exit, blur or Escape. Support tap, keyboard focus and accessible equivalent. | AT-BARS | F / N / P / NR |
| REQ-VISION-48-1016 | P622 | UI | Caption | Center “Percentage of casts followed by a team kill within each time window.” below the chart. | AT-BARS | F / N / P / NR |
| REQ-VISION-48-1017 | P625–627 | UX | Initial selection | Default no pressed bar. Coordinated Sequences exposes every valid organized sequence through one slider. | AT-BARS | F / N / P / NR |
| REQ-VISION-48-1018 | P628–630 | FUNCTIONAL | Window switch | Click a bar to show Team Kills Within 3 Seconds, Team Kills Within 5 Seconds or Team Kills Within 10 Seconds respectively with that window's links. | AT-BARS | F / N / P / NR |
| REQ-VISION-48-1019 | P631–633 | UX | Toggle | Use a mutually exclusive press group and preserve keyboard focus across updates. | AT-BARS | F / N / P / NR |
| REQ-VISION-48-1020 | P634 | PRESERVE | Stable region | Reuse same reserved detail area. No new modal, page navigation or automatic Replay. | AT-BARS | F / N / P / NR |
| REQ-VISION-48-1021 | P636 | UI | Summary | Show actual S/eligible · percentage above corresponding records. Zero successes gives no linked kills with known rate. Zero eligible and unknown outcomes get separate explanations. | AT-BARS | F / N / P / NR |
| REQ-VISION-48-1022 | P637–638 | DATA | Association fields | For each record expose match, round, caster, ability and relative time, killer, victim, weapon or ability, kill time and delay through shared slider and tree in chronological order. | AT-BARS | F / N / P / NR |
| REQ-VISION-48-1023 | P639 | ANALYTICAL | Multiplicity | When several kills follow one cast, draw one branch per qualifying kill showing its independent elapsed delay. | AT-BARS | F / N / P / NR |
| REQ-VISION-48-1024 | P644–647 | TEST | Branch example | At 24.20s mizzy uses Flashpoint. bstrdd kills daiki and isaa with Vandal at 25.02 and 26.41. Edges 0.82s and 2.21s. Complete 3s result one success. | AT-BARS | F / N / P / NR |
| REQ-VISION-48-1025 | P784 | PRESERVE | Shared implementation | Same slider and tree consume window or normalized sequence records. Change heading, source, numbering and event content atomically. | AT-BARS | F / N / P / NR |
| REQ-VISION-48-1026 | P615 | HIDE | Above-chart note | Remove redundant complete-window explanation from the chart surface. Preserve method in Limitations. | AT-BARS | F / N / P / NR |
| REQ-VISION-48-1027 | P616 | REMOVE | Below-chart totals | Remove the three repeated summary lines. Keep hover, caption and active-window detail. | AT-BARS | F / N / P / NR |
| REQ-VISION-48-1028 | P631 | UX | Deselect | Press current bar again to clear the window and restore sequences. | AT-BARS | F / N / P / NR |
| REQ-VISION-48-1029 | P632 | UX | Replace | Click another bar to replace active mode without intermediate navigation. | AT-BARS | F / N / P / NR |
| REQ-VISION-48-1030 | P633 | UI | State distinction | Deep red and pressed indicator for selection, separate hover, muted alternatives. | AT-BARS | F / N / P / NR |
| REQ-VISION-48-1031 | P635 | UX | Viewport stability | Switch without auto-scroll, layout jump or abnormal flicker. | AT-BARS | F / N / P / NR |
| REQ-VISION-48-1032 | P640 | ANALYTICAL | Binary success | Multiple linked kills for a cast contribute one success per horizon. | AT-BARS | F / N / P / NR |
| REQ-VISION-48-1033 | P641 | ANALYTICAL | Shared kill | Each eligible cast may link to the same kill. Preserve all edges. | AT-BARS | F / N / P / NR |

### Interactive Sequence Tree

**SP-13** · Depends on G12, authorized graph references and relative clock. Retain actual event identities, roles and ordered edges.

| Requirement ID | Source | Type | Source intent | Effective requirement and acceptance oracle | Test | Status |
| --- | --- | --- | --- | --- | --- | --- |
| REQ-VISION-48-1034 | P654–656 | REMOVE | Legacy sequence report | Delete raw table with Round, Observed, Event, Linked moments, Actor XY, ID, UTC and verbose records. Keep current round as navigation context. | AT-TREE | F / N / P / NR |
| REQ-VISION-48-1035 | P657 · P659 | UI | Sequence Slider | One complete interactive tree at a time. Order by dated match, game order, round number, first real tick and stable key. | AT-TREE | F / N / P / NR |
| REQ-VISION-48-1036 | P662 | UX | Controls | Update sequence number, round and tree together in place. No automatic playback or scroll. | AT-TREE | F / N / P / NR |
| REQ-VISION-48-1037 | P663 | FUNCTIONAL | Filtering | On team, match, map, side, ability or player change recompute membership. Restore by identity only if still eligible, otherwise first. Empty disables arrows and clears graph. | AT-TREE | F / N / P / NR |
| REQ-VISION-48-1038 | P664 | UI | Nodes | Represent actual events with top-to-bottom directional arrows. Reveal known Agent and context on focus. | AT-TREE | F / N / P / NR |
| REQ-VISION-48-1039 | P667–668 | DATA | Edge labels | Subtract exact source ticks before rounding. Show relative event times since formal round start and elapsed arrow labels to two decimals in seconds. Suppress ungrounded times. | AT-TREE | F / N / P / NR |
| REQ-VISION-48-1040 | P669 | FUNCTIONAL | Branching | Draw only actual supported relations. Use shared target nodes. Simultaneous unordered events sit side by side without invented arrows. Missing required anchor excludes sequence with reason. Missing optional fields use dashes. | AT-TREE | F / N / P / NR |
| REQ-VISION-48-1041 | P670–672 | UI | Layout | Center white rounded nodes with red accents and distinct event icons. In dark mode use matching tokens. Measure ranks, stagger branches, route connectors in free lanes. Wrap labels and provide local scroll for large trees. Offer equivalent ordered event navigation. | AT-TREE | F / N / P / NR |
| REQ-VISION-48-1042 | P673–679 | TEST | Chain example | Flashpoint 24.20 → conir Sky Smoke 24.65 → Vandal kill 25.02 → second Vandal kill 26.41. Show adjacent delays 0.45s, 0.37s, 1.39s. Temporal order does not assert causality. | AT-TREE | F / N / P / NR |
| REQ-VISION-48-1043 | U §24 | UX | Evidence | Select node for scoped evidence and explicit Replay. Return restores graph and selection. Window detail keeps cast-to-kill delay even when adjacency differs. | AT-TREE | F / N / P / NR |
| REQ-VISION-48-1044 | P793 | PERFORMANCE | Bounded rendering | Reuse renderer. Page references within envelope, instantiate only active graph. Virtualize offscreen branches with stable keys and complete traversal. Never truncate a statistical population for layout. | AT-TREE | F / N / P / NR |
| REQ-VISION-48-1045 | P658 | UI | Navigation rail | Place the horizontal slider directly below the shared region heading. | AT-TREE | F / N / P / NR |
| REQ-VISION-48-1046 | P660 | UI | Index | Show normalized Sequence number of total and actual round. | AT-TREE | F / N / P / NR |
| REQ-VISION-48-1047 | P661 | UX | Arrows | Previous and Next buttons and keyboard arrows step one. Support rail click and thumb drag, clamp ends. Keep independent of Findings pagination. | AT-TREE | F / N / P / NR |
| REQ-VISION-48-1048 | P665 | DATA | Cast node | Show relative time, caster, ability and supported icon only. | AT-TREE | F / N / P / NR |
| REQ-VISION-48-1049 | P666 | DATA | Kill node | Show relative time, killer, weapon or ability and victim only. | AT-TREE | F / N / P / NR |

### Sequence deduplication

**SP-13** · Depends on G12, independent association products. Retain every distinct event, reference, denominator and source interaction.

| Requirement ID | Source | Type | Source intent | Effective requirement and acceptance oracle | Test | Status |
| --- | --- | --- | --- | --- | --- | --- |
| REQ-VISION-48-1050 | P680–682 | DATA | Identity | Prefer scoped stable Event ID, preserve aliases and provenance. Apply conservative source-locator fallback below. | AT-MERGE | F / N / P / NR |
| REQ-VISION-48-1051 | P685 | ANALYTICAL | Overlap | Union only supported overlapping graphs, sort chronologically, recompute adjacent delays and render one node per real event per merged representation. | AT-MERGE | F / N / P / NR |
| REQ-VISION-48-1052 | P687 | ANALYTICAL | Separation | Never merge across matches, maps, rounds, segments or unrelated interactions. | AT-MERGE | F / N / P / NR |
| REQ-VISION-48-1053 | P690 | PRESERVE | Method separation | Normalize for presentation only. Never mutate original evidence, cast-kill associations or Team Kill Rate. | AT-MERGE | F / N / P / NR |
| REQ-VISION-48-1054 | P691 | UI | Counts | Title and slider show final count, never hardcode 418. | AT-MERGE | F / N / P / NR |
| REQ-VISION-48-1055 | P692–699 | TEST | Six to one | AB, BC, CD, ABC, BCD and ABCD in one proven interaction reduce to ABCD once with all source references. | AT-MERGE | F / N / P / NR |
| REQ-VISION-48-1056 | P683 | ANALYTICAL | Equality | Collapse exact duplicate graphs with union of references. | AT-MERGE | F / N / P / NR |
| REQ-VISION-48-1057 | P684 | ANALYTICAL | Subsets | Remove a contained graph only when the larger qualifying graph preserves all its relationships. | AT-MERGE | F / N / P / NR |
| REQ-VISION-48-1058 | P686 | UI | Shared node | Render each original event at most once per merged graph. | AT-MERGE | F / N / P / NR |
| REQ-VISION-48-1059 | P688 | DATA | Simultaneous casts | Never equate multiple distinct Sky Smokes by proximity, player, ability or XY. | AT-MERGE | F / N / P / NR |
| REQ-VISION-48-1060 | P689 | ANALYTICAL | Bounded union | Validate entire merged span at every union, preserving original maximum window and context. | AT-MERGE | F / N / P / NR |

### Graph normalization procedure

Build candidates from authorized relations before display filtering. Preserve the existing coordinated motif producer (ordered 2–5 casts, at least two actors, known abilities, same team, map, round, segment and phase, positive adjacent gaps ≤3 s and total ≤10 s, earliest ending nonoverlap for identical motifs). Preserve any stricter common site or target guard for the combo producer. Keep response edges separately under the original method. A kill association alone is not a coordinated motif. Do not apply a 3s cast adjacency cutoff to a 10s follow-up edge.

Node key is source revision, series, match, game, round, segment and stable Event ID. Without ID require immutable partition, event ordinal and feed sequence plus exact tick, role and compatible normalized payload. If uniqueness cannot be established, retain distinct occurrence handles, mark ambiguity and withhold unsupported links. Never hash player, time and ability alone into a unique occurrence. Conflicting payloads for a supposedly identical key are quarantined with both references. Edge key is source node, target node, relation kind and producer context. Retain distinct branches. An adjacency annotation between successive observed events means elapsed time only.

```text
normalize(input):
    atoms = flatten preserved original candidates, unique by immutable source handle
    partition by source, match, game, round, segment, team, phase and rule
    for each partition in canonical order:
        validate node identities, quarantine conflicts and collect reference sets
        collapse equal ordered nodes and typed edges, union source handles
        sort by decreasing graph size then first tick, ordinal, canonical key
        attach contained graphs to first qualifying superset, preserving references
        repeat:
            enumerate pairs sharing a resolved node and a proven interaction anchor
            require same producer context, compatible participants and temporal order
            require union satisfies original constraints and fixed anchor horizon
            stop if none qualify
            merge first by anchor tick then sorted canonical pair key
            union nodes, typed edges and references, repeat containment
        topologically lay out supported edges, break display ties by tick, sequence, ordinal, ID
        recompute delay on each edge and adjacent ordered interval from exact ticks
    return chronological graphs with original candidate handles and deduplicated references
```

A proven anchor is a common interaction ID or a producer-confirmed root and compatible motif/target shared by **all** members. A shared event alone cannot extend it. Never renew the start time during merge. Require the entire candidate to fit its method span and cardinality. A candidate without proof may be collapsed as an exact repeat but cannot absorb another interaction. Use an inverted node-to-candidate index and bounded active window. Every merge reduces count. Canonical sorting and preserved input membership make a repeated pass deterministic and idempotent. Do not invent an edge to connect consecutive displayed nodes.

| AT-MERGE input variants | Expected normalized display |
|---|---|
| P693–698 six lists, A…D bound for this test to P673–679 | One sequence, four nodes, three adjacent intervals 0.45, 0.37 and 1.39 seconds. Six source memberships. |
| AB twice, plus ABC containing AB | ABC once, retained references |
| ABC and BCD with same confirmed interaction and valid union | ABCD with B and C once |
| AB and AC with shared root and two valid edges | A once with two children. No B→C association. |
| AB and BD, unrelated targets or anchors | Two interactions |
| Two simultaneous independent casts plus three Brimstone Sky Smokes at equal or near ticks with distinct IDs | Five cast events. No arbitrary tie links. |
| Same apparent AB across different rounds, maps and matches | One graph per boundary, no shared nodes |
| Overlapping casts every 2s over 14s | No union spanning 14s or more than five casts in one motif. Keep separate qualifying graphs. |
| No ID, repeat of same partition and ordinal then second ordinal | First aliases collapse. Second remains. No reliable locator means no forced merge. |
| Equal times with explicit relation versus unknown order | Show 0.00s only for independently ordered relations allowed by producer. No equal-tick follow-up success. |
| Same ID with conflicting actor or timestamp | Preserve both reports outside resolved graph, disclose conflict, no fabricated canonical event |
## Cast Density and Utility presentation

### Cast Density

**SP-13** · Depends on G12, G8A shared renderer and authorized coordinates. Retain caster observations, phase counts, reference IDs and separate cameras.

| Requirement ID | Source | Type | Source intent | Effective requirement and acceptance oracle | Test | Status |
| --- | --- | --- | --- | --- | --- | --- |
| REQ-VISION-48-1061 | P700–703 | REPLACE | Title | Use Cast Density only. Remove raw 500-unit label, lower-corner explanation and stronger-color/blank-space prose. | AT-GRID | F / N / P / NR |
| REQ-VISION-48-1062 | P706–709 · AM §6 | PRESERVE | Map overlay | Use existing 2.5D Replay art, renderer, calibration, match-version selection, transforms and heat layers. Apply the shared hierarchy automatically, including Approximate and Estimated when applicable. Keep the same orientation and source plane. | AT-GRID | K / C-E / P / NR |
| REQ-VISION-48-1063 | P712 | ANALYTICAL | Grid | For each axis use i = floor(x/500), lower = 500i, center = 500i+250. Exact boundaries enter new cell. Retain actual coordinates, center and count separately. | AT-GRID | F / N / P / NR |
| REQ-VISION-48-1064 | P713 | DATA | Cast location | Only real caster positions at activation. Preserve all qualifying colocated casts once by ID. No inferred landing, area of effect or player path. Missing location excluded only from spatial layer. | AT-GRID | F / N / P / NR |
| REQ-VISION-48-1065 | P714–719 | UI | Intensity | Single red palette and increasing opacity only. Zero transparent, low pale, medium light, high red, highest deep red. Preserve readable art and legend scale. | AT-GRID | F / N / P / NR |
| REQ-VISION-48-1066 | P721 | UX | Isolation | Separate camera, selection and cursor from main Replay. Before and after every map action compare primary camera, selected event, round and timeline exactly. | AT-GRID | F / N / P / NR |
| REQ-VISION-48-1067 | U §26 | FUNCTIONAL | Ability | Default All abilities. Choose one to restrict by actual ability ID within active team, player, match, game and side. Clear to All on invalidated ability with notice. Empty valid subset shows zero and no heat. | AT-GRID | F / N / P / NR |
| REQ-VISION-48-1068 | P704 | REMOVE | Coordinates | Remove raw count-by-coordinate list. | AT-GRID | F / N / P / NR |
| REQ-VISION-48-1069 | P705 | REMOVE | Abstract plane | No independent Utility XY grid, heatmap or coordinate table. Use shared direct marks for native fallback. | AT-GRID | K / C-L / P / NR |
| REQ-VISION-48-1070 | P710 | UX | Transform | Zoom, pan and Fit affect points, density, picking and tooltips together. | AT-GRID | F / N / P / NR |
| REQ-VISION-48-1071 | P711 | UI | Clipping | Clip all heat, hotspots and opacity to the valid plotted region. Apply masked or unmasked diffusion under 753–754. | AT-GRID | F / N / P / NR |
| REQ-VISION-48-1072 | P720 | HIDE | Palette | No rainbow, green/red scale or multicolor overlay. Keep underlying map legible. | AT-GRID | F / N / P / NR |
| REQ-VISION-48-1073 | P722–730 | UI | Hotspot summary | On hover or keyboard focus over an actual supported hotspot show Total Casts, Pre-Plant, Post-Plant, Unknown, Most Used Ability and Most Active Player where known. Example 12, 8, 3, 1, Sky Smoke and conir. | AT-TIP | F / N / P / NR |
| REQ-VISION-48-1074 | P731–736 | DATA | Distribution | Show per-ability and per-player counts. Example Sky Smoke ×6, Flashpoint ×3, Fault Line ×2, Aftershock ×1. Identify ties. Unknown identity stays unattributed. | AT-TIP | F / N / P / NR |
| REQ-VISION-48-1075 | P737 | HIDE | Technical fields | No XY, Event ID, UTC or internal mapping in tooltip. | AT-TIP | F / N / P / NR |
| REQ-VISION-48-1076 | P738 | UX | Hotspot interaction | Recalculate inverse picking after every camera change. A hotspot must resolve to the same native evidence after zoom and pan. | AT-TIP | F / N / P / NR |
| REQ-VISION-48-1077 | P741 | RECOVERY | Invalidation | Use real observations only. Distinguish no casts, no located casts and failed assets. No invented leaders or abilities. | AT-TIP | F / N / P / NR |
| REQ-VISION-48-1078 | P744 | REMOVE | Technical footer | Remove extra footer copy about grid units, raw coordinates or internal computation. | AT-TIP | F / N / P / NR |
| REQ-VISION-48-1079 | P785 | PRESERVE | Shared implementation | Reuse existing map and heat layers without reinitializing on every filter change. Pin separate camera state per consumer and game. | AT-TIP | F / N / P / NR |
| REQ-VISION-48-1080 | P739 | UX | Touch | Clamp to viewport and map, flip at edges and dismiss on pointer leave or blur. Support tap to pin with outside dismissal. | AT-TIP | F / N / P / NR |
| REQ-VISION-48-1081 | P740 | RECOVERY | Scope change | Clear current tooltip on team, match, map, side, player or ability switch. | AT-TIP | F / N / P / NR |
| REQ-VISION-48-1082 | P742 | UI | Caption title | Center Ability Cast Locations under map. | AT-TIP | F / N / P / NR |
| REQ-VISION-48-1083 | P743 | UI | Caption subtitle | Below the title show “Shows where players cast their abilities, not where the abilities landed.” in smaller secondary type. | AT-TIP | F / N / P / NR |
| REQ-VISION-48-1160 | AM §6, 9 | TEST | Independent Utility entry | Verify automatic Cast Density initialization on its own camera with the eligible caster layer and ability controls. No legacy panel, manual setup or change to Replay selection, clock, camera or picks. | AT-AUTO-LAYERS | K / C-W / P / NR |

For a positive native cell count c and current visible analytical population peak m before camera clipping, use v = c/m. The proposed display bands (0,.25], (.25,.50], (.50,.75], (.75,1] use light-to-deep reds with alpha .22, .38, .54 and .70. With m=0 render transparent. Use a common peak when comparing compatible panels. Recompute on analytical change only. Keep analytical grid totals distinct from point placement. Seed from actual cast positions. With a reliable mask, partition split cells by connected region and prevent leakage. Without one, allow normal diffusion across walls on eligible artwork. Raw XY retains direct point intensity. Hit results identify actual backed contributions, disclose cell versus region support and preserve exact distribution. This display choice never changes the analytical grid.

### Utility removals

**SP-13** · Depends on G12 and event resolver. Retain cast history, selection, timestamps, navigation and evidence.

| Requirement ID | Source | Type | Source intent | Effective requirement and acceptance oracle | Test | Status |
| --- | --- | --- | --- | --- | --- | --- |
| REQ-VISION-48-1084 | P648–649 | REMOVE | First Selected Event | Remove red bar above General, raw event summary, Actor XY, absolute time and attached View Replay button. | AT-ABSENT | F / N / P / NR |
| REQ-VISION-48-1085 | P650 | REMOVE | Second Selected Event | Delete the second red bar under the chart with its redundant View Replay action. | AT-ABSENT | F / N / P / NR |
| REQ-VISION-48-1086 | P653 | PRESERVE | Selection | Keep internal selected event, evidence links and intentional Replay navigation elsewhere. Both removals are Utility-only. | AT-ABSENT | F / N / P / NR |
| REQ-VISION-48-1087 | P745–747 | REMOVE | Cast History | Remove heading, count, arrow, expandable container, details and every history row. | AT-ABSENT | F / N / P / NR |
| REQ-VISION-48-1088 | U §27 | REMOVE | Reopening | Do not recreate the prohibited full history as a second table in a different view. | AT-ABSENT | F / N / P / NR |
| REQ-VISION-48-1089 | P750 | PRESERVE | Cast inputs | Keep every original cast and evidence relation for statistics, follow-up, sequences, map and verification. | AT-ABSENT | F / N / P / NR |
| REQ-VISION-48-1090 | P651 | REMOVE | Banner resurrection | No selected-event banner after any bar, node or hotspot click. | AT-ABSENT | F / N / P / NR |
| REQ-VISION-48-1091 | P652 | REMOVE | Cosmetic leftovers | Remove redundant red backgrounds, borders, separators and spacing. | AT-ABSENT | F / N / P / NR |
| REQ-VISION-48-1092 | P748 | REMOVE | History gap | Close space between Cast Density and Linked Findings after removal. | AT-ABSENT | F / N / P / NR |
| REQ-VISION-48-1093 | P749 | REMOVE | History controls | Remove Show More, View All and all alternate history expanders in Utility. | AT-ABSENT | F / N / P / NR |

### Utility Linked Findings and layout

**SP-13** · Depends on G12, G9 scoring and linked evidence. Retain global findings, module-specific candidates, video and counters.

| Requirement ID | Source | Type | Source intent | Effective requirement and acceptance oracle | Test | Status |
| --- | --- | --- | --- | --- | --- | --- |
| REQ-VISION-48-1094 | P751–752 | UI | Title and cap | At most five scoped Utility findings ordered by tactical value under the shared engine. | AT-UTILITY | K / C-I / P / NR |
| REQ-VISION-48-1095 | P754 | REMOVE | Bulk controls | Remove Next, pagination, load more and expansion of Utility findings. Keep Sequence Slider arrows. | AT-UTILITY | F / N / P / NR |
| REQ-VISION-48-1096 | P755–756 · P786 | PRESERVE | Ranking | Reuse reference-v2, exact weights, completeness bounds, eligibility, deterministic prose and shared detail. | AT-UTILITY | K / C-M / P / NR |
| REQ-VISION-48-1097 | P758 | ANALYTICAL | Included families | Filter for ability usage, timing, coordination, combinations, follow-up kills, casting positions, pre/post-plant use, opponent utility responses and player-specific tendencies. | AT-UTILITY | F / N / P / NR |
| REQ-VISION-48-1098 | P759–760 | ANALYTICAL | Scope | Require direct compatible team, match, map, side, player, selected ability and analysis relationship. Exclude plain lineups, spending, economy, openings and trades lacking a skill link. | AT-UTILITY | F / N / P / NR |
| REQ-VISION-48-1099 | P763 | UX | Compact rows | Show only a concise English conclusion and score, with statistics and advice confined to detail. | AT-UTILITY | F / N / P / NR |
| REQ-VISION-48-1100 | P766 | PRESERVE | Global list | Keep Timeline Top 3 independent with View all and Show less. | AT-UTILITY | F / N / P / NR |
| REQ-VISION-48-1101 | P767–783 | UI | Structure | Use the mandatory Utility component order specified above, with one shared slider, tree and detail region. | AT-UTILITY | F / N / P / NR |
| REQ-VISION-48-1102 | P787 | FUNCTIONAL | Synchronized filters | Maintain all five filters plus ability. Invalidate obsolete labels and synchronize cards, bar, tree, map, tooltip and findings in one checked scope. | AT-UTILITY | F / N / P / NR |
| REQ-VISION-48-1103 | P788 | PRESERVE | Remaining modules | Keep Counter-Strategy and Similar Round Retrieval, then a single contextual Video & Highlights entry within Utility. Route to shared video. No duplicated page footer. | AT-UTILITY | K / C-A / P / NR |
| REQ-VISION-48-1104 | P789–791 | PRESERVE | Product continuity | Keep English, shared red/black design, white cards, gray background, radii, shadows, typography and spacing, original GRID evidence and Replay. No generation for counts, links, trees, time windows or tooltips. | AT-UTILITY | F / N / P / NR |
| REQ-VISION-48-1105 | P753 | HIDE | Findings total | Use Top 5 Linked Findings. Remove original Utility total. The title is a cap, never a claim of five results. | AT-UTILITY | F / N / P / NR |
| REQ-VISION-48-1106 | P761 | ANALYTICAL | Global candidates | Rank entire relevant population before truncation, including records beyond first page. | AT-UTILITY | F / N / P / NR |
| REQ-VISION-48-1107 | P762 | ANALYTICAL | Distinct issues | Merge duplicate descriptions of the same supported pattern. | AT-UTILITY | F / N / P / NR |
| REQ-VISION-48-1108 | P764 | UX | Unified detail | Activate any Utility finding for shared supporting statistics, advice and evidence. | AT-UTILITY | F / N / P / NR |
| REQ-VISION-48-1109 | P765 | UX | Empty list | Show fewer than five or a scope-specific empty message when relevant support runs out. | AT-UTILITY | F / N / P / NR |

## Interaction quality and delivery

### Integrated design and release evidence

**SP-14** · Depends on G13, all preceding acceptance evidence and checkpoints. Retain access boundaries, layout system, local work and protected predecessor.

| Requirement ID | Source | Type | Source intent | Effective requirement and acceptance oracle | Test | Status |
| --- | --- | --- | --- | --- | --- | --- |
| REQ-VISION-48-1110 | P188–193 · P239 · P597 · P789 | UI | Visual system | Use the shared English Analysis components, glass controls and flat content. Retain red selection, clear contrast, consistent icon sizes, typography, spacing, shadows and radii. Avoid extra nested cards. | AT-ACCESS | K / C-N / P / NR |
| REQ-VISION-48-1111 | P593–596 | UX | Reflow | Reserve measured space for fixed navigation, avoid overlaps, excessive margins, long tables and repetitive explanations. Reflow dense content and scroll only the relevant strip or canvas. | AT-ACCESS | F / N / P / NR |
| REQ-VISION-48-1112 | P600–603 · P794 | RECOVERY | Independent states | Test sized skeletons, meaningful empty, partial, repeated failure and return paths. Cancel obsolete requests and restore compatible cached work. No legacy UI fallback. | AT-ACCESS | F / N / P / NR |
| REQ-VISION-48-1113 | U §31 | UX | Accessibility | Provide headings, accessible names, focus order, Enter/Space actions, Escape close and focus return, arrow navigation, text alternatives and visible pressed states independent of color. | AT-ACCESS | F / N / P / NR |
| REQ-VISION-48-1114 | P795 | TEST | Verification | Run TypeScript, unit, integration and browser checks. Compare sequence counts, chart/detail consistency, projections, hover, filters and ranking. | AT-FINAL | F / N / P / NR |
| REQ-VISION-48-1115 | P796 | TEST | Browser truth | Exercise Firefox, Chromium and WebKit separately and report unrun tests and limits. | AT-FINAL | F / N / P / NR |
| REQ-VISION-48-1116 | P797 | DELIVERY | Local boundary | Only local celeste-eureka. Preserve prior changes. No push, merge, deployment, production modifications or promotion. | AT-FINAL | K / C-O / P / NR |
| REQ-VISION-48-1117 | E §7 | TEST | Recovery boundary | Validate interrupted ingestion, cancellation, budget continuity, compatible rollback, stale sessions and revoked grants before acceptance. | AT-FINAL | F / N / P / NR |
| REQ-VISION-48-1118 | P795 | TEST | Production build | Require the local production build and retain exit status and artifact inventory without deploying. | AT-FINAL | F / N / P / NR |
| REQ-VISION-48-1119 | P796 | TEST | Environment labeling | Record browser, version and actual versus emulated device. Never claim Safari coverage from WebKit. | AT-FINAL | F / N / P / NR |
| REQ-VISION-48-1120 | P797 | DELIVERY | Report | List modified files, before/after sequence counts, bar/detail validation, map results, remaining limitations and withheld gates. | AT-FINAL | F / N / P / NR |
| REQ-VISION-48-1161 | AM §8–10 | TEST | Integrated regression | Repeat UI-001 including AT-MAP-NODES, the full transition table and all ten amendment cases on the assembled product in Chromium, Firefox and WebKit after the owner gates. Record genuine Safari evidence independently. | AT-FINAL | F / N / P / NR |

## Conflict and supersession register

Each row names the two source positions and the rule that governs this reconstruction. Where E supplies no individual competing rule, the dispute is within D or between the illustrated UI and the requested change. The requirement column identifies the affected regression scope, including prerequisites tested together. Decisions A–E and the baseline in F follow the current task explicitly. G–N and P–R are scoped reconciliations of the cited requirements and local contracts. O governs in-place delivery. AM §§1–10 govern S–W. For 663–664 and 1062 retain the original primary decision in the matrix and apply the additional scope in C-S and C-W here. None is evidence of approval of any unnamed historical decision. No further product choice is required for these defaults.

**Historical supersession audit.** E §2 claims ten supersessions and aggregate classifications of 55 covered, 95 expanded, 29 preserved, 14 conditional and 10 superseded. These add to 203 but supply no decision IDs, text, approval records or individual links. No corresponding list or authorization for early success was located in the provided sources, related project documents or reachable project history. Verified historical supersessions = 0. The recoverable policy changes are identified individually here without inventing ten historical approvals. Specifically P279 explicitly lifts mandatory Reference Only in the new specification. U overrides prior file-delivery instructions. Neither proves membership in E's ten.

**D1 · pending future methodology choice.** Owner may expressly approve 2.0 with effective date, cohort impact, version and migration policy. Until then C-F is operationally resolved for 1.0. No UI switch, auto-upgrade or mixed historical comparison. Existence of evidence, availability of compatible geometry, native hardware and study results are verification dependencies.

| ID | Sources and tension | Effective resolution and rationale | Requirement scope | Affected phases | Regression |
| --- | --- | --- | --- | --- | --- |
| C-A | D P39 removes bottom Video & Highlights links. P783 and P788 retain Utility video. E §2.3 preserves playback. | U §30 scope separation. Remove duplicate footers. Retain left Timeline link and one contextual Utility entry after Similar Round Retrieval. Same recording surface. | 718–727, 1094–1109 | SP-03, SP-13 | AT-VIDEO, AT-UTILITY |
| C-B | D P39 removes Timeline player. P99–107 require analytical time. E §2.3 manual Replay. | UI-001 supersedes P39 and the former C-B transport removal. Restore baseline transport in Replay only. Preserve event navigation, two analytical handles and independent Formation cursor. Media remains separate. | 710–717, 783–789 | SP-03, SP-05 | AT-MANUAL, AT-TIME |
| C-C | D P29/51 removes factors yet requests dashed closure. P144–146 and E §2.3 distinguish absent data. | U §30 evidence split. Remove jointly unsupported dimensions only. Bridge missing runs where a real polygon exists. Preserve true zero and use readable fallback when sparse. | 828–841 | SP-07 | AT-RADAR, AT-RADIAL |
| C-D | D P4 requires selection. P55 prioritizes readily available series. P445–448 and E §2.3 preserve explicit choices. | U §§5,30 intent precedence. Ready-first only in background. Even a compatible cache cannot override the latest explicit choice. | 663–668, 676–686, 698–703 | SP-01C, SP-02 | AT-RACE, AT-MENU, AT-HEADER |
| C-E | D P25 requires no penetration. P253–280 and P709 demand usable lower-confidence overlays. E §4 requires masks. | Apply the owner amendment to U §§8,17,30. Require containment with reliable masks. Otherwise allow normal diffusion across walls on eligible artwork without claiming wall fidelity. Preserve the Raw XY point layer and automatic bounded overlays. | 619, 728–743, 752–764, 1061–1072 | SP-04, SP-05, SP-13 | AT-PROJECT, AT-WALL, AT-HEAT, AT-GRID |
| C-F | D P623/790 preserve complete windows. E §3 proposes primary early success. R observed.ts follow and registry support complete coverage. | U §§22,30 provisional baseline 1.0 including verified natural closure. 2.0 remains a separate proposal because interrupted positives alter rates. D1 remains open solely for a future change. | 1004–1033 | SP-12, SP-13 | AT-WINDOW, AT-MIGRATE, AT-BARS |
| C-G | D P12 calls for a dropdown. S05 shows a section modal. S17 and P592 reject fallback menus. | Different controls. Focus alone becomes a dropdown. Six section tabs remain horizontal regardless of provider or viewport. S05 is a defect illustration. | 676–697 | SP-02 | AT-MENU, AT-SELECT |
| C-H | D P36 removes two maps. P130/278 and E §4 require functional spatial layers. | Remove both duplicate notebook renderings in S09. Retain one integrated map per active mode and the isolated Utility consumer. A licensed reference alone cannot validate positions. | 728–743, 755–764 | SP-04, SP-05 | AT-HEAT, AT-PROJECT |
| C-I | D P78 global three, P162/225/244/752 local five, P532 Operator expansion. E §2.3 requires complete ranking. | Separate display policies above, always after eligibility and merging. Keep Next on sequence navigation only within Utility. No bulk browsing of scoped five. | 805–811, 856–866, 875–897, 968–978, 1094–1109 | SP-06, SP-08, SP-09, SP-11, SP-13 | AT-TOP, AT-KDA, AT-BRANCH, AT-LINEUP, AT-INSIGHT, AT-UTILITY |
| C-J | D P48 removes general purchase history. P492–502 introduces OP economy. E preserves economy evidence. | Remove the legacy disclosure. Keep scoped chart and independent Economy Analysis, preserving transaction evidence. | 898–921, 949–967 | SP-10, SP-11 | AT-PROFILE, AT-TEND |
| C-K | D P320 removes Operator map. U §20 retains positioning tendencies. P407–409 preserves Replay. | Remove standalone layers. Describe supported zones in prose and link to exact Replay without estimating position. | 898–937, 949–967 | SP-10, SP-11 | AT-PROFILE, AT-TEND, AT-TILES |
| C-L | D P116/704–705 bars coordinates and separate grids. P262 and E §4 retain native fallback. | Use unnumbered common point surface only as last resort. No XY lists or standalone Utility grid. Retain native measurements internally. | 728–743, 790–804, 1061–1072 | SP-04, SP-05, SP-13 | AT-CLEAN, AT-PROJECT, AT-GRID |
| C-M | D P64 calls for value-sensitive prioritization. P756 requires current weights. E §2.3 requires exact ordering. | Use evidence-based tactical eligibility and supported relevance before unchanged scoring. Do not inject an undocumented bonus or use the example score as truth. | 805–811, 827, 1094–1109 | SP-06, SP-13 | AT-TOP, AT-SCORE, AT-UTILITY |
| C-N | D P189/239 red-black theme, P312/670/789 light surfaces. Project requires theme parity. | Use red/black accents and white cards on light gray in light mode. Dark tokens retain meaning and contrast. Keep system mode and measured hierarchy. | 993–999, 1034–1049, 1110–1113 | SP-11, SP-13, SP-14 | AT-ACCESS, AT-PROGRESS, AT-TREE |
| C-O | E §1 requests separate file and historic delivery assumptions. U §§1,39 require the named existing file. | Current explicit delivery instruction supersedes obsolete procedure for this revision only. Save and audit in place. No claim of historical product approval. | 637–644, 1114–1120 | SP-00, SP-14 | AT-BASE, AT-FINAL |
| C-P | D P367/419–424 distinguishes possession. Some aggregate inputs can report zero by default. E §2.3 separates unknown. | Require event-specific evidence and complete coverage for confirmed zero. Positive use alone does not create an inventory interval. Preserve true zero-kill holders. | 922–948 | SP-10 | AT-WEAPON, AT-TILES |
| C-Q | D P75–76/98 allows optional language support. P192/241/791 and project restrict external generation. | Deterministic core. Only a separately authorized eligible rewrite may call a provider. No GRID export or call during ordinary interaction. No generation required to pass a basic workflow. | 775–782, 812–826, 856–866 | SP-05, SP-06, SP-08 | AT-DETAIL, AT-FORM, AT-KDA |
| C-R | E §4 describes combined renderer acceptance. Later consumers do not exist at G8A. | Corrected staging in E §4. Use representative inputs first, actual integrations at their owning gates and final cross-check at G14. No backward dependency. | 619, 752–764, 1061–1072, 1114–1120 | SP-04, SP-05, SP-13, SP-14 | AT-WALL, AT-HEAT, AT-GRID, AT-FINAL |
| C-S | AM §§1–2 versus explicit selection, Back, direct menu entries and preserving the active journey during Start. | Refresh always opens Selection. Replace invalid Analysis entries before mounting. A checked internal workspace retains exact evidence navigation and returns. A failed Start or missing input does not invalidate the route. | 663–668, 673–677, 695, 715–717, 1143–1148 | SP-01C, SP-02, SP-03 | AT-RACE, AT-START, AT-MENU, AT-MANUAL, AT-REFRESH, AT-ROUTE-GUARD |
| C-T | AM §§5, 7 versus reauthorization on resume, expiry messages and legacy device prompts. | Recheck rights silently where supported. Separate cache and Worker failures from entitlement. Remove the old UI, preserve actual expiry, logout, denial, revocation and privacy enforcement. | 639–643, 658, 671–672, 1123–1128, 1140, 1149–1151 | SP-00, SP-01B, SP-01C, SP-02 | AT-BASE, AT-RETRY, AT-ACCESS-RESTORE, AT-ACCESS-SEPARATION, AT-LEGACY-ACCESS-REMOVAL |
| C-U | AM §3 versus keeping prior renders, showing partial coverage and retrying failed reads. | Retain A during a failed swap only while its evidence is valid. Suppress dependent results on actual loss, preserve intent and recover locally first. One dialog coordinates missing-data reload and explicit exit. Retain ordinary partial states for known gaps. | 655–662, 668–672, 692, 1133–1139, 1141–1142 | SP-01B, SP-01C, SP-02 | AT-ACQUIRE, AT-RETRY, AT-SELECT, AT-GRID-LOSS, AT-GRID-RELOAD |
| C-V | AM §4 versus Start Analysis progress and local pending states. | Initial GRID work owns a nonblocking top bar. Start keeps its separate full-viewport stage and cancellation. Inline loaders retain their local scope. Never transfer progress or completion between owners. | 664, 669–675, 1129–1132, 1141–1142 | SP-01B, SP-01C | AT-GRID-PROGRESS, AT-RETRY, AT-START, AT-GRID-RELOAD |
| C-W | AM §6 versus P44, S13–S14, Heatmap controls and Utility approximation. | Remove Camera & Layers everywhere. Preserve essential contextual layer and trail actions, direct map interaction and analytical filters. Automatic setup uses the existing projection hierarchy and per-consumer cameras. No manual setup, relocated panel or change to analytical eligibility. | 711–712, 723, 729–732, 749, 758–761, 765–782, 1062, 1066, 1079, 1152–1160 | SP-03, SP-04, SP-05, SP-13 | AT-MANUAL, AT-PROJECT, AT-HEAT, AT-ROUTE, AT-FORM, AT-GRID, AT-CAMERA-REMOVAL, AT-AUTO-LAYERS |

## Screenshot and visual regression register

Each S row is an individual visually inspected source image. Relationship IDs are from word/document.xml.rels and PNGs are under word/media. A red focus state is distinct from an added red annotation. The calendar is described as circled but drawn as a rectangle. No blanket removal by color. Where unmarked, surrounding instructions supply the change. VR cases run with the linked AT fixture under both themes. Capture the affected area before and after the specified action at desktop and narrow widths. Reject persistence of the reported defect, loss of any named retained control, clipped actions or unrelated layout drift. Store redacted comparisons and interaction assertions. No application captures were produced by this review.

Use a valid context for the Analysis destination in S01. Also exercise it without context under AT-ROUTE-GUARD. For S04, S07, S13–S14, S24–S25 and S27 repeat the existing checks with automatic initialization and without Camera & Layers. In S14 preserve meaningful choices through contextual actions under C-W. The AM checks add no source drawings or new VR identifiers.

| Image | Source | Module | Visible state and annotation | Action and required result | Requirement IDs | Phase | Test and fixture | Run |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| S01 | P2 · F2 · rId7 · image1.png | Dashboard | Green rectangle around Selection chevron, above Analysis and Coach Briefing. | Remove the marked disclosure and redundant expansion. Keep three direct destinations. Click each once. | 676–677 | SP-02 | VR-01 · AT-MENU | NR |
| S02 | P6 · F6 · rId8 · image2.png | Dashboard | Red rectangle around calendar plus Recent 3 · First record – Latest beneath history tabs. | After team choice show unchecked multiple rows, no preset. Keep tabs, filters, focus and disabled Start until selection. | 678–681, 684–685 | SP-02 | VR-02 · AT-MENU | NR |
| S03 | P10 · F10 · rId9 · image3.png | Dashboard | Red box spans entire lower Selected Historical Series block, including three rows and map chips. | Remove duplicate header, rows and space. Selecting in primary history still binds those maps. | 682 | SP-02 | VR-03 · AT-MENU | NR |
| S04 | P14 · F14 · rId10 · image4.png | Map players, avatars and logos | Unmarked dark tilted map, cyan round and violet square labels, overlapping team points, initials and one portrait. | Keep shape, color, true dots and leaders. Expand each collocated portrait to name and data without lost picks. Fit remains operable. | 744–748 | SP-04 | VR-04 · AT-MARK | NR |
| S05 | P18 · F18 · rId11 · image5.png | Dashboard | Unmarked dark Analysis section modal over duplicate history and notebook. Findings error above. | Use anchored Focus selector only for Selection. Keep six permanent centered analysis tabs. Verify no modal or fallback list on incomplete input. | 683, 686 | SP-02 | VR-05 · AT-MENU, AT-SELECT | NR |
| S06 | P22 · F22 · rId12 · image6.png | Retry and loading recovery | Unmarked Try again beside Findings error in Team Intelligence below timeline. Network success rows do not diagnose the cause. | Fail twice then return data. Inline retry must replace the error in place and preserve Fracture and active analysis. | 669 | SP-01C | VR-06 · AT-RETRY | NR |
| S07 | P27 · F27 · rId13 · image7.png | Containment infrastructure, Standard and Death Heatmaps | Unmarked fullscreen density. Bright halos spill over walls and perimeter, many tiny source glyphs. | Keep map controls and legend. Suppress point carpet, constrain heat to reliable masks, allow diffusion across unverified walls within plot bounds and expand the nearest eligible value radially under 1162. | 752, 755, 762 | SP-04, SP-05 | VR-07 · AT-WALL, AT-HEAT | NR |
| S08 | P30 · F30 · rId14 · image8.png | Radar Chart | Unmarked six-spoke chart with open fragments and missing Survival / Clutch values. | Recompute supported directions. Keep valid Overall-only Clutch, remove jointly absent Survival. Dash real-neighbor bridges, no invented zero. | 828–829 | SP-07 | VR-08 · AT-RADAR | NR |
| S09 | P36 · F36 · rId15 · image9.png | Standard and Death Heatmaps | Unmarked tall notebook with separate Fracture reference above an approximate heat panel. | Delete both duplicate map presentations. Keep filters and one actual primary density canvas. Change metric there. | 756 | SP-05 | VR-09 · AT-HEAT | NR |
| S10 | P37 · F37 · rId16 · image10.png | Replay and YouTube | Red focus outline and underline at last CY cluster, wrapped clock digits and playback strip above. | Restore the original Replay transport and speed under UI-001. Keep individually accessible manual events and Inspect. Use nonwrapping relative labels and left YouTube entry. | 710, 713, 719 | SP-03 | VR-10 · AT-MANUAL, AT-VIDEO | NR |
| S11 | P37 · F37 · rId17 · image11.png | Replay and YouTube | Unmarked adjacent blue Video & Highlights and Limitations footer links. | Remove duplicate video footer. Keep Limitations clickable and Utility contextual access. | 718 | SP-03 | VR-11 · AT-VIDEO | NR |
| S12 | P38 · F38 · rId18 · image12.png | Replay and YouTube | Red arrow to small left-aligned embedded broadcast below five map tabs. | Center enlarged player. Preserve recording, Full broadcast, map choices, official link, player status, highlights and Return. Missing index stays explicit. | 719–720, 725 | SP-03 | VR-12 · AT-VIDEO | NR |
| S13 | P43 · F43 · rId19 · image13.png | Map players, avatars and logos, Replay and YouTube | Red box on lower-right Position key in a zoomed view with only five positions visible. | Remove the disclosure. Keep team identity, Players, round control, offscreen guidance and Fit to recover all anchors. | 711–712, 748 | SP-03, SP-04 | VR-13 · AT-MANUAL, AT-MARK | NR |
| S14 | P43 · F43 · rId20 · image14.png | Map players, avatars and logos, Replay and YouTube | Red rectangle on dense explanatory paragraph inside Position key, below trails, layer and license. | No paragraph or duplicate map. Keep meaningful layer and trail choices, Limitations and attribution. Exercise gaps and focus pan. | 712, 749 | SP-03, SP-04 | VR-14 · AT-MANUAL, AT-MARK | NR |
| S15 | P47 · F47 · rId21 · image15.png | Operator core | Red arrow and blue text selection on Round economy and purchasing history below Operator notebook. | Remove legacy disclosure. Preserve Economy tab and OP-specific economy. No notebook fallback. | 921 | SP-10 | VR-15 · AT-PROFILE | NR |
| S16 | P50 · F50 · rId22 · image16.png | Advanced Operator, Radar Chart, Screenshot defects and safe navigation | Dark player view with four actual values, adjacent Factor table, no earlier series, and scoreboard overlapping avatars. | Show centered four-axis contour including zero Assist. Remove report and contributing disclosure. Select all avatars without obstruction. | 701, 828, 830–831, 993 | SP-02, SP-07, SP-11 | VR-16 · AT-RADAR, AT-PROGRESS, AT-HEADER | NR |
| S17 | P286 · F286 · rId23 · image17.png | Dashboard, Match Overview | Text annotation, four P0 and four P1 rows about unified Dashboard. No drawn box. | One shell, permanent tab row, stable active tab, mixed-source isolation. Verify source badges, per-match capabilities, local disablement and Recent form in Overview. | 689–692, 695–697, 872 | SP-02, SP-09 | VR-17 · AT-SELECT, AT-OUTCOME | NR |
| S18 | P290 · F290 · rId24 · image18.png | Screenshot defects and safe navigation | Text table with six red circular status symbols identifying endpoint-opening locations. | Activate all six scoped destinations. Retain evidence access. No bare endpoint page or raw response. | 704–709 | SP-02 | VR-18 · AT-LINKS | NR |
| S19 | P291 · F291 · rId25 · image19.png | Screenshot defects and safe navigation | Three yellow rectangles and red arrows on blue G2 series links with result text touching titles. | Separate title, source and result. Open the correct dated series in app for each. Back restores row. | 704 | SP-02 | VR-19 · AT-LINKS | NR |
| S20 | P292 · F292 · rId26 · image20.png | Screenshot defects and safe navigation | Unmarked raw JSON response after the blue-link action in S19. | Replace browser document navigation with validated readable app view. Keep metadata internal. Denied activation remains in shell. | 704 | SP-02 | VR-20 · AT-LINKS | NR |
| S21 | P295 · F295 · rId27 · image21.png | Operator core, Team Intelligence and Player Profile | Unmarked mobile reference with large 19/3/6, 8.33, skull counts, selected Overview and round strip. | Adopt hierarchy and horizontal controls in English. Exercise 0K and overtime. Do not import unrelated ratings, art or opponent table. | 842, 855–856, 900, 922 | SP-08, SP-10 | VR-21 · AT-STRIP, AT-KDA, AT-TILES, AT-PROFILE | NR |
| S22 | P297 · F297 · rId28 · image22.png | Standard and Death Heatmaps | Unmarked Both teams Death Heatmap Evidence table with Raw cell / Share and outlined cell. | Remove raw rows and disclosure. Select a death hotspot and verify share against underlying evidence. | 757 | SP-05 | VR-22 · AT-HEAT | NR |
| S23 | P299 · F299 · rId29 · image23.png | Standard and Death Heatmaps | Unmarked full Spatial evidence section with UTC range, instructions and nested Death Heatmap table. | Remove entire area and spacer. Keep concise qualifications and hit-based replay access. | 757 | SP-05 | VR-23 · AT-HEAT | NR |
| S24 | P300 · F300 · rId30 · image24.png | Standard and Death Heatmaps | Blue rectangle around Side, Phase, Agent, Ability, Item, Cell width and Scale. Lower edge cuts Evidence points. | Reflow and align these controls. Keep filters and comparison. Verify keyboard, narrow layout and hidden resting glyphs. | 758 | SP-05 | VR-24 · AT-HEAT | NR |
| S25 | P301 · F301 · rId31 · image25.png | Standard and Death Heatmaps | Oversized Heatmap metric modal. Blue focus outline and red check on Deaths are selection state. | Compact full-title chooser retains all nine options without an extra arrow. Select Deaths and close without obscuring workspace or losing scope. | 759 | SP-05 | VR-25 · AT-HEAT | NR |
| S26 | P304 · F304 · rId32 · image26.png | Screenshot defects and safe navigation | Red arrow to center scoreboard above Matches and maps. Checked Corrode and separately hovered Icebox. | Align historical names and marks with score and independent selector. Switch game without row displacement or lost check. | 698–699, 702 | SP-02 | VR-26 · AT-HEADER | NR |
| S27 | P305 · F305 · rId33 · image27.png | Projection and historical compatibility, Screenshot defects and safe navigation | Unmarked same Corrode game on Raw XY canvas with ten labels and missing art. | Verify complete series inventory independently of asset load. Prefer usable projection automatically. Keep native marks only at last fallback. | 699, 703, 728 | SP-02, SP-04 | VR-27 · AT-HEADER, AT-PROJECT | NR |
| S28 | P308 · F308 · rId34 · image28.png | Dashboard, Screenshot defects and safe navigation | Red selection outlines on Cloud9 vs NRG and Lotus 10–13 in history, Cloud9 tab active. | Confirm this exact game. Advance only on validated completion under 687–688. Keep advanced tools and eliminate implicit presets. Log intent and checked identity before load. | 687–688, 700 | SP-02 | VR-28 · AT-HEADER, AT-SELECT | NR |
| S29 | P308 · F308 · rId35 · image29.png | Screenshot defects and safe navigation | Unmarked wrong result, NRG vs Sentinels 13–4 on Lotus despite Cloud9 badge. | Repeat S28 with delayed competing Lotus. Only Cloud9 vs NRG 10–13 may publish. Verify all labels, roster, events and map ownership. | 700 | SP-02 | VR-29 · AT-HEADER | NR |

## UI removal and preservation register

Read the component column together with the full matrix row identified by its suffix. KEEP checks are positive preservation obligations. For REMOVE, HIDE and REPLACE the retired presentation must be absent in normal, partial, failed, narrow, restored and empty states, including accessible names and keyboard focus. Delete obsolete rendering and event paths, avoid CSS-only concealment, keep active data readers and evidence resolvers. Each negative check is part of its named AT scenario. Repeat after changing filters, player, map, ability, theme, reload and Back. Verify no blank spacer and a working retained action. A dash in the image column denotes a textual instruction.

For these checks a full reload first shows Selection. Deliberately re-enter a valid workspace before inspecting the affected view again. Check for transient as well as settled legacy content. A scoped data reload stays in the interrupted operation.

| ID and module | Action and component | Exact scope or replacement | Preserve | Dependencies | Image | Phase | Negative check |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 637 · Engineering foundations | KEEP · Compatibility | Keep API v1, schema 020 and typed records above. Register every producer, consumer and reader revision before modifying them. | Original readers, evidence, scope and authorization | Source pins and current handoff | — | SP-00 | AT-BASE · No loss |
| 642 · Engineering foundations | KEEP · Runtime | Retain Python/FastAPI, typed API v1, schema 020, React/TypeScript/Vite and existing Worker boundaries. No alternative runtime to bypass grants. | Original readers, evidence, scope and authorization | Source pins and current handoff | — | SP-00 | AT-BASE · No loss |
| 657 · Acquisition and replacement | KEEP · Late failure | Keep an authorized labeled A render snapshot and its recovery handle until commit while its evidence remains valid. Failed B remains pending or failed separately. If required A data is lost, withhold the affected render and recover A under current rights. | Original streams, compact history and verified commit cursor | G2 and CAP-01 | — | SP-01B | AT-ACQUIRE · No loss |
| 1124 · Acquisition and replacement | KEEP · Access continuity | Retain valid access across Selection, navigation, module switches, Worker restarts and compatible session restoration. No extra confirmation, artificial timeout or new grant solely because the app restarted. | Original streams, compact history and verified commit cursor | G2 and CAP-01 | — | SP-01B | AT-ACCESS-RESTORE · No loss |
| 1129 · Acquisition and replacement | DESIGN · Initial GRID loading | Show a slim, clearly visible horizontal bar at the application’s top edge as soon as GRID initialization, restoration or acquisition starts. Keep it visible across stages through validated completion. Use the existing EchoCore red accent. | Original streams, compact history and verified commit cursor | G2 and CAP-01 | — | SP-01B | AT-GRID-PROGRESS · No regression |
| 1131 · Acquisition and replacement | KEEP · Separate progress | Keep unrelated controls interactive. Disable only unavailable dependencies. Preserve the separate full-viewport Start Analysis experience, its progress, recovery and cancellation. | Original streams, compact history and verified commit cursor | G2 and CAP-01 | — | SP-01B | AT-GRID-PROGRESS · No loss |
| 1133 · Acquisition and replacement | DESIGN · GRID Data Unavailable | When automatic recovery cannot supply required GRID data and access permits reload, present the single accessible dialog specified below. Offer Reload GRID Data and Return to Selection. | Original streams, compact history and verified commit cursor | G2 and CAP-01 | — | SP-01B | AT-GRID-RELOAD · No regression |
| 665 · Series loading priority | REMOVE · Wrong default | Remove first-map redirects across series, including on slow, missing and failed targets. | Explicit selection, preload queue and navigation snapshot | G3 and immutable scope | — | SP-01C | AT-RACE · Absent |
| 667 · Series loading priority | KEEP · Cross-module state | Carry only compatible selections between views. An invalid player clears locally without changing the match or scope. | Explicit selection, preload queue and navigation snapshot | G3 and immutable scope | — | SP-01C | AT-RACE · No loss |
| 1137 · Retry and loading recovery | DESIGN · Protect visible results | Immediately stop affected reads and hide invalid, incomplete or unrelated outputs and actions. Keep the intended workspace and independent valid results. Never silently return to Selection on loss. | Active Replay, job cursor, filters, scroll and completed modules | G3, generation fencing and commit ledger | — | SP-01C | AT-GRID-LOSS · No regression |
| 1139 · Retry and loading recovery | DESIGN · Single interruption | If required data remains unavailable after bounded automatic recovery, present one reload dialog. Merge repeated failures for the current scope. No stacked dialogs or automatic retry loop. | Active Replay, job cursor, filters, scroll and completed modules | G3, generation fencing and commit ledger | — | SP-01C | AT-GRID-LOSS · No regression |
| 676 · Dashboard | REPLACE · Expanded navigation | Show Selection, Analysis and Coach Briefing as direct entries. Collapse intelligence destinations into Analysis. Retain settings and notifications outside this group. | History, selected IDs, team roles, active focus and parallel team samples | G4 and G5, membership and preparation state | S01 | SP-02 | AT-MENU · No legacy variant |
| 677 · Dashboard | REMOVE · Green-boxed affordance | Delete the Selection disclosure chevron and redundant nested expanders. Each valid destination opens directly. An Analysis entry without a valid context goes directly to Selection. | History, selected IDs, team roles, active focus and parallel team samples | G4 and G5, membership and preparation state | S01 | SP-02 | AT-MENU · Absent |
| 678 · Dashboard | REMOVE · Calendar | Remove calendar icon and date-range summary as the match presentation. Retain advanced date filters. | History, selected IDs, team roles, active focus and parallel team samples | G4 and G5, membership and preparation state | S02 | SP-02 | AT-MENU · Absent |
| 681 · Dashboard | REMOVE · Recent 3 default | Never preselect Recent 3 or any history on a fresh team. Render no misleading recent badge. | History, selected IDs, team roles, active focus and parallel team samples | G4 and G5, membership and preparation state | S02 | SP-02 | AT-MENU · Absent |
| 682 · Dashboard | HIDE · Selected Historical Series | Suppress whole duplicate block, heading, rows and whitespace on Selection and redundant detail views. Retain primary selection rows. | History, selected IDs, team roles, active focus and parallel team samples | G4 and G5, membership and preparation state | S03 | SP-02 | AT-MENU · No exposure |
| 683 · Dashboard | REPLACE · Analysis Focus | Replace modal with an anchored single-select dropdown. Default General Analysis. Offer Attack Patterns, Defensive Patterns, Operator Intelligence, Utility Coordination, Economy and Agent Composition. Arrow, Enter, Escape and touch operate without page reload. | History, selected IDs, team roles, active focus and parallel team samples | G4 and G5, membership and preparation state | S05 | SP-02 | AT-MENU · No legacy variant |
| 687 · Dashboard | KEEP · History tools | Keep advanced From/Through dates, competition, participant and map search, Find direct encounters, per-team Recent 1/3/5/10/Custom, Clear and Done. Shortcuts act only on activation. After committing and validating Recent 1/3/5/10, display the other configured team in the same Match History region only if its independent selection is incomplete. Preserve each team’s filters, mode, maps, matches and scope. Never auto-select, start analysis or switch on restoration, a late response or manual navigation. | History, selected IDs, team roles, active focus and parallel team samples | G4 and G5, membership and preparation state | S28 | SP-02 | AT-SELECT · No loss |
| 688 · Dashboard | DESIGN · Toggle rules | Choose a series to include its permitted maps, toggle chips to narrow or extend, clear last chip to deselect. Show count and checked outline distinct from hover. Custom edits advance under 687 only on Done. Checkbox, chip and count edits stay on the current team. Cancel restores the draft. Direct encounters, a missing optional side and two valid sides require no switch. | History, selected IDs, team roles, active focus and parallel team samples | G4 and G5, membership and preparation state | S28 | SP-02 | AT-SELECT · No regression |
| 689 · Dashboard | DESIGN · One shell | Use the same workspace frame across device, server and mixed inputs. Do not mount a notebook in place of missing capability. | History, selected IDs, team roles, active focus and parallel team samples | G4 and G5, membership and preparation state | S17 | SP-02 | AT-SELECT · No regression |
| 690 · Dashboard | KEEP · Six tabs | Center Match Overview, Team Intelligence, Agent Composition, Utility Analysis, Operator Profiler and Economy Analysis. Scroll tablist locally on narrow screens. No dropdown or legacy notebook fallback. | History, selected IDs, team roles, active focus and parallel team samples | G4 and G5, membership and preparation state | S17 | SP-02 | AT-SELECT · No loss |
| 693 · Dashboard | DESIGN · Spike Intelligence | Use an independent pressed toggle outside filter controls. Default off. Retain per compatible session. Switching cannot alter match, player, side or scope. | History, selected IDs, team roles, active focus and parallel team samples | G4 and G5, membership and preparation state | — | SP-02 | AT-SELECT · No regression |
| 694 · Dashboard | KEEP · Refilter | Use frozen history, active team, map, player and tab across compatible modules. Focus changes relevance only. No repeat downloads or extraction. | History, selected IDs, team roles, active focus and parallel team samples | G4 and G5, membership and preparation state | — | SP-02 | AT-SELECT · No loss |
| 695 · Dashboard | KEEP · Tab persistence | Change a match with Team Intelligence open. Preserve frame and active tab even with no player positions. | History, selected IDs, team roles, active focus and parallel team samples | G4 and G5, membership and preparation state | S17 | SP-02 | AT-SELECT · No loss |
| 1144 · Dashboard | DESIGN · First visible page | Resolve the refresh destination before mounting content. No previous Analysis frame, intermediate recovery, missing-context page, confirmation dialog or later redirect back into Analysis. | History, selected IDs, team roles, active focus and parallel team samples | G4 and G5, membership and preparation state | — | SP-02 | AT-REFRESH · No regression |
| 1145 · Dashboard | KEEP · Reuse after refresh | Preserve valid authentication, authorization, reusable GRID data and compatible preferences. Do not clear valid storage, repeat downloads or restart analysis as a side effect of routing. | History, selected IDs, team roles, active focus and parallel team samples | G4 and G5, membership and preparation state | — | SP-02 | AT-REFRESH · No loss |
| 1147 · Dashboard | REPLACE · Invalid destination | Replace the invalid route with Selection before render. Prevent Back loops, empty Analysis, blank map, stale match or previous results, even during delayed restoration. | History, selected IDs, team roles, active focus and parallel team samples | G4 and G5, membership and preparation state | — | SP-02 | AT-ROUTE-GUARD · No legacy variant |
| 1148 · Dashboard | KEEP · Intentional navigation | Preserve compatible module changes, evidence navigation and returns. Open exact internal Replay targets from Findings, Evidence, Operator Profiler, Utility Analysis, Match Overview and Coach Briefing. | History, selected IDs, team roles, active focus and parallel team samples | G4 and G5, membership and preparation state | — | SP-02 | AT-ROUTE-GUARD · No loss |
| 1149 · Dashboard | REMOVE · Device access ended | Delete the legacy notification, all associated copy, actions, containers, ornament, spacing and exclusive rendering components listed above. No hidden or focusable remnants. | History, selected IDs, team roles, active focus and parallel team samples | G4 and G5, membership and preparation state | — | SP-02 | AT-LEGACY-ACCESS-REMOVAL · Absent |
| 1151 · Dashboard | REPLACE · Access guidance | Restore valid access automatically. Use the GRID recovery dialog for required missing data after failed recovery. Offer concise, actionable guidance only for actual access requirements. Keep every privacy and revocation check. | History, selected IDs, team roles, active focus and parallel team samples | G4 and G5, membership and preparation state | — | SP-02 | AT-LEGACY-ACCESS-REMOVAL · No legacy variant |
| 698 · Screenshot defects and safe navigation | DESIGN · Team displacement | Use symmetric logo slots and baselines flanking score. Keep map centered below. Wrap long names without overwriting adjacent badge or arrows. Separate sample-team switch from historical participants. | Team identity, full manifest, authorized reports and return targets | G4 and G5, permission-checked route resolver | S26 | SP-02 | AT-HEADER · No regression |
| 701 · Screenshot defects and safe navigation | DESIGN · Map labels | Use map, opponent and score with consistent match date basis. Remove unexplained trailing ordinal. Distinguish repeat maps by named game number when needed. | Team identity, full manifest, authorized reports and return targets | G4 and G5, permission-checked route resolver | S16 | SP-02 | AT-HEADER · No regression |
| 702 · Screenshot defects and safe navigation | DESIGN · Stable center | Keep independent team-switch button keyboard accessible, with an explicit name distinct from actual opponents. No overlay on score, map or logo. | Team identity, full manifest, authorized reports and return targets | G4 and G5, permission-checked route resolver | S26 | SP-02 | AT-HEADER · No regression |
| 704 · Screenshot defects and safe navigation | REPLACE · Players and series evidence | Open a dated in-app series summary with team, source, result and map actions. Separate link, VCT Reference label and outcome visually. | Team identity, full manifest, authorized reports and return targets | G4 and G5, permission-checked route resolver | S18 S19 S20 | SP-02 | AT-LINKS · No legacy variant |
| 705 · Screenshot defects and safe navigation | REPLACE · Direct encounters | Resolve the exact shared series in an encounter view with both roles. Keep independent team samples intact. | Team identity, full manifest, authorized reports and return targets | G4 and G5, permission-checked route resolver | S18 | SP-02 | AT-LINKS · No legacy variant |
| 706 · Screenshot defects and safe navigation | REPLACE · Video & Highlights | Open the authorized recording view with publisher availability. Retain approved external playback links within it. | Team identity, full manifest, authorized reports and return targets | G4 and G5, permission-checked route resolver | S18 | SP-02 | AT-LINKS · No legacy variant |
| 707 · Screenshot defects and safe navigation | REPLACE · Data Coverage | Open a readable coverage breakdown with exclusions and Limitations. | Team identity, full manifest, authorized reports and return targets | G4 and G5, permission-checked route resolver | S18 | SP-02 | AT-LINKS · No legacy variant |
| 708 · Screenshot defects and safe navigation | REPLACE · Analysis Manager | Open the user's scoped preparation status and recovery controls without starting a job. | Team identity, full manifest, authorized reports and return targets | G4 and G5, permission-checked route resolver | S18 | SP-02 | AT-LINKS · No legacy variant |
| 709 · Screenshot defects and safe navigation | REPLACE · Storage | Open a scoped storage summary with expiry and capacity. Navigation cannot clear data or display secrets. | Team identity, full manifest, authorized reports and return targets | G4 and G5, permission-checked route resolver | S18 | SP-02 | AT-LINKS · No legacy variant |
| 710 · Replay and YouTube | RESTORE · Timeline player | Restore the Replay-only Timeline from 6baee49cd4b99252c736a136cbe5001f1e092470. Retain its controls, play, pause, restart, first, previous, next, last, speed, phase track, scrubbing and keyboard behavior. Start paused. Keep manual highlights, synchronized evidence, round actions and a single independent YouTube entry. | Recorded moments, analytical controls, death links, licensed recordings and highlight handles | G6, GameRef and evidence resolver | S10 | SP-03 | AT-MANUAL · Original transport |
| 711 · Replay and YouTube | KEEP · Main modes | Keep Replay, Spatial and Heatmap access, zoom, pan, Fit, fullscreen, round arrows and centered selectable Round number without a chevron, team key, player list and concise offscreen count with Fit. | Recorded moments, analytical controls, death links, licensed recordings and highlight handles | G6, GameRef and evidence resolver | S13 | SP-03 | AT-MANUAL · No loss |
| 712 · Replay and YouTube | REMOVE · Position key | Remove the Position key disclosure, long legend and duplicate reference map. Initialize layers automatically. Preserve meaningful layer and trail choices as essential Replay actions only, with notices and Limitations reachable. Never recreate Camera & Layers. | Recorded moments, analytical controls, death links, licensed recordings and highlight handles | G6, GameRef and evidence resolver | S13 S14 | SP-03 | AT-MANUAL · Absent |
| 713 · Replay and YouTube | KEEP · Manual inspection | Retain chronological highlights, count clusters with individual choices, event filter, Inspect and previous/next elimination. Click seeks exact observation. No wrapping timestamps or scroll seeking. | Recorded moments, analytical controls, death links, licensed recordings and highlight handles | G6, GameRef and evidence resolver | S10 | SP-03 | AT-MANUAL · No loss |
| 716 · Replay and YouTube | DESIGN · Return | For a valid internal return revalidate the original intent under a fresh epoch. Restore score, player, tab, controls, range, expanded items, focus and scroll. Keep the return stack through Finding Detail and response inspection. Never restore Analysis on full refresh. | Recorded moments, analytical controls, death links, licensed recordings and highlight handles | G6, GameRef and evidence resolver | — | SP-03 | AT-MANUAL · No regression |
| 717 · Replay and YouTube | KEEP · Replay return | Pause Replay through detours to video, detail and isolated scenarios. Restore the confirmed event and speed without automatic playback. | Recorded moments, analytical controls, death links, licensed recordings and highlight handles | G6, GameRef and evidence resolver | — | SP-03 | AT-MANUAL · No loss |
| 718 · Replay and YouTube | REMOVE · Repeated bottom links | Remove redundant Video & Highlights footers across interfaces. Keep Limitations and the scoped Utility entry defined below. | Recorded moments, analytical controls, death links, licensed recordings and highlight handles | G6, GameRef and evidence resolver | S11 | SP-03 | AT-VIDEO · Absent |
| 720 · Replay and YouTube | KEEP · Recording controls | Keep Recording for selector, official title/link, metadata and publisher status, Full broadcast, valid map choices, Watch on YouTube, player status, Add to highlights, Browse highlights and Return to analytics. | Recorded moments, analytical controls, death links, licensed recordings and highlight handles | G6, GameRef and evidence resolver | S12 | SP-03 | AT-VIDEO · No loss |
| 723 · Replay and YouTube | KEEP · What-If | Open only from explicit action on eligible inputs. Copy a hypothetical scenario separately, version by source, edits, policy and seed. Support recorded-edge review, manual coverage and constrained timing only. Restore historical frame on close. | Recorded moments, analytical controls, death links, licensed recordings and highlight handles | G6, GameRef and evidence resolver | — | SP-03 | AT-VIDEO · No loss |
| 1152 · Replay and YouTube | REMOVE · Camera & Layers | Remove the heading, expandable container, nested configuration, redundant controls, disclosure icons, separators and space in every mode and state. Never relocate the panel to a menu, modal, sidebar or settings. | Recorded moments, analytical controls, death links, licensed recordings and highlight handles | G6, GameRef and evidence resolver | — | SP-03 | AT-CAMERA-REMOVAL · Absent |
| 1153 · Replay and YouTube | KEEP · Direct interaction | Retain Zoom, Pan, Fit, Fullscreen, supported 2D/2.5D switching and essential mode-specific tools. Preserve the camera, renderer, coordinate transforms, projection, evidence and internal layer management. | Recorded moments, analytical controls, death links, licensed recordings and highlight handles | G6, GameRef and evidence resolver | S13 S14 | SP-03 | AT-CAMERA-REMOVAL · No loss |
| 1154 · Replay and YouTube | DESIGN · Replay entry | Automatically initialize camera, projection, orientation and eligible player, event and trail layers for the paused Replay. Initialize isolated What-If overlays on explicit entry only. Restore the recorded frame on exit. | Recorded moments, analytical controls, death links, licensed recordings and highlight handles | G6, GameRef and evidence resolver | S04 S14 | SP-03 | AT-AUTO-LAYERS · No regression |
| 728 · Projection and historical compatibility | REPLACE · Reference Only | Remove mandatory Reference Only display restrictions. Attempt every eligible fallback for valid GRID coordinates even with patch mismatch or incomplete calibration. Suppress misleading overlays on unrelated art. | Raw coordinates, signed axes, compatibility and evidence indices | G7, pinned source and authorized artwork catalog | S27 | SP-04 | AT-PROJECT · No legacy variant |
| 732 · Projection and historical compatibility | KEEP · Shared rendering | Apply the same mapping to Replay markers and trails, Spatial, Standard and Death Heatmap, kills, deaths, ability casts and isolated What-If overlays. | Raw coordinates, signed axes, compatibility and evidence indices | G7, pinned source and authorized artwork catalog | — | SP-04 | AT-PROJECT · No loss |
| 1155 · Projection and historical compatibility | DESIGN · Automatic projection | Resolve the first eligible projection under 729–742 on entry or pin change. Automatically enable Approximate Overlay or Estimated Overlay when its level applies. Preserve confidence, mask, evidence and fallback rules. | Raw coordinates, signed axes, compatibility and evidence indices | G7, pinned source and authorized artwork catalog | S27 | SP-04 | AT-AUTO-LAYERS · No regression |
| 1156 · Projection and historical compatibility | DESIGN · Mode initialization | Select the appropriate layer set, orientation and fitted camera for each consumer and game without setup. Preserve compatible views. Invalidate incompatible layers, picks and tooltips before exposing the next mode. | Raw coordinates, signed axes, compatibility and evidence indices | G7, pinned source and authorized artwork catalog | — | SP-04 | AT-AUTO-LAYERS · No regression |
| 735 · Projection and historical compatibility | KEEP · Original evidence | Preserve GRID values and analytical eligibility. Display displacement, clipping, smoothing and missing floors supply no analytical evidence. | Raw coordinates, signed axes, compatibility and evidence indices | G7, pinned source and authorized artwork catalog | — | SP-04 | AT-PROJECT · No loss |
| 749 · Map players, avatars and logos | KEEP · Evidence state | Dashed outline denotes reconstructed life, faded plus state text denotes dead or unknown. Interrupt trails at gaps. Limit fading history to 40 earlier eligible observations per player in the chosen window. | Native anchors, asset grants and player identities | G7, scoped roster and renderer transforms | S14 | SP-04 | AT-MARK · No loss |
| 756 · Standard and Death Heatmaps | REMOVE · Duplicate maps | Remove both notebook maps, separate Fracture reference and duplicate density panel. Use the one primary Heatmap surface with its analytical filters. | Nine metrics, native cells, death attribution and replay links | G8A and actual eligible contributions | S09 | SP-05 | AT-HEAT · Absent |
| 757 · Standard and Death Heatmaps | REMOVE · Raw evidence | Delete the entire Spatial evidence band, ISO range, source-cell instructions, Death Heatmap evidence disclosure, Raw cell / Share rows and leftover space. Retain on-demand inspection. | Nine metrics, native cells, death attribution and replay links | G8A and actual eligible contributions | S22 S23 | SP-05 | AT-HEAT · Absent |
| 758 · Standard and Death Heatmaps | REPLACE · Advanced filters | Group Side, Phase, Agent, Ability, Item, Cell width and Scale under Filters & layers. Align labels in a responsive grid. Keep team, player, compare, smoothing and direct map controls readily available. Disable inapplicable fields with reasons. This analytical group must not contain camera or projection setup. | Nine metrics, native cells, death attribution and replay links | G8A and actual eligible contributions | S24 | SP-05 | AT-HEAT · No legacy variant |
| 759 · Standard and Death Heatmaps | REPLACE · Metric panel | Replace oversized blocking chooser with compact anchored list. Keep the full active metric title clickable without a trailing or wrapped arrow or spacer. Preserve the keyboard check and all nine choices. Preserve projection, notices and current compatible filters. | Nine metrics, native cells, death attribution and replay links | G8A and actual eligible contributions | S25 | SP-05 | AT-HEAT · No legacy variant |
| 762 · Standard and Death Heatmaps | HIDE · Resting points | No permanently rendered evidence markers on the heat field. Show selected evidence only through the shared radial overlay in 1162. | Nine metrics, native cells, death attribution and replay links | G8A and actual eligible contributions | S07 | SP-05 | AT-HEAT · No exposure |
| 1157 · Standard and Death Heatmaps | DESIGN · Heatmap entry | Verify automatic Standard and Death Heatmap initialization with the selected metric, range, eligible evidence, automatic masked or unmasked diffusion under 753–754 and independent comparison views. Keep filters, legend and hotspot actions without legacy setup. | Nine metrics, native cells, death attribution and replay links | G8A and actual eligible contributions | S07 S24 S25 | SP-05 | AT-AUTO-LAYERS · No regression |
| 1162 · Standard and Death Heatmaps | DESIGN · Analytical map nodes | Use one over-map radial expansion for Heatmap, Historical Routes and Formation. Center on the selected projected observation. Branch with individual connectors to distinct measured cards for supported values, identity, round and time, life or sample evidence and scoped View Replay. Keep legends and confidence visible. Remove conditional details and attribution below the map. Keep the linked notice in Settings. | Native evidence and projection | G8A, shared with 1158–1159 | S07 S22 S23 | SP-05 | AT-MAP-NODES · Zero displacement |
| 765 · Historical Routes | DESIGN · Roster | On the right show every selected team's player with Agent avatar, name and stable color. Default current team, no routes until selection. Mark players lacking points unavailable with a reason. | Ordered observation points, life partitions and player colors | G8A, roster and relative timeline | — | SP-05 | AT-ROUTE · No regression |
| 772 · Historical Routes | KEEP · Interpretation | Explain that links join observations only. Never assert a traversed path, interpolate gaps or infer positions. Put detailed limitations in Limitations. | Ordered observation points, life partitions and player colors | G8A, roster and relative timeline | — | SP-05 | AT-ROUTE · No loss |
| 1158 · Historical Routes | DESIGN · Historical Routes entry | Verify automatic route layer setup. Retain team, player, life and time controls. Draw only selected eligible observations and links. Initialization never selects all players or bridges a gap. | Ordered observation points, life partitions and player colors | G8A, roster and relative timeline | — | SP-05 | AT-AUTO-LAYERS · No regression |
| 775 · Formation | DESIGN · Team controls | Show both named teams directly in right rail. Default active team. Toggle either or both. Last deselection leaves a team prompt. Keep route player choices independent. | Team roster, relative ticks and pair distances | G8A and exact synchronized observations | — | SP-05 | AT-FORM · No regression |
| 1159 · Formation | DESIGN · Formation entry | Verify automatic synchronized position and shape layers at a valid instant. Keep team choices and the independent cursor. Unsupported frames show no invented geometry. | Team roster, relative ticks and pair distances | G8A and exact synchronized observations | — | SP-05 | AT-AUTO-LAYERS · No regression |
| 783 · Timeline and Highlights | REPLACE · Movement range | Remove title, From, Through, two independent sliders and observation readouts. Share a dual-handle slider across Routes, Formation and Heatmap. Center circular handles on one track, initially at the first and last valid times. Render selected red, neutral gray outside and distinct striped gaps. Use the same geometry for dragging and drawing. Show the live interval above and nonoverlapping elapsed ticks below. Preserve focus, disabled, hover and drag states in both themes. | Round-relative support, highlights and evidence navigation | G8A, Replay clock and mode-specific valid sets | — | SP-05 | AT-TIME · No legacy variant |
| 787 · Timeline and Highlights | KEEP · Manual modes | Routes and Heatmap use both ends. Formation adds cursor. Replay has its own playback Timeline under 710 and retains manual highlights and event selection. Never couple media playback to the rail. Missing relative origin disables time claims. | Round-relative support, highlights and evidence navigation | G8A, Replay clock and mode-specific valid sets | — | SP-05 | AT-TIME · No loss |
| 790 · Timeline and Highlights | REMOVE · Observed transitions | Delete whole change list, counts, proportions and More transitions. | Round-relative support, highlights and evidence navigation | G8A, Replay clock and mode-specific valid sets | — | SP-05 | AT-CLEAN · Absent |
| 791 · Timeline and Highlights | REMOVE · Grid explanations | Delete technical cell-change descriptions and endpoint-order copy. | Round-relative support, highlights and evidence navigation | G8A, Replay clock and mode-specific valid sets | — | SP-05 | AT-CLEAN · Absent |
| 792 · Timeline and Highlights | REMOVE · Compare across rounds | Delete transition counts, distinct pairs, raw pairs, cross-round frequencies and More pairs. | Round-relative support, highlights and evidence navigation | G8A, Replay clock and mode-specific valid sets | — | SP-05 | AT-CLEAN · Absent |
| 793 · Timeline and Highlights | REMOVE · Compare players | Remove disclosure in favor of visible route roster. | Round-relative support, highlights and evidence navigation | G8A, Replay clock and mode-specific valid sets | — | SP-05 | AT-CLEAN · Absent |
| 794 · Timeline and Highlights | REMOVE · Observation rows | Remove player-name and observation-count rows. | Round-relative support, highlights and evidence navigation | G8A, Replay clock and mode-specific valid sets | — | SP-05 | AT-CLEAN · Absent |
| 795 · Timeline and Highlights | REMOVE · Show everyone | Remove bulk control. Use explicit roster selection. | Round-relative support, highlights and evidence navigation | G8A, Replay clock and mode-specific valid sets | — | SP-05 | AT-CLEAN · Absent |
| 796 · Timeline and Highlights | REMOVE · Choose an observation | Remove raw dropdown. Use timeline and manual event choices. | Round-relative support, highlights and evidence navigation | G8A, Replay clock and mode-specific valid sets | — | SP-05 | AT-CLEAN · Absent |
| 797 · Timeline and Highlights | HIDE · Coordinates | Suppress raw position, grid and transition coordinates throughout ordinary views. | Round-relative support, highlights and evidence navigation | G8A, Replay clock and mode-specific valid sets | — | SP-05 | AT-CLEAN · No exposure |
| 798 · Timeline and Highlights | HIDE · Internal time | Suppress observation numbers and raw UTC / ISO timestamps. Preserve exact ticks internally. | Round-relative support, highlights and evidence navigation | G8A, Replay clock and mode-specific valid sets | — | SP-05 | AT-CLEAN · No exposure |
| 799 · Timeline and Highlights | REMOVE · Status band | Remove the full round/index/time/support breaks/dots disclaimer row and its whitespace. Preserve essential cautions at affected results. | Round-relative support, highlights and evidence navigation | G8A, Replay clock and mode-specific valid sets | — | SP-05 | AT-CLEAN · Absent |
| 800 · Timeline and Highlights | KEEP · Quality checks | Keep algorithms, data quality, observations, evidence links and centralized Limitations. Show necessary short caveats beside the affected content. | Round-relative support, highlights and evidence navigation | G8A, Replay clock and mode-specific valid sets | — | SP-05 | AT-CLEAN · No loss |
| 801 · Timeline and Highlights | KEEP · Modes and fluency | Keep all three modes, English copy and responsive controls without repeated work or fabricated observations. | Round-relative support, highlights and evidence navigation | G8A, Replay clock and mode-specific valid sets | — | SP-05 | AT-CLEAN · No loss |
| 802 · Timeline and Highlights | HIDE · Support breaks | Suppress break count on the canvas. Put material quality explanations in Limitations. | Round-relative support, highlights and evidence navigation | G8A, Replay clock and mode-specific valid sets | — | SP-05 | AT-CLEAN · No exposure |
| 803 · Timeline and Highlights | HIDE · Dots explanation | Remove repeated observation-only disclaimer beneath the map. Preserve coverage meaning in Limitations. | Round-relative support, highlights and evidence navigation | G8A, Replay clock and mode-specific valid sets | — | SP-05 | AT-CLEAN · No exposure |
| 804 · Timeline and Highlights | REMOVE · Deprecated render paths | Delete handlers and obsolete components, including their empty containers. CSS hiding alone fails. | Round-relative support, highlights and evidence navigation | G8A, Replay clock and mode-specific valid sets | — | SP-05 | AT-CLEAN · Absent |
| 806 · Key Tactical Findings | HIDE · Compact clutter | Remove titles, subtitles, tags, supporting counts, metric lists, technical fields, warnings and controls from row chrome. Qualify wording or withhold misleading claims. | All supported and contrary observations, ranking inputs, evidence and briefing relationships | G8B, scoped contributions and resolvers | — | SP-06 | AT-TOP · No exposure |
| 811 · Key Tactical Findings | KEEP · Placement and expansion | Fix between Timeline & Highlights and Detailed Analysis. Show up to three. View all expands the same minimal list. Show less restores three and focus. Hide toggle when unnecessary. | All supported and contrary observations, ranking inputs, evidence and briefing relationships | G8B, scoped contributions and resolvers | — | SP-06 | AT-TOP · No loss |
| 813 · Key Tactical Findings | REPLACE · Score copy | Show only “Score 48/100” style in detail. Put priority definition, support and calculation in Limitations. Never present a probability. | All supported and contrary observations, ranking inputs, evidence and briefing relationships | G8B, scoped contributions and resolvers | — | SP-06 | AT-DETAIL · No legacy variant |
| 814 · Key Tactical Findings | HIDE · Boilerplate | Remove routine explanations of event multiplicity from visible body text. Preserve necessary definitions in Limitations. | All supported and contrary observations, ranking inputs, evidence and briefing relationships | G8B, scoped contributions and resolvers | — | SP-06 | AT-DETAIL · No exposure |
| 820 · Key Tactical Findings | KEEP · Actions | Keep View Replay, Open Analysis, Add to briefing, Limitations and Related Findings. Resolve scoped targets, deduplicate briefing by canonical finding. Close or Escape returns to invoking row and scroll. | All supported and contrary observations, ranking inputs, evidence and briefing relationships | G8B, scoped contributions and resolvers | — | SP-06 | AT-DETAIL · No loss |
| 821 · Key Tactical Findings | HIDE · Score prose | Remove lengthy Reference score sentence from detail. Keep definition in Limitations. | All supported and contrary observations, ranking inputs, evidence and briefing relationships | G8B, scoped contributions and resolvers | — | SP-06 | AT-DETAIL · No exposure |
| 822 · Key Tactical Findings | HIDE · Raw identifiers | Do not expose internal Agent assignments and patch mappings in summary, evidence or recommendations. | All supported and contrary observations, ranking inputs, evidence and briefing relationships | G8B, scoped contributions and resolvers | — | SP-06 | AT-DETAIL · No exposure |
| 823 · Key Tactical Findings | HIDE · Default disclaimer | Suppress boilerplate about absent counterexamples. Surface material actual contradictions. | All supported and contrary observations, ranking inputs, evidence and briefing relationships | G8B, scoped contributions and resolvers | — | SP-06 | AT-DETAIL · No exposure |
| 828 · Radar Chart | REMOVE · Missing axes | Delete direction and label only when unsupported or absent from both series. Redistribute remaining axes equally clockwise in original order. | Independent series, factors and supporting round links | G9, eligible current and prior opportunities | S08 S16 | SP-07 | AT-RADAR · Absent |
| 830 · Radar Chart | REMOVE · Adjacent report | Remove entire Factor / Observed / Earlier table, date and Rounds survived headings. | Independent series, factors and supporting round links | G9, eligible current and prior opportunities | S16 | SP-07 | AT-RADAR · Absent |
| 831 · Radar Chart | DESIGN · Chart layout | Center and enlarge chart in freed width. Use red solid nodes for Current Match and contrasting slate hollow nodes for Overall. Reserve label space. | Independent series, factors and supporting round links | G9, eligible current and prior opportunities | S16 | SP-07 | AT-RADAR · No regression |
| 833 · Radar Chart | REMOVE · Contributing rounds | Remove adjacent round disclosure without deleting supporting round IDs. | Independent series, factors and supporting round links | G9, eligible current and prior opportunities | — | SP-07 | AT-RADAR · Absent |
| 834 · Radar Chart | HIDE · Earlier sample text | Move historical eligibility and dashed-line explanation to Limitations. No obsolete “axes stay open” wording. | Independent series, factors and supporting round links | G9, eligible current and prior opportunities | — | SP-07 | AT-RADAR · No exposure |
| 842 · Team Intelligence and Player Profile | REPLACE · Recorded Performance | Replace the Recorded Performance table with the shared horizontal strip of separate near-square buttons. | KDA event links, death, trade and per-round results | G10A, roster and shared factors | S21 | SP-08 | AT-STRIP · No legacy variant |
| 844 · Team Intelligence and Player Profile | DESIGN · Selection reducer | Give every active tile an independent visible border, checked state and accessible text. | KDA event links, death, trade and per-round results | G10A, roster and shared factors | — | SP-08 | AT-STRIP · No regression |
| 847 · Team Intelligence and Player Profile | REMOVE · Evidence column | Remove Evidence and raw timestamps from Player Profile performance presentation. | KDA event links, death, trade and per-round results | G10A, roster and shared factors | — | SP-08 | AT-STRIP · Absent |
| 857 · Team Intelligence and Player Profile | REMOVE · Deaths and trade responses | Remove heading, death count, statistics and every per-round row from this section. | KDA event links, death, trade and per-round results | G10A, roster and shared factors | — | SP-08 | AT-KDA · Absent |
| 858 · Team Intelligence and Player Profile | KEEP · Downstream trade evidence | Keep death and trade inputs for Trade Analysis, Findings, counters and Replay. | KDA event links, death, trade and per-round results | G10A, roster and shared factors | — | SP-08 | AT-KDA · No loss |
| 859 · Team Intelligence and Player Profile | REPLACE · Player Linked Findings | Top five by shared ranking, sentence and score only. Prioritize actual player-specific tactical value. | KDA event links, death, trade and per-round results | G10A, roster and shared factors | — | SP-08 | AT-KDA · No legacy variant |
| 860 · Team Intelligence and Player Profile | KEEP · Formal presentation | English red/black Analysis components and existing motion tokens in every state. Reuse structured metrics without AI. Preserve sibling tabs, Replay, Spatial, Heatmap and Briefing. | KDA event links, death, trade and per-round results | G10A, roster and shared factors | — | SP-08 | AT-KDA · No loss |
| 861 · Team Intelligence and Player Profile | REMOVE · Death event report | Remove raw death events, timing, XY and response fields. Do not replace with a table or disclosure. | KDA event links, death, trade and per-round results | G10A, roster and shared factors | — | SP-08 | AT-KDA · Absent |
| 862 · Team Intelligence and Player Profile | REMOVE · Empty space | Delete obsolete death renderer and spacer. | KDA event links, death, trade and per-round results | G10A, roster and shared factors | — | SP-08 | AT-KDA · Absent |
| 863 · Team Intelligence and Player Profile | HIDE · Findings count | Heading Linked Findings alone, no original total. | KDA event links, death, trade and per-round results | G10A, roster and shared factors | — | SP-08 | AT-KDA · No exposure |
| 864 · Team Intelligence and Player Profile | REMOVE · Findings pages | Remove pagination and Next in Player Profile, including keyboard reachability. | KDA event links, death, trade and per-round results | G10A, roster and shared factors | — | SP-08 | AT-KDA · Absent |
| 867 · Match Overview | REPLACE · Round History | Remove table. Reuse Player strip reducer, square tiles and horizontal scroll. Overview first with map outcome. | Historical result perspective, linked moments and prior modules | G10B and shared strip, outcome and moment records | — | SP-09 | AT-OUTCOME · No legacy variant |
| 868 · Match Overview | DESIGN · State | Overview exclusive on first load, last deselection and map change. Allow noncontiguous selection and stack separate ascending cards including OT. | Historical result perspective, linked moments and prior modules | G10B and shared strip, outcome and moment records | — | SP-09 | AT-OUTCOME · No regression |
| 871 · Match Overview | HIDE · Evidence fields | Hide raw evidence columns, timestamps and event numbers. Keep underlying resolvers. | Historical result perspective, linked moments and prior modules | G10B and shared strip, outcome and moment records | — | SP-09 | AT-OUTCOME · No exposure |
| 872 · Match Overview | DESIGN · Recent form | Integrate Recent form in Overview. Show dated selected historical results per team in chronological order and known W/L totals, distinct from direct encounters. | Historical result perspective, linked moments and prior modules | G10B and shared strip, outcome and moment records | S17 | SP-09 | AT-OUTCOME · No regression |
| 875 · Match Overview | REPLACE · Key Events | Delete table. Use independent vertical timeline with centered spine, ascending round nodes and alternating left/right branches, one per actual key event. | Historical result perspective, linked moments and prior modules | G10B and shared strip, outcome and moment records | — | SP-09 | AT-BRANCH · No legacy variant |
| 876 · Match Overview | DESIGN · Branch details | Allow multiple branches per round. Use kill, first-death, plant and defuse icons with plain sentences such as “Marceline secured the opening kill.” Preserve event order and label ties as simultaneous. | Historical result perspective, linked moments and prior modules | G10B and shared strip, outcome and moment records | — | SP-09 | AT-BRANCH · No regression |
| 877 · Match Overview | DESIGN · Layout | Measure cards and stagger branch heights to avoid crossings, collisions and dead space. Collapse to one side on narrow screens. Align focus order with chronology. | Historical result perspective, linked moments and prior modules | G10B and shared strip, outcome and moment records | — | SP-09 | AT-BRANCH · No regression |
| 879 · Match Overview | HIDE · Noise | Hide coordinates, observation gaps, IDs, UTC and raw deltas. Exclude routine position samples and duplicate observations. | Historical result perspective, linked moments and prior modules | G10B and shared strip, outcome and moment records | — | SP-09 | AT-BRANCH · No exposure |
| 880 · Match Overview | REPLACE · Linked Findings | Five most valuable scoped patterns maximum, prioritizing openings, trades, attack, defense and utility. English sentence and score only. | Historical result perspective, linked moments and prior modules | G10B and shared strip, outcome and moment records | — | SP-09 | AT-BRANCH · No legacy variant |
| 881 · Match Overview | KEEP · Other analysis | Keep Cumulative rounds won, Counter-Strategy and Similar Round Retrieval. Reuse existing deterministic data and English theme. No model calls for statistics or timeline. | Historical result perspective, linked moments and prior modules | G10B and shared strip, outcome and moment records | — | SP-09 | AT-BRANCH · No loss |
| 884 · Match Overview | HIDE · Findings total | Show only Linked Findings as the Match Overview heading. Remove the original total. | Historical result perspective, linked moments and prior modules | G10B and shared strip, outcome and moment records | — | SP-09 | AT-BRANCH · No exposure |
| 885 · Match Overview | REMOVE · Findings pagination | No Next, pagination or load more in Match Overview. | Historical result perspective, linked moments and prior modules | G10B and shared strip, outcome and moment records | — | SP-09 | AT-BRANCH · Absent |
| 888 · Agent Composition | REMOVE · Recorded Composition | Remove full repeated per-round report including heading, Round, Observed, Event and Linked moments. No collapsed copy. | Observed lineup evidence, team roles, map and round identities | G10B, compatible roster and canonical map keys | — | SP-09 | AT-LINEUP · Absent |
| 889 · Agent Composition | REPLACE · Linked Findings | Maximum five filtered and merged by team, lineup and analysis scope before truncation. | Observed lineup evidence, team roles, map and round identities | G10B, compatible roster and canonical map keys | — | SP-09 | AT-LINEUP · No legacy variant |
| 892 · Agent Composition | KEEP · Aggregates | Retain Maps as distinct game instances and Round Wins as known W/(W+L), with actual W/L. Separate unknown outcomes. Deduplicate rounds before pooling. | Observed lineup evidence, team roles, map and round identities | G10B, compatible roster and canonical map keys | — | SP-09 | AT-LINEUP · No loss |
| 894 · Agent Composition | KEEP · Provenance | Retain all original observations, analytics and links despite removing duplicate UI. | Observed lineup evidence, team roles, map and round identities | G10B, compatible roster and canonical map keys | — | SP-09 | AT-LINEUP · No loss |
| 895 · Agent Composition | REMOVE · Findings browsing | Remove total, pagination and Next in Agent Composition. | Observed lineup evidence, team roles, map and round identities | G10B, compatible roster and canonical map keys | — | SP-09 | AT-LINEUP · Absent |
| 898 · Operator core | DESIGN · Card order | Use a horizontal record card under the centered navigation. From top to bottom show avatar chooser, identity, core performance, Round Timeline, single breakdown, tactical analysis and comparison. Light surface, rounded cards and red accents with dark equivalents. | Authenticated weapon evidence, all-weapon performance and round targets | G10C, player identity, observed custody, kills and economy snapshots | — | SP-10 | AT-PROFILE · No regression |
| 899 · Operator core | REMOVE · Dedicated map | Remove standalone Operator map and positioning view. Keep historical Replay independently accessible. | Authenticated weapon evidence, all-weapon performance and round targets | G10C, player identity, observed custody, kills and economy snapshots | — | SP-10 | AT-PROFILE · Absent |
| 900 · Operator core | DESIGN · Players | Render five player buttons for a complete team lineup with Agent portraits and names. Activate any known player to switch directly. Partial roster shows known players and coverage only. | Authenticated weapon evidence, all-weapon performance and round targets | G10C, player identity, observed custody, kills and economy snapshots | S21 | SP-10 | AT-PROFILE · No regression |
| 901 · Operator core | DESIGN · Player default | Prefer explicit valid choice. Otherwise most distinct confirmed possession rounds in active game, ties by canonical roster order then stable ID. With no records select first known player without suggesting possession. Empty roster disables chooser. | Authenticated weapon evidence, all-weapon performance and round targets | G10C, player identity, observed custody, kills and economy snapshots | — | SP-10 | AT-PROFILE · No regression |
| 902 · Operator core | DESIGN · Identity | Card upper left shows Agent portrait, large bold player display ID, smaller muted team, Agent, map, final score and date. Keep matchup visible, including opponent. Pending score stays unknown. | Authenticated weapon evidence, all-weapon performance and round targets | G10C, player identity, observed custody, kills and economy snapshots | — | SP-10 | AT-PROFILE · No regression |
| 903 · Operator core | DESIGN · Core row | Largest K / D / A at left, then OP Kills, OP First Blood, OP Damage and OP Rounds in order. Each metric exposes its definition, scope and known count on focus. | Authenticated weapon evidence, all-weapon performance and round targets | G10C, player identity, observed custody, kills and economy snapshots | — | SP-10 | AT-PROFILE · No regression |
| 906 · Operator core | KEEP · Filters | Team from both historical sides, Match from explicit history, Map by name/opponent/score, Both sides by default or Attack/Defense, Player by portrait, Analysis Scope independent of card toggle. | Authenticated weapon evidence, all-weapon performance and round targets | G10C, player identity, observed custody, kills and economy snapshots | — | SP-10 | AT-PROFILE · No loss |
| 907 · Operator core | KEEP · Filter priority | Share latest compatible explicit filters, retain failed target and independent Spike toggle. Switching player invalidates only player-bound results and resolves the selected round again. | Authenticated weapon evidence, all-weapon performance and round targets | G10C, player identity, observed custody, kills and economy snapshots | — | SP-10 | AT-PROFILE · No loss |
| 908 · Operator core | KEEP · Report data | Route valid observations into profile, breakdown and OP Economy. Preserve Economy Analysis. | Authenticated weapon evidence, all-weapon performance and round targets | G10C, player identity, observed custody, kills and economy snapshots | — | SP-10 | AT-PROFILE · No loss |
| 909 · Operator core | DESIGN · No holder | Retain full KDA and complete timeline. With no confirmed records show “No Operator rounds recorded” with missing coverage cue where needed. Empty restricted view offers Full Map. | Authenticated weapon evidence, all-weapon performance and round targets | G10C, player identity, observed custody, kills and economy snapshots | — | SP-10 | AT-PROFILE · No regression |
| 911 · Operator core | DESIGN · Partial screen | Avatar, record and timeline skeletons reserve dimensions. Findings and artwork errors do not block any available statistics. Retry each failed dependency separately. | Authenticated weapon evidence, all-weapon performance and round targets | G10C, player identity, observed custody, kills and economy snapshots | — | SP-10 | AT-PROFILE · No regression |
| 912 · Operator core | KEEP · Position layers | Keep eligible position inspection in Replay. Do not embed its layers in Operator. | Authenticated weapon evidence, all-weapon performance and round targets | G10C, player identity, observed custody, kills and economy snapshots | — | SP-10 | AT-PROFILE · No loss |
| 913 · Operator core | DESIGN · Active holder | Red selected border indicates current player independently of possession. | Authenticated weapon evidence, all-weapon performance and round targets | G10C, player identity, observed custody, kills and economy snapshots | — | SP-10 | AT-PROFILE · No regression |
| 918 · Operator core | REMOVE · Old observations | Remove Operator observations as an independent table. | Authenticated weapon evidence, all-weapon performance and round targets | G10C, player identity, observed custody, kills and economy snapshots | — | SP-10 | AT-PROFILE · Absent |
| 919 · Operator core | REMOVE · Old custody | Remove Custody and attributed use as an independent table. | Authenticated weapon evidence, all-weapon performance and round targets | G10C, player identity, observed custody, kills and economy snapshots | — | SP-10 | AT-PROFILE · Absent |
| 920 · Operator core | REMOVE · Duplicate events | No repeated event ledger or blank Linked moments column. | Authenticated weapon evidence, all-weapon performance and round targets | G10C, player identity, observed custody, kills and economy snapshots | — | SP-10 | AT-PROFILE · Absent |
| 921 · Operator core | REMOVE · Purchase history | Delete general Round economy and purchasing history panel. Preserve valid data in Economy and OP detail. | Authenticated weapon evidence, all-weapon performance and round targets | G10C, player identity, observed custody, kills and economy snapshots | S15 | SP-10 | AT-PROFILE · Absent |
| 922 · Operator core | DESIGN · Timeline | Horizontal scrollable chronological slim vertical tiles. Top to bottom round number, W/L, actual all-weapon kills as 0K, 1K… and gold OP. Do not cap at five. Unknown “—”. Green win, red loss, neutral unknown, bold selected frame. | Authenticated weapon evidence, all-weapon performance and round targets | G10C, player identity, observed custody, kills and economy snapshots | S21 | SP-10 | AT-TILES · No regression |
| 923 · Operator core | KEEP · Possession | Retain gold OP on known zero kills. Dim nonholders in restricted mode, with separate unknown cue. Keep every displayed tile operable. | Authenticated weapon evidence, all-weapon performance and round targets | G10C, player identity, observed custody, kills and economy snapshots | — | SP-10 | AT-TILES · No loss |
| 927 · Operator core | DESIGN · Performance | Show this round's K/D/A, OP kills, OP damage, other weapon kills, loadout value and end survival with per-field evidence states. | Authenticated weapon evidence, all-weapon performance and round targets | G10C, player identity, observed custody, kills and economy snapshots | — | SP-10 | AT-TILES · No regression |
| 931 · Operator core | KEEP · Totals | Changing selected round affects detail only. Keep card totals stable. | Authenticated weapon evidence, all-weapon performance and round targets | G10C, player identity, observed custody, kills and economy snapshots | — | SP-10 | AT-TILES · No loss |
| 937 · Operator core | DESIGN · Scoped return | Restore player, selected round, card scope, filters, open sections and local positions after Watch Replay. | Authenticated weapon evidence, all-weapon performance and round targets | G10C, player identity, observed custody, kills and economy snapshots | — | SP-10 | AT-TILES · No regression |
| 949 · Advanced Operator | DESIGN · Side preference | Operator Tendencies shows paired horizontal Attack / Defense bars per metric. Show OP rounds, kills, First Blood, damage and held-round win rate. Include eligible opportunities before describing preference. | Eligible OP evidence, signed counters, economy snapshots and original retrieval | G11A, custody classification, historical matches and findings | — | SP-11 | AT-TEND · No regression |
| 951 · Advanced Operator | DESIGN · Opening impact | Keep five opening measures distinct and explain denominator eligibility. No causal impact attribution. | Eligible OP evidence, signed counters, economy snapshots and original retrieval | G11A, custody classification, historical matches and findings | — | SP-11 | AT-TEND · No regression |
| 954 · Advanced Operator | KEEP · Operator Economy | Reuse Economy Analysis data. Limit this section to OP-related evidence and qualified comparison rounds. | Eligible OP evidence, signed counters, economy snapshots and original retrieval | G11A, custody classification, historical matches and findings | — | SP-11 | AT-TEND · No loss |
| 955 · Advanced Operator | DESIGN · Trend | Compact chart with round on horizontal axis, credits on vertical axis, separate holder and team values and gold OP markers. Gaps stay open. Activate round to view equipment and select detail. | Eligible OP evidence, signed counters, economy snapshots and original retrieval | G11A, custody classification, historical matches and findings | — | SP-11 | AT-TEND · No regression |
| 968 · Advanced Operator | REPLACE · Rename and restrict | Replace broad Linked Findings with Operator Tactical Insights. Exclude unrelated composition, routine trades, deaths of others, purchases and ordinary events. | Eligible OP evidence, signed counters, economy snapshots and original retrieval | G11A, custody classification, historical matches and findings | — | SP-11 | AT-INSIGHT · No legacy variant |
| 970 · Advanced Operator | DESIGN · Insight body | Show a concise conclusion, supporting sample, matches and rounds and coverage. Keep meaningful limitations. | Eligible OP evidence, signed counters, economy snapshots and original retrieval | G11A, custody classification, historical matches and findings | — | SP-11 | AT-INSIGHT · No regression |
| 972 · Advanced Operator | DESIGN · Counters | Show Observed Pattern, Supporting Evidence, Potential Risk, Suggested Counter, Related Rounds and Add to Briefing. Require OP-specific relation and verifiable links. | Eligible OP evidence, signed counters, economy snapshots and original retrieval | G11A, custody classification, historical matches and findings | — | SP-11 | AT-INSIGHT · No regression |
| 975 · Advanced Operator | HIDE · Empty section | Hide Operator Tactical Insights when no qualifying observations remain. | Eligible OP evidence, signed counters, economy snapshots and original retrieval | G11A, custody classification, historical matches and findings | — | SP-11 | AT-INSIGHT · No exposure |
| 984 · Advanced Operator | DESIGN · Historical | Exclude active, future, unauthorized or duplicate comparison memberships. | Eligible OP evidence, signed counters, economy snapshots and original retrieval | G11A, custody classification, historical matches and findings | — | SP-11 | AT-HISTORY · No regression |
| 986 · Advanced Operator | REPLACE · Similar Operator Rounds | Replace ordinary defaults. Anchor explicit eligible OP round or first holder round when unspecified. For explicit nonholder show ineligible with a choice to move to a holder round. | Eligible OP evidence, signed counters, economy snapshots and original retrieval | G11A, custody classification, historical matches and findings | — | SP-11 | AT-SIMILAR · No legacy variant |
| 990 · Advanced Operator | DESIGN · No candidates | Disclose no qualifying rounds or insufficient comparable features. Keep query visible. No ordinary fallback. | Eligible OP evidence, signed counters, economy snapshots and original retrieval | G11A, custody classification, historical matches and findings | — | SP-11 | AT-SIMILAR · No regression |
| 993 · Advanced Operator | DESIGN · Layout | Centered six-tab row. Compact gaps, shared controls, typography and radii. Gold OP, red selection. Replace long repetitive tables. | Eligible OP evidence, signed counters, economy snapshots and original retrieval | G11A, custody classification, historical matches and findings | S16 | SP-11 | AT-PROGRESS · No regression |
| 996 · Advanced Operator | DESIGN · Navigation | Reserve measured inset to keep body and keyboard focus clear of sticky navigation. | Eligible OP evidence, signed counters, economy snapshots and original retrieval | G11A, custody classification, historical matches and findings | — | SP-11 | AT-PROGRESS · No regression |
| 1000 · Utility statistics | REMOVE · General summary | Delete the single inline totals string. Preserve General heading. | Observed casts, phase evidence, event links and window versions | G11B, anchored casts, exact ticks and eligibility masks | — | SP-12 | AT-CARDS · Absent |
| 1013 · Team Kill Overview | KEEP · Rate chart | Retain horizontal 3s, 5s and 10s bars with a fixed 0–100% axis. Hover or focus identifies a bar without selecting it. Expose percentage and fraction in the tooltip and accessible name. A zero-length bar retains a full-row hit target. | Linked kills and original samples for every horizon | G12, eligible cast outcomes and graph resolver | — | SP-13 | AT-BARS · No loss |
| 1015 · Team Kill Overview | DESIGN · Placement | Anchor tooltip near bar. Flip and clamp to viewport without covering active data. Dismiss on exit, blur or Escape. Support tap, keyboard focus and accessible equivalent. | Linked kills and original samples for every horizon | G12, eligible cast outcomes and graph resolver | — | SP-13 | AT-BARS · No regression |
| 1016 · Team Kill Overview | DESIGN · Caption | Center “Percentage of casts followed by a team kill within each time window.” below the chart. | Linked kills and original samples for every horizon | G12, eligible cast outcomes and graph resolver | — | SP-13 | AT-BARS · No regression |
| 1019 · Team Kill Overview | DESIGN · Toggle | Use a mutually exclusive press group and preserve keyboard focus across updates. | Linked kills and original samples for every horizon | G12, eligible cast outcomes and graph resolver | — | SP-13 | AT-BARS · No regression |
| 1020 · Team Kill Overview | KEEP · Stable region | Reuse same reserved detail area. No new modal, page navigation or automatic Replay. | Linked kills and original samples for every horizon | G12, eligible cast outcomes and graph resolver | — | SP-13 | AT-BARS · No loss |
| 1025 · Team Kill Overview | KEEP · Shared implementation | Same slider and tree consume window or normalized sequence records. Change heading, source, numbering and event content atomically. | Linked kills and original samples for every horizon | G12, eligible cast outcomes and graph resolver | — | SP-13 | AT-BARS · No loss |
| 1026 · Team Kill Overview | HIDE · Above-chart note | Remove redundant complete-window explanation from the chart surface. Preserve method in Limitations. | Linked kills and original samples for every horizon | G12, eligible cast outcomes and graph resolver | — | SP-13 | AT-BARS · No exposure |
| 1027 · Team Kill Overview | REMOVE · Below-chart totals | Remove the three repeated summary lines. Keep hover, caption and active-window detail. | Linked kills and original samples for every horizon | G12, eligible cast outcomes and graph resolver | — | SP-13 | AT-BARS · Absent |
| 1034 · Interactive Sequence Tree | REMOVE · Legacy sequence report | Delete raw table with Round, Observed, Event, Linked moments, Actor XY, ID, UTC and verbose records. Keep current round as navigation context. | Actual event identities, roles and ordered edges | G12, authorized graph references and relative clock | — | SP-13 | AT-TREE · Absent |
| 1036 · Interactive Sequence Tree | DESIGN · Controls | Update sequence number, round and tree together in place. No automatic playback or scroll. | Actual event identities, roles and ordered edges | G12, authorized graph references and relative clock | — | SP-13 | AT-TREE · No regression |
| 1041 · Interactive Sequence Tree | DESIGN · Layout | Center white rounded nodes with red accents and distinct event icons. In dark mode use matching tokens. Measure ranks, stagger branches, route connectors in free lanes. Wrap labels and provide local scroll for large trees. Offer equivalent ordered event navigation. | Actual event identities, roles and ordered edges | G12, authorized graph references and relative clock | — | SP-13 | AT-TREE · No regression |
| 1050 · Sequence deduplication | DESIGN · Identity | Prefer scoped stable Event ID, preserve aliases and provenance. Apply conservative source-locator fallback below. | Every distinct event, reference, denominator and source interaction | G12, independent association products | — | SP-13 | AT-MERGE · No regression |
| 1053 · Sequence deduplication | KEEP · Method separation | Normalize for presentation only. Never mutate original evidence, cast-kill associations or Team Kill Rate. | Every distinct event, reference, denominator and source interaction | G12, independent association products | — | SP-13 | AT-MERGE · No loss |
| 1061 · Cast Density | REPLACE · Title | Use Cast Density only. Remove raw 500-unit label, lower-corner explanation and stronger-color/blank-space prose. | Caster observations, phase counts, reference IDs and separate cameras | G12, G8A shared renderer and authorized coordinates | — | SP-13 | AT-GRID · No legacy variant |
| 1062 · Cast Density | KEEP · Map overlay | Use existing 2.5D Replay art, renderer, calibration, match-version selection, transforms and heat layers. Apply the shared hierarchy automatically, including Approximate and Estimated when applicable. Keep the same orientation and source plane. | Caster observations, phase counts, reference IDs and separate cameras | G12, G8A shared renderer and authorized coordinates | — | SP-13 | AT-GRID · No loss |
| 1068 · Cast Density | REMOVE · Coordinates | Remove raw count-by-coordinate list. | Caster observations, phase counts, reference IDs and separate cameras | G12, G8A shared renderer and authorized coordinates | — | SP-13 | AT-GRID · Absent |
| 1069 · Cast Density | REMOVE · Abstract plane | No independent Utility XY grid, heatmap or coordinate table. Use shared direct marks for native fallback. | Caster observations, phase counts, reference IDs and separate cameras | G12, G8A shared renderer and authorized coordinates | — | SP-13 | AT-GRID · Absent |
| 1072 · Cast Density | HIDE · Palette | No rainbow, green/red scale or multicolor overlay. Keep underlying map legible. | Caster observations, phase counts, reference IDs and separate cameras | G12, G8A shared renderer and authorized coordinates | — | SP-13 | AT-GRID · No exposure |
| 1073 · Cast Density | DESIGN · Hotspot summary | On hover or keyboard focus over an actual supported hotspot show Total Casts, Pre-Plant, Post-Plant, Unknown, Most Used Ability and Most Active Player where known. Example 12, 8, 3, 1, Sky Smoke and conir. | Caster observations, phase counts, reference IDs and separate cameras | G12, G8A shared renderer and authorized coordinates | — | SP-13 | AT-TIP · No regression |
| 1075 · Cast Density | HIDE · Technical fields | No XY, Event ID, UTC or internal mapping in tooltip. | Caster observations, phase counts, reference IDs and separate cameras | G12, G8A shared renderer and authorized coordinates | — | SP-13 | AT-TIP · No exposure |
| 1078 · Cast Density | REMOVE · Technical footer | Remove extra footer copy about grid units, raw coordinates or internal computation. | Caster observations, phase counts, reference IDs and separate cameras | G12, G8A shared renderer and authorized coordinates | — | SP-13 | AT-TIP · Absent |
| 1079 · Cast Density | KEEP · Shared implementation | Reuse existing map and heat layers without reinitializing on every filter change. Pin separate camera state per consumer and game. | Caster observations, phase counts, reference IDs and separate cameras | G12, G8A shared renderer and authorized coordinates | — | SP-13 | AT-TIP · No loss |
| 1081 · Cast Density | DESIGN · Scope change | Clear current tooltip on team, match, map, side, player or ability switch. | Caster observations, phase counts, reference IDs and separate cameras | G12, G8A shared renderer and authorized coordinates | — | SP-13 | AT-TIP · No regression |
| 1160 · Cast Density | DESIGN · Independent Utility entry | Verify automatic Cast Density initialization on its own camera with the eligible caster layer and ability controls. No legacy panel, manual setup or change to Replay selection, clock, camera or picks. | Caster observations, phase counts, reference IDs and separate cameras | G12, G8A shared renderer and authorized coordinates | — | SP-13 | AT-AUTO-LAYERS · No regression |
| 1084 · Utility removals | REMOVE · First Selected Event | Remove red bar above General, raw event summary, Actor XY, absolute time and attached View Replay button. | Cast history, selection, timestamps, navigation and evidence | G12 and event resolver | — | SP-13 | AT-ABSENT · Absent |
| 1085 · Utility removals | REMOVE · Second Selected Event | Delete the second red bar under the chart with its redundant View Replay action. | Cast history, selection, timestamps, navigation and evidence | G12 and event resolver | — | SP-13 | AT-ABSENT · Absent |
| 1086 · Utility removals | KEEP · Selection | Keep internal selected event, evidence links and intentional Replay navigation elsewhere. Both removals are Utility-only. | Cast history, selection, timestamps, navigation and evidence | G12 and event resolver | — | SP-13 | AT-ABSENT · No loss |
| 1087 · Utility removals | REMOVE · Cast History | Remove heading, count, arrow, expandable container, details and every history row. | Cast history, selection, timestamps, navigation and evidence | G12 and event resolver | — | SP-13 | AT-ABSENT · Absent |
| 1088 · Utility removals | REMOVE · Reopening | Do not recreate the prohibited full history as a second table in a different view. | Cast history, selection, timestamps, navigation and evidence | G12 and event resolver | — | SP-13 | AT-ABSENT · Absent |
| 1089 · Utility removals | KEEP · Cast inputs | Keep every original cast and evidence relation for statistics, follow-up, sequences, map and verification. | Cast history, selection, timestamps, navigation and evidence | G12 and event resolver | — | SP-13 | AT-ABSENT · No loss |
| 1090 · Utility removals | REMOVE · Banner resurrection | No selected-event banner after any bar, node or hotspot click. | Cast history, selection, timestamps, navigation and evidence | G12 and event resolver | — | SP-13 | AT-ABSENT · Absent |
| 1091 · Utility removals | REMOVE · Cosmetic leftovers | Remove redundant red backgrounds, borders, separators and spacing. | Cast history, selection, timestamps, navigation and evidence | G12 and event resolver | — | SP-13 | AT-ABSENT · Absent |
| 1092 · Utility removals | REMOVE · History gap | Close space between Cast Density and Linked Findings after removal. | Cast history, selection, timestamps, navigation and evidence | G12 and event resolver | — | SP-13 | AT-ABSENT · Absent |
| 1093 · Utility removals | REMOVE · History controls | Remove Show More, View All and all alternate history expanders in Utility. | Cast history, selection, timestamps, navigation and evidence | G12 and event resolver | — | SP-13 | AT-ABSENT · Absent |
| 1094 · Utility Linked Findings and layout | DESIGN · Title and cap | At most five scoped Utility findings ordered by tactical value under the shared engine. | Global findings, module-specific candidates, video and counters | G12, G9 scoring and linked evidence | — | SP-13 | AT-UTILITY · No regression |
| 1095 · Utility Linked Findings and layout | REMOVE · Bulk controls | Remove Next, pagination, load more and expansion of Utility findings. Keep Sequence Slider arrows. | Global findings, module-specific candidates, video and counters | G12, G9 scoring and linked evidence | — | SP-13 | AT-UTILITY · Absent |
| 1096 · Utility Linked Findings and layout | KEEP · Ranking | Reuse reference-v2, exact weights, completeness bounds, eligibility, deterministic prose and shared detail. | Global findings, module-specific candidates, video and counters | G12, G9 scoring and linked evidence | — | SP-13 | AT-UTILITY · No loss |
| 1100 · Utility Linked Findings and layout | KEEP · Global list | Keep Timeline Top 3 independent with View all and Show less. | Global findings, module-specific candidates, video and counters | G12, G9 scoring and linked evidence | — | SP-13 | AT-UTILITY · No loss |
| 1103 · Utility Linked Findings and layout | KEEP · Remaining modules | Keep Counter-Strategy and Similar Round Retrieval, then a single contextual Video & Highlights entry within Utility. Route to shared video. No duplicated page footer. | Global findings, module-specific candidates, video and counters | G12, G9 scoring and linked evidence | — | SP-13 | AT-UTILITY · No loss |
| 1104 · Utility Linked Findings and layout | KEEP · Product continuity | Keep English, shared red/black design, white cards, gray background, radii, shadows, typography and spacing, original GRID evidence and Replay. No generation for counts, links, trees, time windows or tooltips. | Global findings, module-specific candidates, video and counters | G12, G9 scoring and linked evidence | — | SP-13 | AT-UTILITY · No loss |
| 1105 · Utility Linked Findings and layout | HIDE · Findings total | Use Top 5 Linked Findings. Remove original Utility total. The title is a cap, never a claim of five results. | Global findings, module-specific candidates, video and counters | G12, G9 scoring and linked evidence | — | SP-13 | AT-UTILITY · No exposure |

## Implementation roadmap

Each phase begins only after the preceding gate and its own named prerequisites. A conditional external gap stays attached to its claim. Continue independent authorized work only where no required dependency failed. Enter with source digests, policies, valid rollback boundary, capability inventory and expected fixtures. The assigned matrix rows are the phase's full product, data and interaction contract. Apply the removal and preservation register at the same phase. Reuse the shared data contracts and state transitions, with local modifications specified by those rows. Do not add unlisted removals. Shared contracts apply at the first affected change. Stage G14 repeats browser, design and reliability checks on the assembled product. Run assigned AT cases as independent automated assertions and in the browser for exposed behavior, with VR cases and responsive comparisons at that gate. Keep signed results and resource evidence. Exit only when the listed gate, evidence and inherited Definition of Done are met. Fix failures at their producer and rerun affected consumers. SP-14 repeats integrated checks after feature acceptance.

Implement and verify each AM requirement at its owning gate. At SP-01B exercise the dialog, selective reload and resume with a supplied loss signal. At SP-01C drive the same path through actual detection, automatic recovery and competing requests. At SP-02 retest access restoration with final routing and the legacy interface absent. Test internal Replay links with scoped targets at G6 and again as each producer becomes available. SP-03 removes the panel and initializes Replay using the available renderer. SP-04, SP-05 and SP-13 verify automatic setup at their respective boundaries. SP-14 repeats these checks together. A later regression cannot replace owner evidence.

| Phase | Entry | Objective and change | Requirement IDs | Owner cases | Capacity | Exit evidence | Specific veto | Gate |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| SP-00 | Local planning only. Obtain separate implementation authority before starting | Freeze baseline, rights, row inventory and expected fixtures. Document current startup, routing, authorization, storage and recovery. | 637–644, 1121 | AT-BASE · shared visual checks | Prepare CAP-01 | Archive source digests, planning delta and compatibility readers. Inspect predecessor views on narrow and desktop sizes as baseline only. Trace first paint, restore and loss paths. | Missing provenance, scope or unclassified tests. Missing baseline transition. | G1 |
| SP-01A | SP-00 · G1 | Measure full analytical population with compact dictionaries and future costs. Include recovery state and replacement overhead. | 645–653, 1122 | AT-BUDGET · shared visual checks | CAP-01 | Record live retention by owner and independent reconstruction at all scales. Inspect constrained state and first feedback. Measure overlapping attempts and settled cleanup. | Lossy aggregation, over-budget envelope or unsupported feasibility claim. Unaccounted recovery allocation. | G2 |
| SP-01B | SP-01A · G2 | Introduce progressive acquisition, durable accounting and rollback-safe foreground changes. Restore valid access, enforce cache lifetime independently, show initial GRID progress and implement missing-data reload and resume. | 654–662, 1123–1135 | AT-ACQUIRE, AT-ACCESS-RESTORE, AT-ACCESS-SEPARATION, AT-GRID-PROGRESS, AT-GRID-RELOAD · shared visual checks | CAP-01 regression | Inject interrupted stream, exhaustion and final swap failure. Pair progress captures with cursor, byte and reservation logs. Record grant checks, bar transitions, missing-unit requests and resumed intent. | Extra resident, discarded valid A or renewed holds. Needless prompt, stalled bar or redundant transfer. | G3 |
| SP-01C | SP-01B · G3 | Fence identities and Retry across device and server origins. Detect required GRID loss, recover automatically, coalesce Retry and reject obsolete work. | 663–675, 1136–1142 | AT-RACE, AT-RETRY, AT-START, AT-GRID-LOSS, AT-GRID-RELOAD · VR-06 | CAP-01 regression | G4 validates epochs and missing-step recovery. G5 independently reproduces on clean and warm browser paths, including repeated Retry and Start. Inject eviction, corruption, restart and delayed completions. Verify a single recovery and exact resume. | Stale commit, stalled progress, substituted series or unrecoverable profile. Stale output or stacked dialog. | G4 → G5 |
| SP-02 | SP-01C · G4 → G5 | Simplify Selection and keep unified Analysis across providers. Make Selection the refresh destination, guard invalid routes and delete the legacy device notification. | 676–709, 1143–1151 | AT-MENU, AT-SELECT, AT-HEADER, AT-LINKS, AT-REFRESH, AT-ROUTE-GUARD, AT-LEGACY-ACCESS-REMOVAL · VR-01, VR-02, VR-03, VR-05, VR-16, VR-17, VR-18, VR-19, VR-20, VR-26, VR-27, VR-28, VR-29 | CAP-01 regression | Capture checked drafts, all six evidence destinations, stable historical maps, correct team baselines and no-data tabs. Capture first paint, history replacement, valid returns and absence of legacy UI. | Automatic history choice, premature tab change, raw endpoint or wrong team. Analysis flash, route loop or lost valid access. | G6 |
| SP-03 | SP-02 · G6 | Separate Replay transport and manual evidence review from recording playback and What-If. Remove Camera & Layers everywhere and initialize Replay automatically. | 710–727, 1152–1154 | AT-MANUAL, AT-VIDEO, AT-CAMERA-REMOVAL, AT-AUTO-LAYERS · VR-10, VR-11, VR-12, VR-13, VR-14 | CAP-01 regression | Capture exact paused frame, no-index fallback, return snapshot and scenario isolation. Use current renderer pending G8A. Exercise direct controls and isolated overlays without setup. | Lost inspection, inferred offsets, history mutation or missing or duplicated Replay transport. Relocated panel or missing essential controls. | G7 |
| SP-04 | SP-03 · G7 | Implement shared projection, markers and both diffusion paths on representative fixtures. Automate projection, orientation and layer selection. | 619, 728–754, 1155–1156 | AT-PROJECT, AT-MARK, AT-WALL, AT-AUTO-LAYERS, AT-CAMERA-REMOVAL · VR-04, VR-07, VR-13, VR-14, VR-27 | Fixtures for CAP-02 | Record forward/inverse errors, edge pixels, supported picks and camera snapshots across all three fixture families. Verify first eligible fallback and mode transitions. | Leakage with a reliable mask, suppressed ordinary diffusion solely for lack of a mask on artwork, blank usable view or fixture represented as real integration. Manual setup or stale layer. | G8A |
| SP-05 | SP-04 · G8A | Integrate observed routes, synchronized formation, relative rail and two Heatmap families. Verify automatic Spatial and Heatmap entry. | 755–804, 1157–1159, 1162 + 619 | AT-HEAT, AT-ROUTE, AT-FORM, AT-TIME, AT-MAP-NODES, AT-CLEAN, AT-AUTO-LAYERS, AT-CAMERA-REMOVAL · VR-07, VR-09, VR-22, VR-23, VR-24, VR-25 | CAP-02 | Record actual filtered membership, discontinuities, snap set, mask qualification, both diffusion paths, hotspot and both consumer comparisons. Inspect both Heatmaps, Historical Routes and Formation without configuration. | Cross-time geometry, cropped aggregate or provenance loss. Wrong mode defaults or missing filters. | G8B |
| SP-06 | SP-05 · G8B | Publish deterministic full-population Findings with detail and briefing. | 805–827 | AT-TOP, AT-DETAIL, AT-SCORE · shared visual checks | CAP-03 | Retain component masks, top sets, order, examples, duplicate unions, counterexamples and zero-call navigation traces. | Wrong prefix, unsupported language or missing evidence. | G9 |
| SP-07 | SP-06 · G9 | Deliver reusable dynamic chart and expansion components. | 828–841 | AT-RADAR, AT-RADIAL · VR-08, VR-16 | Measure for CAP-04 | Verify 0–6 factors, collisions, unavailable comparisons and keyboard fallback in a component host. | Zero imputation, fake contour or unreadable overlap. | G10A |
| SP-08 | SP-07 · G10A | Integrate Team Intelligence, Player Profile and reusable round strip. | 842–866 | AT-STRIP, AT-KDA · VR-21 | Measure for CAP-04 | Review OT tile and KDA snapshots, historical axes and direct-player links. Verify unrelated analysis survives. | Empty selection, aggregate multiselect or legacy report. | G10B |
| SP-09 | SP-08 · G10B | Bind outcome strip, event branches and lineup grouping. | 867–897 | AT-OUTCOME, AT-BRANCH, AT-LINEUP · VR-17 | CAP-04 | Replay from each branch and return. Record perspective, pooled denominators, preserved modules and tab lifecycle. | Wrong map, duplicate lineup, exposed evidence column or inaccessible event. | G10C |
| SP-10 | SP-09 · G10C | Build OP core over distinct custody and attributed events. | 898–948 | AT-PROFILE, AT-TILES, AT-WEAPON · VR-15, VR-21 | CAP-05 | Capture all fixture classifications, player fallback, dimmed selection, single detail, scope and exact return. | Weapon leakage, unusable core during dependency failure or changed totals after tile click. | G11A |
| SP-11 | SP-10 · G11A | Add independent advanced sections, qualified counters, history and retrieval. | 949–999 | AT-TEND, AT-INSIGHT, AT-HISTORY, AT-SIMILAR, AT-PROGRESS · VR-16 | CAP-06 | Capture sample counts, side bars, trend, relevance results, coverage and same-team versus opted-in ordering. | Unrelated retrieval, unqualified claim or automatic widening. | G11B |
| SP-12 | SP-11 · G11B | Produce versioned Utility counts, closure decisions and paged event relations. | 1000–1012 | AT-CARDS, AT-WINDOW, AT-MIGRATE · shared visual checks | CAP-07 | Use card and chart contract fixtures before full interface. Capture two-method counts, all migration probes and lost-worker recovery. | 2.0 promoted, detail inconsistent with eligibility or incompatible cache. | G12 |
| SP-13 | SP-12 · G12 | Integrate interactive Utility chart, tree, density and scoped list. Verify independent automatic Utility map setup. | 1013–1109, 1160 + 619 | AT-BARS, AT-TREE, AT-MERGE, AT-GRID, AT-TIP, AT-ABSENT, AT-UTILITY, AT-AUTO-LAYERS, AT-CAMERA-REMOVAL · shared visual checks | CAP-08 | Trace exact edge delays, before/after graph counts, hover distribution, camera and all removal states. Test both diffusion paths and compare Replay state across Cast Density entry and recovery. | Statistical change after deduplication, UI resurrection or shared camera mutation. Setup dependency. | G13 |
| SP-14 | SP-13 · G13 | Regress the complete supported application including UI-001 and document holds. Repeat the AM transition matrix and all ten added cases across three engines. | 1110–1120, 1161 + 619 | AT-ACCESS, AT-FINAL · All AT and VR regressions | CAP-09 | Execute integrated journeys and scale matrix with actual producers. Compare all density consumers with and without reliable masks, design, performance, security and rollback evidence. Separate genuine Safari from WebKit results. | Missing required run, failed equivalence, unsupported acceptance or release claim. Missing owner or cross-browser evidence. | G14 |

**Requirement 619 has one ID and four boundaries.** Each boundary is independently recorded. No later feature is required by its earlier representative fixture. SP-12 prepares analytical products, SP-13 binds the complete UI. Baseline AT and VR suites invoked as regressions never depend on a later gate for earlier acceptance.

| ID | Owner | Scope | Tests | Required gate |
| --- | --- | --- | --- | --- |
| REQ-VISION-47-619 | SP-04 | Renderer fixtures for all three families, including reliable, missing and wrong masks | AT-PROJECT, AT-WALL | G8A |
| REQ-VISION-47-619 | SP-05 | Actual Standard and Death with and without reliable masks, range recomputation, hotspot and camera | AT-HEAT, AT-WALL | G8B and CAP-02 |
| REQ-VISION-47-619 | SP-13 | Actual Utility product with and without reliable masks, caster location, grid, phase and independent picks | AT-GRID, AT-TIP, AT-WALL | G13 and CAP-08 |
| REQ-VISION-47-619 | SP-14 | All three with and without reliable masks at shared anchors with deliberately distinct populations | AT-FINAL, AT-PROJECT, AT-HEAT, AT-GRID | G14 and CAP-09 |

## Resource budgets and recurring capacity checkpoints

Recover E §5 below with the corrected Utility policy and stage scope. Retained analytical bytes measure the Worker product budget. Encrypted storage, compressed positions, full-series residency, compact count, temporary allocations, heap, renderer and message envelopes are distinct limits or observations. None lends spare capacity to another. A product fitting on disk can still fail in memory or during serialization. The 7 MiB working target is a retained analytical target, never a whole-browser heap allowance.

### Preserved resource limits

| Resource | Existing limit |
|---|---:|
| Analytical retention | 8,388,608 bytes |
| Worker message including envelope | 524,288 bytes |
| Event page | 100 events |
| Full retained series | One per code and origin |
| Encrypted full-series storage | 96 MiB |
| Compact resident histories | 10 series |
| Compressed resident positions | 32 MiB |
| Encrypted source lifetime | Maximum 24 hours |
| Direct source attempts | 18 within the existing budget |
| Direct source transfer | 32 MiB |
| Individual source file | 8 MiB |
| Source manifest preflight | 3 MiB |
| Remote source deadline | 45 seconds |
| Existing client operation timeout | 75 seconds |

Preserve stricter applicable authorization, source and backend limits.

The historical three-series Economy overflow and five-series ranking failure remain separate regression cases. For the latter, restore the exact authorized failing manifest if available. Also exercise a controlled five-series rank set where the global winner lies outside every local top three. Keep controlled and historical outcomes separate. If original inputs are unavailable, document that historical reproduction is blocked.

The recorded Economy failure combined 7,643,072 retained ranking bytes and 998,571 additional projection bytes, producing 8,641,643 bytes and exceeding the limit by 253,035 bytes.

### Proposed analytical allocation

| Product | Proposed budget |
|---|---:|
| Core analytical summaries | 1,280 KiB |
| Shared dictionaries | 768 KiB |
| Evidence index | 1,536 KiB |
| Findings | 1,024 KiB |
| Player Profile | 256 KiB |
| Match Overview | 192 KiB |
| Agent Composition | 128 KiB |
| Operator | 384 KiB |
| Utility | 512 KiB |
| Spatial | 384 KiB |
| Sequence references | 192 KiB |
| Other retained products | 512 KiB |
| **Working target** | **7,168 KiB** |
| Reserved headroom | 1,024 KiB |
| **Mandatory hard limit** | **8,192 KiB** |

The proposed product allocations have been arithmetically reconciled to 7,168 KiB.

The working target is 7,340,032 bytes. Exceeding it requires investigation, documented reassessment and repeated measurement.

The hard limit is 8,388,608 bytes. Exceeding it fails the affected gate.

### Consolidated capacity checkpoint matrix

Every checkpoint uses the mandatory measurement set M and analytical equivalence set Q defined below.

| Checkpoint | Stage | Newly integrated products | Workload | Measurements | Equivalence | Pass condition | Recovery | Evidence |
|---|---|---|---|---|---|---|---|---|
| CAP-01 | SP-01A | Existing products, compact contributions, dictionaries, simulated future projections and recovery references | All seven sizes | M | Q and independent baseline | G2 establishes measured initial feasibility | Optimize retention and repeat | Actual and simulated traces |
| CAP-02 | SP-05 | Routes, Formation, shared geometry, Standard and Death Heatmaps | Core and multi-map | M | Q and spatial contributions | G8B bounded integration | Release inactive projections and repeat | Map and range traces |
| CAP-03 | SP-06 | Complete Findings population, ranking, detail and evidence | Core plus 10 | M | Q and exact ranking | G9 preserves complete candidates | Bound reconstruction and rerun | Ranking comparisons |
| CAP-04 | SP-09 | SP-07–09 visualizations, profiles, overview and lineups | Core and overtime | M | Q and shared source identities | G10C confirms reuse | Eliminate duplicate products | Tab lifecycle traces |
| CAP-05 | SP-10 | Operator evidence, performance, timeline and breakdown | Core and 16 fixtures | M | Q and possession eligibility | G11A preserves attribution | Correct evidence indexing | Player and scope traces |
| CAP-06 | SP-11 | Advanced Operator modules and similarity | Core, 10 and available 25 | M | Q and candidate ordering | G11B bounds inactive candidates | Release and reconstruct candidates | Retrieval traces |
| CAP-07 | SP-12 | Utility method, associations, normalization and reconstruction | Core, 11 statistical cases and 13 migration cases | M | Q and both analytical methods | G12 safely reconstructs within limits | Discard unpublished derivatives and resume | Migration traces |
| CAP-08 | SP-13 | Complete Utility interface, interactive tree and Cast Density | Core, 10 and dense cast fixtures | M | Q and shared Utility population | G13 preserves exact statistics and camera isolation | Release superseded products and repeat | Interaction traces |
| CAP-09 | SP-14 | Complete implemented application and all applicable cache paths | All seven sizes | M | Complete Q | G14 passes supported integrated workloads | Correct producer and repeat affected gates | Final workload reports |

### Workload selection

The full workload matrix contains 1, 3, 5, 10, 11, 25 and 50 series.

CAP-01 and CAP-09 require the full supported matrix.

The required intermediate core contains 1, 3, 5 and 11 series. This covers single-series behavior, both documented historical failure classes and the first resident-history eviction.

Add ten-series workloads whenever residency changes. Include 25- and 50-series controlled workloads whenever the affected contribution grows with history, a regression appears or an existing boundary requires reassessment.

Keep six evidence classes separate.

1. Real authorized cold acquisition.
2. Warm authorized cache restoration.
3. Partially cached populations.
4. Fully available authorized inputs.
5. Controlled offline fixtures.
6. Synthetic future-product estimates.

CAP-09 requires actual completed analytical functionality. Controlled inputs remain permissible for computational testing where authorized acquisition is unavailable.

### Mandatory measurement set M

At every applicable checkpoint, record.
- Baseline and post-feature retained analytical bytes.
- Signed incremental retained bytes.
- Exclusive per-product retention and shared allocations counted once.
- Total retained bytes and remaining headroom.
- Peak retained usage during replacement and method reconstruction.
- Peak temporary allocation.
- Maximum serialized request and response envelope sizes.
- Worker and page JavaScript heap measurements where available.
- Separate renderer, geometry and GPU memory observations where available.
- Encrypted-source and compressed-position usage.
- Processing and reconstruction duration.
- Source attempts, transferred bytes and repeated decoding.
- Eviction and reconstruction counts.
- Navigation memory trends.
- Cancellation cleanup and Worker restart outcomes.
- Peak concurrent recovery references and buffers, pending requests, progress and dialog listeners, retired Worker release, reused versus reacquired units, and holds across retry and refresh.
- Independent analytical equivalence.

Record unavailable measurements explicitly.

### Repeatable memory-growth verification

Use a frozen workload manifest containing source identities, method revisions, membership, fixture digest, selection, browser, device class and action sequence.

Capture cold execution separately. Warm legitimate bounded caches and wait for a settled state.

Execute at least 20 complete cycles for each applicable interaction family.

Include module opening, Finding Detail, analytical tabs, map switching, rapid A → B → A switching, player and round selection, timeline dragging, Utility bars and sequences, advanced-module expansion, Replay return, interrupted ingestion, Retry, eviction, Worker restoration, missing-data reload, dialog dismissal, progress teardown and deliberate re-entry after page refresh.

Measure consistent boundaries before opening, after preparation, after rendering, after closing and after repeated cycles.

Inspect live Workers, listeners, readers, controllers, retained buffers, caches and renderer objects.

Account for garbage collection variability and legitimate bounded caches. Require diagnosis of retained duplicate products, stale owners or continuing growth after fixed workload saturation.

Do not introduce an arbitrary memory-growth tolerance.

### Mandatory analytical equivalence set Q

Compare the optimized implementation against an independently calculated reference.

Require exact equality of applicable.
- Eligible populations and sample identities.
- Numerators and denominators.
- Distinct events, rounds, maps and series.
- Historical grouping and comparable populations.
- Cast-kill and evidence relationships.
- Counterexamples and exclusions.
- Supported zero values and unknown states.
- Ranking inputs, membership and deterministic ordering.
- Analytical method identities.
- Operator possession classifications.
- Utility baseline outcomes and separate alternative 2.0 outcomes.
- Sequence normalization invariance.

Exercise original, reverse and randomized order, batch sizes 1/3/5, interrupted submission, duplicate delivery, cancellation, Retry, cache restoration and eviction.

For example, aggregating 1/2 and 9/10 must produce 10/12, approximately 83.333%. Reject the incorrect 70% arithmetic mean.

Any unexplained analytical discrepancy fails the affected gate regardless of resource savings.

### Capacity failure and escalation

When the working target is exceeded, identify responsible products, measure their incremental cost, inspect duplication, evaluate compact retention and lazy reconstruction, reassess proposed allocations and repeat the measurement.

When the hard limit is exceeded.
1. Fail the affected capacity gate.
2. Preserve valid authorized work.
3. Prevent publication of incompatible results.
4. Pause optional background preparation.
5. Evict safely reconstructable inactive products.
6. Correct the responsible implementation.
7. Repeat independent analytical equivalence.
8. Repeat the affected capacity checkpoint.
9. Regress affected consumers.

Escalation requires measured retained and peak bytes, reproduction instructions, attempted optimizations, the remaining bottleneck, the smallest justified proposed adjustment, compatibility implications and rollback.

No automatic resource increase, sample removal, evidence loss or silent functionality reduction is permitted.

### Correctness under scale

AT-BUDGET and AT-TOP use five independent series with the same supported pattern in each. In each series place three different one-series candidates above it locally, and let those candidates have the same global opportunity population but no further successes. Give each series ten comparable opportunities. For the shared pattern use 4/10 in each. Give each of three local rivals 5/10 there and 0/10 in the other four. Hold I, R and Q equal. Locally F is 40 versus 50, with equal evidence. Globally F is 40 versus 10 and E is 50 versus 100/6. The shared candidate must win by 12⅔ score points before rounding. Both cached and incremental results must match the full independent population. Test page sizes 99, 100 and 101 events, ten versus eleven resident histories and retention at 7,340,032, 7,340,033, 8,388,608 and 8,388,609 bytes. Expect within target, investigation, investigation at hard maximum and mandatory failure respectively. Serialize request and response envelopes independently at the limit and one byte over.

### Operating safeguards

Preserve the backend 45-second checkpoint deadline, steps under 60 seconds, 15-second heartbeat, 150-second lease, three attempts, 90-second dispatch, two jobs globally and one per code. Keep memory below 1 GB with pressure control at 850 MiB. Preserve any stricter task envelope. Reserve calls, CPU, storage and bytes transactionally. Keep 4,320 of 14,400 Active CPU seconds reserved. For each workload floor nonnegative remaining authorized seconds after current use and holds divided by measured uncached mean CPU for that size. Apply stricter non-CPU limits. Unknown mean or allowance cannot establish capacity.

Use immutable policy and input digests, fenced leases, cancellation checks on both sides of slices, atomic checkpoint/output/counter/hold and terminal notification commits. Reject stale fence and duplicate replay. Reuse prior entitled results only. Count repeat decompression and bill once. Keep provider credentials backend-only and disable dependent features if unavailable. Do not change hosted configuration, synchronization permissions, signed route or transfer limits.

### Additional load by checkpoint

At CAP-01 include high-cardinality selections, grants, stale epochs, late foreground failure and interrupted recovery. In SP-01B and SP-01C repeat with actual progress, reload and replacement state under the same limits. At CAP-02 vary simultaneous rosters, inverse picking, snapped times and independent masked and unmasked panels. At CAP-03 include the entire merged candidate population and paged contrary evidence. At CAP-04 include overlapping radar nodes, OT and branched event navigation. At CAP-05 vary weapon switches and missing custody. At CAP-06 retain only visible advanced results and measure reconstruction. At CAP-07 exercise two independent method identities and invalidation. At CAP-08 stress high fan-out, layout, bar switching and hovered cell distributions. At CAP-09 combine these with 20-cycle recovery and the seven scales. For every CAP case include frozen inputs, before/after M, independent Q, veto and recovery from this section. All CAP runs are NOT_RUN.

## Engineering risk register

All sixteen risks remain open for this revision. Conditional risks depend on evidence availability. Retain prior authorized state and disable only the affected operation while recovering. Missing required evidence blocks acceptance of the related capability.

| Risk | Disposition | Trigger | Mitigation and retest | Remaining evidence | Requirement IDs | Tests | Gates |
| --- | --- | --- | --- | --- | --- | --- | --- |
| RISK-01 · Worker capacity | PLANNED | Overrun during replacement | Bound retention, page dictionaries, remeasure all affected products. Include recovery references, buffers and overlapping generations. | CAP-01 through CAP-09 | 645–653, 1114–1120, 1122 | AT-BUDGET, AT-FINAL | All CAP gates |
| RISK-02 · Aggregation correctness | PLANNED | Any Q difference | Compare identities and unrounded arithmetic independently before optimizing again. | Independent exact comparison at every applicable checkpoint | 645–653, 827, 1004–1011 | AT-BUDGET, AT-SCORE, AT-WINDOW | All producers |
| RISK-03 · Large cold acquisition | CONDITIONAL | Real 25/50 exceeds confirmed access | Use progressive acquisition and disclose remainder. Controlled scale tests never establish real access. | Actual authorized request and byte availability | 654–662 | AT-ACQUIRE | G3, G14 |
| RISK-04 · Wall-aware masks | CONDITIONAL | Leakage with a reliable mask or lost diffusion on artwork without one | Reject unreliable masks, retain normal diffusion on artwork and recheck holes and boundaries before claiming containment. | Qualified geometry and staged density evidence | 619, 752–764, 1061–1072 | AT-WALL, AT-HEAT, AT-GRID | G8A, G8B, G13 |
| RISK-05 · Historical projection | CONDITIONAL | Unknown floor, pins or bad residual | Use labeled fallback. Require independent historical controls to upgrade. Test automatic fallback with stale pins and no manual setup. | Independent historical anchors and compatible transformations | 728–743, 1155–1157, 1160 | AT-PROJECT, AT-AUTO-LAYERS | G8A, G8B, G13, G14 |
| RISK-06 · Operator evidence | CONDITIONAL | Ambiguous attribution | Keep unknowns and regress all evidence combinations. | Source coverage and possession qualification | 922–948 | AT-WEAPON, AT-TILES | G11A |
| RISK-07 · Operator similarity | PLANNED | Feature instability or insufficient coverage | Separate player and round tiers, withhold unqualified retrieval, require independent study. | Independent relevance and sensitivity study | 979–992 | AT-SIMILAR, AT-HISTORY | G11B |
| RISK-08 · Utility cache compatibility | PLANNED | Reader mismatch or stale links | Reconstruct from permitted evidence, cold-compare each version. | CAP-07 through CAP-09 and migration fixtures | 1004–1012 | AT-MIGRATE, AT-WINDOW | G12, G13, G14 |
| RISK-09 · Native Safari | CONDITIONAL | No native macOS evidence | Record BLOCKED for Safari specifically until genuine execution. | Genuine macOS Safari execution | 1110–1120 | AT-ACCESS, AT-FINAL | G14, release |
| RISK-10 · Restart budget continuity | PLANNED | Worker grants budget anew | Preserve logical workspace ledger, reconcile abandoned holds and replay interruptions. Check continuity across reload and repeated Retry. | Logical workspace reservation conservation | 654–662, 669–672, 1122, 1134–1135, 1141–1142 | AT-ACQUIRE, AT-RETRY, AT-GRID-RELOAD | G3, G4 |
| RISK-11 · Replay replacement | PLANNED | Late failure discards active game | Fence swap, preserve prior authorized identified render, test loss before and after commit. Withdraw any snapshot whose required evidence becomes invalid. | Late-failure injection and ownership recovery | 654–668, 1136–1139 | AT-ACQUIRE, AT-RACE, AT-GRID-LOSS | G3, G4 |
| RISK-12 · Route restoration | PLANNED | Saved state mounts Analysis early or Back loops | Resolve before mount, replace invalid entry once and test deliberate Replay links with competing restores. | First paint, history depth and resolved target | 663–664, 675, 677, 716, 1143–1148 | AT-REFRESH, AT-ROUTE-GUARD | G6, G7, G14 |
| RISK-13 · Access confusion | PLANNED | A cache miss prompts sign-in or silent renewal bypasses a denial | Separate permission and data checks, exercise expiry boundaries, logout, revocation and old UI absence. | Two-code denial and renewal traces, no sensitive values | 658, 671, 1123–1128, 1149–1151 | AT-ACCESS-RESTORE, AT-ACCESS-SEPARATION, AT-LEGACY-ACCESS-REMOVAL | G3, G5, G6, G14 |
| RISK-14 · Interrupted Analysis | PLANNED | Storage loss causes stale output, duplicate downloads or competing dialogs | Invalidate dependents, recover locally, merge loss signals and commit only the latest validated operation. | Fault sequence, state comparison and byte ledger | 657, 1133–1142 | AT-GRID-LOSS, AT-GRID-RELOAD | G3, G4, G5, G14 |
| RISK-15 · Misleading progress | PLANNED | Unknown total, timed-out stage or stale completion owns the bar | Use observed units, bounded recovery and independent progress owners. Delay old cancellation and success events. | Stage timeline and accessibility values | 673–675, 1129–1132, 1141–1142 | AT-GRID-PROGRESS, AT-START | G3, G5, G14 |
| RISK-16 · Spatial setup regression | PLANNED | Retired settings return or default layers hide evidence or move another camera | Inspect all modes and fallback layouts, compare native anchors, preserved actions, hits and independent cameras. | DOM, focus order and per-consumer snapshots | 712, 758, 1062, 1152–1160 | AT-CAMERA-REMOVAL, AT-AUTO-LAYERS | G7, G8A, G8B, G13, G14 |

## Acceptance test register

AT cases are parameterized tests. Each ID owns the exact assertions in its mapped matrix rows, the scenario below and its named fixture variants. Default preconditions are an authorized clean local workspace, frozen fixture versions, known active source, isolated user and operational dependencies through the phase entry gate. Add the specified missing or denied inputs for negatives. Exercise applicable interactions through the browser as well as reducers or producer tests. Recheck a warm restore and denied replay. For UI cases retain sanitized assertions, before/after captures, keyboard path, viewport, theme, focus and request deltas. For numerical cases retain ordered IDs, eligibility masks, exact inputs, independent expected versus actual outputs and discrepancies. For recovery retain intent timeline, commit state, rights, holds and resource traces. Keep all evidence in the appropriate private location with build, method, browser and timestamp. Never publish credentials or protected observations.

VR cases are registered individually in the screenshot section. Their test inputs and transitions extend the named AT case. Compare the stated visual outcome after normal, empty, partial and restored transitions. The CAP entries are recurring measurement gates, and OP, migration, numerical and geometry variants are cases within the named tests.

| Test ID | Requirement IDs | Phase | Preconditions, fixture and steps | Expected | Never accept | Evidence | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AT-BASE | 637–644, 1121 | SP-00 | Freeze branch, input hashes and a single authorized match. Replay a fixture through old and additive readers, then change scope, policy and grant separately. Trace cold and warm startup, direct entry, refresh, access checks, storage lifecycle and recovery before changes. | Record initial routes, visible states, existing prompts and Worker loss behavior. Same eligible fields and units before change. Deny stale reads, exports and returned links after each change. | Credential in a bundle, unreviewed dependency or claim of a completed SP gate. | UI and recovery | NOT_RUN |
| AT-BUDGET | 645–653, 1122 | SP-01A | On the seven workloads exercise cold, warm and split ingestion. Inject the Economy overflow and five-series rank failure, plus envelopes at 524288 and 524289 bytes. Measure peak recovery allocation and at least 20 settled cycles per applicable family. | At limit permit otherwise valid messages. Split oversized pages before transfer. Reproduce excess of 253035 bytes and correct the producer. Compare all counts with Q. No renewed quota, orphan, unbounded growth or added budget. | Publishing an over-limit result, averaging percentages or losing late candidates. | Numerical and resource traces | NOT_RUN |
| AT-ACQUIRE | 654–662 | SP-01B | Cold 11-series request with a constrained transfer budget. Cancel mid-page, restart, resume, corrupt replacement B at final validation while A is open. | Preserve holds and completed pages. Rebuild evicted history by pinned IDs. One full series and recoverable A. Show remaining work as pending or constrained. | Two full residents, renewed limits, stale lease commit or automatic change to B. | UI and recovery | NOT_RUN |
| AT-ACCESS-RESTORE | 1123–1125 | SP-01B | Start cold, then refresh warm with valid access. Navigate, switch modules, return to Selection, restart the Worker and restore a compatible session. Exercise supported silent renewal, real expiry, logout, invalid credentials and revocation. | Restore valid authentication and device access without confirmation. Recheck rights on use. Stop protected work on actual denial and honor cutoffs. | Repeated prompts, new artificial expiry, automatic sign-in after logout or reuse after revocation. | Sanitized permission transitions and prompt counts | NOT_RUN |
| AT-ACCESS-SEPARATION | 1126–1128 | SP-01B | Vary each state independently. Evict and expire a cache under valid access, fail network verification, lose the Worker, then present valid data to a denied or different user. Include no active workspace. | Hits reuse valid units. Purge at the earlier cutoff and recover required inputs under valid access. Unknown rights block use pending verification. Data loss alone never changes authorization. | Cross-code reads, stale cache, extended lifetime, assumed expiry or reconstructed workspace from cache. | State matrix, cutoff checks and request counts | NOT_RUN |
| AT-GRID-PROGRESS | 1129–1132 | SP-01B | Trace cold initialization, warm restoration and acquisition. Emit 2 of 5 verified units, an unknown total, a stalled stage, failure, Retry, cancellation and delayed old success. Exercise Start separately and during background work. | Immediate visible red top bar through commit. Show 40% for the measured stage and indeterminate status without a percentage for unknown work. Only current events settle it. Failure offers working recovery. Unrelated actions remain usable. | Fabricated motion toward completion, stuck indicator, stale cleanup, blocked navigation or loss of Start progress. | Timed frames, measured counters and accessibility tree | NOT_RUN |
| AT-GRID-RELOAD | 1133–1135, 1141–1142 | SP-01B, SP-01C | At G3 interrupt a filtered analysis at a known round and event with one invalid unit. Use both dialog actions on separate runs. At G4–G5 inject repeated Retry, another failure, cancellation, grant loss, A→B→A and old callbacks after success. | Reuse valid units and reload only the smallest repairable input. Resume once at the checked cursor with the intended game, module, filters, event and compatible view. Explicit exit or changed authority cancels resume. | Full page reload, duplicate billing, lost intent, forced restart, stale write or old dialog reopening. | Before/after state, unit requests, cursor, holds and attempt order | NOT_RUN |
| AT-RACE | 663–668 | SP-01C | Seed A with three games and B with an identically named map. Warm B, choose A, switch A→B→A, deliver old responses in reverse and restore with expired access to A. | Only latest A may render. Expired access blocks A and shows the permitted next step. B can warm independently. No tab loss. | A header over B results, fallback to first map or cache hit bypassing checks. | UI and recovery | NOT_RUN |
| AT-RETRY | 669–672 | SP-01C | On Team Intelligence with Fracture open fail Findings after partial preparation. Press Try again five times, fail once more, then succeed. Repeat with expired input permission and a Worker crash. | Exactly one new attempt per settled failure. Progress resumes at missing step, error reason persists on failure, rows replace the error in place on success. Permission expiry disables Retry until access is valid. | Dead button, whole workspace reload, duplicate charge or lost Replay. | UI and recovery | NOT_RUN |
| AT-START | 673–675 | SP-01C | Delay Start at 14%, disconnect the Worker, restore consent where required or cancel. Repeat with valid access and no consent prompt. Repeat on a one-series replay and several series in each browser. | Visible recovery or explicit cancellation with preserved selection. Successful resume opens intended Analysis once. | Indefinite spinner, bounce to Selection, mistaken progress after stale response. | UI and recovery | NOT_RUN |
| AT-GRID-LOSS | 1136–1140 | SP-01C | During Analysis separately remove a required cached unit, evict storage, invalidate local data, fail restoration, corrupt a record and lose the Worker. Repeat each with and without an intact recovery source. Combine repeated signals, network interruption and optional absent fields. | Withdraw affected output immediately. Recover from checked resources first. If required data remains missing, show one GRID Data Unavailable dialog with the specified text and actions. Optional gaps and a recovered Worker need no dialog. | Silent Selection redirect, stale or partial affected results, unrelated fallback, reauthorization for loss or overlapping dialogs. | Fault order, render trace, dialog count and focus | NOT_RUN |
| AT-MENU | 676–686 | SP-02 | Open the main menu, select an opponent with five available series, inspect initial rows, toggle one and clear. Open Focus with keyboard and cancel. Try a long name, unavailable row and unknown capability. | Direct destinations only. Inline history starts empty of checks. Start disabled until selection. Escape restores prior focus. | Green-box chevron, calendar row, modal backdrop, duplicate historical list or implicit selection. | UI and state | NOT_RUN |
| AT-SELECT | 687–697 | SP-02 | Search by participant and map, use each shortcut, clear and choose a subset. Switch to a second team with different provider and incomplete positions. Start and change tab during a slow read. | Run both orders, Recent 1/3/5/10, Custom edits and Done, optional absence, invalid or complete drafts, repeated edits, restoration and delayed responses. Only committed valid actions advance under 687–688. Checked rows and chips reflect exact draft. Each team retains its own subset. All six tabs remain. Only unsupported functions disable. | Mixed team evidence, fallback notebook, stale results or new extraction on focus change. | UI and state | NOT_RUN |
| AT-HEADER | 698–703 | SP-02 | Open center selector with NRG vs Sentinels and choose Corrode, then Icebox. Delay map pages, repeat twice and switch Cloud9 vs NRG Lotus with another Lotus warm. | Historical logos and names remain aligned. All four NRG maps are stable. Selected Cloud9 game is 10–13, with matching roster and map. | Clipped text, missing games, NRG vs Sentinels 13–4 under Cloud9 or dangling map number. | UI and state | NOT_RUN |
| AT-LINKS | 704–709 | SP-02 | In each of six named locations activate an evidence link by pointer and Enter, then Back. Repeat with stale and denied handles. | Typed app destination or bounded explanation inside shell. Clear visual gap before source and result. Return restores origin. | Raw JSON, endpoint document, internal identifier, cross-code read or accidental command. | UI and state | NOT_RUN |
| AT-REFRESH | 1143–1145 | SP-02 | Perform actual browser reloads on Selection, paused Replay, Detailed Analysis in each tab, Coach Briefing and other pages. Vary game, round, filters, cursor and pending work. Delay warm session and cache callbacks. | Selection is the first and final destination. Preserve valid access, reusable data and compatible preferences. Re-enter deliberately and verify cache reuse. | Any Analysis mount or flash, interstitial, unnecessary confirmation, automatic resume or complete re-download of valid data. | First-frame sequence, mount log, destination and transfer delta | NOT_RUN |
| AT-ROUTE-GUARD | 1146–1148 | SP-02 | Exercise direct URL, bookmark, new tab and invalid history restore for #analysis/replay and every other dependent route. Traverse Back and Forward. Then follow each of the six internal sources in 1148 to an event with a same-name map warm and return. | Replace invalid entries directly with Selection. Valid links open the exact match, game, round and event. Return restores compatible state. Missing bytes in a live workspace enter recovery. | Redirect loop, device review, select or restore prompt, empty shell, blank map, stale results or rejected valid link. | Route inventory, history and resolved identity trace | NOT_RUN |
| AT-LEGACY-ACCESS-REMOVAL | 1149–1151 | SP-02 | Refresh, restore cache, restart Worker, navigate and recover repeatedly. Contrast missing data, temporary network failure, genuine expiry and revocation. Inspect rendered states and exclusive component paths. | No retired message, banner, action, dialog, decoration or spacer. Valid access recovers silently. Show plain guidance only when access needs user action. Missing data uses its own recovery. | Technical details, orphaned focus target, CSS-only removal, lost unrelated Dismiss action or bypassed access check. | Source inspection, DOM, accessibility and layout captures | NOT_RUN |
| AT-MANUAL | 710–717 | SP-03 | Choose round one, a clustered highlight, a death and its response. Wait, resize, then switch rounds. Exercise exact gaps of 4999, 5000 and 5001 ms and simultaneous death. | Compare the original Timeline, test all transport and seek controls, round selection and mode separation. Fixed frame until deliberate playback or navigation. Eligible teammate kills of original killer at first two gaps count. Later or tied kills do not. New round clears old drawer. | Unrequested playback, orphaned highlight, stale drawer or lost manual inspection. | UI and state | NOT_RUN |
| AT-VIDEO | 718–727 | SP-03 | Use the left link, select a public final with five map entries, then one missing video, unavailable publisher index and blocked embed. Add and browse a highlight. Return. Open an eligible What-If, edit manual timing and exit without requesting interpretation. | Large centered player, recording and index states independent. Official fallback available where permitted. Original analysis remains stationary. Return to original event with historical inputs unchanged and zero generation calls. | Dead footer, invented chapter, match substitution or playback on navigation. | UI and state | NOT_RUN |
| AT-CAMERA-REMOVAL | 1152–1153 | SP-03, SP-04, SP-05, SP-13 | At G7 inspect all available views and settings, then each new consumer. Exercise loading, failure, fallback, responsive, restored and data-limited states. Use Zoom, Pan, Fit, Fullscreen, supported 2D/2.5D and contextual analytical controls. | No panel, heading, disclosure, nested configuration, separators or gap anywhere. Essential actions and evidence remain reachable. | Hidden or relocated copy, manual setup requirement, inaccessible action, broken inverse pick or lost mode controls. | Source, focus, layout, DOM and interaction evidence | NOT_RUN |
| AT-AUTO-LAYERS | 1154–1160 | SP-03, SP-04, SP-05, SP-13 | Enter paused Replay and isolated What-If at G7. Remove eligible projections successively at G8A. Enter Routes, Formation and both Heatmaps at G8B. Open Utility Cast Density at G13. Switch rapidly, restore and change filters. | Correct automatic camera, orientation, projection, confidence and eligible layers. Check gaps, snaps, supported hotspots and independent Utility picks. Same native evidence after direct actions. | Opt-in for applicable overlays, wrong layer, stale tooltip, unsupported inference, forced camera reset or mutation of Replay by Utility. | Layer and transform pins, visible anchors and per-mode state | NOT_RUN |
| AT-PROJECT | 728–743 | SP-04 | For each catalog map and historical key vary exact, nearby, estimated and missing assets. Remove the strongest candidate successively. Round-trip three anchors through Fit, pan, zoom, fullscreen, resize and tilt. Reopen after a better registration is pinned. | Choose first eligible level in order below. Recover automatically on new pins. Equivalent anchors within one CSS pixel. Record visible markers, routes and density separately. | Blank art despite usable observations, drift, substituted patch or certification by visual agreement. | UI and numerical | NOT_RUN |
| AT-MARK | 744–751 | SP-04 | Co-locate five players on each side, including two matching initials and one missing portrait and logo. Expand, switch and dismiss with pointer, touch and keyboard at both zoom extremes. Exercise roster color, trail gap and death state. | All ten remain reachable, with distinct teams and leader lines returning to exact points. One expansion and deterministic fallback. | Moved evidence, wrong logo, clipped labels or a hit bound to the previous camera. | UI and state | NOT_RUN |
| AT-WALL | 619, 752–754 | SP-04 | Use the containment probes for three density families on representative fixtures. Remove and restore the mask. Vary floor, patch and mask digest. Run on both camera planes. | Reliable masks prevent leakage. Without one, ordinary diffusion crosses the fixture divider on artwork. Raw XY stays direct. Same eligible source totals across cameras. | Leakage through a reliable mask, stale clipping, missing ordinary diffusion, edge clamping, fabricated heat samples or receiving SP-13 credit at G8A. | UI and numerical | NOT_RUN |
| AT-HEAT | 755–764 | SP-05 | Select Deaths, Both teams, Attack, Pre-plant. Change metric, grid, smoothing, interval and range. Select occupied, empty and obstructed positions. Run both AT-WALL diffusion paths on both consumers. | Recompute eligible counts. Nearest valid hotspot alone expands radially under 1162. All nine choices survive, with no coordinate table. Empty and unsupported differ. | Cached crop, fabricated evidence on a smoothed pixel, stale tooltip or permanent pin carpet. | UI and numerical | NOT_RUN |
| AT-ROUTE | 765–774 | SP-05 | Choose players A and B, add the opposite side, toggle A off then B. Restore A, restrict range and exact life. Supply gaps 3000/3001 ms, death, revival and a new round. | Two simultaneous colored routes, then none and a selection prompt. Eligible 3000 ms link only. Verify 1162 on route samples. Round change discards old geometry. | Cross-life line, hidden comparison drawer or automatic Show everyone. | UI and numerical | NOT_RUN |
| AT-FORM | 775–782 | SP-05 | At 15s A has one player. At 30s A has (0,0),(3,4) and B one. At 65s both have triangles. Drag, switch teams and narrow the range. | A alone snaps 15 to 30, shows distance 5 and a pair. Both snaps to 65 with separate outlines. No common tick disables comparison. Verify 1162 at the independent cursor. | Stitching players at 15 and 30, fabricated polygon or model call per drag. | UI and numerical | NOT_RUN |
| AT-TIME | 783–789 | SP-05 | Load 0:15, 0:30 and 1:05 with an invalid middle span. Move both ends to 0:30, try crossing, snap cursor at a tie, change filters and round using keys. | Test rapid mouse, touch and keyboard edits, equal handles, resize, zoom and both themes. Require centered handles, aligned fill and ticks, continuous filtered results, no stale replacement or map remount. Closed singleton range, earlier tie, cursor inside new domain or disabled. Fresh round has fresh full support. | Inverted range, selectable invalid time, UTC labels or a second player. | UI and state | NOT_RUN |
| AT-MAP-NODES | 1162 | SP-05 | Inspect both analytical views in Chromium, Firefox and WebKit. Capture idle, center, edge, corner, overlap, switching, camera, fullscreen, narrow, both themes and dismissal. Verify evidence, return, reduced motion and Settings attribution. | Independent connected branches from actual projection. Zero change in map, sidebar, legend, timeline, controls or scroll rectangles at fixed viewport. | Below-map details, missing lines, obscured anchors, clipping, stale identity or shifted layout. | Visual captures, geometry and navigation | NOT_RUN |
| AT-CLEAN | 790–804 | SP-05 | Reopen Spatial, inspect headings and focus order after filtering, empty state, theme change and Back. Open Limitations and an evidence link. | No retired panel, spacer or raw values. Quality limits and evidence remain accessible. | CSS-only hiding, inaccessible controls, broken mode or restored developer view. | UI and state | NOT_RUN |
| AT-TOP | 805–811 | SP-06 | Supply seven eligible patterns, duplicate composition facts, two unscored observations and a winning candidate outside each local top three. Reverse order and batch sizes. Toggle View all twice. | Global first three exactly match independent full order. Show less restores prefix. Two eligible yield two. Facts remain inspectable outside ranked results. | Local truncation, mechanical title, empty filler, repeated pattern or fabricated score. | UI and numerical | NOT_RUN |
| AT-DETAIL | 812–826 | SP-06 | Open by Enter, inspect evidence, navigate to Replay and back, open a related item, add twice to briefing and close. Deny one reference and repeat while offline. | One authorized briefing reference, same filters, scroll and focus. Contrary evidence remains. Stale links disabled. No expense merely from reading. | Self-related item, raw field dump, generic disclaimer, invented effect or repeated API calls. | UI and state | NOT_RUN |
| AT-SCORE | 827 | SP-06 | Enumerate 32 masks, run exact fractions below, then change focus and remove quantitative coverage. Test every example family and ties. | Eligibility exactly E and (F or I). Display 65, 59 and 18 in the three examples. Same opportunity IDs after focus change. | Weight redistribution, unsupported inference or sorting rounded labels. | Numerical and resource traces | NOT_RUN |
| AT-RADAR | 828–836 | SP-07 | Use S16 counts, add one historical-only factor, then remove historical coverage. Test 0, 1, 2, 3, 4, 5 and 6 supported axes, overlapping points and zero. | Four-axis S16 contour and center Assist node. Preserve supported axes and dash only bridges. No history gives one outline. Few points use alternative below. | Empty spokes, zero imputation, open fragments or unsupported fill. | UI and numerical | NOT_RUN |
| AT-RADIAL | 837–841 | SP-07 | Expand each of six factors for each series including overlapping zeroes. Switch node, resize, tap outside and repeat with reduced motion. | One compact fan, correct factor counts and series choice, inside bounds. Blank or Escape closes. | Wrong series, generic repeated branches, hidden label or OpenAI call. | UI and state | NOT_RUN |
| AT-STRIP | 842–855 | SP-08 | Open player, tap 8,1,4 then remove 4,8,1. Scroll to OT. Choose Overview, change player and map. Return from Replay with 1 and 8 active. | Independent cards in ascending order, last removal restores Overview. Revalidated return restores both. OT has distinct identity. | Summed multiselect, empty selection, stale player or inaccessible offscreen tile. | UI and state | NOT_RUN |
| AT-KDA | 856–866 | SP-08 | Use 19 kills, 3 deaths, 6 assists, one zero-death round and one incomplete round. Open player Findings from seven relevant and many unrelated items. | 8.33 for complete aggregate. Unknown ratio on zero deaths, confirmed 0K distinguished from unknown. Five unique player rows maximum. | Infinity, inferred zeros, death report, evidence column, count or Next. | UI and numerical | NOT_RUN |
| AT-OUTCOME | 867–874 | SP-09 | Switch team perspective on map with one unknown result and overtime. Select 8,1,4 then toggle off and change game. Compare Recent form with independent dated result list. | Green W and red L reverse on known outcomes, neutral unknown. Independent selected border. Overview restored with scoped totals. | Kills on outcome tiles, auto-merged detail, assumed OT side or unknown counted as loss. | UI and state | NOT_RUN |
| AT-BRANCH | 875–887 | SP-09 | Use two R1 events at tied ticks and R4 plant then defuse. Choose only R4, open a branch and Back. Remove one event time and supply seven qualifying patterns. | Only R4 branches in real order, precise Replay and restored filter. Unknown time marked separately. Up to five eligible rows. | Reordered events by type, filler observations, overlapping cards, raw table or stale links. | UI and numerical | NOT_RUN |
| AT-LINEUP | 888–897 | SP-09 | Permute five Agents across two compatible maps with 1/2 and 9/10 round wins. Add duplicate rows, reverse teams, partial lineup and one missing portrait. | One row, Maps 2, Round Wins 10/12 = 83.3%, 10 W and 2 L. Separate reversed roles. Missing image fallback retains identity. | 70% average, swapped opponents, inferred fifth Agent, duplicate table, pagination or tooltip IDs. | UI and numerical | NOT_RUN |
| AT-PROFILE | 898–921 | SP-10 | Load five players with holder counts 2,4,4,0,unknown. Choose the zero holder explicitly, switch scope and player, delay portraits, fail map and Findings. Repeat with four known players. | Stable tie by roster order then ID. Explicit user wins. Core and timeline survive dependency failures. No fake fifth. | Selection jump, missing all-weapon KDA, general economy panel or map blocking core. | UI and numerical | NOT_RUN |
| AT-TILES | 922–937 | SP-10 | Only R8 has custody. Explicitly select dim R1, change card scope, inspect R8 evidence, then OT. Follow Watch Replay and return. | R8 initial, R1 remains on explicit choice. Score summary invariant under tile clicks. Precise anchor and restoration including scroll. | Automatic R1 despite R8 evidence, altered aggregate or missing OP on 0K. | UI and state | NOT_RUN |
| AT-WEAPON | 938–948 | SP-10 | Run every OP fixture below in both card scopes, reversed order and after cold restoration. Inspect tags, count, timeline, attack attribution and breakdown. | Each field matches fixture and stays in its own map. Repeated possession counts once per round. | Counting purchases as custody, damage rows as shots or pistol kills as OP. | Numerical and resource traces | NOT_RUN |
| AT-TEND | 949–967 | SP-11 | Supply T5 example, post-pistol and overtime rounds, known and unknown endings, one isolated possession and multiple Agents. Expand Tendencies and Economy independently. | Side bars, stages, opening rates and cost series reflect known denominators. R3 and R4 held with break before R5 give run two. | Long-term claim from one round, default missing acquisition or inferred retention. | UI and numerical | NOT_RUN |
| AT-INSIGHT | 968–978 | SP-11 | Mix 445 unrelated records with one OP event, then six eligible insights and T8 example. Add one counter twice. Remove all OP evidence. Withhold recommendations on one-map evidence. Repeat with corroboration in a second independent series. | One eligible fact without a habit, then three with View More, unique counters and a single briefing entry. Hide empty insights. | General advice, duplicate text, filler from unrelated players or invented causal risk. | UI and state | NOT_RUN |
| AT-HISTORY | 979–985 | SP-11 | Compare T9 values. Change player, side, map and patch, include one future match and a cross-team alias. Inspect source rounds. | Deltas −13 pp, −2, +1, +8 pp, −300. Cohorts disjoint, small samples flagged and mismatches explained. | Mean of incompatible rates, comparison to self, concealed widening or treating unknown as zero. | UI and numerical | NOT_RUN |
| AT-SIMILAR | 986–992 | SP-11 | With OP only in R8 supply self, R1 without custody, prior same-team, later game, duplicate and external-team candidates. Toggle cross-team, then remove timing. | R8 default, only qualifying prior same-team results first. Cross-team separate on request. Coverage decreases or abstain. Replay returns to query. | R1 as default, self, future data, unqualified team mix or unsupported percentages. | UI and numerical | NOT_RUN |
| AT-PROGRESS | 993–999 | SP-11 | Throttle advanced requests and fail Economy, switch player with Insights pending, collapse and reopen, then Back. Check sticky score at phone and short desktop sizes. | Core stays interactive. One retry affects Economy only. Stable navigation and exact compatible return. | Avatar occlusion, stale cross-player data, extra whitespace or background loading of closed sections. | UI and recovery | NOT_RUN |
| AT-CARDS | 1000–1003 | SP-12 | Supply 384 casts, 227 pre and 33 post. Filter by each dimension then remove phase evidence. Vary cast and plant order at the same tick. | Three cards, 124 unknown retained in Total. Unresolved ties remain unknown. All counts change together. | Fourth card, hardcoded totals, stale filter count or phase guess. | UI and state | NOT_RUN |
| AT-WINDOW | 1004–1011 | SP-12 | Run cases A–K, exact endpoints and interruption probes below in both namespaces. Pool two populations of unequal size and repeat on restored inputs. | Production 3/9, 5/8 and 7/8. Proposal 4/10, 6/9 and 8/9. One shared kill can support two eligible casts. | Premature success in production, 70% from 1/2 and 9/10, equal-tick hit or mixed versions. | Numerical and resource traces | NOT_RUN |
| AT-MIGRATE | 1012 | SP-12 | Run the thirteen migration probes below with baseline and proposed outputs and interrupted replacement. Compare pre- and post-restore digests and ledger. | Only compatible versions reused. No partial publish, renewed access, repeated billing or merged percentage. | Trusting namespace alone, destructive migration or unauthorized 2.0 default. | Numerical and resource traces | NOT_RUN |
| AT-BARS | 1013–1033 | SP-13 | Activate 3s→5s→10s→10s with pointer and keys. Hover each example. Repeat with 0/8, zero eligible and missing feed, filters changed and resize. | Correct fraction, wording, active state and tree in one stable region. Last click returns to sequences. Zero differs from unknown. | Duplicate details, forced scroll, modal, Replay jump or stale window. | UI and numerical | NOT_RUN |
| AT-TREE | 1034–1049 | SP-13 | Display 86 normalized sequences, switch to last by drag, click and arrows, filter to one then zero. Show branching and shared target, timed example and a missing label. | One tree, valid index and announced round. Same-event node once, correct arrow labels and stable viewport. Empty slider disabled. | Autoplay, duplicated node, link through a card or invented event. | UI and numerical | NOT_RUN |
| AT-MERGE | 1050–1060 | SP-13 | Run six-sequence fixture and every adversarial case below, original, reversed, randomized and twice-normalized. | Identical ordered nodes, edge sets, delays, counts and provenance. Rate counters byte-equivalent before and after. | Chain flood, cross-boundary merge, metadata overwrite or collapsed independent smoke. | Numerical and resource traces | NOT_RUN |
| AT-GRID | 1061–1072 | SP-13 | Use native positions −501, −500, −1, 0, 499 and 500 on each axis. Include shared cells, wall split and missing XY. Change map, ability, player, camera, tilt and Fit. | Centers −750, −250, −250, 250, 250, 750. Independent Replay unchanged. Unlocated casts remain in General. Apply both AT-WALL paths and preserve Raw XY restrictions. | Truncation toward zero, rainbow, assumed landing or moved Replay. | UI and numerical | NOT_RUN |
| AT-TIP | 1073–1083 | SP-13 | Hover and tap a hotspot with P725–735 data, including unknown phase. Pan to edge, switch to single ability and change team. Remove all usable coordinates. | 12 = 8+3+1 = 6+3+2+1. Tooltip follows cell then invalidates. No coordinate list when empty. | Prior filter data, invented winner, technical fields or offscreen tooltip. | UI and numerical | NOT_RUN |
| AT-ABSENT | 1084–1093 | SP-13 | Inspect DOM, accessibility tree, focus order and spacing after reload and deliberate re-entry, bar, node, hotspot, filters, ability, map and player changes, empty recovery, cache restoration and Back. | Both banners, XY lists, history table and reopening affordances absent in every state. Evidence links and recomputed totals still resolve. | Recreated history, hidden focus target, blank spacer, lost data or duplicate action. | UI and recovery | NOT_RUN |
| AT-UTILITY | 1094–1109 | SP-13 | Mix 582 results with repeated casts and an eligible late candidate. Select a player, ability and side yielding two, then none. Inspect page order and global prefix. | At most five truly related rows. Two then empty, global controls intact. Utility media opens in recording view. | Pagination, totals, unrelated fifth, changed weights or missing Video & Highlights. | UI and numerical | NOT_RUN |
| AT-ACCESS | 1110–1113 | SP-14 | For every matrix journey exercise keyboard, pointer, touch, light, dark, system, reduced motion and 200% zoom. Force partial, failed, empty and denied states. | No clipped controls, invisible focus, obscured avatars, fake rows or theme-driven work. All evidence actions reachable. | Raw implementation text, duplicate controls, blocked core due to optional module or unintended navigation. | UI and state | NOT_RUN |
| AT-FINAL | 1114–1120, 1161 | SP-14 | Run the browser matrix, all AM transitions and local verification sequence for one and several matches. Interrupt one workflow, restore, inspect artifacts and compare Q. | Versioned evidence, before/after sequence counts, exact denominators and map status by case. Missing evidence remains open. | Simulated browser reported as native, missing production build, unauthorized publication or test credit from a plan. | UI and recovery | NOT_RUN |

## Browser validation and integrated journeys

Apply at each UI-owning phase, then repeat across the complete product at SP-14. Desktop coverage includes 1920×1080, 1440×900, 1366×768 and 1280×720 CSS pixels. Also cover 1024×768, 768×1024, 390×844 and 360×800, orientation changes, zoom to 200%, touch and reduced motion. Record exact engine, build, browser, OS, input, hardware, emulation, grants and configuration. Label mocked sources independently from real browser execution. Run every screenshot case across the three required engines with at least one wide and one narrow capture per changed surface. Distribute other viewport variants across each engine. Do not mistake a fixture or emulation for live, hosted or native-device evidence.

Run all relevant amendment cases in **each** of Chromium, Firefox and WebKit at the owning phase and repeat all ten in each engine at SP-14. Engine emphasis below is additional. Cover cold and warm startup, real refresh, absent context, valid access restoration, storage eviction, Worker restart, network interruption, repeated Retry and rapid navigation. Record the first visible page and any transient mount, history changes, focus, requests, actual progress units, dialog count, ownership and resumed target. Preserve separate genuine Safari validation and list any blocked native runs.

| Engine or target | Viewport emphasis | AT-FINAL journey and targeted checks | Evidence and status |
| --- | --- | --- | --- |
| Chromium including installed Edge | All four desktops, 360 and 1024 widths | Full deliberate selection, mixed samples, cold/warm Worker restart, late responses, media return and fullscreen alignment. All VR cases. | Engine trace, lifecycle and visual diff · NOT_RUN |
| Firefox | 1440, 1366, 1280, 768 and 390 widths | Reproduce repeated Findings Retry and 14% stall, arrow/Tab ranges, overlapping radar, evidence returns, dense SVG, scrolling and themes. All VR cases. | Console, request count, focus and visual diff · NOT_RUN |
| WebKit | 1920, 1440, 1280, 1024, 768 and 360 widths | Touch emulation, sticky header, pan, Fit, hover replacement, OT strip, bar toggling, media and cache denial. All VR cases. | Explicit engine and emulation record · NOT_RUN |
| Genuine Safari on macOS | Native desktop and narrow resizing | Repeat collisions, keyboard, overlay alignment, encrypted restore, video failure, return and cancellation. WebKit alone cannot clear this gate. | BLOCKED on Windows pending genuine target |
| Real phone and lower-power device where available | Portrait and landscape | Finger selection, long presses, flowchart overflow and responsive control sizes. Label simulations separately. | Device and power log · NOT_RUN |

### Visual and performance acceptance

Use shared typography and spacing tokens. Keep primary headings stronger than field headings, align baselines, allow long names and translated source names without truncating identity. Reserve a 320 px right rail at 1440 px where space permits. Keep it in flow when pinning obscures controls. At short laptop heights compact the scoreboard and wrap dense groups. On tablet and phone stack rail below map, preserve control order and permit horizontal scroll inside strips. No page-level overflow, collision with the score, blocked dialog close, invisible tab, empty legacy panel or accidental seek on resize. Use accessible text or shape in addition to color, 4.5:1 ordinary text contrast and 3:1 large text and essential control contrast. Keep visible keyboard focus. Respect system, saved light and dark settings before first paint. A theme change writes only the allowed preference, with zero downloads, reruns, jobs or charges.

Measure cold and warm separately, recording sample count, hardware, power and methodology. Target 60 FPS standard with median ≥58 and p95 frame interval ≤20 ms. Lower-power target 30 FPS with median ≥29 and p95 ≤40 ms. Reduce decorative work first. Local visible response p95 ≤100 ms, including first feedback on cold operations. Cached seek to coherent map, rail and timeline p95 ≤200 ms. No stale frame. Set uncached p95 budget using authorized baseline evidence before accepting a workload. Track hit rates, reconstructed and downloaded bytes, listeners, readers and heap growth with M. No new arbitrary tolerance.

### Browser evidence contract

Run each owner AT case first in its named phase with available prerequisites. Shared VR cases such as S16 and S21 accumulate assertions as the contributing phases land. For a pre-feature dependency use a version-matched fixture or the existing consumer and isolate any later integration work explicitly. Capture reduced-motion and normal rendering, settled layout bounds, DOM and accessible names, selected state, response-order trace and decoded source identities privately. Compare element bounds and visual crops under the same viewport, theme and scale. Mask only nondeterministic external player pixels. Never mask the regression target. A discrepancy in evidence or focus fails even if the screenshot matches.

### AT-FINAL integrated runs

1. From an empty draft try Start, choose the S28 game, start with two other series available, change to a slow game and back. Delay source and cache responses independently. Expect one checked identity throughout each commit, no wrong map, a usable Retry and preserved selection.
2. Select a route, restrict its life and time, switch to Formation then Heatmap and inspect a cell. Open Findings, encounter supporting and contrary evidence, visit a precise Replay, open a video without index and return. Expect the original paused frame, support and scope. Add one fact to briefing. Verify authorization on every step.
3. Compare an OT player and lineup, branch from Match Overview, inspect the mixed-weapon round and switch to historical OP evidence. Repeat with a single sparse series. No false habits, duplicate population or altered cumulative scores.
4. From Utility change ability, toggle all bars, compare eligible cast IDs against association roots and raw evidence, re-normalize twice, select a hotspot and change map. Capture pre/post graph totals, metric equality, replay state and absence of retired UI after reload to Selection and deliberate re-entry.
5. Repeat with authorization withdrawn, stale link, partial assets, interrupted Worker, quota exhaustion and mixed caches. Verify checked rollback and isolation under two codes. Run CAP-09. Block the affected claim on any unexplained discrepancy.
6. Reload from a paused Replay with a valid warm cache. Verify Selection on the first frame and no redundant acquisition. Try a bookmarked Analysis route in a new tab, then deliberately open the exact event from each authorized origin. Confirm Back and Return with delayed competing routes.
7. During filtered Analysis evict a required partition, interrupt the Worker and delay obsolete success and failure events. Compare automatic reconstruction with a missing local source. Exercise Reload, a failed retry and successful resume, then repeat with explicit Return to Selection and with revocation. Verify route, dialog, bar and access state independently.
8. Enter each spatial mode without setup, downgrade projection eligibility and restore it. Check markers, routes, simultaneous frames, both heat fields, isolated What-If and Utility picks. Compare masked containment and normal unmasked diffusion across all three density families. Compare native evidence and Replay state before and after. Check for both retired interfaces at every transition.

### Implementation verification commands

These are future commands, scoped to authorized work. Check ports, SDK record and target first. Use the established D: Python 3.12.8 environment and installed frontend dependencies. Run pytest and browser work sequentially. Never run archived checkpoint scripts against revised planning files. Native Safari requires a separate genuine target. Configure the browser harness for each required engine and record effective projects before relying on its results.

~~~powershell
& 'D:\envs\env\Scripts\python.exe' -B -m scripts.validate
& 'D:\envs\env\Scripts\python.exe' -B -m pytest -q tests/test_spatial_support.py tests/test_replay.py tests/test_production_auth.py
Push-Location frontend
try {
    .\node_modules\.bin\tsc.cmd --noEmit
    .\node_modules\.bin\vitest.cmd run src/echocore/findings/reference.test.ts src/echocore/intelligence/model.test.ts src/echocore/spatial.test.ts src/echocore/replay.test.ts src/scouting.test.ts
    npm.cmd test
    npm.cmd run build
    .\node_modules\.bin\playwright.cmd test --list
    npm.cmd run e2e
} finally {
    Pop-Location
}
~~~

Check each exit code separately. Include affected producer and consumer cases plus new browser fixtures. Use frontend/e2e/findings33.spec.ts, preparation33.spec.ts, acceptance33.spec.ts, density.spec.ts and the current spatial and intelligence checks as starting suites. No existing command alone proves coverage of the restored cases. Keep evidence for attempted failures, changed fixtures and independent dated real-data runs distinct from controlled inputs. Do not initiate provider requests or remote release checks without matching access and authorization.

## Definition of Done and recovery

For each phase require a versioned manifest and source pins, changed files, preconditions, expected and observed behavior, application build, environment, schema, policy, test evidence and independent review of calculations. Mark Unit Test, Integration Test, E2E Test, Real-data Validation, Model Validation and Coach Evaluation separately as PASS, FAIL, BLOCKED, NOT_RUN or justified NOT_APPLICABLE. Check prior regression, scope leakage, stale restoration, permission expiry, privacy, source maps, compiled artifacts, errors, evidence navigation and revoked exports. Reject unsupported analytics even if the presentation passes.

For SP-14 additionally require all applicable owner gates, M/Q, all browser results, before/after sequence counts, population reconciliation, map coverage and projection qualification by consumer, response and memory distributions, limitations and signed release holds. Unavailable evidence stays visible and vetoes the associated claim. Do not imply coaching benefit, study completion or production readiness. An application implementation turn records start and stop, prior attempts, owner decisions, risks, rollback evidence and the next executable task in the appropriate implementation ledger. This document changes no completion ledger.

Protect the previous build, drain or checkpoint jobs, preserve authorized user work and recover compatible readers, schema, registry, role policies and ledger together. Use exclusive source-only allowlists, SHA-256 and CRC checks and byte comparison after isolated restore. Keep private data and configuration out of source recovery. Restore authorized results only after grant and expiry checks. Retest affected consumers, access isolation and appearance. Only the owner controls publication. An independent judge-access and owner review hold survives local completion.

## Source reconciliation and cell trace

The module tables are the requirements register. This reverse index accounts for the source units, including text outside those tables. Locate any F paragraph with the conversion table. For a body range, add its offset to P. For a table use F and the cell column below. For example P623 is F789 and P788 is F954. A soft break does not create another paragraph. Each table cell contains one paragraph. Image-only paragraphs count even when no text accompanies the drawing.

| Body | Reading order | Offset | Next table |
| --- | --- | --- | --- |
| P1–341 | F1–341 | 0 | T1 · F342–359 |
| P342–366 | F360–384 | 18 | T2 · F385–402 |
| P367–417 | F403–453 | 36 | T3 · F454–465 |
| P418–443 | F466–491 | 48 | T4 · F492–505 |
| P444–473 | F506–535 | 62 | T5 · F536–553 |
| P474–484 | F554–564 | 80 | T6 · F565–576 |
| P485–495 | F577–587 | 92 | T7 · F588–603 |
| P496–542 | F604–650 | 108 | T8 · F651–664 |
| P543–563 | F665–685 | 122 | T9 · F686–709 |
| P564–585 | F710–731 | 146 | T10 · F732–751 |
| P586–798 | F752–964 | 166 | End of body |

| Paragraphs or class | Disposition |
| --- | --- |
| P 3, 5, 7, 9, 11, 13, 17, 19–20, 23–24, 28, 31–35, 40–42, 45–46, 49, 52, 54, 56–57, 128, 251, 281–285, 287–288, 293–294, 296, 298, 302, 307, 534, 555, 589, 604, 757, 798 | Empty separators or terminal paragraph. No assertion. |
| P 2, 6, 10, 14, 18, 22, 27, 30, 36–38, 43, 47, 50, 286, 290–292, 295, 297, 299–301, 304–305, 308 | Drawings resolved individually through S01–S29. Captions in the same paragraph apply to their image. |
| P 80–81, 89, 99, 108, 129, 136–137, 194, 234, 242, 252, 425, 450, 452, 462 | Section, subsection or list headings. Introduce Spatial, profile, overview, lineup, projection and OP groupings. |
| P451 | Explanatory confirmation introducing repeated OP design. P453–461 cross-map to the original fields and actions. |
| P360–365, 412–417, 473, 505–511, 537–539, 543–548, 563, 575, 586 | Tile sketch, attribution, illustrative numbers and reported defects. Use the linked OP cases. No independent match evidence. |
| P60, 66, 68–73, 110, 113, 119–123, 140, 163, 217, 226, 243 | Examples constrain wording, removal or presentation. Preserve measurement semantics, never fixed production values. |
| P607–609, 616–620, 636, 644–647, 649–650, 660, 667–668, 673–679, 691–699, 704, 725–735, 746, 753 | Utility examples and explicit negative examples map to the relevant calculation, graph, tooltip or removal case. |
| P453–461, 767–794 | Reaffirmed features and shared implementation requirements. Reuse the same component and rule where repeated. |
| All other P paragraphs | Follow explicit P references in the matrix. Headings, lead-ins and purpose sentences inside a grouped range describe the neighboring requirement. Examples and repetitions do not each become a new requirement. |

### Table cells in document order

English rendering of all source cells, including headers. Each row lists columns C1 onward in order. Cell F index = first listed F plus column number minus one. T1 C2 translates the source name. T3 is a required attribution oracle. T5, T9 and T10 are illustrative values and layouts. Their rows illustrate independent summaries. Do not synthesize a single underlying series across examples. T5's 33.3% and 66.7% are consistent with 1/3 and 6/9 for fully known results. T9 uses percentage points for rates. T10's 86% illustrates formatting only.

| Row | Reading order | Source content by column in English | Requirement IDs | Cases |
| --- | --- | --- | --- | --- |
| T1.1 | F342–344 | C1 English name · C2 Meaning · C3 Specification | 903 | AT-PROFILE |
| T1.2 | F345–347 | C1 K / D / A · C2 Kills / deaths / assists · C3 Largest type | 903, 944 | AT-PROFILE, AT-WEAPON |
| T1.3 | F348–350 | C1 OP Kills · C2 Operator eliminations · C3 Credited to Operator | 903, 945 | AT-PROFILE, AT-WEAPON |
| T1.4 | F351–353 | C1 OP First Blood · C2 Operator opening kill · C3 Round opener with Operator | 903, 946 | AT-PROFILE, AT-WEAPON |
| T1.5 | F354–356 | C1 OP Damage · C2 Operator damage · C3 Cumulative attributable damage | 903, 947 | AT-PROFILE, AT-WEAPON |
| T1.6 | F357–359 | C1 OP Rounds · C2 Possession rounds · C3 Rounds with explicit custody | 903, 948 | AT-PROFILE, AT-WEAPON |
| T2.1 | F385–386 | C1 Appearance · C2 Meaning | 922 | AT-TILES |
| T2.2 | F387–388 | C1 Green win region · C2 Player's team won | 922 | AT-TILES |
| T2.3 | F389–390 | C1 Red loss region · C2 Player's team lost | 922 | AT-TILES |
| T2.4 | F391–392 | C1 Gold OP · C2 Confirmed holding this round | 922 | AT-TILES |
| T2.5 | F393–394 | C1 0K · C2 No kills | 922 | AT-TILES |
| T2.6 | F395–396 | C1 1K–5K etc. · C2 Actual individual kill count | 922 | AT-TILES |
| T2.7 | F397–398 | C1 Bold outer border · C2 Selected round | 922 | AT-TILES |
| T2.8 | F399–400 | C1 Faded tile · C2 Other rounds in possession mode | 922 | AT-TILES |
| T2.9 | F401–402 | C1 — · C2 Missing or unconfirmed | 922 | AT-TILES |
| T3.1 | F454–455 | C1 Metric · C2 Correct result | 938 | AT-WEAPON |
| T3.2 | F456–457 | C1 Round Kills · C2 3K | 938 | AT-WEAPON |
| T3.3 | F458–459 | C1 OP marker · C2 Shown | 938 | AT-WEAPON |
| T3.4 | F460–461 | C1 OP Kills · C2 1 | 938 | AT-WEAPON |
| T3.5 | F462–463 | C1 Deaths · C2 1 | 938 | AT-WEAPON |
| T3.6 | F464–465 | C1 OP Rounds · C2 1 | 938 | AT-WEAPON |
| T4.1 | F492–493 | C1 Filter · C2 Available choices | 906 | AT-PROFILE |
| T4.2 | F494–495 | C1 Team · C2 Both participating teams | 906 | AT-PROFILE |
| T4.3 | F496–497 | C1 Match · C2 Selected historical match | 906 | AT-PROFILE |
| T4.4 | F498–499 | C1 Map · C2 Map name, opponent, score | 906 | AT-PROFILE |
| T4.5 | F500–501 | C1 Side · C2 Both sides / Attack / Defense | 906 | AT-PROFILE |
| T4.6 | F502–503 | C1 Player · C2 Select by portrait | 906 | AT-PROFILE |
| T4.7 | F504–505 | C1 Analysis Scope · C2 Current Map / Selected Matches / Historical | 906 | AT-PROFILE |
| T5.1 | F536–538 | C1 Metric · C2 Attack · C3 Defense | 949 | AT-TEND |
| T5.2 | F539–541 | C1 Possession rounds · C2 3 · C3 9 | 949 | AT-TEND |
| T5.3 | F542–544 | C1 Operator kills · C2 4 · C3 13 | 949 | AT-TEND |
| T5.4 | F545–547 | C1 Operator first kills · C2 1 · C3 5 | 949 | AT-TEND |
| T5.5 | F548–550 | C1 Operator damage · C2 600 · C3 1950 | 949 | AT-TEND |
| T5.6 | F551–553 | C1 Possession-round win rate · C2 33.3% · C3 66.7% | 949 | AT-TEND |
| T6.1 | F565–566 | C1 Metric · C2 Meaning | 951 | AT-TEND |
| T6.2 | F567–568 | C1 Opening Kills · C2 Opening kills with Operator | 958 | AT-TEND |
| T6.3 | F569–570 | C1 Opening Deaths · C2 First deaths in possession rounds | 959 | AT-TEND |
| T6.4 | F571–572 | C1 Opening Duel Success · C2 Confirmed opening duel success rate | 960 | AT-TEND |
| T6.5 | F573–574 | C1 First Blood Conversion · C2 Round win rate after OP opener | 961 | AT-TEND |
| T6.6 | F575–576 | C1 First Death Recovery · C2 Team win rate after holder dies first | 962 | AT-TEND |
| T7.1 | F588–589 | C1 Metric · C2 Function | 954 | AT-TEND |
| T7.2 | F590–591 | C1 First OP Round · C2 First observed possession round | 963 | AT-TEND |
| T7.3 | F592–593 | C1 OP Round Loadout · C2 Equipment value in possession rounds | 964 | AT-TEND |
| T7.4 | F594–595 | C1 Team Loadout · C2 Entire team's equipment value that round | 964 | AT-TEND |
| T7.5 | F596–597 | C1 OP Round Win Rate · C2 Win rate with custody | 965 | AT-TEND |
| T7.6 | F598–599 | C1 Non-OP Round Win Rate · C2 Win rate with verified absence | 965 | AT-TEND |
| T7.7 | F600–601 | C1 Retained Operator · C2 Supported cross-round retention | 966 | AT-TEND |
| T7.8 | F602–603 | C1 Recovered Operator · C2 Supported pickup | 967 | AT-TEND |
| T8.1 | F651–652 | C1 Content · C2 Function | 972 | AT-INSIGHT |
| T8.2 | F653–654 | C1 Observed Pattern · C2 Opponent tendency | 972 | AT-INSIGHT |
| T8.3 | F655–656 | C1 Supporting Evidence · C2 Observations backing the conclusion | 972 | AT-INSIGHT |
| T8.4 | F657–658 | C1 Potential Risk · C2 Possible tactical exposure | 972 | AT-INSIGHT |
| T8.5 | F659–660 | C1 Suggested Counter · C2 Suggested response | 972 | AT-INSIGHT |
| T8.6 | F661–662 | C1 Related Rounds · C2 Corresponding matches and rounds | 972 | AT-INSIGHT |
| T8.7 | F663–664 | C1 Add to Briefing · C2 Include in preparation report | 972 | AT-INSIGHT |
| T9.1 | F686–689 | C1 Metric · C2 Current match · C3 Historical average · C4 Change | 980 | AT-HISTORY |
| T9.2 | F690–693 | C1 Possession-round share · C2 25% · C3 38% · C4 ↓13 percentage points | 980 | AT-HISTORY |
| T9.3 | F694–697 | C1 OP kills · C2 5 · C3 7 · C4 ↓2 | 980 | AT-HISTORY |
| T9.4 | F698–701 | C1 OP first kills · C2 3 · C3 2 · C4 ↑1 | 980 | AT-HISTORY |
| T9.5 | F702–705 | C1 Possession-round win rate · C2 60% · C3 52% · C4 ↑8 percentage points | 980 | AT-HISTORY |
| T9.6 | F706–709 | C1 OP damage · C2 750 · C3 1050 · C4 ↓300 | 980 | AT-HISTORY |
| T10.1 | F732–733 | C1 Field · C2 Example | 988 | AT-SIMILAR |
| T10.2 | F734–735 | C1 Match · C2 Sentinels vs Cloud9 | 988 | AT-SIMILAR |
| T10.3 | F736–737 | C1 Map · C2 Lotus | 988 | AT-SIMILAR |
| T10.4 | F738–739 | C1 Round · C2 R8 | 988 | AT-SIMILAR |
| T10.5 | F740–741 | C1 Side · C2 Defense | 988 | AT-SIMILAR |
| T10.6 | F742–743 | C1 Player · C2 Zellsis | 988 | AT-SIMILAR |
| T10.7 | F744–745 | C1 OP Kills · C2 2 | 988 | AT-SIMILAR |
| T10.8 | F746–747 | C1 Round Result · C2 Win | 988 | AT-SIMILAR |
| T10.9 | F748–749 | C1 Similarity · C2 86% | 988 | AT-SIMILAR |
| T10.10 | F750–751 | C1 Action · C2 Watch Replay | 988 | AT-SIMILAR |

## Independent coverage audit

Review unit = one independently testable behavior, guard, result or compatibility obligation. A display field set with one render decision can share a row. Separate cases exercise each field. Count each row once under its primary module. Scope includes AM, U and E additions as well as D. Screenshots also map to owning feature rows beyond the dedicated defect group. The acceptance column reports requirements mapped / requirements identified and the distinct AT case count, never passing tests. Resolved counts are distinct C decisions attached to primary rules, shared across modules. Count distinct tests and decisions once in the total even when several modules use them. D1 concerns future change only. Verified supersessions refer to the historical claim in E. The counts exclude unrecovered historical slots, illustrative fixtures and headings.

| Primary module | Atomic | Fully specified | Partial | Missing | Verified supersessions | Resolved | Pending | Test mapping |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 01 · Dashboard | 31 | 31 | 0 | 0 | 0 | 4 D, G, S, T | 0 | 31/31 · 5 AT |
| 02 · Map players, avatars and logos | 8 | 8 | 0 | 0 | 0 | 0  | 0 | 8/8 · 1 AT |
| 03 · Retry and loading recovery | 14 | 14 | 0 | 0 | 0 | 3 S, T, U | 0 | 14/14 · 4 AT |
| 04 · Containment infrastructure / Standard and Death Heatmaps | 16 | 16 | 0 | 0 | 0 | 4 E, H, R, W | 0 | 16/16 · 4 AT |
| 05 · Radar Chart | 14 | 14 | 0 | 0 | 0 | 1 C | 0 | 14/14 · 2 AT |
| 06 · Replay and YouTube | 21 | 21 | 0 | 0 | 0 | 4 A, B, S, W | 0 | 21/21 · 4 AT |
| 07 · Series loading priority | 6 | 6 | 0 | 0 | 0 | 1 D | 0 | 6/6 · 1 AT |
| 08 · Key Tactical Findings | 23 | 23 | 0 | 0 | 0 | 3 I, M, Q | 0 | 23/23 · 3 AT |
| 09 · Historical Routes | 11 | 11 | 0 | 0 | 0 | 1 W | 0 | 11/11 · 2 AT |
| 10 · Formation | 9 | 9 | 0 | 0 | 0 | 2 Q, W | 0 | 9/9 · 2 AT |
| 11 · Timeline and Highlights | 22 | 22 | 0 | 0 | 0 | 2 B, L | 0 | 22/22 · 2 AT |
| 12 · Team Intelligence and Player Profile | 25 | 25 | 0 | 0 | 0 | 1 I | 0 | 25/25 · 2 AT |
| 13 · Match Overview | 21 | 21 | 0 | 0 | 0 | 1 I | 0 | 21/21 · 2 AT |
| 14 · Agent Composition | 10 | 10 | 0 | 0 | 0 | 1 I | 0 | 10/10 · 1 AT |
| 15 · Projection and historical compatibility | 18 | 18 | 0 | 0 | 0 | 3 E, L, W | 0 | 18/18 · 2 AT |
| 16 · Screenshot defects and safe navigation | 12 | 12 | 0 | 0 | 0 | 0  | 0 | 12/12 · 2 AT |
| 17 · Operator core | 51 | 51 | 0 | 0 | 0 | 3 J, K, P | 0 | 51/51 · 3 AT |
| 18 · Advanced Operator | 51 | 51 | 0 | 0 | 0 | 3 I, J, K | 0 | 51/51 · 5 AT |
| 19 · Utility statistics | 13 | 13 | 0 | 0 | 0 | 1 F | 1 | 13/13 · 3 AT |
| 20 · Team Kill Overview | 21 | 21 | 0 | 0 | 0 | 0  | 0 | 21/21 · 1 AT |
| 21 · Interactive Sequence Tree | 16 | 16 | 0 | 0 | 0 | 0  | 0 | 16/16 · 1 AT |
| 22 · Sequence deduplication | 11 | 11 | 0 | 0 | 0 | 0  | 0 | 11/11 · 1 AT |
| 23 · Cast Density | 24 | 24 | 0 | 0 | 0 | 3 E, L, W | 0 | 24/24 · 3 AT |
| 24 · Utility removals | 10 | 10 | 0 | 0 | 0 | 0  | 0 | 10/10 · 1 AT |
| 25 · Utility Linked Findings and layout | 16 | 16 | 0 | 0 | 0 | 3 A, I, M | 0 | 16/16 · 1 AT |
| 26 · Integrated design and release evidence | 12 | 12 | 0 | 0 | 0 | 2 N, O | 0 | 12/12 · 2 AT |
| 27 · Engineering foundations / Worker capacity / Acquisition and replacement | 41 | 41 | 0 | 0 | 0 | 3 T, U, V | 0 | 41/41 · 7 AT |
| Total, distinct decisions | 527 | 527 | 0 | 0 | 0 | 23 | 1 | 527/527 · 61 AT + 29 VR |

### Amendment trace and independent checks

The amendment adds 41 rows to the 485 in Revision 3.5.0. These ranges partition the new rows by owner. The primary register retains the original source and test for each revised row. C-S and C-W supplement earlier decisions where indicated. No change to REQ-VISION-48-737.

| Phase | New IDs | Count | Existing rows revised | Independent check against AM |
| --- | --- | --- | --- | --- |
| SP-00 | 1121 | 1 | — | §9 records actual startup and recovery before changes. |
| SP-01A | 1122 | 1 | — | §9 includes new state in existing capacity and growth checks. |
| SP-01B | 1123–1135 | 13 | 657 | §§3–5, 7 distinguish authorized cache reuse, initial progress, selective reload and validated resume. |
| SP-01C | 1136–1142 | 7 | 663–664, 671, 675 | §§1–4, 7 distinguish valid intent from availability and fence every recovery outcome. |
| SP-02 | 1143–1151 | 9 | 677 | §§1–2, 5, 7 cover first paint, invalid routes, intentional returns and every retired access element. |
| SP-03 | 1152–1154 | 3 | 712, 716 | §§1–2, 6 retain valid returns and direct controls while removing all setup UI. |
| SP-04 | 1155–1156 | 2 | — | §6 keeps projection order, confidence, supported evidence and automatic layers. |
| SP-05 | 1157–1159 | 3 | 758 | §§6, 9 exercise both heat products, Routes and Formation with existing analytical controls. |
| SP-13 | 1160 | 1 | 1062 | §§6, 9 verify Cast Density independently of Replay. |
| SP-14 | 1161 | 1 | — | §§8–10 repeat all 19 transitions and ten added cases across required engines. |

Read AM §8 in scenario order against the transition table, then trace each row back from the AT register to its owning phase and negative checks. Compare invalid entry with live data loss, expired cache with revoked access, a browser refresh with a data reload and an automatic layer with a user’s analytical choice. AM §11 governs document preservation and verification only. It adds no implementation gate.

### Independent source pass

The Revision 3.5.0 source pass followed source order against the saved specifications. It compared the annotation inventory and the active rules, prohibited outcomes and numerical oracles for each cluster. The following checks constrain the scope of the coverage assessment.

| Source slice | Comparison and corrective check |
| --- | --- |
| F1–57 | Green Selection affordance, calendar, duplicate summary, Focus versus modal, avatars, failed Retry, wall spill, dynamic radar, both redundant maps, transport controls, player enlargement and general economy disclosure. |
| F58–79 | Compact row versus modal, complete ranking, low-value lineup policy, supporting and contradictory evidence, no repeat generation and retained operations. |
| F80–135 | Roster and life intersection, common valid instant, cursor bounds, removed raw records, centralized qualifications and English-only wording. |
| F136–193 | Both series, radial fan behavior, separate KDA cards, selection restoration, empty denominators, legacy removal and player-specific limit. |
| F194–251 | Outcome perspective, ascending selected cards including P206, event branches and controlled returns, complete opposing multisets and short scoped lists. |
| F252–309 | Fallback order, all consumers, all six endpoint actions, marked heat controls, selector alignment, asset versus manifest completeness and same-name wrong match. |
| F310–483 | Profile order, OP metric scope, complete and missing fields, tile priority and breakdown, mixed weapon fixture, first three tables. |
| F484–769 | Filters, repeated preservation, new tendencies, economy, insight exception, counters, three scopes, same-team retrieval, skeletons and remaining seven tables. |
| F770–813 | Three cards, phase unknown, complete eligibility and natural closure, chart caption and toggle, all event fields and multiplicity, both red bars. |
| F814–865 | One tree and slider, stable identity and arrows, elapsed differences, shared nodes, six inputs and simultaneous distinct smokes. |
| F866–932 | Location grid and projection, independent camera, tooltip and red intensity, removal of all history affordances, Utility ranking and exclusions. |
| F933–964 | Component order, retained Utility video, performance and cancellation, no regression at 14%, browser truth, tests, production build and local-only delivery. |

## Document verification report

Revision 3.5.1 checks the saved 3.5.0 plan against AM §§1–11. The earlier D, E, U and local source findings below are retained at their original scope. Inspection and numerical review establish documentation coverage only. The unavailable historical master, unnamed fixture inventory and purported ten approvals cannot be verified from the saved report. No count here certifies historical equivalence to an unavailable file. The future similarity method, specific layout dimensions, display bands, additional test fixtures and fallback mechanics beyond the supplied rules are design decisions of this reconstruction. Open D1 does not suspend the production rule.

For Revision 3.5.0 a separate read of the saved Markdown and original Word XML checked paragraph classification, cell order and headers, image relationships and bytes, requirement and case references, conflict scope, phase coverage, Markdown tables, fences, anchors and end marker. Independent calculations checked the 7,168 KiB allocation, Economy overrun, 11 window cases under both methods, mixed weapons, grid boundaries, score examples and sequence delays. The source pass restored the explicit vertical order of Player Profile cards and the exact location caption. The reference pass reconciled the S16 and S21 test lists and C-K scope. Final measurements use UTF-8 with LF, including the terminal newline. The review checks text and fixture arithmetic only. No application tests, provider access, hosted validation, measurements, approvals or releases are attested by this report.

**UI-001 current inventory.** 527 requirements (one group 47 and 526 group 48, 439 F and 88 K), 204 UI dispositions and 61 AT + 29 VR = 90 planned cases. RESTORE identifies the original Replay control set in row 710. New 1162 belongs to SP-05 and AT-MAP-NODES. C-B is amended in place. The seven correction references supplement the original VR register. All dependent phases inherit these rules. No change to the 8 MiB analytical Worker limit or release holds.

**Historical Revision 3.5.1 document checks.** An independent read checked the saved file against the pinned predecessor by stable ID, source, primary case and phase. Of 485 inherited rows, 475 are unchanged and ten are revised in the amendment trace. The complete 737 row, original screenshot records, analytical fixtures and resource limits match the predecessor. The saved Markdown reconciles across the ID ranges, coverage groups, primary decision links, test assignments, phase ownership, UI index and counts below. Table widths, contents anchors, fences and end marker were checked independently. These document checks do not repeat the original Word inspection or establish runtime behavior.

| Inventory | Saved specification |
| --- | --- |
| Path | `Z:\Works\Computer Science\Valorant-celeste-eureka\EchoCore 2.0 Spark.md` |
| Revision | 3.5.1 |
| UTF-8 bytes | 389557 |
| Lines | 2069 |
| Major sections (level two) | 26 |
| Structure | 69 level-three headings, 66 Markdown tables and 27 coverage groups |
| Requirement rows | 526 unique = 485 inherited + 41 new. One REQ-VISION-47-619 and 525 group 48 rows. |
| Matrix status | 438 fully specified without conflict (F) and 88 fully specified with a decision (K). All 526 planned, verification NOT_RUN. |
| Source coverage | 798 body + 166 cell paragraphs = 964. 10 tables, 166 cells and 29 screenshot records. AM adds 19 transition scenarios without new images. |
| Decisions | 23 reconciliations including C-S through C-W, 0 verified historical supersessions, 1 future decision |
| Test register | 60 AT (50 retained and 10 new) + 29 VR = 89 top-level planned cases. No application execution. |
| Delivery graph | 17 phases, 16 engineering risks and 9 capacity checkpoints |
| UI register | 203 indexed dispositions (182 retained and 21 new) |
| Application evidence | NOT_RUN. Native Safari BLOCKED here. Owner review and release remain separate. |

**End of EchoCore 2.0 Spark · Revision 3.5.1**
