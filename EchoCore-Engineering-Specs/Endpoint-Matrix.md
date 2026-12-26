# EchoCore | Operation and migration matrix · Revision 3.3

## Correction contracts · C2–C7

These planning contracts extend existing producers. No route, schema rollout or Worker capability is asserted by this table. Keep v1 readers, the 3.2.0 schema catalog and method versions until a separately tested additive negotiation is needed.

| Operation | Existing seam | Required delta and failure contract |
|---|---|---|
| Directory and asset revision | `backend/scopes.py` GET /selection/directory, existing signed paging, `backend/history.py` and device directory | Batch by authorized catalog revision and cursor. Return dated team projection, displayable region, aliases for search and permitted variant handles with dimensions and expiry. Offer conditional deltas including withdrawals. Resolve authorized bytes through a scoped service with bucket policy enforcement. Device-only joins use independent public batches locally. Missing branding never rejects selection. |
| Selection | POST /selection/preview, POST /scopes/resolve, GET /scopes/{sid}/members and local device-scope | Preserve ordered memberships, roles, map instance, participant binding, dated name and individual nullable scores. Adapt paired scores only when order is proven. Add optional typed fields at producer if ambiguous. Never map by winner, sample position or mutable alias. |
| Prepare | Existing device-worker directory, openSeries, loadRound, tracks and tactics, dashboard, server history, bounded observations and authenticated updates | One run generation per immutable analysis request. Emit committed unit outcomes and generation-scoped progress, cancellation and resume. Add missing progress events in the Worker or existing result projection. Never add a parallel poller, charge, worker pool or mandatory second action. |
| First frame and switching | GET /matches/{match_id}/replay/windows, observations, existing device round reader and compact spatial projection | Stage the exact map instance, source time, ordered participants, actor/life state, clock, rail, contextual panel, display transform and first bounded window. Check active grant and generation just before one visible commit. On failure keep the prior eligible frame or return to selection with retry. |
| Visual registration | heat-plane, reviewed catalog, map changes and registration records | Return the authorized image independently of the optional transform and its analytical qualification. Follow §6.1. A failed transform removes unsupported placement and hits, never usable artwork. Keep art at sparse ticks and distinguish metadata, transform and rendering failures. |

### Preparation state and progress

1. Validate grant, inputs, quotas and immutable scope. Freeze Latest Actual membership including incomplete rows. Preserve independent scope order separately from shared eligible reads. Reject unauthorized changes. Resolve all required continuations. During discovery count only actual committed milestones, e.g. a fixed preparation checklist starting with membership resolution at 0 completed. No fictitious timer.
2. Fix the remaining work manifest before reporting fractional progress. Count one committed resolution unit, each distinct required membership preparation with its recorded disposition, each required compatible base projection, and one initial presentation commit. Key by scope, method, clock, mask, rights, environment and digest. Share identical work, count each unit once on validated cache hit or successful commit. For the same manifest show floor(100 × committed / total), capped at 99 until commit. Record actual count internally. Retries retain committed work. A materially changed manifest starts a new generation. Normal UI shows only the bar and percentage with accessible progress semantics.
3. Prepare selected members only. Resolve summaries, eligibility, available requested analysis and the earliest supported round of the first eligible selected playable map in frozen order. Preserve explicitly selected targets and incomplete memberships. Never silently substitute a different match for a requested one. Schedule the initial full replay last if necessary under the one-series cap. Reuse compact rows and bounded features across analysis, timeline and spatial modes. Retain the permitted display frame while replacing a full series. Lazy-load other full windows and detail on demand. No repeated extraction per view. Record unavoidable redecoding after eviction.
4. Await required dispositions and stable selected results. Missing optional telemetry, logos, art, geometry or module support cannot block available work. Keep the map without actors at sparse ticks. Use supported historical results when the scope genuinely lacks replay. Missing mandatory work, expired permission, cancellation or no usable selection never reports successful completion. Provide a concise recovery action, renewal or filter correction. Cancel through existing manager. No implicit paid, AI, What-If, export or unapproved job action.
5. Enter Analysis directly on the committed frame. Switches and evidence returns use requested and displayed generations from Evidence-and-Storage.md. Recheck generation at every async continuation, including image decode. Fence late callbacks and purge revoked outputs. Scope changes invalidate dependent work. Focus-only changes update relevance and subsequent ranking without extraction. Preserve one notification feed, exact evidence anchors and deduplicated reads.

### Frontend boundary

**Reuse prevents duplicate development. The full Revision 3.3 specification determines the required depth of every feature.**

The Mandatory Frontend Reconstruction Strategy in [UIUX plan.md](../UIUX%20plan.md) governs every consumer. Reuse the validated capability and authorized transport. Implement new presentation, navigation, view models and controllers from the EC-01 compositions. Treat any legacy view listed here as evidence of a behavior to preserve. Extract its data semantics without inheriting its markup, component tree or interaction model.

An optional route shape leaves the corresponding required experience mandatory. If the current producer cannot supply a required result, deliver the necessary backend evolution under the existing grants and compatibility rules. Compare old and new results and permissions before retirement. Record unsupported inputs and denied capabilities honestly.

### First choice by feature

Start at the actual `/api/v1` producer or authorized device message. Reuse applies wherever a validated result fully satisfies the relevant part of an interaction. An adapter can reconcile compatible shapes without loss. A gap may require new calculations, evidence links, processing, data models or APIs. These classifications describe starting points and may change as the complete feature is verified. Optional means an independently gated extension. The 13 proposed paths and one job representation are a contract catalog, never a mandatory set of handlers. Preserve the original reader if it meets the interaction. Identify the unmet user outcome and the comparison test for each extension. A matching route name or field alone cannot establish equivalence.

| Subsystem | Existing contracts to reuse |
|---|---|
| Authentication | `/auth/access-code`, `/auth/admin`, `/auth/session`, `/auth/logout` |
| Device authorization | `/device/access` |
| Selection | `/scopes/teams`, `/scouting/matches`, `/scopes/resolve` |
| Historical overview | `/analysis/{sid}/overview` |
| Coverage | `/analysis/{sid}/quality`, `/analysis/{sid}/telemetry` |
| Replay | `/matches/{match_id}/replay/windows` |
| Spatial | `/analysis/{sid}/movement`, `/analysis/{sid}/heatmaps`, `/maps/{map_id}/calibration` |
| Tactical evidence | Utility, Operator, equipment, combat, Spike, elimination and death endpoints |
| Video | Match VOD discovery and publisher index endpoints |
| Scenarios | `/scenarios`, `/simulations`, `/predictions` |
| Research | Existing authorized local `/practice` projections |
| Reporting | `/reports/assemble`, briefing, print, export and download endpoints |
| Background processing | `/jobs`, `/jobs/updates`, cancellation and retry endpoints |
| Administration | Existing access-code, AI, cache, integration and resource endpoints |

| Package | Operation | Use | Existing producer | Only remaining gap | Consumer and check |
|---|---|---|---|---|---|
| EC-04 | readJobResult | reuse | GET /jobs/{jid} · jobs.detail(UUID) → advanced.display row, /jobs/updates · updates.updates(since) → change feed | Read existing job detail and the single updates feed. Negotiate typed pages only for an unrepresented committed result. | Activity · DB reader only. No second poller. Check stale result revision, cancellation and legacy detail without Accept. |
| EC-03 | getDirectory | reuse | GET /scopes/teams · scopes.options(presets) → teams/presets, POST /scouting/matches · scouting.choices(DirectoryRequest) → matches/players | Join existing directory results to permitted assets. Add missing paging only where needed. Use verified region, coverage, folded name and ID. | Selection dialog · DB directory or Worker directory. Asset miss uses initials/name. Check duplicate aliases and two layouts. |
| EC-03 | previewSelection | adapter | scopes.Selection, evaluate(features, coverage) → eligibility/missing. No side-effect-free preview route. | Reuse scopes.evaluate on indexed inputs. Add a read-only adapter only if the current projection cannot preview the requested predicates. | Filters · DB or Worker scope probe. Hide absent filters only. Compare direct/independent and changing revision. |
| EC-03 | resolveWorkspace | reuse | POST /scopes/resolve · scopes.create(Selection) → scope snapshot | Use existing resolution and scope identities. Adapt unsupported exact membership and paired cohort bindings without reimplementing selection. | Start Analysis · DB and existing jobs or Worker scope. Return actual partial membership. Verify one snapshot per key. |
| EC-03 | restoreWorkspace | reuse | GET /scopes/{sid} · scopes.frozen(UUID) → owned snapshot | Read the original frozen scopes. Compose membership pages only if missing. Preserve both cohort bindings for shared series. | Context switch · DB or Worker scope state. Expired or cross-code reads return nothing. Verify page concatenation. |
| EC-06 | getHighlights | reuse | GET /matches/{match_id}/replay/windows · observations.replay_windows(Replay) → events, GET /matches/{sid}/vod-index · video.index(sid) → chapters | Project replay windows and publisher index entries. Group existing anchors for display. Add a page only if the original source cannot return the needed links. | Rail · server-authorized windows or Worker view. Only approved server footage. Test ties, adjacent pages and an unmapped break. |
| EC-07 | getGeometry | optional | GET /maps/{map_id}/calibration · observations.calibrate(Calibration) → calibration | Use calibration and the approved image for relief. Geometry is optional for independently verified floor or wall features. Skip this call for ordinary 2.5D. | Optional calibrated layers only. Test direct image path without geometry, wrong floor and raw fallback. |
| EC-05 | rankFindings | gap | dashboard.dashboard, observations.death_patterns, profiles, scouting.ts report and permitted tactic outputs. No common cross-family score. | Merge existing observed facts and candidate aggregates. Add only global deduplication, reference-v2 scoring and focus ordering. Never repeat extraction. | Key Tactical Findings · authorized runtime only. Expose sentence and score. Check sparse and complete samples. |
| EC-08 | inspectFinding | adapter | GET /players/{player_id}/death-patterns · observations.death_patterns(Pattern) → patterns, no general detail service | Join existing support, counterexamples and authorized anchors by finding revision on explicit detail navigation. Page only as needed. | Finding Detail · server or approved device view. Test unscored detail, expired evidence, explicit seek and Back. |
| EC-09 | compareEconomy | adapter | GET /matches/{match_id}/equipment · profiles.equipment and authorized economy.ts, purchases.ts alternatives and buyers. | Use existing equipment, price and legal purchase results. Bind payer and recipient for missing paired basket comparisons. Preserve unknown spending. | Economy · server adapter or Worker economy. Unknown prices prevent a valid plan. Test individual overspend and pickup. |
| EC-09 | runWhatIf | adapter | POST /simulations, GET /simulations/{jid}, backend/simulation.py readiness, compare_deadlines and paired where permitted. | Bind one transient edit to the authorized baseline. Reuse supported simulation and timing methods. Keep paired 1–256 separate from legacy manual budgets. | Scenario panel · permitted job or local Worker. Reject late reset, withheld estimate and mismatched seed. |
| EC-09 | findSimilar | adapter | backend/tactics.py search and GET /scenarios/{vid}/neighbors · lab.neighbors for an eligible existing scenario. | Reuse tactics.search on a supported historical prefix. Adapt the anchor, cutoff and query-series exclusion without saving a scenario. | Similar Round Retrieval · authorized server job or Worker. Unsupported prefixes return empty. Check no future labels. |
| EC-10 | previewBriefing | adapter | POST /reports/assemble · reports.assemble(Assembly) → report, GET /reports/{version}/briefing · reports.brief(version) → brief | Use existing assembly and briefing. Bind explicit order and permitted notes only where missing. Resolve references before transmission and recheck on receipt. | Print review · approved server only. Device draft stays local. Test all denied and changed ranking. |
| EC-10 | exportBriefing | reuse | GET /reports/{rid}/print · printing.print_view(version,paper,sections) → HTML, POST /reports/{rid}/exports · printing.export(Export) → job | Reuse print_view, export and one-use download. Add a projection digest binding only if existing receipts cannot express it. | Document footer · authorized server only. Verify HTML fallback, repeated key, expired receipt and revoked source. |

### Presentation bindings

The operations below are logical bindings. Use the retained call or local projection whenever it supplies the needed fields. A service contract in this catalog is never proof of runtime availability. Apply §1.3 before rendering.

| Interaction | Authoritative input and controller | Empty or stale behavior |
|---|---|---|
| Pick team or match | getDirectory.teams[].identity, maps, existing scouting.choices.matches[].maps, previewSelection.capabilities and warnings | Preserve filter choice and show initials or name on asset miss |
| Two samples and match context | resolveWorkspace / restoreWorkspace → cohorts[].criteria, members[].map, sampleContexts, firstAnchor, nextCursor | Never combine independent opponents into a score. Re-resolve stale memberships. |
| Key Tactical Findings and View all | Finding.summary and nullable score.rankingScore. Keep identity and revision in the controller. | Omit the missing score. Never render audit fields or mount detail on hover. |
| Finding Detail | Explicit inspectFinding or local equivalent. Use opportunity.count, denominator, unit, independentSeries, evidence kind and anchor as applicable. | Keep permitted facts, clear stale links and disable invalid jumps. |
| Map and density | Source frame, permitted artwork, optional verified or approximate transform, camera and raw evidence | Prefer verified, automatic approximate, then nearest suitable authorized same-map approximate display. Otherwise retain reference artwork without unsupported positions. Use Raw XY only with coordinates when no suitable art can be obtained or rendered. Consolidate limits. |
| Selected heatmap cell | Use authoritative count, seconds, share and linked round evidence per permitted metric. Add the distinct-round projection described below only when supported. | Keep unknown rates absent. Never turn a smoothed pixel into an observation. |
| Replay restoration | EvidenceRef.binding and anchor → restoreEvidence.frameHandle or observations.replay_windows events and nextCursor | Retain only an authorized prior frame |
| Rail and video | getHighlights.items[].anchor, importance, videoItems[].publisherMs and segment | Hide unverified links, preserve independent transport |
| Death, player contribution, trade | observations.snapshot and death_evidence or Worker view, selected eventId, victim and actor identities, linked ordered events, original anchor | Never invent an assist, missed trade or blame |
| Intelligence and linked charts | finding.destination.primary, playerIds, filters, metric, time limits, dashboard and profiles outputs or scout | Hide unsupported axes and preserve the selected occurrence |
| Economy, historical comparison | compareEconomy.original and modified costs, findSimilar.items[].tier and anchor | Separate retrieval tiers, keep unknown spend unknown |
| What-If | runWhatIf.anchor, editRevision, eligibleMetrics, effects, sensitivity and changePp | Cancel stale generations and suppress ineligible estimates |
| Utility Coordination | Simulation.baselinePct, editedPct, changePp, eligibleMetrics and matching scenario binding | Withhold incompatible comparisons and stale changes. Show readiness in % and change in pp. |
| Simulation Details | Simulation.method, draws, intervalPct, optional baselineIntervalPct and sanitized assumptions from the current authorized result | Require a supported method and the current binding. Check 0 ≤ low ≤ high ≤ 100 for each range. Uniform timing has null draws and no sampled interval. Never expose validation_only. |
| Administrator Diagnostics | Separate authorized administration sources for model metadata, sanitized log summaries, measured performance and validation history | Reauthorize before delivery. Reject Participant access and stale credentials. Never derive a management grant from Simulation.diagnostics. |
| Internal quality and uncertainty checks | cohorts[].coverage, finding.interval, exclusions, score.effectiveSupport and uncertainty | Enforce withholding before projection |
| Progress, partial result and recovery | Existing updates.jobs, job detail or readJobResult.state, completed, action, items[].payload and nextCursor | Preserve eligible steps, valid recovery only |
| Working brief and approved export | Local ordered entries, previewBriefing.accepted, binding, digest and expiresAt, exportBriefing.downloadId | Screen-only on denial. No server calls for private input. |

### EC-07 · Cell detail projection

Existing server `tracks.page` calls `analytics.movement.select` and `density` for a scoped round. Existing `device-tactics.ts` builds tracks and summarizes filtered cells. Use `Heatmap.tsx` to identify validated count, seconds, share and evidence semantics for the new spatial view. Verify the chosen metric and runtime first. A page of cell records does not establish the full history of visits. Use the projection below inside the authorized runtime. It adds no public route and no persistent record.

| Logical value | Source or rule |
|---|---|
| Cell and scope | Source grid ID and size, basis, map version, applicable floor, series and map membership, actor or team, side, phase, time window, metric, filter revision and permission. |
| Observed quantity | Retain the existing unit and precision. Exposure seconds, event counts, sample counts and entries are distinct. A contribution count is not a visit count. |
| Round frequency | Use existing opportunity counts if equivalent. Otherwise use heatmap.roundFrequency on permitted round-level contributions. Return qualifying rounds, observable rounds and percent together when known. |
| Supporting moments | Return permitted actor labels, timestamps, equipment or utility when linked and bounded references to actual rounds. Resolve through the existing window reader. |
| Incomplete | Unknown denominator or empty population gives a null rate. With known coverage zero positives gives zero. Omit entry count without supported transitions. |

Do not infer absent visits from missing frames. Exclude ambiguous units from both counts. Reuse the full eligible selection before paging. If only a single window is known, label its scope and preserve the measured quantity. Never export device-level contributions.

### Conditional HTTP contracts

When an adapter actually requires HTTP, negotiate `application/vnd.echocore.v3+json` with Vary on Accept. Preserve default JSON, old names, validation and errors. Use the existing grants and product role projection. The schema catalog is 3.2.0. Pin method and client compatibility separately. Send reference-v2 only to a compatible reader. Keep prior method results intact.

Use one data-routing decision before cache lookup, processing or transport. Device-restricted selections, identifiers, inputs, private findings and derived historical data stay inside the authorized device boundary. Use equivalent typed Worker messages with local IDs. Public metadata, explicitly authorized server scopes and allowed export projections use scoped server adapters. Reject mixed requests if a safe projection cannot be built. Do not send restricted references in logs, query strings, cache keys, errors, tracking, AI prompts or PDF jobs. Check policy on submission, cache read, completion and download. A denied operation never falls back to another processing environment.

| /api/v1 | Body or query | Success data | Entitlement | Cache | Order |
|---|---|---|---|---|---|
| `GET /jobs/{jid}` | Negotiated resultRevision?, limit?, cursor? | JobResult | original operation | None | Committed step and result ID |
| `GET /selection/directory` | q?, region?, patch?, limit?, cursor? | DirectoryPage | directory | 60 s | Region, coverage desc, folded name, ID |
| `POST /selection/preview` | Selection | Preview | scope | 15 s | Capability ID |
| `POST /workspaces/resolve` | Selection | Workspace | scope | None | Recent start and ID desc, explicit input order |
| `GET /workspaces/{id}` | revision, cohortId?, limit?, cursor? | Workspace with paged resolved membership | scope | 30 s | Stored cohort and inclusion order |
| `GET /workspaces/{id}/highlights` | mapInstanceId, round, startMs, endMs, revision, videoId?, kind?, limit?, cursor? | HighlightsPage | findings | 30 s | Publisher ms then highlight ID for video. Round tick, ordinal and ID otherwise. |
| `GET /maps/{id}/geometry` | patch, layoutId, floorId | Geometry | media | 300 s | Polygon ID at ingestion |
| `GET /workspaces/{id}/findings` | focus, revision, lane?, limit?, cursor? | RankingPage | findings | 30 s | Plan §7 and finding.rank for scored results, event order for other observations |
| `GET /workspaces/{id}/findings/{findingId}` | focus, rankingRevision, revision, limit?, cursor? | Detail | findings | 30 s | Support then contrary, anchor order |
| `POST /workspaces/{id}/economy/compare` | CompareInput | Comparison / Ticket | simulation | None | Original then modified |
| `POST /workspaces/{id}/what-if` | SimulationInput | Simulation / Ticket | simulation | None | Edit identity and player ID |
| `POST /workspaces/{id}/similar-rounds` | SearchInput | Matches / Ticket | findings | 30 s | Tier, score desc, support desc, recency desc, ID |
| `POST /briefings/preview` | PreviewInput | Projection | briefing | None | Submitted section order |
| `POST /briefings/export` | ExportInput | Export / Ticket | export | None | Approved projection order |

#### Shared semantics and acceptance

Use the existing access-code session transport for Participant data, separate Administrator authentication for management and origin checks on writes. Authorize identity, session, entitlement, purpose, environment, source, policy and expiry before lookup and again at completion. Device-only data never enters HTTP. Bind technical fields to internal services and reduce to §1.3 before display.

Use closed UTF-8 JSON, exact provider ticks plus ordinal, integer milliseconds from the specified clock origin, one-based rounds, whole credits, percentages on 0–100 and signed percentage points. Position edits require the anchor frame and floor. Reject reversed ranges, duplicate IDs, mismatched revisions and unknown units. Omitted optional filters impose no restriction. Empty filter lists are invalid. A measurement without evidence stays null with a reason. Preserve observed zero.

A 200 result contains data and meta. Meta carries origin, source revision, method, schema, policy revision, UTC as-of and expiry and correlation ID. Cursors are opaque, bound to the caller, query, revision, focus, sort and final key. Pages default to 25 with a maximum of 100. A null cursor ends the sequence. Reject changed snapshots and never silently restart. Nonpaged results are single resources or bounded arrays. Reject oversized bodies without truncating analytical inputs. Preview and resolution use the same canonical filters. On a snapshot change return a conflict. When map or sample limits are exceeded request a narrower scope.

Apply Cache-Control no-store to browser and shared HTTP caches. The matrix TTL refers to bounded private application memory only. Use the minimum of TTL, policy expiry and data lifetime. Include method, route, canonical arguments, order, pagination, session, permission, source, environment, filter, asset, schema, rule, geometry, model and algorithm versions as applicable. Revoke on permission change, logout, expiry, source correction, scope deletion or method upgrade. Negative authorization results never populate caches. Idempotency storage is separate from caching.

| Status | Machine code | Handling |
|---|---|---|
| 400 | INVALID_REQUEST | Fix malformed input or cursor |
| 401 | SESSION_REQUIRED | Reauthenticate |
| 403 | DENIED | Stop and clear affected data |
| 404 | NOT_FOUND | Absent or non-disclosable resource |
| 409 | REVISION_CONFLICT | Re-resolve stale scope or key conflict after confirmation |
| 410 | EXPIRED | Discard expired projection or snapshot |
| 422 | INVALID_INPUT | Correct the indicated field |
| 429 | RATE_LIMIT | Retry after the supplied delay within budget |
| 500 | INTERNAL | Stop and expose only correlation ID and safe message |
| 503 | TEMPORARY | Bounded retry when marked retryable |

Errors carry code, retryable, correlationId, safe English message and optional safe field name. Exclude body echoes, private IDs, stack traces and credentials. Retry only transient network failures or explicitly retryable 429/503 results. Respect Retry-After, jitter and remaining budget, at most two automatic retries. Stop on cancellation. GET and selection preview are safe to repeat. Other POST requests require Idempotency-Key. Scope each key to caller, route, revision and canonical payload digest. Deduplicate concurrent submissions atomically. Reject a changed payload with 409. Reuse completed outcomes only while authorized. Retain keys through the active job and its authorized retry window. A new user run takes a new key.

Ticket-capable operations return 200 or 202. Use the existing feed to follow committed status changes. Resolve permitted results through the negotiated detail read. Allow partial pages only from committed, still-authorized steps. A canceled job cannot publish late work. Preserve previous eligible output. Use the same rules for device run IDs, revisions and cancel acknowledgements. Test both orders of completion versus cancellation.

For every operation test one valid request and response, each required field omitted, invalid units and types, undeclared fields, forbidden source, wrong owner, expiry, cache revocation and changed version. Test cursor boundaries where paged, equal-key retries where keyed and every terminal state where asynchronous. The operation-specific checks below supplement these common gates.

| Operation | Input and business rules | Required result |
|---|---|---|
| readJobResult | Negotiate the new representation only for EchoCore jobs. Keep the original default response. | First read pins result revision. Require it with a cursor. Test prior JSON clients, payload discriminators and denied partial results. |
| getDirectory | Authorized directory only. Paginate teams. Maps are the bounded eligible catalog in map ID and layout order. Flag each missing asset. | No repeated ID across pages. Every team and map resolves to an asset or explicit fallback. |
| previewSelection | Validate UTC ranges, distinct teams, compatible mode and unique explicit selections. Filters intersect. Empty arrays are rejected. | No match processing or substitution. Unresolved coverage stays distinct from absent. |
| resolveWorkspace | Resolve the exact policy, relationship, module requirements and permitted ordered memberships against one directory revision. Never fill incomplete recent records. | A retried key yields one scope. Two independent samples preserve their actual participants. |
| restoreWorkspace | Read only the authorized immutable scope. Reject expired revisions. | Cross-session, revoked and expired reads return no data including on cache hit. |
| getHighlights | Use one real map instance and round. Clip to the requested half-open window. Include tied events once each. | Adjacent pages and adjacent windows have no omissions or duplicates. |
| getGeometry | Match verified patch, layout and floor. Closed rings only. Affine order a,b,c,d,e,f maps (x,y) to (ax+by+c,dx+ey+f). Raw has null affine. | Optional geometry needs independent registration. A missing polygon service does not block image relief. No exact placement on a mismatch. |
| rankFindings | Merge all authorized findings before paging. Single-series observations may qualify for reference scores. Bind cursor to lane, focus, method and scope. | Scored prefix is stable. A single anchored fact survives without a score. View all includes all supported families. Focus changes never extract. |
| inspectFinding | Require the finding in that exact scope, method and ranking revision. Page evidence, preserving the score. | Only explicit navigation shows evidence. Contributions sum to the supported total where scored. Preserve meaningful frequencies, anchors and return state. |
| compareEconomy | Check retained equipment, phase, price revision, slot, payer and recipient. Unknown prices cannot validate a plan. | Overspent payer fails even with sufficient team total. A pickup never produces spending. |
| runWhatIf | Require unique players and consistent life, charges, budget, deadline and objective. Rebuild the baseline from the anchor. Validate each method separately. | A cancelled or stale revision never replaces the current result. Uniform method has null draws. No unsupported win estimate. |
| findSimilar | Cutoff must be no later than the anchor. Exclude query series. At most two rounds per series and five per tier. | No future labels or self matches. Return empty results for unsupported prefixes. |
| previewBriefing | Deduplicate by stable reference. Accept only pre-cleared server content. Reject disallowed payloads before transmission and server-side. | No paid calls. List safe omissions in user order. Reject an empty permitted projection. |
| exportBriefing | Recheck digest, owner, environment, policy and expiry at assembly, render and download. Generate HTML first. | Only approved content survives HTML/PDF projection. Repeating one key creates one export. |

### Shared analytical data contracts

Map the following domain concepts to the existing runtime first. They are internal shapes, independent of display permissions.

| Type | Responsibility |
|---|---|
| `AnalysisWorkspace` | Selected teams, individual samples, direct encounters, focus and scope versions |
| `AnalysisCapability` | Availability, reliability, restrictions and evidence coverage |
| `EvidenceAnchor` | Source, series, map, round, event identity and clock |
| `TacticalFinding` | Concrete observation, context, evidence, exclusions and references |
| `FindingScore` | Fixed assigned weights, available and missing dimensions, contribution, coverage, uncertainty, eligibility, lower and upper endpoints, rank and revision |
| `ReplayState` | Current historical position and synchronized participants |
| `MapGeometry` | Coordinate basis, registration, floors, walls and rendering permissions |
| `ScenarioDraft` | Immutable baseline and isolated hypothetical edits |
| `BriefingDraft` | Ordered references, bookmarks, exclusions and notes |

Keep analysis calculations in the shared backend or authorized device analysis engine. Frontend components will consume results and format them for presentation.

### Compatibility and analytical semantics

The conditional adapter requirements below apply only for an activated operation. No secondary Worker, poller or storage path is needed.

**Scope.** Separate Selection.mode from Sample.samplePolicy. Opponent requires only opponent. Independent needs two distinct teams, each with its own dates, predicates, module presets and count. Direct requires both real participants in the same series, both predicates and a common ordered membership. Use equal policy and requested size for direct, intersect date and map filters, require matching exact membership and reject incompatible requests. Independent allows different policies. Latest Actual keeps incomplete recent matches. Latest Complete explicitly searches further under a bounded budget. Exact accepts seriesIds, mapInstanceIds or both, never recent. Instance-only selects parent series. With both supplied, instances restrict their named parents. Keep other explicitly selected series unrestricted within the filters. Reject duplicate, empty, unknown, unrelated or unauthorized IDs as a unit. No automatic fallback to an older match. Retain submitted order for exact selection and canonical source order inside a series. Recent selections use newest start first then source ID descending for legacy parity. Preserve legacy tie order in equivalent conversions.

**Capacity.** A new request of 500 asks for up to 500 series per cohort. It authorizes no downloads. Legacy n is 1–100, default 5. Map the old explicit mode to latest_actual or latest_complete and carry custom and shared feature requirements. A legacy exact series plus game becomes a single-element seriesIds and mapInstanceIds with exact policy. Never split one request into arbitrary legacy latest calls. Resolve against one immutable snapshot with bounded continuation, process one series per step and return actual counts, membership and next cursor. Counts are distinct series per cohort. Requested, available, authorized, selected, processed and analytically eligible have independent definitions. Unknown totals remain null. Denied membership is never enumerated. Distinct map rows do not increase series totals.

**Calendar.** Match the recorded series start. Use RFC 3339 UTC instants with Z and up to microsecond precision for [startAt,endAt). Absent bounds are open. Reject inverted, empty, ambiguous or invalid ranges. Use the actual stored calendar basis for inclusive legacy dates, UTC for UTC sources. Convert 2026-12-01 through 2026-12-10 to local midnight on Dec 1 through exclusive local midnight on Dec 11, converting each boundary independently to UTC with the verified IANA zone. Advance a calendar day before conversion. Resolve a missing midnight at the first valid instant of that calendar date and an overlap at its earlier valid instant. Reject an entirely skipped date. Never add 24 hours to an instant. If a source has differing offsets with no single zone, retain its legacy per-row date predicate in the compatible reader. Reject an unrepresentable conversion.

**Identity.** Preserve namespaced IDs such as vct:teamA, grid:teamA and cito:teamA as different opaque strings. Normalize using a verified versioned identity link only. Encode URL segments exactly once, reject path delimiters and never send device IDs in requests. A mapDefinitionId names a map, mapVersionId its layout, mapInstanceId one played game inside seriesId, and mapName the display label. Missing versions remain null. Require exact instance membership, verified patch, floor and layout before placement. Legacy Anchor.mapId is a definition alias only. Join provider-specific game IDs to the instance. Reject inconsistent aliases. Keep tickNs as a decimal string, use exact differences before unit conversion and preserve provider order through ties.

**Integrity.** POST resolution and GET restoration return cohort headers and an ordered member page, including allowed exclusions and processing state. The original request is never membership proof. Validate workspace, scopeRevision, each sample revision, data, policy, processing and method versions before reading any child. Binding adds rankingRevision even for an empty final ranking. A finding, its score, evidence, section, projection and linked request must agree transitively. PreviewInput binds the exact revision. Keep the original authorized revision or reject with 409, use 410 for expiry and 403/404 for denial. Never substitute a rank position. Each score requires five unique dimension names, fixed weights and null reasons, and its eligible rank must reproduce §7. Check low ≤ high, contribution arithmetic, completeness, anchor parentage and event-clock identity at the service boundary in addition to schema validation. Case-sensitive identity and original units matter.

**Job lifecycle.** The submitting operation retains its permission through every checkpoint. A 202 ticket binds operation and revision. Consume the existing authenticated updates feed. Negotiate GET /jobs/{jid} only for authorized result reads. The first page fixes resultRevision. Repeat it on following pages. Order items by committed step and ID. A mismatched payload discriminator or cursor fails closed. Before first commit return empty items and pending status. Partial pages contain only permitted committed items. Final pages must reflect the actual state. Do not embed replay windows. Old clients retain their detail response and signed export receipt behavior.

| Stored state | Allowed progression and continuation | User feedback when relevant |
|---|---|---|
| QUEUED | Claim under a valid lease or pause for budget. Cancel while eligible. | Waiting, cancel |
| FETCHING, VERIFYING, PROCESSING, ANALYZING | Follow applicable work phases. Commit a fenced checkpoint and requeue unfinished slices. Retry transient failures or terminate on completion, failure or cancellation. | Progress and cancel |
| WAITING_RETRY | Backoff then requeue eligible work, keep attempts and committed results. | Retrying or cancel |
| PAUSED_BUDGET | Recheck holds before resume. No duplicate charge. | Paused until resources return |
| PARTIALLY_COMPLETED | Read committed subset. Retry only allowed unfinished steps. | Ready results and a valid recovery action |
| COMPLETED | Terminal immutable result while authorized | Open result |
| FAILED, CANCELLED | Keep compatible outputs. Use existing action checks before explicit retry, never resurrect an old lease. | Retry only if safe |

Authorization interruption is a separate access condition. Block disclosure immediately and reconcile reservations without manufacturing a new legacy state. Distinguish budget pause, unavailable service, unsupported method, insufficient data, missing evidence and stale revision even where user wording is shared. Keep structured Problem codes and retry hints private. The existing job transitions remain authoritative for the stored state.

**Device protocol.** Local commands mirror the named read and analysis operations, wrapping parameters and optional body in Worker.schema.json. Preserve connect, directory, renew, scope, open, view, scout, tactics, phase7, economy and clear through the existing device-worker adapter. If an additional handle is necessary, restoreEvidence returns an expiring frame handle for locally paged view reads. Bind runId, generation, revision and grant before reading, before each slice and on response. Cancel using cancelRun and clear affected data using invalidate. No job-result HTTP read, server briefing export, external generation or local research call for a restricted command. The private Worker has its own origin discriminator. It cannot serialize a private evidence record into an approved server projection.

**Migration gates.** Audit legacy handlers and real permitted specimens → freeze conversions and compatibility tests → validate generated models → rehearse any required migration and shared services → enable negotiated handlers independently → compare old and new clients → move one workspace at a time → rehearse recovery. Ship each operation behind a reversible adapter selection. On regression disable only that reader or job admission, preserve old readers and valid committed results, fence unfinished work and restore matching schema, grant and caches. A new capability with no equivalent becomes unavailable. Do not substitute a different calculation. No retirement while a supported client depends on the old contract.

#### Revision links and safe view projection

Map each service record into a small, typed view at the authorized boundary. The Worker handles device data directly. A server adapter may release only the safe view for an eligible client when a field is restricted. Strip private fields before constructing component props. Never serialize private data to a log, URL, prompt or client-side diagnostics panel. Build the separate §11.1 diagnostics view from allowlisted administrative summaries only. Required hints are phrased as user consequences such as “Replay is still loading” or “This round has no video link”. Do not copy engineering acceptance text.

For a draft section carry the stable section ID and a permitted note or an authorized finding/evidence reference. A reference always includes sourceBinding. Reject mismatched section, preview and projection revisions. For a notes-only draft use the current empty ranking revision. Do not submit notes derived from private activity. Use a pre-cleared projection or keep the entire draft local. For an eligible new print request, verify the original grant at confirmation and download, expire the receipt after one use and recheck before reissuing.

**Cross-runtime scoring checks.** Verify all five names once, raw and normalized units separately, assigned weights 30/20/20/15/15 and the exact tie order, even when displayed numbers round together. At 10,000 integer units per point the reference vectors use weighted totals in millionths of a point. This fixture precision cannot authorize quantization of arbitrary production ratios. Keep unrounded ratios internally. Confirm that changing focus updates only relevance, scoring revision and order. Replay anchors always resolve by actual event ID, never by index or rank.

## GRID lifecycle amendment, 25 December 2026

On authenticated participant mount, initialize Selection before consuming in-document navigation. Check GET /auth/session and the existing bound GET /device/access. A local consent receipt authorizes no operation. Compare session, namespace, revision, audience and cutoff before suppressing a prompt. Invalidate on sign-out, withdrawal, denial or change. Never persist grant material. Keep the existing server clocks, AES-GCM validation, code scope and source limits.

Use one restoration owner. Connect with the existing stamped Worker contract, validate nonempty pinned directory pages and check the required replay index pages. The additive health command returns a boolean for local directory and active replay availability. It performs no network request. A missing page requires reconstruction from verified inputs. Reject mismatched generations, terminated readers and superseded scopes. Renew independently of presentation and cache expiry. Keep optional projection errors and empty search results local to their producers. [Implementation and tests](../docs/echocore/3.3/grid-lifecycle.md).
