# EchoCore | Delivery and acceptance · Revision 3.3

Follow this execution order and the hard edges and stage barriers in Delivery-Graph.json. Stable EC numbers identify original obligations. The correction gate adds no EC credit. Preserve approved 3.2 records. Review scope, grants and migration evidence at each transition. The detailed package cards and tests in Delivery-and-Acceptance.md apply together with the correction plan.

Implement by dependency batch. Resolve shared work once. Reuse compatible services, datasets, normalized events, analytical calculations, caches, team metadata, tests, benchmarks and recovery evidence. Run lightweight checks on changed behavior during C0–C7. Consolidate evidence by reference. Avoid repeated audits, environment checks, full regressions and duplicate reporting. C8 is the integrated correction review. Later packages verify their changes and EC-12 checks final integration.

| Stage | Functional sequence | Exit condition |
|---|---|---|
| 0 | EC-00 | The four development checks pass. Production verification remains separate. |
| 1 | EC-01 → EC-02 → EC-04 | Approve complete compositions and frontend architecture before feature work. Then verify entry, grants and a typed result. |
| 2 | EC-03 → EC-06 | Select a real match, inspect an event and return to the same frame. |
| 3 | EC-07 → C0–C8 → Post-C8 corrections → EC-05 → EC-08 → EC-09 | Accept corrections before findings. Verify cell, finding, return and one edit. |
| 4 | EC-10 | Edit the briefing and preview permitted sections. |
| 5 | EC-11 → EC-12 | Verify management, all responsive layouts, reconstruction, cleanup, recovery and regression. |

| Step | Package | Deliverable | Required first within the graph |
|---:|---|---|---|
| 0 | EC-00 | [Development and Preview readiness](#step-0) | Owner-authorized readiness checks |
| 1 | EC-01 | [Workspace compositions, design system and frontend architecture](#step-1) | EC-00 |
| 2 | EC-02 | [Sign-in, permissions and navigation](#step-2) | EC-01 |
| 3 | EC-04 | [Existing services, jobs and evidence navigation](#step-3) | EC-02 |
| 4 | EC-03 | [Team selection and match context](#step-4) | EC-02, EC-04 |
| 5 | EC-06 | [Replay, timeline and event inspection](#step-5) | EC-03, EC-04 |
| 6 | EC-07 | [Image-based 2.5D map, heatmap and routes](#step-6) | EC-06 |
| Gate | C0–C8 | [Correction plan](EchoCore-Pre-EC-05-Correction-Plan.md) | EC-00, steps 1–6 and owner authorization |
| 7 | EC-05 | [Key Tactical Findings and reference scores](#step-7) | EC-03, EC-04, EC-07, accepted C8, Post-C8 corrections and explicit owner resumption |
| 8 | EC-08 | [Finding detail and linked intelligence](#step-8) | EC-05, EC-06 |
| 9 | EC-09 | [Economy, What-If and similar rounds](#step-9) | EC-06, EC-04, EC-08 |
| 10 | EC-10 | [Coach Briefing, reports and export](#step-10) | EC-08, EC-09, EC-07 |
| 11 | EC-11 | [Settings, notifications and administration](#step-11) | EC-02, EC-04, EC-10 |
| 12 | EC-12 | [Integrated acceptance and recovery](#step-12) | EC-10, EC-11 |

## Development gate

**EC-00 · REQ-VISION-45-000 · ADR-EC-00 · VERIFY-EC-00 · E2E-EC-00 · COMPLETED under 3.2**

C0 checks changed inputs and the existing schema 017 recovery point. Preview and Production may continue sharing Supabase. Preserve current access boundaries, roles, data and client behavior. No additional database, project, bucket separation or environment is required. Reuse unchanged configuration evidence.

Once correction implementation is authorized, C2 has standing authorization to create and apply necessary compatible migrations, including 018 and successors as needed, update the shared schema and Storage policies and resources, import metadata and upload licensed logos automatically. Reuse existing tables and buckets first. Shared effects are permitted within that scope. No per-change confirmation. Follow Evidence-and-Storage.md for proportional validation and recovery. This amendment starts no implementation and grants no Git or application release authority.

### 0.1 Branch strategy

Use `ShuaiLn/Valorant-Cloud9-x-JetBrains`. Production follows `main`. The one development and Preview branch is the **existing** `celeste-eureka`. The current review observed celeste-eureka locally. Retain the following original setup procedure for changed or missing baseline evidence only. At authorized execution verify repository identity without exposing remote credentials, inventory tracked, untracked and ignored inputs by safe counts, record local HEAD and preserve the owner's edits in a private byte-verified copy. Fetch the two named remote heads and inspect merge base, left/right counts, changed paths and overlapping edits. If the exact branch cannot be verified, stop here. Never create a substitute remote branch.

Use an existing local checkout or track the verified remote head in a separate clean worktree under the same branch name. Keep unrelated dirty work untouched. Reconcile both local and remote development tips without rewriting history. Review and integrate the latest main locally by fast-forward where possible, otherwise prepare a local integration for explicit owner review. Never merge automatically or change main. Keep both sides of conflicts until resolved and tested. Preserve these planning inputs byte-for-byte. Check ancestry, diff, working inventory, baseline validator, build, tests and rollback point. Abort an unsafe integration in the isolated worktree and preserve the original tips. No reset, force update or automatic discard.

### 0.2 Vercel configuration

The owner identifies `main` as the Production branch of the existing Vercel Git integration. Verify this binding **read-only**. Inspect the linked project and repository, branch, build root, ignore rules, deployment eligibility, automatic routing, protection, aliases and recoverable predecessor. Record a redacted snapshot. Preserve Production configuration, credentials and deployment identity. Report a mismatch to the owner. Never change Production, create a project, buy a domain or reroute shared infrastructure for a test.

For separately authorized hosted checks use the protected alias https://valorant-cloud9-x-jet-brains-git-celeste-eureka-ning17.vercel.app/. Verify that `celeste-eureka` builds in Preview and that its persistent protected URL resolves to the latest successful build for that branch. Record the sanitized alias and matched deployment and commit. Failed or unrelated builds must leave the last working alias intact. Limit any separately authorized correction to Preview.

Check variable **presence and scope only**, Preview origin, callback allowlist where used, API base, session and origin isolation, dispatch route, deployment protection and existing database access controls. Reuse matching denial evidence. Test changed permissions with scoped synthetic reads and rollback-only fixtures. Never send a test write to Production. Verify that server-only settings stay out of frontend artifacts. Never print values or inspect secrets. Preserve the working setup if a correction needs a separate grant.

### 0.3 Implementation and push restrictions

After owner authorization for the applicable work, implement locally on celeste-eureka. EC-00 alone grants no authority. Carry out in-scope local implementation, testing and authorized configuration autonomously. **Never execute `git push` to any branch.** Never create remote commits, merge a pull request, promote a deployment to Production, change remote history or perform a release. Only the repository owner pushes to `celeste-eureka` and creates and merges its release PR into `main`. Automation must never push, merge, promote or manually deploy. The existing Vercel Git integration handles deployments triggered by those owner actions. At each phase boundary report local changes, evidence, failed or blocked checks, rollback point and readiness for a manual owner push.

### 0.4 Development and Preview exit gate

EC-00 covers development and Preview readiness. Record each required check as PASS, FAIL, BLOCKED or NOT_RUN. Complete EC-00 only when all four checks pass.

| Check | Required evidence |
|---|---|
| DEV | Verified repository, preserved work and branch tips, clean isolated `celeste-eureka` worktree, baseline validation, build, tests and local rollback point |
| CONFIG | Read-only confirmation of the existing Production binding to `main` and the expected Git integration, with protected Preview routing reviewed |
| ISOLATION | Scoped variables, origin and session guards and existing logical access denials under §0.2. Shared infrastructure is permitted. |
| PREVIEW | Owner push to `celeste-eureka` triggers a successful automatic Preview build. Match the project, branch SHA, environment and persistent protected URL. Test login, one permitted read and one denied action. Verify Production identity is unchanged. |

Accept prior Preview evidence only if the checked commit, project, routing, protections and relevant configuration still match. A settings screenshot alone cannot establish a successful Preview. If Preview evidence is missing, record the specific owner action needed. On failure retain the last good protected alias and restore only affected authorized non-production configuration. Record dependency proof, sanitized configuration diff and owner handoff. Estimate 1–2 engineering days excluding owner actions and external waits.

**PASS unlocks EC-01 directly.** No Production merge, deployment rehearsal, release or historical Production merge evidence is required. An unverified required configuration or isolation check still blocks readiness. Keep release verification outside the implementation dependency graph.

### 0.5 Owner release and subsequent verification

When ready, the owner creates and merges the pull request from `celeste-eureka` into `main`. That single merge triggers the existing automatic Vercel Production workflow. Opening the PR alone does not release it. Never perform an extra merge, promotion or deployment to test the workflow.

After the actual owner-authorized release, record a separate **VERIFY-RELEASE** entry. Match the resulting main commit to the linked project, Production environment, successful build and live domain. Verify access protection, approved smoke checks and recovery of the previous release. On mismatch or failure, record the affected build, alert the owner and follow the approved rollback procedure under owner control. Do not claim a successful release without evidence. Preserve §12 pre-release security, access and recovery requirements.

## Mandatory reconstruction gates

**Reuse prevents duplicate development. The full Revision 3.3 specification determines the required depth of every feature.**

Define the complete user outcome and acceptance criteria before evaluating existing code. Reuse each validated part that meets those criteria. When a capability covers only part of the requirement, keep the valid parts and implement the rest, including new analytical methods, data models, processing, services, rendering and interactions as needed. The current API, data shape, screen or test suite sets no ceiling on the new experience. Never simplify a workflow, reduce analytical granularity, omit evidence or drop interactions to fit an existing implementation.

For EC-01 through EC-12, verify preserved behavior and the complete new outcome separately. Passing legacy regression tests alone cannot close a feature. A missing implementation requires engineering work. An actual restriction on access, evidence or resources requires the specified fallback and an explicit record of the affected claim. Preserve all such safeguards.

`UIUX plan.md` governs frontend composition, presentation, interaction and migration. **Complete Frontend Reconstruction + Backend Evolution + Validated Functionality Preservation.** Apply all seven strategy requirements to EC-01 through EC-12. Every package requires the eight fields in its reconstruction record. File lists identify migration sources, test inputs and target locations. They never prescribe reuse of legacy views or styling.

EC-01 must pass before feature implementation. Attach a composition and state inventory for all workspaces, an architecture decision, responsive flows and a design system. For each later package attach before-and-after capability mappings, protected rollback evidence, functional comparisons and visual review. Apply the removal check only after successful integration and validation. Remove obsolete code, check references and rerun affected consumers. EC-12 requires all twelve records and all §12.6 decisions.

**Responsive behavior is mandatory.** Support the complete workflow at all four desktop and laptop sizes, plus tablet and mobile in both orientations. Cover layout, input, reflow and state continuity using representative browser journeys and automated checks under §12.3. Record dimensions, orientation and input used. Distribute interactions across the sample.

| Layout | Composition and interaction |
|---|---|
| Tablet | Collapse navigation to an accessible outline. Stack the inspector below the map when the side column cannot fit. Keep the event rail and active time aligned, and compare charts on common axes. |
| Mobile | Full-width map, compact centered matchup, accessible navigation and inspector sheets, horizontally navigable timeline, one reading column, tap alternatives, direct transitions and stacked comparisons, table alternatives and keyboard briefing reorder. Preserve essential actions and state across both orientations. |

Use the wide layout measurements in plan §1.1 only where both columns fit. At smaller sizes release pinning when needed, keep the active selector within its section, and preserve selection, frame, draft, focus and scroll context on rotation. No inaccessible action, unintended page-wide horizontal scrolling, hidden evidence or touch-only dependency may pass. Local numeric table scrolling and deliberate pan or zoom stay available.

## Mandatory pre-EC-05 gate

The [C0–C8 cards](EchoCore-Pre-EC-05-Correction-Plan.md) and [identity release protocol](Evidence-and-Storage.md) retain their original scope. C8 passed locally. Preserve these decisions and evidence. Once authorized, apply the [Post-C8 corrections](Post-C8-UIUX-Correction-Plan.md) in place with focused checks and a concise issue summary for the owner's final visual and interaction review. No new stage, repeated C8 acceptance, package credit or release permission.

| Task | Outcome | Direct dependency | Required evidence |
|---|---|---|---|
| C0 | Baseline and change control | Owner approval and EC-00 through EC-07 in execution order | E2E-C0 |
| C1 | Composition, independent frontend and interaction primitives | C0 | E2E-C1 |
| C2 | Dated identity, licensed assets and synchronization | C0 | E2E-C2 |
| C3 | Selected-scope preparation and atomic state | C0 | E2E-C3 |
| C4 | Automatic registration display and shared camera | C1, C3 | E2E-C4 |
| C5 | Shell, selection and match switching | C1, C2, C3 | E2E-C5 |
| C6 | Unified map, replay and timeline | C4, C5 | E2E-C6 |
| C7 | Contextual spatial and heat inspection | C4, C5 | E2E-C7 |
| C8 | Integrated correction acceptance and recovery | C6, C7 | E2E-C8 |

### Correction acceptance scope

During C0–C7 share inputs and evidence across compatible tasks and run focused checks. At C8 combine visual, replay, map, responsive, metadata, integrity, security and recovery checks in one integrated review. Use §§12.3–12.5 for representative coverage and performance evidence. Neither separate Supabase infrastructure nor extra physical devices are prerequisites. Preserve actual authorization denials and record limitations. No correction execution starts under this planning amendment.

## Package cards

Use positive, negative, partial, denied and recovery cases for each affected surface. Reuse existing checks against matching inputs. Each step number points to the corresponding plan chapter. Browser paths are relative to `frontend/src` unless qualified. Listed legacy files identify functionality to migrate, never reusable presentation.

<a id="step-0"></a>

### 0. Development and Preview readiness · EC-00

**Stage 0** · REQ-VISION-45-000 · ADR-EC-00 · VERIFY-EC-00 · E2E-EC-00

**Revision 3.3** · Reuse shared Supabase and existing roles. Check changed inputs and recovery without additional environment prerequisites. Require C0, C2, C8.

- **Dependencies** — None. Integration with Owner-controlled Preview push or current matching Preview evidence.
- **Files** — Git worktree and linked Vercel project
- **Interface** — Preserve existing application and untracked inputs.
- **Reuse and gaps** — Configuration verification only. No schema, API or worker change.
- **Exit check** — Pass DEV, CONFIG, ISOLATION and PREVIEW under §0.4 to unlock EC-01 directly. Inspect main read-only. Verify the actual owner release separately under §0.5.
- **Recovery** — Preserve original branch tips and Production. Restore only authorized non-production configuration and the last good protected alias.

<a id="step-1"></a>

### 1. Workspace compositions, design system and frontend architecture · EC-01

**Stage 1** · REQ-VISION-45-001 · ADR-EC-01 · VERIFY-EC-01 · E2E-EC-01

**Revision 3.3** · Approve centered responsive compositions, glass interactions, popup stack, motion, capability projection and independent presentation graph. Require C1, C8.

- **Dependencies** — EC-00. Integration with EC-02 session fixtures.
- **Files** — theme.css, index.html, Access.tsx, Chart.tsx, echocore/design-system
- **Interface** — Define complete workspace compositions and responsive journeys first. Establish the new design system, render layers, component boundaries, navigation and state ownership before feature implementation.
- **Reuse and gaps** — Preserve validated appearance bootstrap behavior, preference validation and asset controls. Build a new semantic token system from §1.
- **Exit check** — Require complete composition and transition coverage under strategy §2, documented architecture and responsive behavior, and passing appearance, storage, focus, contrast, motion and six-surface checks. Theme changes add zero requests or analysis.
- **Recovery** — Retain the independent predecessor and its asset entry for rollback. Correct the new foundation before downstream feature work.

#### Reconstruction record · REQ-VISION-45-346 · E2E-EC-01-R

| Required field | EC-01 commitment |
|---|---|
| New composition | Compose sign-in, selection, every Analysis mode and detail, briefing, reporting, settings and administration as connected journeys. |
| Presentation to replace | Dashboard grid, global skin, page-specific spacing, old token and motion conventions. |
| Validated functionality | Pre-paint appearance, preference validation, asset rights, reduced motion and accessible focus. |
| Reuse or extend | Use the existing bootstrap behavior and asset checks. Derive semantic tokens from §1 and the new compositions. |
| New frontend | Define shell boundaries, route ownership, state lifetimes, render layers, type scale, responsive rules and interaction primitives. |
| Migration and regression | Map every surface in strategy §3 to a composition. Trace entry, recovery and return. Check appearance with invalid or blocked storage. |
| Visual and interaction acceptance | Map every workspace and state to the supported device classes before component work. Require zero unresolved compositions or transitions. Use representative browser and automated checks under §12.3. |
| Removal after validation | Keep legacy CSS outside the active import graph. Remove superseded rules after consumer migration, theme, first paint and restore checks. |

<a id="step-2"></a>

### 2. Sign-in, permissions and navigation · EC-02

**Stage 1** · REQ-VISION-45-002 · ADR-EC-02 · VERIFY-EC-02 · E2E-EC-02

**Revision 3.3** · Use floating controls and progressive Outline. Preserve isolated consent, Settings, notifications, sign-out and management. Require C1, C5, C8.

- **Dependencies** — EC-01. Integration with EC-11 management controls.
- **Files** — main.tsx, Access.tsx, Shell.tsx, Activity.tsx, api.ts, Device.tsx, echocore/app, echocore/state
- **Interface** — Construct a new sign-in, onboarding flow and three-workspace shell from EC-01. Bind authorized identity, typed navigation and a single activity feed before rendering.
- **Reuse and gaps** — Use auth.py, device_access and the existing updates feed. Project the authorized identity and purpose into the two product roles. Keep legacy transport and denial rules.
- **Exit check** — Test both roles, retired codes, stale sessions, renewal, keyboard-only navigation, deep links, Back, reload and retained jobs. Verify an authorized real directory and a denied read with no private request.
- **Recovery** — Roll back the entry as a unit. Revoke incompatible sessions and keep administrative access separate.

#### Reconstruction record · REQ-VISION-45-347 · E2E-EC-02-R

| Required field | EC-02 commitment |
|---|---|
| New composition | Give sign-in one primary action. Move into a three-workspace shell with a collapsible outline and separate administrative entry. |
| Presentation to replace | Access and consent markup, persistent dashboard sidebar, page routing and shell-local state. |
| Validated functionality | Code login, separate admin sessions, consent, revocation, device renewal, deep links and one updates feed. |
| Reuse or extend | Retain auth transport and purpose checks. Adapt destination fragments independently of old navigation. |
| New frontend | Build a new entry, route tree, shell, consent flow, session controller, focus restoration and navigation history. |
| Migration and regression | Exercise both roles, expiry, denied grants, sign-out, Back, reload and legacy destinations. Confirm one active feed per shell. |
| Visual and interaction acceptance | Reach each authorized destination by keyboard. No hidden management controls for participants, focus loss or stale content after logout. |
| Removal after validation | Retire old entry views and sidebar after every supported link and session transition passes. Keep compatibility readers and the independent rollback entry. |

<a id="step-3"></a>

### 3. Existing services, jobs and evidence navigation · EC-04

**Stage 1** · REQ-VISION-45-004 · ADR-EC-04 · VERIFY-EC-04 · E2E-EC-04

**Revision 3.3** · Integrate automatic readiness, authorized identity catalog, device joins, licensed asset resolution and atomic evidence return. Once correction implementation is authorized, automatically apply necessary compatible shared database and Storage changes, imports and licensed uploads. Keep existing clients and records intact. Require C2, C3, C5, C6, C8.

- **Dependencies** — EC-02. Integration with Authenticated session and an existing authorized scope fixture.
- **Files** — api.ts, device-worker.ts, echocore/services, echocore/navigation
- **Interface** — Create new progress, recovery and evidence navigation views. Bind typed API and Worker responses, cancellation, revision checks and Return independently of old screens.
- **Reuse and gaps** — Inventory handlers, tests, grants and missing capabilities. Reuse jobs, updates, scopes and schema 017. Deliver any required service, Worker or model extension through its authorized change path.
- **Exit check** — Compare retained readers with existing results. Exercise denial, expiry, stale replies, exact return and job recovery. Validate changed catalog objects, policies and prior readers with the C2 journal.
- **Recovery** — Disable the affected adapter, fence unfinished writes and retain compatible readers and authorized committed results.

#### Reconstruction record · REQ-VISION-45-349 · E2E-EC-04-R

| Required field | EC-04 commitment |
|---|---|
| New composition | Keep content during ordinary reads. Start Analysis shows only full-viewport measured progress and percentage. Keep cancellation and recovery accessible through Analysis Manager. |
| Presentation to replace | Page-specific loading overlays, job widgets, error panels and duplicated return state. |
| Validated functionality | Session isolation, scope revisions, job checkpoints, cancellation, retry, expiry and committed results. |
| Reuse or extend | Reuse API clients, device messages, updates and jobs. Extend missing view contracts without duplicating workers or polling. |
| New frontend | Share typed preparation, metadata and asset adapters, one activity feed, evidence history and accessible announcements. |
| Migration and regression | Replay out-of-order responses, expiry, partial completion and interruption. Compare committed results, permissions and return anchors. |
| Visual and interaction acceptance | Announce each transition once. A stale completion must never replace the visible selection or steal focus. |
| Removal after validation | Remove local job widgets only after all consumers use the shared controller and interrupted work resumes from the same checkpoint. |

<a id="step-4"></a>

### 4. Team selection and match context · EC-03

**Stage 2** · REQ-VISION-45-003 · ADR-EC-03 · VERIFY-EC-03 · E2E-EC-03

**Revision 3.3** · Use regional dialogs, dated identities, common result rows, integrated scoreboard selection and a single preparation action. Require C2, C3, C5, C8.

- **Dependencies** — EC-02, EC-04. Integration with EC-06 replay and EC-08 destinations.
- **Files** — Explorer.tsx, device-scope.ts, device-index.ts, echocore/selection
- **Interface** — Build a new selection workspace with regional search, explicit map instances, independent histories, advanced filters, optional focus, warnings and asset fallbacks.
- **Reuse and gaps** — Use scopes.options, scouting.choices, scopes.create, scopes.frozen and the device directory and scope commands. Extend selection, preview, paging and membership handling to support the full workspace.
- **Exit check** — Compare legacy and new memberships at day edges, 1/100/101/500, direct and separate histories. Test an actual incomplete record, missing asset, duplicate team name, compact desktop dialog and stale cursor.
- **Recovery** — Roll back to the protected selection build with its compatible scope reader. Expire incompatible snapshots without substituting records.

#### Reconstruction record · REQ-VISION-45-348 · E2E-EC-03-R

| Required field | EC-03 commitment |
|---|---|
| New composition | Pair team targets with regional search, graded asset fallbacks, glass match filters and one analysis action. Express relationships through team tabs and a direct encounter action. |
| Presentation to replace | Explorer forms, old filter arrangement, match tiles and context header. |
| Validated functionality | Team Explorer selection ownership, Latest Actual, frozen cohorts, roster filters and separate encounter histories. |
| Reuse or extend | Use scopes and directory producers. Deliver complete preview, paging and membership behavior across supported selection modes. |
| New frontend | Build a selection controller, accessible search lists, relationship switch, filter dialog and persistent match context. |
| Migration and regression | Compare exact membership, dates, order and participants on direct, independent, incomplete and empty samples. Reject stale results. |
| Visual and interaction acceptance | Select and edit both samples without losing context. No fabricated scoreboard or truncated team identity. Restore focus to the invoking control. |
| Removal after validation | Retire Explorer presentation after filters, entry links and both sample modes pass. Keep scope resolution and compatible saved references. |

<a id="step-5"></a>

### 5. Replay, timeline and event inspection · EC-06

**Stage 2** · REQ-VISION-45-006 · ADR-EC-06 · VERIFY-EC-06 · E2E-EC-06

**Revision 3.3** · Enter Analysis map-first. Verify smooth supported movement, one clock, concise selectors, downward flow and upward section stickiness. Require C3, C4, C5, C6, C7, C8.

- **Dependencies** — EC-03, EC-04. Integration with EC-07 overlays and EC-08 detail links.
- **Files** — Replay.tsx, ReplayBoard.tsx, Video.tsx, Death.tsx, moments.ts, echocore/replay
- **Interface** — Deliver a single Analysis workspace, integrated scoreboard, tactical stage, playback controls, event rail, inspection, trade drawer and verified video transitions around one paused frame.
- **Reuse and gaps** — Use observations, tracks, deaths, video and Worker open/view. Group existing events for display. Extend event projections and navigation to preserve every supported evidence link.
- **Exit check** — Test 4999/5000/5001 ms trades, simultaneous events, death, revival and gap on fixtures plus authorized real kill and response. Verify three-series switching, short-screen grouping and no scroll seeks. Keep video unlinked without publisher evidence.
- **Recovery** — Revert to original window reader. Retain a paused authorized frame and clear stale clocks.

#### Reconstruction record · REQ-VISION-45-351 · E2E-EC-06-R

| Required field | EC-06 commitment |
|---|---|
| New composition | Lead Analysis with one map, contextual panel and in-flow timeline, aligned event lanes, inspection dialog and one trade drawer. |
| Presentation to replace | ReplayBoard layout, old playback controls, event list, death modal and video page composition. |
| Validated functionality | Window paging, source clock, player states, trade rules, linked event snapshots and publisher offsets. |
| Reuse or extend | Use the existing replay, death and VOD producers. Extend missing event bindings without guessing offsets. |
| New frontend | Build the playback controller, scroll transform, event rail, player lanes, inspection dialog and independent video transport. |
| Migration and regression | Compare ticks, participants and trades across seeks, ties, page boundaries, revival, gaps and return from video. |
| Visual and interaction acceptance | Scrolling causes zero seeks. Explicit selection commits one coherent frame. Closing inspection restores focus to its event. |
| Removal after validation | Remove old transports and panels only after replay and video consumers pass continuity, keyboard and fallback tests. Keep independent readers. |

<a id="step-6"></a>

### 6. Image-based 2.5D map, heatmap and routes · EC-07

**Stage 3** · REQ-VISION-45-007 · ADR-EC-07 · VERIFY-EC-07 · E2E-EC-07

**Revision 3.3** · Apply the five §6.1 display states across map consumers. Preserve reference artwork without unsupported overlays, tilted relief, picking and right-panel controls. Require C4, C6, C7, C8.

- **Dependencies** — EC-06. Integration with EC-05 spatial detector inputs.
- **Files** — spatial.ts, heat-plane.ts, Heatmap.tsx, ReplayBoard.tsx, device-tactics.ts, echocore/spatial
- **Interface** — Deliver automatic historical projection, unmistakably tilted image relief, a shared camera, inverse hit testing and a contextual cell branch.
- **Reuse and gaps** — Use validated calibration, movement.density, heat-plane.ts and device-tactics.ts results. Extract any required cell semantics from Heatmap.tsx independently of its presentation. Supply missing distinct-round frequency when supported. Geometry remains optional.
- **Exit check** — Exercise all five §6.1 states, including reference art without hits, sparse ticks and recovery from depth loss. Compare projected players, events and cells against 2D within one CSS pixel. Check raw values, duplicate visits, unknown denominators, image mismatch and estimated mode.
- **Recovery** — Drop depth first. Preserve authorized artwork in 2D, suppress unsupported placement and retain selection. Raw XY requires genuine absence of renderable art and supported coordinates.

#### Reconstruction record · REQ-VISION-45-352 · E2E-EC-07-R

| Required field | EC-07 commitment |
|---|---|
| New composition | Use a visibly tilted fitted image with raised sides beneath one projected data plane. Share the right panel, aligned comparisons, flat legends and pinned cell evidence. |
| Presentation to replace | Heatmap canvas composition, map toolbar, marker presentation and detached spatial panels. |
| Validated functionality | Source coordinates, life gaps, grid values, independent denominators, calibrated transforms and art permissions. |
| Reuse or extend | Extract compatible heat-plane and device calculations. Add a supported distinct-round aggregate only where missing. |
| New frontend | Build layered rendering, camera and inverse picking, comparison controls, cell branch and equivalent evidence table. |
| Migration and regression | Compare raw cells, actors, shares, duration, frequencies and replay anchors before and after mode changes, zoom and renderer loss. |
| Visual and interaction acceptance | Verify all five display states, recognizable relief, glass controls and flat data. Require unchanged values and ≤1 CSS px error on projected anchors. No covered marker, unsupported hit or selectable halo. |
| Removal after validation | Retire obsolete drawing layers after picking, reference-only display and 2D recovery pass. Retain asset authorization checks. |

<a id="step-7"></a>

### 7. Key Tactical Findings and reference scores · EC-05

**Stage 3** · REQ-VISION-45-005 · ADR-EC-05 · VERIFY-EC-05 · E2E-EC-05

**Revision 3.3** · After C8, the Post-C8 corrections and owner resumption place Top 3 immediately under the timeline. Preserve View all, evidence and briefing without an overview shortcut. Inherit C8.

- **Dependencies** — EC-03, EC-04, EC-07, C8, Post-C8 corrections and owner resumption. Integration with Eligible spatial evidence only where supported.
- **Files** — scouting.ts, deaths.ts, matching.ts, device-worker.ts, echocore/findings
- **Interface** — Build a new findings list from validated observations. Show only finding text and reference score. Keep every supported family reachable.
- **Reuse and gaps** — Use historical classifiers and eligible rates. Add the missing cross-family merge and reference-v2 ordering once per permitted runtime. Cache contributions independently of focus.
- **Exit check** — Use one anchored observation, a repeated case, rich evidence and missing inputs. Check meaningful ordering, ties, no fabricated values and exact source links. No study threshold for a reference score.
- **Recovery** — Quarantine scoring revision, remove rankings and keep authorized event observations.

#### Reconstruction record · REQ-VISION-45-350 · E2E-EC-05-R

| Required field | EC-05 commitment |
|---|---|
| New composition | Place the short Key Tactical Findings list below the timeline with a single View all action. |
| Presentation to replace | Scattered result cards, repeated priority panels, inline diagnostics and evidence previews. |
| Validated functionality | Existing detectors, matched effects, support, contrary examples, observation identity and method eligibility. |
| Reuse or extend | Merge validated outputs across families. Add reference-v2 ordering only in the authorized analytical runtime. |
| New frontend | Build a list controller, stable row links, reference score column and focus-aware ordering state. |
| Migration and regression | Compare repeat orders, missing dimensions, single events, ties and rich samples. Retain unscored observations and verify no re-extraction on focus change. |
| Visual and interaction acceptance | Each row contains exactly one sentence and a score only when eligible. Hover and focus open no detail. View all exposes every eligible family. |
| Removal after validation | Retire summary components after all families and score states are reachable and detail links pass integration. Retain detector versions and legacy readers. |

<a id="step-8"></a>

### 8. Finding detail and linked intelligence · EC-08

**Stage 3** · REQ-VISION-45-008 · ADR-EC-08 · VERIFY-EC-08 · E2E-EC-08

**Revision 3.3** · Use scoped detail returns, common identities, glass controls, flat charts and section-bound navigation. Inherit C8.

- **Dependencies** — EC-05, EC-06. Integration with EC-07 map overlays, EC-09 basket links.
- **Files** — Dashboard.tsx, ScoutingRoom.tsx, Profiles.tsx, Lifecycle.tsx, Chart.tsx, echocore/intelligence
- **Interface** — Build Finding Detail, linked intelligence views, player strip, flat tables, radar and chart renderers. Link supporting and contrary evidence. Restore the list on Back.
- **Reuse and gaps** — Join existing dashboard, profiles, tracks, scouting and device results to authorized anchors. Extend detail analysis, evidence relationships and drill-down to the required depth.
- **Exit check** — Verify summary-only rows, explicit navigation, actual rates and counts, partial axes, same-family results, focus restoration and denied links at all four sizes.
- **Recovery** — Unlink incompatible targets. Preserve source-backed tables and the last compatible view.

#### Reconstruction record · REQ-VISION-45-353 · E2E-EC-08-R

| Required field | EC-08 commitment |
|---|---|
| New composition | Use a contextual detail view leading into a player strip, local sticky selector, linked charts, tables and evidence branches. |
| Presentation to replace | Dashboard grids, profile cards, old chart wrappers, intelligence tabs and inline finding expansion. |
| Validated functionality | Team, opponent, player, lineup, utility, Operator and Spike measures, historical comparisons and evidence bindings. |
| Reuse or extend | Use validated dashboard and profile results, ECharts and source links. Extend missing associations within permission. |
| New frontend | Build detail routing, an analytical section controller, new chart renderers, inspection branches and accessible tables. |
| Migration and regression | Compare all visible axes and measures with their producer. Test missing values, counterexamples, invalid jumps, replay and Back. |
| Visual and interaction acceptance | Opening detail never seeks. One replay action restores the selected event. Sticky navigation releases at section end and missing radar axes stay open. |
| Removal after validation | Remove prior pages and chart wrappers when every metric, supported destination and text alternative passes. Keep analytical functions and historical anchors. |

<a id="step-9"></a>

### 9. Economy, What-If and similar rounds · EC-09

**Stage 3** · REQ-VISION-45-009 · ADR-EC-09 · VERIFY-EC-09 · E2E-EC-09

**Revision 3.3** · Share the paused map, replace contextual controls, isolate one edit, suppress the timeline and preserve historical identity. Inherit C8.

- **Dependencies** — EC-06, EC-04, EC-08. Integration with EC-07 verified edits where supported.
- **Files** — Lab.tsx, PracticePanel.tsx, RoundEconomy.tsx, economy.ts, purchases.ts, phase7.ts, echocore/simulation
- **Interface** — Build a new economy inspector, comparison and contextual editor around validated prices, baskets, retrieval and timing. Replace standalone management with one transient edit, manual unknowns, explicit run, reset and exit. Use the seven controls in §9.2. Nest Economy Simulation under Scenario Comparison. Place Utility Coordination third and link to Settings → Simulation Details.
- **Reuse and gaps** — Use tactics.search, lab, simulation, purchases.ts and authorized device results. Extend baseline handling, basket analysis and historical retrieval to support the complete edit and comparison workflow. Preserve budget and model restrictions.
- **Exit check** — Test real eligible economy and past-only retrieval. Compare paired timing, insufficient observations, budget and charge rejection, cancellation races, hidden timelines and exact frame restoration. No win prediction. Verify the seven positions, compatible readiness in percentage points, actual draw counts, separate Wilson intervals and closed-form omissions. Reject stale details after edits or exit.
- **Recovery** — Cancel the run and restore the original paused event. Disable new adapters while retaining old records.

#### Reconstruction record · REQ-VISION-45-354 · E2E-EC-09-R

| Required field | EC-09 commitment |
|---|---|
| New composition | Align credit curves with round detail. Replace the inspection column with one transient edit and show alternatives after analysis. |
| Presentation to replace | Standalone Lab editor, purchase cards, existing simulation forms and disconnected comparison pages. |
| Validated functionality | Verified inventory and spending, price and payer checks, past-only search, eligibility, timing and cancellation. |
| Reuse or extend | Reuse economy, purchases, simulation and search methods. Extend the bound baseline, basket or prefix where required. |
| New frontend | Build the linked economy inspector, edit controller, seven ordered controls, scenario comparison, timing and retrieval views. |
| Migration and regression | Compare credits, receipt eligibility, supported timing outputs and retrieval tiers. Exercise invalid charges, stale runs, cancellation, Reset and Exit. |
| Visual and interaction acceptance | No playback timeline while editing. Exit restores the exact paused frame. No navigation initiates computation, billing or generation. |
| Removal after validation | Remove superseded editors once all allowed scenarios and historical read-only links pass. Preserve original records, restrictions and compatible readers. |

<a id="step-10"></a>

### 10. Coach Briefing, reports and export · EC-10

**Stage 4** · REQ-VISION-45-010 · ADR-EC-10 · VERIFY-EC-10 · E2E-EC-10

**Revision 3.3** · Use licensed dated identity, glass editing tools and flat printable content with eligible references only. Inherit C8.

- **Dependencies** — EC-08, EC-09, EC-07. Integration with EC-11 user controls.
- **Files** — Reports.tsx, echocore/briefing, echocore/workspace
- **Interface** — Compose a new flat document editor and reporting surfaces with reference rows, explicit detail links, outline, notes, bookmarks and approved preview actions.
- **Reuse and gaps** — Use reports.assemble, reports.brief and printing.print_view, export and download. Extend assembly and projection handling to support the full editing, ordering and authorized export workflow. Keep private drafts in memory.
- **Exit check** — Test 0–5 and larger initial sets, real match screen-only bookmarks and denied export. Compare permitted guide HTML/PDF at A4 and Letter. Revoke during assembly and download. Verify compact desktop editing and focus.
- **Recovery** — Disable projection writes, invalidate receipts and restore the compatible HTML path for eligible content.

#### Reconstruction record · REQ-VISION-45-355 · E2E-EC-10-R

| Required field | EC-10 commitment |
|---|---|
| New composition | Compose a continuous briefing document with an outline, editable notes and a footer leading to permitted print review. |
| Presentation to replace | Reports page layout, generated-content cards, legacy briefing controls and export dialogs. |
| Validated functionality | Final scored prefix, stable references, authorized notes, deterministic reports, HTML before PDF and one-use downloads. |
| Reuse or extend | Reuse assembly, printing and permission checks. Extend ordered projections only if needed. |
| New frontend | Build the document editor, session draft controller, outline, accessible reorder controls, flat AI report and print review. |
| Migration and regression | Compare ordering, manual edits, tombstones, duplicate prevention, print parity, expiry and revoked downloads. |
| Visual and interaction acceptance | Preserve focus and reading order across reorder and detail return. Flat report and briefing content with glass editing controls. No private content in print. |
| Removal after validation | Retire old report views only after eligible HTML and PDF paths and all denial cases pass. Keep historical report and receipt readers. |

<a id="step-11"></a>

### 11. Settings, notifications and administration · EC-11

**Stage 5** · REQ-VISION-45-011 · ADR-EC-11 · VERIFY-EC-11 · E2E-EC-11

**Revision 3.3** · Extend floating panels and Settings. Preserve roles, confirmation, appearance, motion, session isolation and activity history. Inherit C8.

- **Dependencies** — EC-02, EC-04, EC-10. Integration with EC-10 export controls.
- **Files** — Access.tsx, AISettings.tsx, Resources.tsx, Activity.tsx, DataCenter.tsx, echocore/administration
- **Interface** — Design independent administration and participant views using the existing authorized feed. Rebuild settings, scoped deletion, source notices, job recovery, toast history and the content allowlist. Include initial role and text guards in EC-02 and EC-04. Integrate Simulation Details and a separate read-only Administrator Diagnostics view for model internals, logs, performance and validation records.
- **Reuse and gaps** — Use auth, resources, updates and AI settings with existing grants and holds. Project only permitted redacted management summaries. Recheck permissions on cached reads.
- **Exit check** — Exercise actual authorized job recovery, paused and partial states, cross-code denials, role separation, scoped purge, legal notices and sign-out. Check English and absence of debug strings in DOM, accessibility tree and output. Test all four diagnostic areas, direct and cached Participant denials, stale admin sessions, redaction and isolation from exports. Verify Settings returns to the same paused edit.
- **Recovery** — Restore the protected settings build independently. Revoke stale sessions and preserve ledgers and unread history.

#### Reconstruction record · REQ-VISION-45-356 · E2E-EC-11-R

| Required field | EC-11 commitment |
|---|---|
| New composition | Group settings by task, with a notification history, scoped resource views and an independently authorized administration area. |
| Presentation to replace | Old settings forms, notification popovers, Data Center layout, admin screens and diagnostic panels. |
| Validated functionality | Unread receipts, job history, budget holds, scoped deletion, AI policies, separate administrator access and sign-out. |
| Reuse or extend | Use existing auth, updates, resources and AI controls. Extend only authorized, redacted projections. |
| New frontend | Build settings navigation, notification center, confirmation dialogs, activity history and isolated management routes. |
| Migration and regression | Test cross-code and role denials, cached reads, receipt counts, revocation, deletion scope and restoration of an active edit. |
| Visual and interaction acceptance | One notice per committed event. Alerts never move focus. No administrator data in participant DOM, accessible text, history or exports. |
| Removal after validation | Retire previous settings and admin views after every permitted control, denial, recovery and unread-state comparison passes. |

<a id="step-12"></a>

### 12. Integrated acceptance and recovery · EC-12

**Stage 5** · REQ-VISION-45-012 · ADR-EC-12 · VERIFY-EC-12 · E2E-EC-12

**Revision 3.3** · Verify final integration using compatible C8 evidence and targeted checks of changed paths. Require rendered quality, recovery and closure of all package records. Inherit C8.

- **Dependencies** — EC-10, EC-11. Integration with Owner-triggered Preview evidence.
- **Files** — frontend/e2e, frontend/src/*.test.ts, tests, scripts/package.py, .vercelignore, frontend/vite.config.ts
- **Interface** — Reconcile C8 and all twelve package records. Verify the final integrated build, reusing compatible evidence and covering changed paths, new features, permissions and recovery. EC-12 cannot absorb unresolved correction work.
- **Reuse and gaps** — Compare the retained API, Worker and any approved additions. Check schema 017 readers, jobs, budgets, eviction and numerical parity on compatible inputs.
- **Exit check** — Pass every §12.6 reconstruction dimension, applicable §12 budgets, permitted journeys, rollback and denials. Keep Preview and owner release evidence separate.
- **Recovery** — Restore the previous approved frontend and compatible readers. Recheck grants, surviving jobs, appearance and access. Leave release blocked on any required gap.

The EC-12 record follows in the integrated acceptance chapter.

## 12. Integrated acceptance and recovery · EC-12

**Build** — Reconcile C8 and all twelve package records. Verify the final integrated build, reusing compatible evidence and covering changed paths, new features, permissions and recovery. EC-12 cannot absorb unresolved correction work.

**Reuse** — Compare the retained API, Worker and any approved additions. Check schema 017 readers, jobs, budgets, eviction and numerical parity on compatible inputs.

#### Reconstruction record · REQ-VISION-45-357 · E2E-EC-12-R

| Required field | EC-12 commitment |
|---|---|
| New composition | Review every reconstructed workspace and its transitions against the EC-01 compositions as one product. |
| Presentation to replace | Residual dashboard mounts, obsolete routes, style imports, tokens, duplicated wrappers and unused frontend packages. |
| Validated functionality | All inventoried capabilities, compatible clients, evidence lineage, access denials, recovery and rollback. |
| Reuse or extend | Use retained test fixtures and independent comparisons. Extend regression coverage for changed contracts and cross-workspace journeys. |
| New frontend | Complete the reconstructed entry and shared controllers. Inspect active and lazy render trees, loaded assets and production build manifests. |
| Migration and regression | Reconcile all twelve records, run the full §12.6 review, exercise rollback and repeat affected checks after cleanup. |
| Visual and interaction acceptance | All required review dimensions pass with evidence. Zero unresolved composition deviations, lost capabilities or obsolete presentation imports. |
| Removal after validation | Require verified replacements, no remaining consumers, a working rollback and post-removal regression evidence. Keep required adapters and protected records. |

### 12.1 Integration cases

Include the twelve E2E-EC-xx-R migration and interaction checks from the package records. Apply all seven shared strategy requirements to each check.

| Test | Fixture or action | Required outcome |
|---|---|---|
| E2E-EC-00-A | All four §0.4 checks pass. No historical Production merge evidence exists. | EC-01 is eligible immediately. No release action is requested. |
| E2E-EC-00-B | In turn, omit each required check, mismatch the Preview SHA, expose a protected URL or allow a cross-environment read. | EC-00 cannot pass. Record the specific failure and preserve Production. |
| E2E-EC-04-A | Compare a retained result on the current and new views. | Same permission, identities, units, values and anchors. No duplicate processing, writes or polling. |
| E2E-EC-04-B | Use an existing heatmap summary with player-time share but no round frequency. Test both available and missing round-level evidence. | Keep share unchanged. With observable rounds, verify distinct counts, denominator, rate and links in the branch. Without coverage, retain measured facts and withhold the rate. A summary-only result fails when the required evidence is available. |
| E2E-EC-07-A | Toggle depth and select the same player and raw cell across zoom, fullscreen, theme and fallback. | Stable coordinates within one CSS pixel and identical values. Limitations appear together. |
| E2E-EC-07-B | Inspect seven confirmed entries across four of ten observable rounds, then remove denominator coverage. | Display 4/10 (40%) separately from seven entries. With unknown denominator retain supported facts and omit the rate. |
| E2E-EC-05-A | Compare one event, one match with known opportunities, several families and a missing comparison. | Preserve unscored facts. Admit the reference score when supported. Only qualified patterns claim recurrence. View all covers every supported family. |
| E2E-EC-08-A | Inspect collapsed rows, View all, keyboard focus, Finding Detail, View Replay and Back. | Only sentence and score before activation. Detail contains supported evidence and rates. One deliberate seek, then restore exact context. |
| E2E-EC-09-A | Open a fully eligible edit at the four target sizes. Enter Settings and return. | One instance of each §9.2 item in order. Economy inside item 2. Coordination at 3. No timeline, round change, implicit run or loss of draft. Reset and Exit remain distinct. |
| E2E-EC-09-B | Uniform window 3–10 s with deadline 7 s. Then run a synthetic paired fixture with 100 completed pairs, 60 baseline successes and 80 edited successes. | Uniform shows 57.1% with its assumption and no draws or interval. Paired shows 60% → 80%, +20 pp. Details show 100 simulations, baseline 50.2–69.1% and edited 71.1–86.7% at 95% Wilson confidence. No win claim. |
| E2E-EC-09-C | Remove baseline bounds, invalidate charges, change the edit, cancel and deliver a late result. | No invented interval, stale count or incompatible comparison. Preserve inputs for a valid retry. |
| E2E-EC-11-A | Open all four diagnostics areas as an authorized administrator. Then try navigation, direct retrieval and cached reads as Participant and after revocation. | Only authorized redacted summaries render. Denied requests return no content from those records. No leakage through DOM, assistive text, logs, exports or notifications. |
| E2E-EC-12-A | Inspect the map, tables, radar, heatmap, AI report and briefing in real browsers across representative layouts and themes. Open associated controls and overlays. | All six content surfaces stay flat. Interactive layers show recognizable frost or justified accessible fallback. No lost data, clipping or inaccessible actions. |
| VERIFY-RELEASE | Inspect only after the owner's actual merge. | Match the resulting main SHA, environment, live domain and protection. Record failed checks and owner recovery separately from EC-00. |

### Multi-series acceptance

Use 1, 5, 10, 11, 25 and 50 authorized series when available. Exercise 100/101 and 500/501 at the contract boundary. Verify preliminary versus final state and repeated A → B → C → A evidence switching across three selected findings, overlapping selections, identical requests, grant loss mid-switch, partial revocation, corrupt cache, retention cutoff, budget exhaustion, reload, worker restart and interrupted replacement. Force a candidate outside all per-series top lists to rank globally. Require exact ordered IDs, contributions and membership against independent full-batch output, zero stale or mixed frames, no duplicate in-flight transfer, no authorization overrun, zero valid events lost to pagination and no page over 524,288 UTF-8 bytes including its envelope. Check the boundary exactly and one byte over. Shrink a page at record boundaries and issue a bound cursor. Reject an oversized single record or load its bounded detail. Never truncate evidence.

Measure cold and warm analysis, switch latency, hit rate, restored and re-downloaded bytes, peak worker and device memory, storage, request counts, UI response and recovery outcomes per device. Apply §12 interaction budgets to cached work, including ≤100 ms first local feedback during cold retrieval. Use the strictest limits in Evidence-and-Storage.md. Require all recoverable test cases to restore their verified target or retain the authorized prior state with the specified recovery. Record uncached p95 independently, set the release budget from the authorized device baseline before accepting that workload and withhold unmeasured claims.

### 12.2 Walkthrough and layout checks

Use the EDG/BLG defense-preparation example only as a task description. Select the opponent, optionally the own team, choose Defensive Patterns and inspect compatible rounds on a chosen map such as Ascent. Derive opening distribution, first-death locations, equipment, Operator intervals, verified unoccupied zones and linked utility sequences only from permitted data. If a supported position tendency exists, open the holder, compare zones and inspect the relevant heatmap. Check both supporting and contrary examples. Switch focus without re-extraction. Return to the exact original frame, bookmark a fact and review the brief without action prompts in the printed text. Repeat with a single series, zero scored items and no map alignment. Never attribute a tactic or score to the example teams without evidence. Use eligible alternatives for integration tests and record actual identities privately.

Review the following decision points in each composition.

| Workspace | First impression and main action | Progressive state and return |
|---|---|---|
| Sign-in and selection | Quiet identity, code entry or isolated administration, then two team targets around VS | Consent appears only when required. Region filtering stays directly below team search. A chosen series exposes maps, optional filters and one start action. |
| Replay | Active real participants, centered map and clear playback target | Expand into the full rail and contextual panel. Match non-spatial fallback height to the usable information. Keep the first finding accessible without a scroll gesture. |
| Event investigation | Triggering portrait, participants, outcome and measured change | Close to a paused event. Trace one response, select a contribution, open a contrary example and return without losing the original death. |
| Detailed Analysis | Linked player strip and single local selector | Open Finding Detail without seeking. Open Analysis moves deliberately. Keep the surrounding page stable. |
| Single edit | Original moment, modified values and primary run action | Only justified differences appear. A failed edit retains inputs. Reset stays in place. Exit drops the edit and restores the paused frame. |
| Briefing | A readable document, outline and meaningful observations | Edit without losing order. Show only eligible footer actions. Omit controls, audit fields and workflow prompts from the final document. |
| Settings and administration | Reach the relevant source, work item or policy directly | Keep irreversible actions scoped, confirmed and recoverable where feasible. Check the current Simulation Details and the isolated Administrator Diagnostics view. Deny Participant access to diagnostics. |

### 12.3 Visual acceptance

Apply the C8 browser, interaction, data and recovery criteria once after C6 and C7 integrate. At EC-12 verify the integrated product including subsequent features. Carry forward matching results and exercise changes and their consumers. Rendered quality and actual motion require browser observation.

Assess these three dimensions together in the same representative browser journeys.

1. **Composition review** — Assess hierarchy, information density, alignment, whitespace, and page-specific layouts.
2. **Interaction review** — Inspect motion, contextual expansion, map continuity, selection behavior, and loading stability.
3. **Final product review** — Verify brand consistency, responsive behavior, accessibility, and removal of unnecessary visual elements.

Cover the four §1.1 sizes and widths 360, 768, 1024, 1280, 1440 and 1920 CSS px efficiently with automated layout and interaction checks. Sample desktop, laptop, tablet and phone, including orientation changes. Distribute Light, Dark, System, reduced motion, keyboard, touch, sign-in, selection, replay, dense events, analysis, reporting, settings and exceptional states across applicable cases. Check clipping, focus, controls and unintended seeks. No exhaustive manual cross-product.

Retain a small set of meaningful, sanitized private screenshots and only relevant, permitted IDE evidence from normal work. Reuse prior evidence. No capture campaigns or runs solely to gather evidence.

#### Mandatory Browser-Based Design Review

Do not consider successful compilation, passing unit tests, or functional implementation sufficient evidence of design quality.

Inspect the actual application in a browser. Prioritize changed surfaces, risky transitions and representative workflows.

Use automation to cover additional sizes and states. Expand the sample when a regression or material variation warrants it.

Evaluate the following across the sample.

- Overall composition.
- Visual hierarchy.
- Information density.
- Typography.
- Alignment.
- Spacing.
- Recognizable interactive frost and distinct flat analytical content.
- Background readability.
- Contrast.
- Navigation behavior.
- Sticky positioning.
- Modal appearance.
- Tooltip positioning.
- Overlay stacking.
- Map visibility.
- Timeline readability.
- Analytical branch placement.
- Cross-component consistency.
- Responsive behavior.

Observe important intermediate states during normal interaction.

Inspect scrolling transitions, expanded workspaces, opened modal dialogs, selected events, active analysis categories, floating details, collapsed states, and loading states.

Use actual browser interactions and performance inspection to evaluate animation smoothness.

Static screenshots alone are not sufficient to validate motion quality.

#### Independent Design Evaluation

Conduct a dedicated visual and interaction design review separately from code review and functional testing.

**Review criteria**

- Looks intentionally designed for tactical intelligence.
- Avoids generic AI-generated dashboard aesthetics.
- Communicates clear visual priorities.
- Maintains consistent but non-template-based layouts.
- Keeps six analytical content surfaces flat with readable glass interactions.
- Preserves spatial continuity.
- Provides meaningful micro-interactions.
- Feels responsive and fluid.
- Avoids unnecessary visual complexity.
- Supports efficient analytical workflows.

Identify weaknesses in composition, interaction, motion, visual consistency, and usability.

Do not dismiss design problems merely because the implementation is technically correct.

#### Iterative Visual Optimization

Fix observed design and interaction defects. Recheck affected states and downstream behavior, including motion and layout stability. Stop when criteria are met. No minimum number of passes or captures.

Do not treat the absence of errors as evidence of good design.

### 12.4 Functional and analytical acceptance

| Area | Required verification |
|---|---|
| Selection | Opponent-only analysis, independent histories, direct meetings, incomplete matches and sample preservation |
| Reference score | Supported order and example arithmetic, missing data, ties, deduplication, same-category results, a useful sparse case and full eligible coverage. Apply §7.4. |
| Replay | Event ordering, seeking, buffering, death, revival, pauses and missing observations |
| 2.5D | Recognizable image depth, stable actors and cells, inverse picking, permission checks and 2D recovery. Geometry checks apply only to features using verified geometry. |
| Heatmap | Sampling normalization, duration denominators, boundary clipping, missing windows and comparative scaling |
| Intelligence | Player and team calculations, evidence links, contradictory examples and unavailable metrics |
| What-If | Baseline isolation, seven-section order, conditional Simulation Details, validation, reset, cancellation, recovery and unsupported prediction suppression |
| Briefing | Automatic Top 5, deduplication, removal, ordering, annotations, draft isolation and export parity |
| Security | Cross-code denial, session isolation, expiry, revocation, private-device boundaries and stale evidence |
| English | Static source scan, runtime text inspection, accessibility strings, generated responses and extracted PDF text |
| Performance | Frame timing, interaction latency, browser memory, network calls, worker usage and layout stability |

Use the approved Python 3.12.8 interpreter, the existing pytest, Vitest and Playwright infrastructure, and independent real-data analytical comparisons where authorized.

Maintain regression coverage for the original backend and analytical implementations. Add new end-to-end journeys for EchoCore without rewriting archived acceptance results.

### 12.5 Performance and release gates

Reuse measured benchmarks where execution path, workload, device profile and assumptions still match. Measure changed rendering and interactions in the browser, separating cold and warm results. Sample typical replay, multi-series switching and dense events as relevant. Record browser, viewport, hardware, power, workload, duration, sample count and limits when known. Prefer standard and lower-power devices when available. Otherwise use representative browser profiles and controlled throttling where useful. Label emulation and unmeasured physical behavior. Missing additional hardware alone does not block C8 or unrelated work. Preserve budgets below and investigate regressions.

| Measure | Proposed acceptance |
|---|---|
| Standard replay | Target 60 FPS, median at least 58 FPS and p95 frame interval ≤20 ms on the standard device |
| Lower-power replay | Target stable 30 FPS, median at least 29 FPS and p95 ≤40 ms. Reduce blur and decorative detail first. |
| Local controls | p95 input to first visible response ≤100 ms |
| Cached seeking | p95 request to coherent map, sidebar and timeline frame ≤200 ms. No stale frame committed after a newer request. |
| Theme change | Zero analysis reruns and zero match downloads |
| Analysis Focus | Zero repeat downloads and zero additional historical extraction passes |
| Lifecycle | After 20 open/close cycles no leaked animation loops, old workers or orphaned requests. Stay within existing memory, storage and concurrency budgets. |
| Scroll, resize and seek | No unintended changes to clock, team or round. No layout overlap or content under the sticky selector. |

Use §0 routing and owner-controlled pushes. Verify changed schema and Storage paths proportionately under Evidence-and-Storage.md. Reuse matching migration and access evidence. Verify the protected Preview application when an owner-triggered build is available. Keep the compatible frontend, schema journal and checkpoint reader. Check rollback, stale projections and mixed readers on affected paths. Record Production release verification only after the owner release under §0.5.

### 12.6 Final completion criteria

#### Comprehensive frontend reconstruction review

EC-12 owns the final decision. Require 12/12 package records with the eight fields in strategy §7, linked evidence and a cleanup disposition. Record a separate outcome and evidence location for every dimension below. A missing required check, failed comparison or unresolved defect blocks acceptance. Verify integration, function and rollback before removal. Repeat affected reviews against the cleaned build. Preserve all existing analytical, security, resource and independent release gates.

| Dimension | Pass condition |
|---|---|
| Visual consistency | Check both roles and all three appearance modes against §1.2. Require flat analytical content and recognizable glass interaction surfaces, including overlays. |
| Composition and architecture | Compare every workspace and transition with its EC-01 design and route, component and state boundaries. Record zero unresolved deviations and zero embedded dashboard views. |
| Functional completeness | Reconcile 100% of inventoried capabilities to tested destinations or explicit plan citations for retirement. Require zero unexplained losses. Verify every new requirement against its own acceptance criteria. Zero scope reductions justified by legacy limitations or reuse convenience. |
| Analytical accuracy and evidence integrity | Compare equivalent authorized inputs with validated results and independent references. Enforce registered tolerances, exact discrete values and reachable authorized anchors. Zero stale or mixed frames. |
| Interaction quality | Complete primary and secondary flows, branch inspection, deliberate seeks and return. Zero unexpected navigation, seeks, generation, billing or lost drafts. |
| Responsive behavior | Support §1.1 layouts. Verify controls, reflow, orientation and state continuity through representative browser and automated coverage under §12.3. |
| Accessibility | Complete each workflow by keyboard. Verify focus, contrast, labels, text alternatives, zoom and reduced motion. Zero unreachable required actions. |
| Performance | Meet applicable §12.5 budgets with matching benchmarks or measured browser results. Record device limitations. No extra analysis or downloads from theme changes. |
| Security and authorization | Test both roles, cross-code access, expiry, revocation and restricted projections, including cache hits. Zero unauthorized reads, writes, exports or disclosures. |
| Regression and recovery | Require passing evidence for all required package tests, consumer checks, previous-client compatibility and rollback. Repeat affected checks after removal. |
| Obsolete presentation removal | Check source imports, routes, CSS, tokens, dependency inventory and active and lazy bundles. Zero obsolete presentation consumers or redundant compatibility layers. Record every required retained adapter and its consumer. |

#### Product completion

Require all applicable checks before marking implementation complete.

- The new frontend independently supports the complete intended workflow.
- Legacy presentation components are absent from the active application bundle.
- Every visible feature is connected to a real implementation.
- The reference score meets §7.4. Every displayed observation has a permitted source.
- Image-based 2.5D meets §6.1. Historical registration and optional geometry remain separate decisions.
- Analytical selections remain synchronized across replay, findings, intelligence, and briefing.
- Unsupported claims and unavailable data remain accurately represented.
- Every maintained project surface consistently uses professional English.
- Previous functionality and recovery capabilities remain protected through compatibility testing.
- Visual review and iterative refinement are complete.

Implementation acceptance remains separate from Production release authorization. Preserve all existing grants, 47 predictive holds, no historical external AI or export and no paid testing. Independent access (ISSUE-008, VERIFY-037, E2E-67) remains unverified. Before an authorized final release verify a fresh Participant code in a clean browser with the workstation offline, no platform login or bypass, no local worker or special setup, and both cold and cached journeys through renewal and reporting. A protected Preview cannot prove this. Monitor the authorized journey through judging. No Phase 9 action follows from this plan.

### Handoff and progress

Keep Delivery-Graph.json and Progress.md together. Log VERIFY-RELEASE separately after the owner release. Its absence cannot block implementation. Continue from HANDOFF-EC-C8-001. Track the Post-C8 corrections separately. Complete them and obtain owner resumption before EC-05. Establish exact baseline and dependency evidence before a transition. Record PLANNED → IN_PROGRESS → IN_REVIEW → COMPLETED, preserving BLOCKED and FAILED attempts with trigger, owner and affected claims. A retest appends a dated result. One completed package earns one count over twelve. Track EC-00 separately. Stage completion requires every assigned package and its integration evidence. Historical Completion, current health, available real data, model validation and release authorization are independent. Keep the earlier 72/78 denominator unchanged.

At interruption save the bounded checkpoint, outstanding holds, generation, next unprocessed step and versioned references privately. Record a sanitized handoff in English with start/stop time, branch, code digest, changed and untracked inputs, API, migration, policy, test commands, results, visuals, limitations, recovery path and next executable step. Review all six existing management files for impact and retain historical bytes. Record decisions in this revision's change ledger and update EchoCore progress last. On resume compare pins, grants and unfinished work before continuing. Repeat only affected checks and mandatory acceptance boundaries. At each phase end include manual push readiness and verification outstanding after an owner action.

**Ready when** — Pass every §12.6 reconstruction dimension, applicable §12 budgets, permitted journeys, rollback and denials. Keep Preview and owner release evidence separate.
