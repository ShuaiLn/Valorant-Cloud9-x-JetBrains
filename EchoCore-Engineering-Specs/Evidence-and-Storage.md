# EchoCore | Evidence, storage and recovery · Revision 3.2

### Reconstruction and rollback

Before migration, record each capability’s authorized runtime, source and schema versions, consumer dependencies, grant and recovery path. Compare the reconstructed consumer against the validated source without copying restricted records to another environment. Store only sanitized evidence references in the package record. Restore the protected predecessor independently of the new presentation. Do not ship old UI code as a rollback mechanism.

Retain existing infrastructure and readers. Evolve the backend where required by the controlling plan. Before removing a superseded adapter or frontend dependency, verify that no supported client, worker, lazy import or rollback procedure relies on it. Preserve required readers and repeat denial, expiry, job recovery and affected consumer checks after cleanup.

### Existing stores first

Keep schema 017, frozen scopes and memberships, job checkpoints, existing report projections, calibration catalog and receipt controls. Store UI filters, reference ordering and draft edits only for their authorized lifetime. Do not materialize an additional workspace, candidate, score, geometry or briefing table merely to match a view type. No migration is scheduled by default.

For a demonstrated durable gap, record why existing columns, scoped references or memory cannot satisfy it. Require separate migration authorization. Select only affected objects from the historical options below, then verify the next available version. The following migration checks apply only if that path is used.

| Conditional option | Purpose |
|---|---|
| `analysis_workspaces` | Immutable workspace metadata and authorized scope references |
| `workspace_samples` | Independent team samples and direct-encounter membership |
| `finding_methods` | Versioned scoring and analytical definitions |
| `finding_references` | Eligible server-side finding identities and approved evidence references |
| `finding_score_versions` | Reproducible scoring inputs, dimension availability and method versions |
| `map_registrations` | Authorized geometry and independent calibration records |
| `briefing_projections` | Short-lived, session-bound authorized print and export projections |

Apply row-level security, explicit ownership, environment isolation, effective expiration, and least-privilege access.

Keep briefing drafts in session memory. Persist only the permitted projection needed to complete an explicit export.

Preserve existing report versions, queue records, receipt compatibility, and historical analytical signatures.

For an approved change write a reversible up/down pair. Carry environment, owner, session binding, grant revision, lineage, expiry and versioned primary keys through children with composite foreign keys. Uniquely constrain workspace/sample/member, method/version, finding/revision and projection/digest. Index owner, expiry and purge dependencies. Store idempotency and current result revision with existing job or receipt ownership through additive columns or scoped companion rows. Default-deny RLS, least privilege and cross-code tests apply to every table and reader. Keep source-restricted data out. Do not backfill legacy meaning. Use a reversible role mapping for deliberately reissued identities. Preserve legacy records for rollback without restoring revoked rights.

Test forward, interruption, resume, previous-client reads, cross-owner denials, cascade invalidation, early expiry, partial results and a down migration on isolated data. Switch off new writes, fence affected jobs and drain or resume from the last compatible checkpoint before removing only compatible new objects. Keep the journal and restore readers, permissions and schema together.

### Processing and residency

Reuse PostgreSQL durable jobs, existing processing workers, checkpoint recovery, resource reservations, and consolidated polling.

Use cached compatible contributions first. If a required contribution is missing and permitted, collect it during the existing bounded pass. Never start a second extraction for a new view.

Use incremental dependency invalidation.

| User action | Expected processing |
|---|---|
| Change appearance | Visual repaint only |
| Change Analysis Focus | Recalculate relevance and ranking |
| Open Finding Detail | Retrieve its existing detailed evidence |
| Select a player | Apply the relevant analytical filter |
| Seek replay | Read the required event window |
| Switch visualization | Reuse compatible spatial and replay products |
| Reorder briefing | Update session draft |
| Change historical scope | Invalidate affected dependent products |
| Run What-If | Execute the explicit validated scenario request |

Retain PostgreSQL durable jobs, 45-second checkpoints, steps under 60 seconds, memory below 1 GB with pressure control at 850 MiB, 15-second heartbeat, 150-second fenced lease, three attempts, two jobs globally and one per code. Keep 90-second dispatch and 75-second HTTP timeout, existing consolidated 5/15/60-second active polling policy and existing idle/backoff rules. Atomically commit output, progress, checkpoint, reservation reconciliation and terminal notification. No rebilling on replay. Reserve quotas and CPU before work, protect 4,320 of 14,400 Active CPU seconds, account once for usage and outstanding holds and apply the strictest current limits. Monthly capacity remains unverified. Keep automatic local sync disabled. Existing compact authorized VCT transfer remains at most 12 series and 16 KiB per signed batch, seven days or earlier invalidation.

#### Residency and retention

| Layer | Permitted contents and location | Upper limit and lifetime | Eviction and recovery |
|---|---|---|---|
| Aggregate | Exact sufficient statistics, complete candidate keys, series contributions and revision, authorized Worker RAM only for private data | Proposed 8 MiB combined with the index, within existing pressure caps. Current scope and valid grant only. | Rebuild on incompatible input. If exact summaries do not fit, stop that result or reserve another permitted pass. |
| Evidence index | Immutable event references, minimal safe summaries and required alignment, same memory pool | Shares the 8 MiB proposed cap, no disk copy. Earlier of grant, session, scope or source expiry. | Full replay replacement alone preserves authorized references. Recheck before every jump. |
| Compact history | Existing in-memory scouting, death, economy and track projections | At most ten resident compact series and 32 MiB compressed positions. Release on close, invalidation or earlier cutoff. | Evict inactive least-recently used data. Reconstruct from pinned authorized inputs only. No extra replay store. |
| Full replay | Existing encrypted device store per code and origin | One complete series, 96 MiB total, maximum 24 hours with earlier cutoffs. Five-minute access renewal remains mandatory. | Validate identity, source digest, cache age, rights and integrity before reuse. Delete corrupt, expired or withdrawn entries and keys. |
| Frame, draft and page | Authorized active frame and transient UI in memory, private work stays on device | 512 KiB per analytical reply, at most 100 events per page. No persistence across sign-ins. | Drop stale frames, dependent notes and indexes on invalidation. No screenshots or extra storage as a cache. |
| Server projection | Pre-cleared references only, separately authorized owner-bound storage | Earliest source, policy, session or projection expiry. Single-use download receipt at most five minutes. | Recheck during assembly, rendering and download. Purge descendants on loss. |

One series, encrypted retention and license termination are hard access boundaries. The ten-row-set residency, compression, message, transfer and pressure ceilings are engineering limits that remain enforced. The 8 MiB allocation is a conservative design budget awaiting measurement, never extra permission. Check the actual 18-request and 32 MiB transfer guards before each direct retrieval. Reserve compressed bytes, decompression scratch, workers and staging before replacing a series. No speculative full replay downloads. Deduplicate in-flight requests by source, grant and digest. Explicit requests outrank any optional adjacent public asset prefetch. Do not assume range reads. Never use another account or storage location to continue.

#### Exact analysis beyond ten series

Freeze the full ordered cohort and detector universe. Process one eligible series per bounded step, sharing decoding across its memberships. Merge by canonical key and idempotent series/content revision, retain both cohort memberships and separate denominators, and release unused inputs. Sum counts, valid duration and numerator/denominator pairs exactly. Compute effective support from per-series occurrence totals and sums of squares after deduplication. Preserve opportunity keys and overlap masks where counts alone are inadequate. Never average series scores or merge local top lists.

Quantiles, global matching, overlapping motifs, paired comparisons and bootstrap uncertainty require their complete supporting strata or a separately bounded authorized pass. Track all redecoding. If exact computation is infeasible, withhold the affected claim. Do not silently approximate or drop a candidate. Only finalize after all selected members have a terminal disposition, all necessary sufficient statistics fit, the approved scope remains intact and a full eligibility check succeeds. During work keep supported observations usable while the final list is pending. On partial loss invalidate the old revision, recompute only on the explicitly identified remaining scope and reconcile the draft. Pin the selected item during reorder. Validate prefixes against full-batch independent sorting.

#### Cross-series state and recovery

Keep **displayed** and **requested** anchors separate. On request assign a generation, snapshot the authorized return location and check workspace, sample, ranking, method, evidence and source. Try the current replay, then an exact compact projection for a supported preview, then reconstruction from the verified cache, then budgeted original retrieval. Keep an authorized paused display frame during preparation. Freeze controls that could use an evicted replay. When capacity precludes staging, keep only that bounded frame, evict the old complete series, invalidate incomplete writes and stream the replacement. Never stage two full series. Compact context cannot masquerade as full playback.

Validate the exact map instance, floor, round, event, tick, ordinal and grant again. Commit participants, score, round, camera, clock, map, alignment, timeline, player states, event, trade, contributions, side panel and compatible video in one render generation. Supersession cancels unshared work. Ignore all old callbacks. On exhaustion, offline interruption, corrupt data or worker restart keep only still-authorized content. Distinguish an inaccessible replay from an absent occurrence. Offer a valid retry, renewal or another example. Restore only through a new authorization check. A reload reconnects to permitted committed jobs and never reconstructs transient evidence from preferences.

Renewal pending or intermittent connectivity cannot extend a grant. At the cutoff or revocation fence all workers and requests, blank affected layers, invalidate grants, compact rows, encrypted bytes, keys, pending selection, history, ranks, Top 3/5, notes, projections, exports and descendant references. Revoke object URLs and clear media frames. Propagate across open tabs without disclosing IDs. Retain unrelated authorized work. Check again on return from a background tab or restoration.

#### Simulation and administration data boundaries

Bind Simulation Details to the active authorized scenario result. Keep restricted inputs and results on the originating device. A settings transition preserves the active edit without persisting a run history. Discard its projection on invalidation. Read-only Administrator Diagnostics uses separate authenticated management sources, redacted before delivery. Recheck privileges before any retrieval or cache reuse. Keep sensitive responses out of shared and persistent browser caches. Deny Participant access and clear administrator state on expiry or sign-out. No new retention, export or upload permission is introduced.

### Optional spatial qualification

EC-07 needs an authorized image and the existing placement policy. Decorative depth can ship without any verified wall model. The historical inventory from [spatial density](../docs/spatial-density.md) covers 210 map/patch pairs including 145 eligible approximate references and zero independently verified registrations in that assessment. It does not confer current approval. Apply the controls below only when claiming new verified placement, walkability, interpolation or geometry-dependent analysis. Keep those capabilities withheld on unsupported inputs. Use the single Limitations section in plan §1.3.

| Delivery step | Required evidence |
|---|---|
| Import or author geometry | Version the source vector, walkable polygons, holes, solid walls, connectors and elevations. Reject self-intersections, invalid units and unlabeled floor overlaps. |
| Register by floor | Freeze independent landmarks before fitting. Proposed minimum is six well-spread fit anchors and four separate holdouts per floor. Check handedness, scale and site alignment. |
| Evaluate independently | Store each error in world units and relative to map diagonal. Proposed gate requires median at most 0.25% and maximum at most 0.5% of diagonal, plus no wrong-floor or wrong-wall-side placement at critical probes. Tighten if passage width demands it. |
| Exercise historical evidence | Check at least two separately sourced authorized rounds for each candidate registration with observed locations and an independently reviewed floor or landmark. Compare raw XY, enhanced 2D and projected positions. Check hit targets and mask clipping. |
| Publish coverage | Report accepted pairs and their eligible round share. Revoke on asset or layout change. Begin with one high-coverage pair, then test a multi-floor pair and a deliberately conflicting pair before expanding. |

#### Historical map delivery ledger

Start from the default branch’s historical density report. Each count below represents a map/patch pair. Approximate means eligible for optional approximate display. All historical registration decisions need their own evidence. Put new results in a dated ledger keyed by map, patch, layout and floor.

| Map | Indexed | Approximate | Layout conflict | Orientation conflict |
|---|---:|---:|---:|---:|
| Abyss | 13 | 6 | 7 | 0 |
| Ascent | 18 | 18 | 0 | 0 |
| Bind | 17 | 17 | 0 | 0 |
| Breeze | 11 | 11 | 0 | 0 |
| Corrode | 9 | 0 | 9 | 0 |
| Fracture | 14 | 14 | 0 | 0 |
| Haven | 30 | 30 | 0 | 0 |
| Icebox | 10 | 10 | 0 | 0 |
| Lotus | 26 | 11 | 15 | 0 |
| Pearl | 24 | 0 | 12 | 12 |
| Split | 26 | 26 | 0 | 0 |
| Summit | 2 | 2 | 0 | 0 |
| Sunset | 10 | 0 | 0 | 10 |
| **All** | **210** | **145** | **43** | **22** |

#### Movement reconstruction

For each actor sort authoritative samples by clock and provider order. Split segments on round, team identity, life, respawn, pause, feed break, reset or clock conflict. Use only adjacent reliable observations. A duplicate timestamp with conflicting positions has no interpolated span.

1. Proposed maximum gap is 500 ms, or a stricter active feed limit. Require positive elapsed time and compatible verified registration on the same floor. Preserve stricter replay pause rules independently.
2. Convert displacement to ground-plane metres only with verified scale. Accept a segment only when distance ≤ verified patch and movement-state speed cap × elapsed seconds + the two measured endpoint error allowances. Missing scale, speed cap or uncertainty disables the interpolation.
3. Require a swept segment using actor radius plus positional error to lie inside the walkable polygon and avoid all solid boundaries and holes. Reject unknown doors, uncertain wall contacts and disconnected regions. A clear shortest path provides no evidence for a historical path.
4. Split at verified connectors and floor changes. Display floor transition markers. Teleports, dashes, launches and unknown mobility events split the segment unless an independently supported trajectory is available. Never run pathfinding to bridge them.
5. For accepted segments use linear interpolation in source time. Ease only camera and heading, taking the shortest angular arc. Label interpolated positions on inspection. For rejected segments clear the moving marker between observations and break the trail. A last-observed ghost must carry its age.
6. Test 0, 499, 500 and 501 ms, exact and above-limit displacement, a thin wall, a door, two stacked floors, death, revival, dash, lost telemetry, backwards seek and replay at multiple speeds. The analytics input must be byte-identical with smoothing on or off.

### Analytical parity

Treat `Metric-Registry.md` and its versioned source `metrics.json` as the proposed calculation registry. Use independent schema and analytical method versions. At implementation preflight enumerate both runtimes, including imported methods, and fail if a shared result lacks an approved row. Validate intermediate numerators, exclusion reasons, opportunity IDs, ordering, matrices, score contributions and provenance as well as final values. Freeze any research model's artifact digest, feature order, preprocessing, target, eligibility, calibration, training cutoff and precision before activation. Never retrain to resolve an implementation mismatch.

Use an independent oracle for golden examples. Add property-based, permutation, differential, missing-mask, tie, precision, clock and map boundary tests alongside approved historical replay traces. Keep private historical fixtures within their authorized runtime. Run synthetic large workloads and compare with real authorized behavior locally. Store seed, method versions, input digests and tolerances in the test record. Require exact equality of discrete results, including classifications and rank order. Never use floating-point tolerances to override these decisions.

In CI generate schemas, compare generated output to checked-in versions, validate both languages against fixtures, check backward compatibility with previous clients and run independent authorization tests. Block release on undocumented API drift, privilege violations, analytical regression or out-of-tolerance divergence. Every breaking change gets a migration, compatibility window, versioned fixtures and replay policy for prior results. Never rewrite old scores using a new method.

### Multi-series acceptance

Use 1, 5, 10, 11, 25 and 50 authorized series when available. Exercise 100/101 and 500/501 at the contract boundary. Verify preliminary versus final state and repeated A → B → C → A evidence switching across three selected findings, overlapping selections, identical requests, grant loss mid-switch, partial revocation, corrupt cache, retention cutoff, budget exhaustion, reload, worker restart and interrupted replacement. Force a candidate outside all per-series top lists to rank globally. Require exact ordered IDs, contributions and membership against independent full-batch output, zero stale or mixed frames, no duplicate in-flight transfer, no authorization overrun, zero valid events lost to pagination and no page over 524,288 UTF-8 bytes including its envelope. Check the boundary exactly and one byte over. Shrink a page at record boundaries and issue a bound cursor. Reject an oversized single record or load its bounded detail. Never truncate evidence.

Measure cold and warm analysis, switch latency, hit rate, restored and re-downloaded bytes, peak worker and device memory, storage, request counts, UI response and recovery outcomes per device. Apply §12 interaction budgets to cached work, including ≤100 ms first local feedback during cold retrieval. Use the strictest limits in Evidence-and-Storage.md. Require all recoverable test cases to restore their verified target or retain the authorized prior state with the specified recovery. Record uncached p95 independently, set the release budget from the authorized device baseline before accepting that workload and withhold unmeasured claims.
