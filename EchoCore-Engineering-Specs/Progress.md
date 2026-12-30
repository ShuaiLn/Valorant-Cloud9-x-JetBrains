# EchoCore | Delivery ledger · Revision 3.3

22 December 2026 · celeste-eureka · 530e176 + local EC-05 and EC-08 through EC-12 · API v1 · schema 020 · HANDOFF-EC-12-001

**EC-00 completed separately · EC-12 accepted locally · 12/12 (100%) · corrections 9/9 · Stage 5 complete locally**

[Original implementation history](../docs/echocore/3.2/Progress.md) · [Last original package handoff](../docs/echocore/3.2/HANDOFF-EC-07-001.md) · [3.3 changes](EchoCore-Revision-3.3-Change-Report.md) · [Correction plan](EchoCore-Pre-EC-05-Correction-Plan.md)

**Owner Preview review pending.** [C8 accepted locally](../docs/echocore/3.3/workspace.md) · [Foundation and catalog evidence](../docs/echocore/3.3/foundations.md). The separate [Post-C8 UI/UX plan](Post-C8-UIUX-Correction-Plan.md) was implemented locally under owner authorization. Owner resumed EC-05 on 21 December. See the [EC-05 handoff](../docs/echocore/3.3/EC-05.md) and [EC-08 handoff](../docs/echocore/3.3/EC-08.md). [EC-09 handoff](../docs/echocore/3.3/EC-09.md). [EC-10 handoff](../docs/echocore/3.3/EC-10.md). [EC-11 handoff](../docs/echocore/3.3/EC-11.md). Current [EC-12 handoff](../docs/echocore/3.3/EC-12.md). Release blocked.

## Original package decisions and current prerequisites

Each COMPLETED decision applies to its named build and verification scope. The prerequisite column describes the 3.3 graph. Preserve all earlier attempts including EC-00-001 and 002.

| Package | Stage | Status | Prerequisites before stage grouping | Verification |
|---|---|---|---|---|
| EC-00 | 0 | [COMPLETED](../docs/echocore/3.2/HANDOFF-EC-00-003.md) | DEV + CONFIG + ISOLATION + PREVIEW (§0.4) | VERIFY-EC-00 |
| EC-01 | 1 | [COMPLETED](../docs/echocore/3.2/HANDOFF-EC-01-001.md) | EC-00 | VERIFY-EC-01 |
| EC-02 | 1 | [COMPLETED](../docs/echocore/3.2/HANDOFF-EC-02-001.md) | EC-01 | VERIFY-EC-02 |
| EC-04 | 1 | [COMPLETED](../docs/echocore/3.2/HANDOFF-EC-04-001.md) | EC-02 | VERIFY-EC-04 |
| EC-03 | 2 | [COMPLETED](../docs/echocore/3.2/HANDOFF-EC-03-001.md) | EC-02, EC-04 | VERIFY-EC-03 |
| EC-06 | 2 | [COMPLETED](../docs/echocore/3.2/HANDOFF-EC-06-001.md) | EC-03, EC-04 | VERIFY-EC-06 |
| EC-07 | 3 | [COMPLETED](../docs/echocore/3.2/HANDOFF-EC-07-001.md) | EC-06 | VERIFY-EC-07 |
| EC-05 | 3 | [COMPLETED](../docs/echocore/3.3/EC-05.md) | EC-03, EC-04, EC-07, C8, Post-C8 corrections and owner resumption | VERIFY-EC-05 |
| EC-08 | 3 | [COMPLETED](../docs/echocore/3.3/EC-08.md) | EC-05, EC-06 | VERIFY-EC-08 |
| EC-09 | 3 | [COMPLETED](../docs/echocore/3.3/EC-09.md) | EC-06, EC-04, EC-08 | VERIFY-EC-09 |
| EC-10 | 4 | [COMPLETED](../docs/echocore/3.3/EC-10.md) | EC-08, EC-09, EC-07 | VERIFY-EC-10 |
| EC-11 | 5 | [COMPLETED](../docs/echocore/3.3/EC-11.md) | EC-02, EC-04, EC-10 | VERIFY-EC-11 |
| EC-12 | 5 | [COMPLETED](../docs/echocore/3.3/EC-12.md) | EC-10, EC-11 | VERIFY-EC-12 |

## Revised compliance · separate from original acceptance

The submitted Preview screenshots show presentation gaps. Local implementation inspection supports the correction scope. The historical EC-07 local paths were HEALTHY for that build. C8 local checks HEALTHY and visual review PASS for corrected paths. See the [reconstruction decisions](../docs/echocore/3.3/workspace.md). Preview and Production health UNKNOWN. Local reconciliation is complete under HANDOFF-EC-12-001. Release BLOCKED. Preserve independent access, prediction, grant, resource and measurement holds.

| Decision | Prerequisites | Status | Evidence required |
|---|---|---|---|
| C0 · Baseline and change control | Owner authorization and seven original decisions | PASS | E2E-C0 |
| C1 · Composition, independent frontend and interaction primitives | C0 | PASS | E2E-C1 |
| C2 · Dated identity, licensed assets and synchronization | C0 | PASS | E2E-C2 |
| C3 · Selected-scope preparation and atomic state | C0 | PASS | E2E-C3 |
| C4 · Automatic registration display and shared camera | C1, C3 | PASS | E2E-C4 |
| C5 · Shell, selection and match switching | C1, C2, C3 | PASS | E2E-C5 |
| C6 · Unified map, replay and timeline | C4, C5 | PASS | E2E-C6 |
| C7 · Contextual spatial and heat inspection | C4, C5 | PASS | E2E-C7 |
| C8 · Integrated correction acceptance and recovery | C6, C7 | PASS | E2E-C8 |

## Mandatory reconstruction evidence · Revision 3.3 only

For each package, record retained capabilities and their regression evidence separately from tests of the complete Revision 3.3 outcome. Identify any remaining gap and its owner. Existing coverage alone earns no completion credit. Use E2E-EC-04-B to check partial reuse and the EC-12 functional completeness criterion to reconcile all outcomes.

C1 renews EC-01 compositions, states, motion and architecture. Apply the original requirements plus REQ-VISION-45-358 through REQ-VISION-45-400. This table tracks only revised evidence. No authorization to remove functionality or change the protected predecessor.

| Step | Package | Requirement | Test | Composition and migration | Visual review | Removal |
|---:|---|---|---|---|---|---|
| 1 | EC-01 | REQ-VISION-45-346 | E2E-EC-01-R | PASS | PASS | PASS |
| 2 | EC-02 | REQ-VISION-45-347 | E2E-EC-02-R | PASS | PASS | PASS |
| 3 | EC-04 | REQ-VISION-45-349 | E2E-EC-04-R | PASS | PASS | PASS |
| 4 | EC-03 | REQ-VISION-45-348 | E2E-EC-03-R | PASS | PASS | PASS |
| 5 | EC-06 | REQ-VISION-45-351 | E2E-EC-06-R | PASS | PASS | PASS |
| 6 | EC-07 | REQ-VISION-45-352 | E2E-EC-07-R | PASS | PASS | PASS |
| 7 | EC-05 | REQ-VISION-45-350 | E2E-EC-05-R | PASS | PASS | PASS |
| 8 | EC-08 | REQ-VISION-45-353 | E2E-EC-08-R | PASS | PASS | PASS |
| 9 | EC-09 | REQ-VISION-45-354 | E2E-EC-09-R | PASS | PASS | PASS |
| 10 | EC-10 | REQ-VISION-45-355 | E2E-EC-10-R | PASS | PASS | PASS |
| 11 | EC-11 | REQ-VISION-45-356 | E2E-EC-11-R | PASS | PASS | PASS |
| 12 | EC-12 | REQ-VISION-45-357 | E2E-EC-12-R | PASS | PASS | PASS |

For each attempt record the eight commitments in the [delivery cards](Delivery-and-Acceptance.md), the actual composition revision, capability mapping, dependencies, contracts, grants, before-and-after checks, retained adapters, rollback evidence, deletion inventory and post-removal results. Retain the existing test categories separately. EC-12 needs 12/12 reconciled records, all eleven dimensions passed and no unverified removal.

## EC-00 readiness record · historical [attempt 003](../docs/echocore/3.2/HANDOFF-EC-00-003.md)

| Required check | Status | Historical scope |
|---|---|---|
| DEV | PASS | Repository, preserved work, branch tips, local checks and recovery point on celeste-eureka |
| CONFIG | PASS | Existing main Production binding and Git integration, inspected read-only |
| ISOLATION | PASS | Preview variable scope, origins, sessions, database separation, test denials and security |
| PREVIEW | PASS | Owner-triggered build, matching branch SHA, protected persistent URL, login, allowed and denied operations |

All four PASS results complete EC-00 and unlock EC-01 directly. No Production merge, historical merge evidence or deployment test is required. The owner alone pushes to celeste-eureka and opens and merges the release PR into main. Vercel Git integration handles automatic deployments. Automation must never push, merge, promote or deploy manually.

## Release record outside the implementation gate

**VERIFY-RELEASE · NOT_RUN**. After the actual owner-authorized release, record PR, main SHA, Vercel environment and build, live domain, protection, permitted smoke checks, rollback predecessor, outcome and owner follow-up. Missing release evidence does not block EC-01.

## Revision 3.3 acceptance references

- EC-04 checks existing producer parity before new bindings. EC-07 covers relief, alignment and tactical cell data.
- EC-05 and EC-08 separate descriptive findings, reference scores and explicit detail navigation.
- EC-09 covers the seven What-If positions, Utility Coordination and conditional Simulation Details. Use E2E-EC-09-A through C.
- EC-11 covers authorized Administrator Diagnostics, denial, redaction and session isolation. Use E2E-EC-11-A.
- EC-12 checks all eleven reconstruction dimensions, using representative browser journeys, automated layout checks and compatible C8 evidence under §12.3.

## Append one record per attempt

- Identity · HANDOFF-EC-xx-nnn, package, start and stop, owner, prior decision, dependency evidence, scope and branch pins
- Work · files, build, API and schema versions, environment and permission impact, decision and rollback alternative
- Checks · Unit / Integration / E2E / Real-data Validation / Model Validation / Coach Evaluation, each PASS, FAIL, NOT_RUN, BLOCKED or justified NOT_APPLICABLE
- Results · measured resources, expectations, observations, redacted evidence references, current health, remaining gaps and trigger
- Resume · last committed step, compatible reader, next action, blocker, manual push readiness and owner-triggered checks. Never push from automation.

## HANDOFF-EC-PLAN-0033-A · targeted amendments

2026-12-21T01:29:16-08:00 to 2026-12-21T01:35:57-08:00 · Owner amendments to Revision 3.3 only. Original seven decisions retained. C0–C8 edges unchanged, 0/9 accepted. No correction execution, schema change, import, upload, deployment or release. The six historical management records remain unchanged.

- **C0, C2 and C8** · Once correction implementation is authorized, necessary compatible shared Supabase migrations after 017, Storage changes, metadata imports and authorized logo uploads proceed automatically. Reuse existing resources. Check changed permissions, data integrity and recovery proportionately. No separate project, independent Preview database or per-change confirmation.
- **C4** · Preserve approved artwork through reference-only display before Raw XY. Missing spatial evidence never justifies unsupported placement.
- **C0–C8** · Reuse compatible work, test affected paths, integrate once at C8 and record representative browser results and any unmeasured physical-device behavior. See [targeted checks](Verification.txt). The manual Git and application release process stands.

**Next** · Await authorization to begin C0. Historical progress, current health and release holds are unchanged.

## HANDOFF-EC-PLAN-0033 · prior planning review

2026-12-21T00:29:50-08:00 to 2026-12-21T00:52:37-08:00 · Original dependency evidence through HANDOFF-EC-07-001. Reviewed all 13 indexed screens and request §§0–39 against the local worktree, existing services and recovery records. Revised the design authority, compatibility copies, cards, graph, interfaces, metrics presentation, storage and trace. Added the correction plan and change report. See [offline checks](Verification.txt). Historical management files, application, schemas, environments and recovery images unchanged. No migration, quota use, IDE evidence, commit, push or deployment. No owner push requested.

Keep the accepted EC-07 rollback boundary and existing private evidence. All nine corrections await approval. Open dependencies include scoped target and Storage verification, provider permissions and budget, visual projection support, real browser and device evidence. VERIFY-008, ISSUE-008, VERIFY-037, all 47 prediction holds and the independent release gate remain. Record future attempts against the matching graph and reader. Update this ledger after decisions, retaining failure and retest history.

## Archived planning entries · superseded status

The entries below predate the 3.2 implementation handoffs. Their status and next action apply only at the recorded times.

## Revision 3.2 planning review

2026-12-20T00:47:40-08:00 to 2026-12-20T01:06:31-08:00 · f3bf2ed9ec70 · Documentation only

Updated the plan, engineering specifications and offline specification checks.
The [change report](EchoCore-Revision-3.2-Change-Report.md) records source review,
scope and decisions. [Verification](Verification.txt) records the checks and limits.
No change to application code, schema 017, API v1, grants or environments.
The previous plans are preserved. EC-00 remains NOT_RUN pending separate execution
authorization. No package credit, owner push, deployment or Phase 9 work occurred.

## Mandatory reconstruction planning review

2026-12-20T01:17:33-08:00 to 2026-12-20T01:25:10-08:00 · Local f3bf2ed9ec70 · Planning only

Applied REQ-VISION-45-339 through REQ-VISION-45-357. Updated the design authority, package commitments, capability migration, safe removal and acceptance evidence. See the [change report](EchoCore-Revision-3.2-Change-Report.md) and [checks](Verification.txt). All 12 implementation decisions remain pending. API v1, database 017, settings, deployment and historical records are unchanged. No execution authorized. The next gate remains EC-00 if separately commissioned.

## Reuse clarification · Planning only

2026-12-20T01:32:25-08:00 to 2026-12-20T01:34:25-08:00 · f3bf2ed9ec70 · Clarified REQ-VISION-45-329 and REQ-VISION-45-342 across all twelve packages. Retain complete feature depth and test partial matches. See [verification](Verification.txt). No application, API, schema, authorization or progress transition. EC-00 remains pending separate authorization.

## 21 December 2026 · C1 foundation

01:54–02:44 Pacific · [E2E-C1 and C2 journal](../docs/echocore/3.3/foundations.md). Interaction foundation passed locally. Component migration and independent visual review remain open. Schema 018 applied locally and on shared Supabase. C2 and C3 in progress. Root management review retained immutable package assignments, issues, decisions, benchmarks and historical completion. Current agent instructions cover the nine active authorities. No Git or application release action.

## 21 December 2026 · C3 preparation

01:54–02:49 Pacific · [E2E-C3](../docs/echocore/3.3/foundations.md). Local preparation passed. C4 started on C1 and C3. C2 remains open for licensed asset handling and local catalog association. C5 depends on C2. No change to the remaining acceptance and release holds.

## 21 December 2026 · C4 map scene

02:49–03:02 Pacific · [E2E-C4](../docs/echocore/3.3/scene.md) passed locally. Public asset and synthetic scene checks are separate from operational replay validation. Preserve legacy reader evidence on the predecessor. C2 remains the open prerequisite for C5.

## 21 December 2026 · C2 delivery and C5 start

01:54–03:11 Pacific · [E2E-C2](../docs/echocore/3.3/foundations.md) passed for permitted metadata and fallback. Schema 019 applied locally and on shared Supabase. Asset delivery remains inactive without licensed objects. C5 starts at 03:11 on C1–C3. No application deployment or owner workflow change.

## 21 December 2026 · C5 shell and selection

[Workspace evidence](../docs/echocore/3.3/workspace.md) records E2E-C5. C6 and C7 started at 03:39 Pacific with C4 and C5 accepted. Preserve the validated timing, access and projection contracts. C8 remains pending.

## 21 December 2026 · Replay and spatial integration

[E2E-C6 and E2E-C7](../docs/echocore/3.3/workspace.md) passed their local boundaries. C8 began at 03:52 Pacific on the integrated workspace. Verify package closure, regressions, rendered states and source recovery before acceptance.

## 21 December 2026 · HANDOFF-EC-C8-001

03:52–04:11 Pacific · [E2E-C8 acceptance and recovery](../docs/echocore/3.3/workspace.md) on the [3.3 delta](../docs/echocore/3.3/changes-c8-001.json). C6 and C7 integrated. Local PASS including the 736-member disk restore. The first six reconstruction rows cover this correction boundary. No additional package credit, release decision or hosted application verification. Retain EC-07 for rollback, schema 019 journal, owner-only Git workflow and all independent holds. Await explicit owner resumption before EC-05.

## 21 December 2026 · Post-C8 UI/UX planning · REQ-VISION-45-401

13:07–13:15 Pacific · Reviewed supplied Preview views and affected source at 06389c0. Authentication findings are source-only. Preview presentation issues remain open. Updated the [targeted plan](Post-C8-UIUX-Correction-Plan.md), governing UI requirements, workflow and sequencing. Documentation checks only. No implementation, data, API, schema, evidence, authorization or completion change. Preserve HANDOFF-EC-C8-001. Next, await owner review before work on entry and navigation, Selection, then Replay and map fit. The owner performs final visual and interactive review.

13:19 Pacific · Clarified removal of the floating timeline status summary. Corrected the three transposed EC-07 and EC-05 statuses against the [C8 reconstruction review](../docs/echocore/3.3/workspace.md#reconstruction-review). It covers EC-07. EC-05 remains unstarted. No retest, new acceptance or change in totals.

## 21 December 2026 · Post-C8 local implementation · REQ-VISION-45-401

13:23–13:34 Pacific · Owner authorized the updated plan after HANDOFF-EC-C8-001 on celeste-eureka at 06389c0. [Frontend changes](../docs/echocore/3.3/changes-post-c8-001.json) preserve the C8 baseline. Corrected sign-in, outline, Selection, preparation and series layout. Simplified replay controls and event choices, removed floating status and fitted relief to artwork with shared picking. No API, schema, grant, environment, release or package change.

TypeScript and 38 focused entry, selection, preparation, replay and spatial tests passed. Edge checked both sign-in roles at 1440 and 375 px in dark and light, plus outline dismissal and focus with a simulated session. Pinned Breeze and Ascent fit scales were 1.176 and 1.202. A test cell round-tripped after zoom and pan. The initial validator flagged changed C8 inputs and the instruction size limit. Added a separate pin chain and shortened current instructions. SDK 3.12.8 scripts.validate passed. No C8 rerun.

Next, owner Preview review of live selection, cancellation and retry, playback and map clearance across modes, panel changes and fullscreen. These interactions were not verified end to end here. Retain C8 recovery, release holds, 72/78 and 6/12. EC-05 requires separate owner resumption.

### Preview authentication correction · 2026-12-21 13:40–13:43 Pacific

Owner-requested local change on 913331b. The protected branch alias matched the build. Preview session logs showed the deployment hostname. Failed POST headers were unavailable. Reproduced the single-origin 403 locally. Backend configuration and auth now accept exact Vercel branch and deployment origins for celeste-eureka Preview and require matching Host. Worker and sync origins, API, schema and hosted settings unchanged.

Six local cases passed with SDK 3.12.8 using tests/test_production_auth.py (test_preview_sign_in, test_production_admin_session, test_existing_code_permissions[participant]) and tests/test_access.py::test_admin. Owner deployment and live verification of both roles remain pending. No package or release change. EC-05 remains paused.

### Protected Preview authentication verification · 2026-12-21 13:47–13:51 Pacific

Owner-authorized targeted diagnosis. Vercel resolved the branch alias to 49297d8. Preview APP_BASE_URL for this branch matched the alias. Session logs at 13:45:19 and 13:46:34 still targeted 913331b. Direct hosted POSTs and Edge form submissions with synthetic invalid inputs reproduced both roles' 403 on the older deployment URL. Its backend.auth.origin requires the canonical alias. On 49297d8 both roles reached 401 at the alias and deployment URL (direct), also 401 in Edge at the alias. Cross-origin POSTs from the old origin to the alias remained 403. Use the branch alias for review.

Original failed POST headers and runtime forwarded headers unavailable. Valid credential sessions untested. No application, configuration, schema or release change. EC-05 paused.

### Replay presentation cleanup | 2026-12-21 14:02-14:06 Pacific

Owner-requested local UIUX update on 49297d8 after Post-C8. Aligned numeric player rows, simplified Replay and Spatial hover text and removed the two header shortcuts. Automatic reveal and the Heatmap death filter remain. Targeted rendered row and tooltip checks, changed-module TypeScript diagnostics, mode source checks and whitespace checks passed. Browser behavior untested. No data, API, schema, release or package changes. Owner Preview review pending. EC-05 remains paused.

Owner-requested scoreboard cleanup | 2026-12-21 14:06-14:07 Pacific | 49297d8 local. Updated UIUX and removed the stacked icon and grid column. Targeted syntax, trigger, navigation, layout source and whitespace checks passed. Browser review pending. EC-05 remains paused.


### HANDOFF-EC-05-001 · 2026-12-21 14:28–15:16 Pacific

Explicit owner resumption on clean celeste-eureka 530e176 after EC-03, EC-04, EC-07, local C8 and Post-C8. The historical pauses above remain recorded. PLANNED → IN_PROGRESS → IN_REVIEW → COMPLETED locally. [VERIFY-EC-05, corrections, acceptance and limits](../docs/echocore/3.3/EC-05.md) · [versioned source changes](../docs/echocore/3.3/changes-ec05-001.json). Original graph and management baselines retained. EchoCore 7/12 plus EC-00. Historical 72/78.

Key Tactical Findings now use shared reference-v2 Worker calculations, full-scope aggregation, focus reuse, source-checked replay links, bookmarks and a final-only Briefing prefix. The local participant manifest is additive under API v1. Schema 019 and deployment settings unchanged. Two local Edge paths HEALTHY. No large-workload, hosted, model or coaching-benefit qualification. Keep all existing license, release and access holds.

Pre-decision image EchoCore-EC05-20261221-151455 restored 753 source members with SHA-256 517ee27b02d968422c67fe2182ab1ee5238e57eacc9d05bd2a3f15147cd88a13. The matching ledger image uses the same exclusive scripts.echocore_findings procedure and its own private sidecar. Owner controls commit, push and Preview review. EC-08 is the next graph node and was not started.

### HANDOFF-EC-08-001 · 2026-12-21 15:22–15:55 Pacific

Owner authorized EC-08 after EC-05 and EC-06. Local celeste-eureka 530e176 with all 753 EC-05 inputs verified against the restored ledger image. PLANNED → IN_PROGRESS → IN_REVIEW → COMPLETED locally. [ADR-EC-08, VERIFY-EC-08 and limitations](../docs/echocore/3.3/EC-08.md) · [source changes](../docs/echocore/3.3/changes-ec08-001.json). EchoCore 8/12 plus EC-00. Historical 72/78. The earlier EC-05 reconstruction cells remain as recorded on that image. See its accepted handoff and this integrated retest for the list and evidence consumers.

The contextual detail replaces the automatic moment preview for finding links. The linked workspace replaces the old primary section picker for event-backed results. Specialist source reports and compatible fallback readers remain available. Shared Worker inspection uses the existing revision, grant and evidence bindings. No schema, hosting, release or shared configuration change. Local tested paths HEALTHY. Preview and Production UNKNOWN. Release BLOCKED.

The pre-decision image EchoCore-EC08-20261221-155450 restored 765 source members with SHA-256 580f8b234189489ac33d26c51539c527ff020ef53b615ab2498c5b199e38b698. Use the subsequent scripts.echocore_intelligence image and its private digest for the matching ledger. Next action is owner review and manual Git publication if approved. EC-09 is the next graph node and has not started.

### HANDOFF-EC-09-001 · 2026-12-21 18:21–18:48 Pacific

Owner authorized EC-09 on celeste-eureka 530e176 after EC-04, EC-06 and EC-08. Verified 765 predecessor files against EchoCore-EC08-20261221-155548. PLANNED → IN_PROGRESS → IN_REVIEW → COMPLETED locally. EchoCore 9/12 plus EC-00. Historical 72/78. See [ADR-EC-09, VERIFY-EC-09, six validation classes and limitations](../docs/echocore/3.3/EC-09.md) and the [source overlay](../docs/echocore/3.3/changes-ec09-001.json).

Integrated the shared economy inspector, first-elimination comparisons, linked counter-strategy and one contextual What-If edit. The additive local manifest flag and private Worker calculations retain API v1 and schema 019. No external processing, configuration, model or release change. Tested local paths HEALTHY. Preview and Production UNKNOWN. Release BLOCKED.

Pre-decision image EchoCore-EC09-20261221-184738 restored all 776 members, SHA-256 54312a8857bf1766a3b561520ad55c9aa517ff23891282baf0e437c42c3453a6. Use the following scripts.echocore_simulation archive and private digest for this ledger. Owner review and manual commit and push are next if approved. EC-10 remains PLANNED and has not started.

### HANDOFF-EC-10-001 · 2026-12-21 19:02–20:10 Pacific

Owner authorized EC-10 on celeste-eureka after EC-08, EC-09 and EC-07. All 776 EC-09 inputs matched. PLANNED → IN_PROGRESS → IN_REVIEW → COMPLETED locally. Stage 4 complete. EchoCore 10/12 plus EC-00. Historical 72/78 unchanged. See [ADR-EC-10, VERIFY-EC-10, validation and recovery](../docs/echocore/3.3/EC-10.md) and the [source overlay](../docs/echocore/3.3/changes-ec10-001.json).

Delivered the session editor, reference and comparison navigation, annotations, ordered practice guide review and one-use PDF workflow. API v1 additive changes only, schema 019. Local checks passed after recorded repairs. 151 frontend tests, 242 distinct Python checks and 12 Edge journeys across runs. Final three Edge retests passed in 1.2 minutes. Device readiness 13,642 ms and two focus changes 398 and 362 ms including automation. HEALTHY for tested local paths. Preview and Production UNKNOWN. Existing grants, study and release holds remain in force.

Pre-decision image EchoCore-EC10-20261221-200947 restored 786 source members, SHA-256 1df3f1dded374f62cb43d7cf790d51af9ad8fd55dd00bfc57d6577f57a8682cd. Use the subsequent scripts.echocore_briefing image and private sidecar for this ledger. Owner review and manual commit and push are next if approved. EC-11 remains PLANNED.

### HANDOFF-EC-11-001 · 2026-12-21 21:50–22:10 Pacific

Owner authorized EC-11 on celeste-eureka after EC-02, EC-04 and EC-10. All 786 predecessor members matched. PLANNED → IN_PROGRESS → IN_REVIEW → COMPLETED locally. EchoCore 11/12 plus EC-00. Historical 72/78 unchanged. [ADR-EC-11, VERIFY-EC-11, E2E-EC-11, E2E-EC-11-A and E2E-EC-11-R](../docs/echocore/3.3/EC-11.md) and [implementation overlay](../docs/echocore/3.3/changes-ec11-001.json).

Participant preferences, source and work management, notification history and paused Simulation Details verified. Separate code management, budget and policy controls, catalog exceptions, bounded expired-cache cleanup and administrator-only diagnostics. API v1 additions and compatible local and shared 020 catalog review view. Exercised local paths HEALTHY. Preview and Production applications UNKNOWN. Release BLOCKED. No generation, sync activation, credential, deployment or Production configuration change.

Pre-decision image EchoCore-EC11-20261221-220950 restored all 795 members, SHA-256 d1425f8769366c7358bede57faee227d7e19cb45cbd173727a6d77beca9b41ea. Use the subsequent scripts.echocore_management image and private SHA-256 sidecar for this ledger. Owner review and manual commit and push are next if approved. EC-12 remains PLANNED and has not started.

### HANDOFF-EC-12-001 · 2026-12-21 23:49 to 2026-12-22 01:11 Pacific

Owner authorized local integrated acceptance on celeste-eureka after EC-10 and EC-11. Verified all 795 EC-11 members. PLANNED → IN_PROGRESS → IN_REVIEW → COMPLETED locally. Stage 5 complete. 12/12 plus EC-00, corrections 9/9 and historical 72/78 unchanged. [ADR-EC-12, VERIFY-EC-12, E2E-EC-12, E2E-EC-12-A and E2E-EC-12-R](../docs/echocore/3.3/EC-12.md) · [change register](../docs/echocore/3.3/changes-ec12-001.json) SHA-256 1a969e73cbf67ad8507519b8c1ffb481d34f8917ae4fcbe292d63550a520bbf0.

Reconciled the EC-05 reconstruction cells from their prior NOT_RUN state using its accepted record and current consumer checks. All twelve reconstruction rows and eleven local review dimensions passed within the recorded scope. Corrected focus, motion state, the secondary team switch, scoped cache recovery, message budgets and analytical page continuity. Indexed local manifest membership. Compatible API v1 and schema 020, unchanged permissions and environment. The initial revision mismatch and development test failures are retained in the handoff. Across runs 452 distinct Python checks, 152 frontend tests and 17 Edge journeys passed. Local tested paths HEALTHY. Preview and Production UNKNOWN. Real-data limits, model and study decisions and independent release holds remain separate.

Pre-decision restores EchoCore-EC12-20261222-010925 and EchoCore-EC12-20261222-011005, each 801 members. The latter followed an aborted ledger write due to terminal encoding and retained IN_REVIEW, SHA-256 08cced95cf2b5c154a491320f41f73279b83441466f991a39a854fd88aa31d70. Use the subsequent scripts.echocore_acceptance image and its private digest for this final ledger. EC-11 rollback passed on 020. No unfinished job, provider operation or database transition initiated by this handoff. Owner review and manual commit and push with the full allowlisted inventory are next. Verify the resulting protected Preview separately. Release BLOCKED. No push, deployment, merge, paid generation, automatic sync, Production changes or Phase 9.

### HANDOFF-EC-PREPARATION-001 · 2026-12-22 14:52 to 15:14 Pacific

[Start Analysis correction](../docs/echocore/3.3/start-analysis.md) on celeste-eureka at 1386367 plus local changes. Owner authorized local debugging after EC-12. Corrected silent failure after partial device preparation, scoped cancellation and added bounded recovery and diagnostics. Local exercised paths HEALTHY across 33 frontend checks, 62 Python checks and ten Edge cases. The original Preview trigger remains UNKNOWN. API v1, schema 020, permissions, historical 72/78, EC-00 plus 12/12 and correction acceptance unchanged. Owner Preview verification pending. No push or deployment. Release BLOCKED.

### HANDOFF-EC-GRID-SOURCE-001 | 2026-12-25 14:45 to 15:05 Pacific

[GRID Starter retrieval](../docs/echocore/3.3/grid-source.md) on celeste-eureka at f406693 plus the [local changes](../docs/echocore/3.3/changes-grid-source-001.json). Owner authorized local retrieval correction after HANDOFF-EC-PREPARATION-001. Cache-first verified Raw and Blob retrieval, bounded failover, replay retention and directory retry. Tested local paths HEALTHY across 179 frontend checks, 62 Python checks, six affected Edge journeys and three cross-engine cold and warm cases using authorized local data. Live provider availability and hosted behavior UNKNOWN. API v1, schema 020, grants, historical 72/78, EC-00 plus 12/12 and corrections 9/9 unchanged. No push, merge, deployment or shared modification. Owner Preview review pending. Release BLOCKED.

### HANDOFF-EC-ANALYSIS-001 | 2026-12-25 15:19 to 16:49 Pacific

[Analysis, Findings, Start and spatial correction](../docs/echocore/3.3/analysis.md) on celeste-eureka fc443a0 plus the [local delta](../docs/echocore/3.3/changes-analysis-001.json). Owner authorized local work after HANDOFF-EC-GRID-SOURCE-001. Unified Analysis, scoped independent projections, lossless bounded retention, recoverable reads and preparation, and automatic estimated display on compatible pinned artwork. Local exercised paths HEALTHY. 185 frontend and 194 Python tests passed. 16 distinct Edge journeys passed across runs including a targeted Worker failure retest, plus 11 production bundle engine and authorized cohort cases. The report retains earlier failures and verification limits. Original spontaneous Start and single-series causes UNKNOWN. Preview and Production UNKNOWN. API v1, schema 020, grants, historical 72/78, EC-00 plus 12/12 and corrections 9/9 unchanged. Recovery uses the private EC12 source-only checkpoint and sidecar. Owner target review pending. Release BLOCKED. No push, merge, deployment or shared modification.

### HANDOFF-EC-GRID-LIFECYCLE-001 | 2026-12-25 18:42 to 19:09 Pacific

[GRID lifecycle and workspace entry](../docs/echocore/3.3/grid-lifecycle.md) on celeste-eureka 908ece8 plus the [local delta](../docs/echocore/3.3/changes-grid-lifecycle-001.json). Owner-authorized correction after HANDOFF-EC-ANALYSIS-001. Session-scoped consent, bounded renewal and cache repair, independent top progress and Selection-first routing. Exercised local paths HEALTHY across 187 frontend, 42 Python and 23 browser cases including an actual Chromium profile restart. The handoff records earlier failures, verification scope and one blocked temporary profile cleanup. API v1 and schema 020 unchanged. Additive local Worker health command. Historical 72/78, EC-00 plus 12/12 and corrections 9/9 unchanged. Private source-only EC12 recovery and sidecar. Owner target review pending. Preview, live source and Production UNKNOWN. Release BLOCKED. No push, merge, deployment or shared modification.

### HANDOFF-SP-00-001 | Spark 3.5.1 | 2026-12-26T21:47:15-08:00 to 2026-12-26T22:20:02-08:00

**SP-00 FAIL · G1 FAIL · SP-01A BLOCKED · 0/17 Spark phases accepted.** The owner authorized only a local baseline audit on celeste-eureka at 6baee49cd4b99252c736a136cbe5001f1e092470 after HANDOFF-EC-GRID-LIFECYCLE-001. [Audit, compatibility, CAP-01 preparation and G1](../docs/echocore/spark/SP-00.md) · [526-row inventory](../docs/echocore/spark/inventory.csv) · [Verification and failures](../docs/echocore/spark/verification.md) · [Evidence manifest](../docs/echocore/spark/evidence.json).

Seven of nine owner rows PASS at baseline scope. REQ-VISION-48-640 and 641 BLOCKED on full projection and purge evidence. 452 Python, 187 Vitest and 41 current browser tests passed. Six older browser checks failed and one passed. Lint failed with 509 findings. WebKit termination-first recovery and a synthetic sticky overlap remain unresolved. No implementation, schema 020, API v1, dependency, permission, model, hosting or persistent configuration change. Local PostgreSQL stopped. Preserve the untracked plan, earlier ledger, private recovery images, captures and checksums under D:/Temp/Spark-SP00-20261226-2147. Historical 72/78, EC-00 plus 12/12 and corrections 9/9 unchanged. Release BLOCKED including ISSUE-008 and VERIFY-037. No push, merge, deployment or Production activity.

Next task is SP-00 failure review, beginning with the WebKit termination-first trace and independent health detection. Remediation requires separate scope. Reassess G1 before requesting any SP-01A start. CAP-01 and later phases NOT_RUN.

### HANDOFF-SP-00-002 | Spark 3.5.1 | 2026-12-26T22:37:48-08:00 to 2026-12-26T23:11:18-08:00

**SP-00 FAIL · G1 FAIL · SP-01A BLOCKED · 0/17 accepted.** Authorized local remediation of 001 only, celeste-eureka at 6baee49cd4b99252c736a136cbe5001f1e092470. [Decision and blockers](../docs/echocore/spark/SP-00.md#handoff-sp-00-002) · [Verification](../docs/echocore/spark/verification.md#handoff-sp-00-002--remediation-evidence) · [Transition](../docs/echocore/spark/changes-sp00-002.json) · [Evidence](../docs/echocore/spark/evidence.json) · [Ruff](../docs/echocore/spark/ruff.csv).

The Findings collector now accepts signed source ticks and the device Worker retains objective action references within the same guard. Added regressions and an additive pin check. No methodology, limits, API v1, schema 020, dependencies, grant or hosting change. 526 inventory rows reconciled. Seven SP-00 rows PASS, 640 BLOCKED on all-projection assurance and 641 FAIL on physical retention after denial. AT-BASE FAIL. Reference hash unresolved. Local 452 Python, 188 Vitest and 41 current browser tests passed. Same six frozen cases and 509 Ruff findings fail. Worker fault matrix passed, sticky scroll occlusion reproduced. See 002 verification for exact scope, prior attempts and independent review holds.

Private recovery under D:/Temp/Spark-SP00-002-2237. Preserve 001 and both sidecars. Local PostgreSQL stopped. Six root management files reviewed, no historical or contractual updates. Historical 72/78, EC-00 plus 12/12 and corrections 9/9 unchanged. ISSUE-008 and VERIFY-037 remain open. No commit, push, deployment or Production action. Next SP-00 task is to reconcile the authoritative source and establish a verified scope-specific purge path before rechecking 641 and outstanding 640 coverage. CAP-01 validation and SP-01A NOT_RUN. Separate authorization required.

### HANDOFF-SP-00-003 | Spark 3.5.1 | 2026-12-26T23:21:44-08:00 to 2026-12-27T00:45:06-08:00

**SP-00 BLOCKED · G1 BLOCKED · SP-01A BLOCKED · 0/17 accepted.** Local remediation on celeste-eureka at 6baee49cd4b99252c736a136cbe5001f1e092470. The owner explicitly accepted the local 389,512-byte, 2,069-line, 526-requirement Revision 3.5.1, SHA-256 6e5b465c9a97ff207c8e834258815750a1468e0f331d7d9fc40e2ea98a197ba0, including the acknowledged 45-byte discrepancy. Investigation stopped and provenance veto removed. Master plan unchanged. Historical 72/78 unchanged.

[Decision](../docs/echocore/spark/SP-00.md#handoff-sp-00-003) · [Lineage, purge and regression](../docs/echocore/spark/verification.md#handoff-sp-00-003) · [Source transition](../docs/echocore/spark/changes-sp00-003.json) · [Evidence](../docs/echocore/spark/evidence.json). 637–640, 642–644 and 1121 PASS within baseline scope. 641 BLOCKED on operational maintenance and backup evidence. AT-BASE BLOCKED. Visual baseline and CAP-01 preparation PASS. No capacity run. Scope covers event anchors, compact eviction, historical clocks, owner write fences, Worker and vault lifecycle, local report and receipt maintenance. API v1, schema 020, dependencies, statistical methods and limits retained.

452 Python, 188 Vitest, 41 current browser cases, 30 Worker cases including six termination-first, 12 cutoff/withdrawal cases and eight additional server scenarios passed. Each original 55-record browser cutoff reached zero through reload. Genuine backup invalidation remains unverified. Preserve 509 historical Ruff diagnostics, six legacy E2E failures and the layout issue. Recovery under D:/Temp/Spark-SP00-003-2321, source ZIP, SHA-256, manifest and fresh extraction separate from private test data. Previous images retained.

**Next task remains SP-00.** Verify the storage owner's authorized dated operational maintenance and backup restore record against the 641 matrix, including A denial and physical cleanup, preserved B and retry after interruption. Reassess G1 before requesting separate SP-01A authorization. No commit, push, merge, deployment or Production change.

### HANDOFF-SP-01A-001 | Spark 3.5.1 | 2026-12-27T00:58:03-08:00

Local SP-01A through SP-01C authorized on celeste-eureka, 6baee49 plus HANDOFF-SP-00-003. G1 and AT-BASE BLOCKED for 641 operational scheduling and genuine backup verification only. Owner defers both to mandatory pre-release checks and authorizes local G2 through G5 independently. No release or SP-02. [Phase trace](../docs/echocore/spark/SP-01.json). Begin G2 with the existing Worker readers, case inventory and SP-00-003 rollback. Private measurements under D:/Temp/Spark-SP01-0058.

#### HANDOFF-SP-01A-002 | 2026-12-27T01:21:58-08:00

**SP-01A and G2 PASS locally.** [52-row trace, measurements, failures, pins and verification](../docs/echocore/spark/SP-01.json) and [transition](../docs/echocore/spark/changes-sp01a.json). Controlled 1/3/5/10/11/25/50 including 12,001 candidates at 50. Offline five-series retained 5,182,602 bytes and reached 7,279,754 with the separate 2 MiB future allocation, leaving 1,108,854 bytes under 8 MiB. Historical exact reproduction, larger real access, native Safari and release remain held. No API, migration, hosting or analytical method changes. Restore G2.zip under D:/Temp/Spark-SP01-0058 with matching readers and ledger. All six management files reviewed, historical counts and mandates unchanged. The G1 owner exception remains local only. Next authorized work is SP-01B, G3.

#### HANDOFF-SP-01B-001 | 2026-12-27T13:44:03-08:00

**SP-01B and G3 PASS locally.** 22 intake, access and recovery requirements. G2 short-record regression passed. [Trace, measurements, attempts and evidence](../docs/echocore/spark/SP-01.json). Recovery under D:/Temp/Spark-SP01-0058/G3.zip with matching sidecar and readers. No public API, schema, dependencies, method, grant, historical counts or release change. Six management files reviewed with current status confined to the Spark overlay. G1 exception remains local. Scheduling and genuine backup verification remain BLOCKED and required before release. Next authorized task is SP-01C and G4.

#### HANDOFF-SP-01C-001 | 2026-12-27T14:03:32-08:00

**SP-01C and G4 PASS locally.** 20 requirements. Cold recovery, 14% interruption and A to B to A checks on three engines. VR-06 uses controlled Fracture because the offline sample has no such map. [Trace, measurements, attempts and evidence](../docs/echocore/spark/SP-01.json). Recovery under D:/Temp/Spark-SP01-0058/G4.zip with matching sidecar and readers. No public API, schema, dependencies, method, grant, historical counts or release change. Six management files reviewed with current status confined to the Spark overlay. G1 exception remains local. Scheduling and genuine backup verification remain BLOCKED and required before release. Next authorized task is independent G5 validation only.

#### HANDOFF-SP-01-G5-001 | 2026-12-27T14:09:49-08:00

**G5 PASS locally.** Separate G5 rerun after G4 recovery. Local SP-01A–C complete. 52 unique requirements, no new access, release or scope. [Trace, measurements, attempts and evidence](../docs/echocore/spark/SP-01.json). Recovery under D:/Temp/Spark-SP01-0058/G5.zip with matching sidecar and readers. No public API, schema, dependencies, method, grant, historical counts or release change. Six management files reviewed with current status confined to the Spark overlay. G1 exception remains local. Scheduling and genuine backup verification remain BLOCKED and required before release. STOP. SP-02 prerequisites satisfied locally only. No SP-02 work without a new assignment.

#### G6-browser-002 | 2026-12-27T15:54:50-08:00

SP-02 in progress. Three engines passed the draft, header, six evidence destinations and mixed-team matrix at both widths. Two regression failures remain under investigation. No promotion. [SP-02 trace](../docs/echocore/spark/SP-02.json). Recovery at D:/Temp/Spark-SP02-1421/G6-browser-002.zip. G1 remains BLOCKED.

#### G6-routes-003 | 2026-12-27T16:04:20-08:00

SP-02 remains in progress. Three engines passed all refresh targets and exact returns. Independent event checks passed on two dates. The five-series peak was 7,279,754 bytes. Recovery and two regression retests are pending. [SP-02 trace](../docs/echocore/spark/SP-02.json). Recovery at D:/Temp/Spark-SP02-1421/G6-routes-003.zip. G1 remains BLOCKED.

#### HANDOFF-SP-02-G6-001 | 2026-12-27T16:13:18-08:00

**SP-02 and G6 PASS locally.** Started 2026-12-27T14:20:57-08:00 from HANDOFF-SP-01-G5-001. Explicit selection, single dashboard, map and evidence identity, refresh, guarded returns and access recovery. All 43 requirements across seven local groups, 13 visual cases and CAP-01 passed after repairs. Worker peak 7,279,754 of 8,388,608 bytes including the simulated reserve. [Signed trace, attempts, evidence and limitations](../docs/echocore/spark/SP-02.json) and [source changes](../docs/echocore/spark/changes-sp02.json). Recovery at D:/Temp/Spark-SP02-1421/G6.zip with source inventory, checksum, isolated restore and separate private evidence index. Retain G5 for rollback.

The six management files were reviewed. Historical counts, API, schema, analytical methods, permissions, dependencies and release restrictions remain unchanged. G1 remains BLOCKED. The local REQ-VISION-48-641 exception covers SP-02 work under this assignment only. Scheduling and genuine backup checks are mandatory before release. Native Safari, real devices, hosted evidence, judge access, owner review and every prior hold remain outstanding. STOP. G6 satisfies the local SP-03 dependency. No SP-03 work without a new assignment.


#### HANDOFF-SP-03-G7-001 | 2026-12-27T18:08:49-08:00

**SP-03 and G7 PASS locally.** Started 2026-12-27T16:31:19-08:00 from HANDOFF-SP-02-G6-001. Manual Replay, recording review, isolated What-If and direct map controls. All 21 assigned rows, four local acceptance groups, 30 visual pairs and CAP-01 passed after repairs. Worker peak 7,279,754 of 8,388,608 bytes with the simulated reserve. [Signed evidence, scope and attempts](../docs/echocore/spark/SP-03.json) and [source changes](../docs/echocore/spark/changes-sp03.json). Recovery at D:/Temp/Spark-SP03-1631/G7.zip. Preserve G6 for rollback.

Six management files reviewed. API v1 adds an optional publisher title. Windows WebKit defaults to reduced motion for the visit. Schema 020, methods, limits and historical counts unchanged. G1 and release remain BLOCKED. REQ-VISION-48-641 covers local SP-03 only. Scheduling and genuine backup checks remain required before release. Retain VERIFY-008 partial, native Safari and device gaps, hosted and judge access, owner review and all inherited holds. STOP. G7 satisfies the local SP-04 prerequisite. Only on new authorization, verify G7 pins and G8A inputs before SP-04.


#### HANDOFF-SP-04-G8A-001 | 2026-12-27T20:48:01-08:00

**SP-04 and G8A PASS locally.** Started 2026-12-27T18:57:23-08:00 from HANDOFF-SP-03-G7-001. All 30 assigned rows at G8A scope, five acceptance groups and VR-04, 07, 13, 14 and 27. [Signed results and recovery](../docs/echocore/spark/SP-04.json) · [source changes](../docs/echocore/spark/changes-sp04.json). Protected G7 rollback. Source recovery at D:/Temp/Spark-SP04-1857/G8A.zip.

Replay and shared renderer use automatic placement and direct fallback. 210 indexed keys tested with representative anchors. 145 Approximate, one historical reuse, two Estimated, 62 Raw XY. Zero historical certifications. Standard, Death and Utility are fixtures only. 72 containment cases passed. No historical wall mask. CAP-02 fixtures prepared. Six management records reviewed. Historical counts, API v1, schema 020, Worker limits and grants unchanged.

G1 and release remain BLOCKED. REQ-VISION-48-641 local development exception ends at SP-04. Preserve genuine backup and scheduling, owner review, judge access, Safari, physical devices and all remaining holds. STOP. G8A meets the local prerequisite. Only under separate authorization, verify G8A and CAP-02 inputs before SP-05. Retain G8B, G13 and G14 integration obligations.

#### HANDOFF-SP-04-G8A-002 | 2026-12-27T21:23:53-08:00

SP-04 and G8A PASS locally under the 27 December 2026 wall-mask amendment to Spark 3.5.1. [Signed amendment and current requirement oracles](../docs/echocore/spark/SP-04-wall.json) and [source transition](../docs/echocore/spark/changes-sp04-wall.json) supersede conflicting fallback guidance in G8A-001 and the historical inventory. Preserve other results. Recovery at D:/Temp/Spark-SP04-2113/G8A-002.zip.

Use containment with reliable masks. Otherwise allow ordinary diffusion through unverified walls on eligible artwork. Preserve Raw XY direct marks, source-only picks and projection confidence. Standard, Death and Utility fixtures passed both paths with zero masked leakage. No historical mask certification. Exercise both paths in SP-05 and every subsequent density consumer.

G1 and release remain BLOCKED. REQ-VISION-48-641 ends at SP-04. STOP. Under separate owner authorization verify the G8A attestation and CAP-02 inputs before SP-05. Real Standard and Death integration at G8B, Utility at G13, integrated regression at G14.

#### HANDOFF-SP-05-G8B-001 | 2026-12-27T23:25:51-08:00

SP-05 COMPLETED locally from HANDOFF-SP-04-G8A-002. Started 2026-12-27T22:05:00-08:00. [Signed trace and measurements](../docs/echocore/spark/SP-05.json) · [source changes](../docs/echocore/spark/changes-sp05.json). All 54 applicable rows, CAP-02 and G8B passed locally. Historical rounds matched the independent reference on Raw XY. Controlled mounted consumers passed both diffusion paths. No historical mask certification. Retained peak 5,197,644 bytes with zero incremental retention at settled boundaries. Recovery at D:/Temp/Spark-SP05-2205/G8B.zip.

G1 and Production remain BLOCKED. The local REQ-VISION-48-641 exception ends at SP-05. Keep external verification and owner review holds. STOP. Under separate authorization and applicable clearance or extension, verify G8B and CAP-03 inputs before SP-06.

#### HANDOFF-SP-06-G9-001 | 2026-12-28T00:46:29-08:00

SP-06 COMPLETED locally from HANDOFF-SP-05-G8B-001. Started 2026-12-28T00:05:46-08:00. [Signed 23-row trace, attempts and measurements](../docs/echocore/spark/SP-06.json) · [source transition](../docs/echocore/spark/changes-sp06.json). AT-TOP, AT-DETAIL, AT-SCORE, shared checks, CAP-03 and G9 passed locally. Reference-v2 unchanged. Complete eligible order, paged evidence, scoped return and checked briefing verified. Corrected detached return references. Peak analytical retention 5,194,175 bytes. Recovery at D:/Temp/Spark-SP06-0005/G9.zip.

G1 and Production remain BLOCKED. The local REQ-VISION-48-641 extension ends at SP-06. Preserve external verification, access and owner review holds. STOP. Only with separate owner authorization and applicable clearance or extension, verify G9 and the transition before SP-07. No SP-07 work started.

#### HANDOFF-SP-UI-001 | 2026-12-28T03:31:53-08:00

UI-001 COMPLETED locally on celeste-eureka from HANDOFF-SP-06-G9-001. Started 2026-12-28T02:53:21-08:00 and stopped 2026-12-28T03:31:53-08:00. Verified all 898 predecessor inputs. [Owner amendment](../EchoCore%202.0%20Spark.md) · [corrective acceptance, attempts and limits](../docs/echocore/spark/UI-001.json) · [source transition](../docs/echocore/spark/changes-ui-001.json). REQ-VISION-48-687–688, 710–711, 717, 759, 762, 783, 787, 1161 and new 1162. Restored original Replay Timeline controls, separated analytical range and cursor, cleaned metric, Round and notice presentation, added projected radial details and advanced history only on valid completion. No changes to calculations, permissions, schema, API, production environment or the 8 MiB analytical Worker limit.

Local acceptance passed in Chromium, Firefox and WebKit. All 36 layout comparisons measured zero displacement. All 72 radial layouts stayed within bounds. Additional coincident observations retained individual evidence. The delayed selection preview and updated SP-05 comparison route passed in Edge. Unit 236/236, integration 11 distinct cases including targeted retest, TypeScript, Production Build, source pins and management validation passed. Local history used Raw XY offline with independent artwork fixtures. Native Safari, hardware touch and hosted validation remain unverified. Private evidence and recovery at D:/Temp/Spark-UI-0253/ with before/, after/, capture-hashes.json and UI-001.zip plus manifest and SHA-256. The local test database was returned to its stopped state.

G1 and Production remain BLOCKED. The REQ-VISION-48-641 local exception ends here. Historical package counts and external holds are unchanged. STOP for owner review. Only with separate authorization and applicable clearance or extension, verify G9 to UI-001 and its restore manifest before SP-07. No SP-07 work started.

#### HANDOFF-SP-07-G10A-001 | 2026-12-28T12:08:56-08:00

SP-07 COMPLETED locally on celeste-eureka. G10A PASS. Started 2026-12-28T03:48:08-08:00 and stopped 2026-12-28T12:08:56-08:00. The host clock advanced across resumption. Verified G9 through HANDOFF-SP-UI-001 and 903 restored inputs. [Acceptance, individual requirements, measurements and attempts](../docs/echocore/spark/SP-07.json) · [source transition](../docs/echocore/spark/changes-sp07.json). REQ-VISION-48-828–841 with shared 1162. Team Intelligence and player views now use one dynamic chart and the shared measured expansion. Retained scoped round evidence and pooled eligible opportunities. Added factor-specific counts to the device projection. No schema, backend, permission, deployment or budget change.

AT-RADAR, AT-RADIAL, VR-08 and the SP-07 portion of VR-16 passed locally. All 240 unit tests and TypeScript and Production Build passed. Inspected wide and narrow browser renders. Chromium, Firefox and WebKit measured zero displacement in 150 comparisons. Offline Edge checked one, three and five series and warm restoration, mobile profile and all five roster buttons. Controlled regular and overtime projections passed equivalence and recovery checks. Peak offline retained analytical usage 5,194,175 of 8,388,608 bytes. CAP-04 SP-07 evidence ready. Final CAP-04 remains with SP-09 and G10C. Private D:/Temp/Spark-SP07-0348/ holds evidence.json and G10A source archive, manifest, digest and isolated restore. Preserve all predecessor records. Local test database stopped.

G1 and Production remain BLOCKED. The owner’s REQ-VISION-48-641 local exception ends here. Keep external, native, judge access and owner review obligations open. STOP. Only with separate owner authorization and applicable clearance or extension, verify G10A and the roster and shared factor dependencies before SP-08. No SP-08 work started.

#### HANDOFF-SP-08-G10B-001 | 2026-12-28T12:36:46-08:00

SP-08 COMPLETED locally on celeste-eureka. G10B PASS. Started 2026-12-28T12:12:01-08:00 and stopped 2026-12-28T12:36:46-08:00. Verified HANDOFF-SP-07-G10A-001 and 909 source and restore pairs, roster and shared factors. [REQ-VISION-48-842–866, acceptance, resource measurements and attempts](../docs/echocore/spark/SP-08.json) · [source transition](../docs/echocore/spark/changes-sp08.json). Player Profile now uses the shared round strip, separate KDA cards and five direct ranked Findings at most. The device projection retains ordered event indices and compact round membership. Shared Radar, Radial, trade inputs and unified evidence preserved. API, schema, providers, rights and resource limits unchanged.

AT-STRIP, AT-KDA and VR-21 passed locally at SP-08 scope. 245 tests, TypeScript and Vite production build passed. Inspected Chromium, Firefox, WebKit and offline Edge. Confirmed 19/3/6 gives 8.33, OT through round 28, earlier eligible Kill rounds 10/24 in the real three-series selection and 10/12 in the controlled pool, no expansion displacement, exact Replay return, map reset and 20 warm cycles. Five-series Worker peak was 5,224,280 of 8,388,608 bytes. One cancellation matched G10A with no pending work. SP-08 CAP-04 measurements ready. Final CAP-04 stays with SP-09 and G10C. Private D:/Temp/Spark-SP08-1212/ holds evidence.json and G10B source recovery with hash, manifest and isolated restore. Preserve G10A and all predecessors. Local test database stopped.

G1 and Production remain BLOCKED. The owner’s local REQ-VISION-48-641 exception ends at SP-08. Preserve the external verification, native device, judge access and owner review holds. Historical 72/78 unchanged. STOP. Only with separate owner authorization and applicable clearance or extension, verify G10B and the shared strip, outcome and moment inputs before SP-09. No SP-09 work started.

#### HANDOFF-SP-09-G10C-001 | 2026-12-28T17:27:15-08:00

SP-09 COMPLETED locally on celeste-eureka. G10C and CAP-04 PASS at local scope. Started 2026-12-28T16:42:14-08:00 from HANDOFF-SP-08-G10B-001. Verified 915 source and restore pairs. [REQ-VISION-48-867–897, measurements, attempts and limits](../docs/echocore/spark/SP-09.json) · [source transition](../docs/echocore/spark/changes-sp09.json). Shared round strip, team perspective, dated form, ordered branches, observed lineup pairs and scoped Findings. Preserved scoring, prior modules, grants, schema, API and limits.

AT-OUTCOME, AT-BRANCH, AT-LINEUP and VR-17 passed locally. 249 tests, TypeScript, production build, Chromium, Firefox, WebKit and offline Edge. Verified pooled 10/12 across two controlled games, 30 exact Replay branches on one historical map, six evidence origins, 20 warm cycles and 22 paired controlled capacity runs. Reused SP-07 and SP-08 evidence. Five-series retained peak 5,225,938 of 8,388,608 bytes. WebKit reached 20 ms p95 on complete cycles. Rapid pre-settlement remounts measured 26–28 ms and remain a limitation. Intercepted portrait bytes and name fallback only. Private D:/Temp/Spark-SP09-1642/ holds evidence.json, G10C archive, hashes and isolated restore. Preserve G10B. Local test cluster stopped.

G1 and Production remain BLOCKED. Owner's local REQ-VISION-48-641 exception ends at SP-09. Carry forward external, native, judge access and owner review holds. Historical 72/78 unchanged. STOP. Only with separate authorization and applicable clearance or extension, verify G10C and player identity, custody, kill and economy inputs before SP-10. No SP-10 work started.

#### HANDOFF-SP-10-G11A-001 | 2026-12-28T20:56:35-08:00

SP-10 COMPLETED locally on celeste-eureka. G11A and CAP-05 PASS at local scope. Started 2026-12-28T18:23:02-08:00 from HANDOFF-SP-09-G10C-001. Verified 921 source and restore pairs. [REQ-VISION-48-898–948, acceptance, measurements and limitations](../docs/echocore/spark/SP-10.json) · [source transition](../docs/echocore/spark/changes-sp10.json). Operator Core uses distinct source events, verified custody, independent all-weapon performance and exact Replay return. No server API, schema, grant, provider, dependency or budget change.

AT-PROFILE, AT-TILES, AT-WEAPON, VR-15 and VR-21 passed locally. All 16 controlled cases in both scopes, both orders and restored projections. 271 tests, TypeScript, identical allowlist build, 15 application journeys across Chromium, Firefox and WebKit. Offline Edge source comparisons include 3,650 player-rounds in the five-series run. Peak retained 5,465,050 of 8,388,608 bytes. 22 paired controlled workloads and 20 warm Replay returns. WebKit complete cycles reached 17 ms p95 for Operator and 20 ms for Match. Rapid remounts missed the 20 ms target at 29 and 32 ms respectively. Retain this separate limitation. Isolated cluster stopped. Private D:/Temp/Spark-SP10-1823/ holds evidence.json, G11A.zip, sidecars and isolated restore. Preserve G10C for rollback.

G1 and Production remain BLOCKED. Local REQ-VISION-48-641 exception ends at SP-10. Retain owner review, external, native, judge access, rights and release holds. Historical 72/78 unchanged. STOP. SP-11 requires separate authorization and clearance or extension. Verify G11A, historical matches, custody, Findings, signed counters, economy and original retrieval before starting. No SP-11 work started.

#### HANDOFF-SP-11-G11B-001 | 2026-12-28T22:33:31-08:00

SP-11 implemented locally on celeste-eureka from HANDOFF-SP-10-G11A-001. Started 2026-12-28T21:47:53-08:00. Local acceptance and G11B BLOCKED. No completion credit. [REQ-VISION-48-949–999, measurements, attempts and verdicts](../docs/echocore/spark/SP-11.json) · [source transition](../docs/echocore/spark/changes-sp11.json). Five independent sections reuse the existing Worker, Findings, equipment, briefing, visualization and Replay paths. No backend API, schema, storage, grant, hosting or dependency change.

AT-TEND, AT-INSIGHT, AT-HISTORY, AT-PROGRESS and VR-16 passed at local case scope. CAP-06 passed for scoped capacity and ordering. Paired controlled 1/3/5/10/11/25/50 and authorized offline 1/3/5, peak historical retention 5,474,920 of 8,388,608 bytes. 282 tests, 27 byte-identical allowlisted outputs and 27 application journeys. Retain RISK-06 suppression and RISK-07 veto. No independently registered zones or blinded grouped similarity study. AT-SIMILAR qualification BLOCKED. Experimental same-team scores only. Other-team results withheld. WebKit 20 ms p95 target FAILED. Rapid Operator/Match 32/31 ms, complete 18/23 ms. Retain all attempts.

Recovery at D:/Temp/Spark-SP11-2148/ includes evidence.json, G11B.zip, G11B.sha256, G11B.json and isolated G11B-restore. Blocked local checkpoint only. Preserve G11A rollback. Historical 72/78 unchanged. G1 and Production BLOCKED. Owner's local REQ-VISION-48-641 exception ends at SP-11. Preserve owner review, rights, native devices, independent judge access and release holds. STOP. Next executable work is scoped SP-11 requalification with independent blinded player and round judgments and a materially different WebKit fix under renewed authority. No SP-12 work started.

## HANDOFF-SP-11-AT-TEND-002 · Historical position registration · BLOCKED

2026-12-28T22:44:48-08:00 to 2026-12-28T23:03:11-08:00 on celeste-eureka. Owner scope limited to historical registration and dependent Operator Tendencies under Spark Revision 3.5.1. Resumed HANDOFF-SP-11-G11B-001 with all 938 inputs matched. [Requirement report and remediation](../docs/echocore/spark/SP-11.json) · [Source transition](../docs/echocore/spark/changes-sp11-tend.json) · [Offline audit](../docs/echocore/spark/checks/tend_positions.py).

REQ-VISION-48-953 and full AT-TEND remain BLOCKED. The reviewed registry is empty. Reused the SP-04 projection and SP-10 event ledger, with exact custody, side, timing, registration, independent series and Replay reference checks. The panel explains unavailable registration. No guessed zone or history expansion. All earlier passed cases retained.

Historical checks covered 210 map and patch pairs on 13 maps. Zero certified registrations. The catalog and application agreed on 16,538 projections, including 3,050 player observations from 305 freeze ends across 14 games in five frozen series. All 48 Operator holders had XY. Independent alignment error and zone accuracy remain unknown. Pearl has one repeated callout coordinate. Keep the geometry veto. Controlled tests exercise repeated zones and exact references only. 88 frontend and 7 Python tests passed. The unregistered panel passed 360 and 1440 px checks in three browsers. TypeScript, local build, input chain and management validator passed.

Source recovery at D:/Temp/Spark-SP11-AT-TEND-2244/G11B-TEND-002.zip with SHA-256, inventory and isolated restore. Preserve G11B rollback, original six management files and 72/78. Other SP-11 results unchanged. No promotion. G11B, G1 and Production BLOCKED. STOP. Next executable task on receipt of authorized independent historical evidence is to validate revision, exact map and patch, units, floor, approved art, surveyed controls, independent holdouts and zone boundaries. Then compare repeated Operator observations with independent labels and Replay. No SP-12.

## HANDOFF-SP-12-G12-001 · Utility statistics and associations · PASS locally

2026-12-28T23:30:52-08:00 to 2026-12-29T00:12:25-08:00 on celeste-eureka. Spark 3.5.1 with owner amendments. Resumed HANDOFF-SP-11-AT-TEND-002 with all 940 source pins matched. [SP-12 acceptance, requirement trace and measurements](../docs/echocore/spark/SP-12.json) · [Source transition](../docs/echocore/spark/changes-sp12.json).

**Owner decision for local progression** · SP-00 and SP-11 each **PASS — Owner Accepted with Exceptions**. G11B entry authorized. REQ-VISION-48-641 extended through SP-12 only. Retain [SP-00](../docs/echocore/spark/SP-00.md) and [SP-11](../docs/echocore/spark/SP-11.json) in full, including historical registration, AT-TEND, AT-SIMILAR, WebKit and external evidence holds. No independent clearance of exceptions.

REQ-VISION-48-1000–1012 implemented. AT-CARDS, AT-WINDOW, AT-MIGRATE M01–M13 and CAP-07 PASS at local scope. Card counts include unknown phase. Production method 1.0 stays at 3/9, 5/8, 7/8 on A–K. Diagnostic 2.0 alone gives 4/10, 6/9, 8/9. Rebuild from authorized replay events with original storage readers. Keep incompatible, interrupted and expired results out of linked evidence. Both Workers retain API v1 and schema 020. No configuration, entitlement or infrastructure change.

289 frontend tests passed and 20 targeted tests passed after additions. Python regression 32 passed plus the remaining allowlist test passed on retest. Local and allowlisted builds matched all 27 outputs. Chromium, Firefox and WebKit passed card contracts and evidence journeys. Edge validated 1/3/5 frozen series. Controlled capacity through 50 series. Peak historical retention 5,527,047 of 8,388,608 bytes. Worker replacement preserved the result digest and one synthetic reservation. Retain the three-series discrepancy history, WebKit timing correction and heap limitations in the report. No model or study claim.

Recovery at D:/Temp/Spark-SP12-2330/ with evidence.json, G12.zip, G12.sha256, G12.json and G12-restore. Preserve protected G11B-TEND-002. Recheck rights and expiry before restoring eligible results. Historical 72/78 unchanged. No push or deployment. G1 and Production BLOCKED. Native Safari and device evidence, owner review and independent judge access remain outstanding. STOP at G12. SP-13 depends on G12 and fresh owner authority including applicable access exceptions. No SP-13 work started.

## HANDOFF-SP-13-G13-001 · Interactive Utility Analysis · PASS locally

2026-12-29T15:48:49-08:00 to 2026-12-29T16:18:25-08:00 on celeste-eureka. Spark 3.5.1 with applied owner amendments. Resumed HANDOFF-SP-12-G12-001 after verifying G12.zip and all 949 source pins. [SP-13 acceptance, measurements and 99-row trace](../docs/echocore/spark/SP-13.json) · [Source transition](../docs/echocore/spark/changes-sp13.json).

**Local progression only.** SP-00 and SP-11 retain **PASS — Owner Accepted with Exceptions**. The owner extended the existing REQ-VISION-48-641 local development exception through SP-13 only. Retain the original SP-00 and SP-11 reports, HANDOFF-SP-11-AT-TEND-002, AT-SIMILAR, registration, prior WebKit findings and external evidence holds. G1 and Production remain BLOCKED.

**G13** · REQ-VISION-48-1013–1109, REQ-VISION-48-1160 and the SP-13 boundary of REQ-VISION-47-619. The shared Worker projection pages cast evidence and exact links. Team Kill Rate uses complete-window 1.0. Sequence normalization preserves producer provenance and leaves statistical associations unchanged. One slider controls the active tree. Cast Density uses shared Replay transforms with independent cameras, wall-aware or ordinary red diffusion and direct fallback. The scoped five use the existing ranking and detail. Both selection banners and the old history and coordinate views are removed. Counter-Strategy, Similar Round Retrieval and the contextual recording link remain. API v1, schema 020, grants, dependencies and infrastructure unchanged.

**Acceptance and CAP-08** · 298 frontend tests and 33 isolated Python checks passed. TypeScript and both builds passed with 28 matching outputs from the 225-input allowlist. Management and source-chain checks passed. Chromium, Firefox and WebKit verified responsive, keyboard, touch, evidence, Replay return and recording journeys. Rapid frame p95 measured 16.8, 6.06 and 16 ms respectively after remediation. Controlled Utility checks covered 210 map/patch projections and 12 wall cases per engine. Historical Edge checks used one, three and five frozen series. The first game reduced 312 candidates to 127 sequences, with 329 located casts. Peak retained analytical usage was 5,527,207 of 8,388,608 bytes. Controlled comparisons through 50 series retained analytical equivalence. Preserve prior timing and restoration failures, historical heap growth, controlled heap diagnostics and measurement limits in the report. No new historical geometry qualification, native-device, coaching or release claim.

**Recovery and stop** · D:/Temp/Spark-SP13-1548/ contains G13.zip, G13.json, G13.sha256, G13-restore and the separate private evidence.json. Preserve G12 rollback with matching readers, roles, schema and policies. Recheck entitlement, revocation and earliest expiry before restoring any private result. The six historical management records and 72/78 remain unchanged. No commit, push, merge, deployment or Production change. Independent judge access, owner review, native Safari and device evidence remain outstanding. STOP at SP-13. No subsequent work is authorized.

## SP-14 · HANDOFF-SP-14-G14-001 · G14 PASS locally with inherited owner exceptions

2026-12-29T16:41:47-08:00 to 2026-12-29T17:34:29-08:00 on celeste-eureka. Spark 3.5.1 with all applied owner amendments. HANDOFF-SP-13-G13-001 verified against 958 source files including untracked inputs. [Acceptance, trace and measurements](../docs/echocore/spark/SP-14.json) · [Source transition](../docs/echocore/spark/changes-sp14.json) · SHA-256 3b81d8d0de878604cc34dedecfb6608546227d7168507968426018d5723ec64a.

**Local authority ends here.** SP-00 and SP-11 each retain **PASS — Owner Accepted with Exceptions**. REQ-VISION-48-641 extended through SP-14 only. Retain SP-00.md, SP-11.json, HANDOFF-SP-11-AT-TEND-002 and every earlier technical finding. G1 and Production remain **BLOCKED**. No new historical acceptance or release authority.

Choice now restores the actual trigger after touch and Escape. Profile reuses unchanged round content without changing selection or evidence. No API, schema, migration, configuration, dependency, analytical or grant changes. Retained the six historical management files, 72/78 packages and original planning and review sources.

**G14 and CAP-09** · TypeScript, 50 targeted tests, all 298 frontend tests, 33 plus 14 isolated backend checks and matching local and allowlisted builds passed. See the acceptance record for failed attempts, the two affected Edge retests, scope exclusions and the 28-file production inventory. Three required engines exercised UI-001, AT-MAP-NODES, 19 transitions, ten amendments and all 29 visual references. Equal bar and detail totals on both integrated selections. Standard, Death and Utility passed 72 distinct wall and mask checks per engine. Seven controlled sizes through 50 series, 21 Worker recovery cycles per engine, 21 Chromium Retry and 21 refresh cycles. Historical peak 5,527,207 bytes. No new analytical discrepancy.

WebKit Profile retested at 19 ms p95. Match remained over 20 ms at 25 ms and rapid Operator remount at 32 ms under the existing SP-11 exception. Retain historical registration, AT-TEND, AT-SIMILAR, retention, trusted revocation and backup obligations. Genuine Safari blocked. Phone, lower-power and coach study unrun. ISSUE-008, VERIFY-037, independent judge access, owner review, hosted and prediction restrictions remain. No release or user benefit claim.

Private recovery directory D:/Temp/Spark-SP14-1641/ contains evidence.json, G14.zip, G14.sha256, G14.json and G14-restore. Keep G13 and all predecessors. Restore only matching readers, role and registry policies, schema and ledger at a committed boundary. Keep private sources separate and recheck rights and earliest expiry before authorized use. STOP. Further work requires separate owner authorization and matching independent evidence. No commit, push, merge, deployment or Production change.

## Public assets · HANDOFF-PUBLIC-ASSETS-001

2026-12-29T19:16:13-08:00 to 2026-12-29T19:25:28.7759279-08:00 · celeste-eureka d8b134e · owner maintenance after HANDOFF-SP-14-G14-001. [Source changes](../docs/echocore/spark/changes-public-assets-001.json) supersede only the shared request ceiling in REQ-VISION-48-745. Removed the local rejection and message. Retained caching, deduplication, explicit retry, upstream failures, per-file safeguards and all other resource limits. Reviewed the six management files without changes. No API, schema, environment, grant, release or phase changes.

The regression reproduced request 21 failing before the fix. All 299 frontend tests, production build, formatting and scripts.validate passed after the test import fix and source transition. Edge 159 with catalog 13.11.00.6022148 loaded all three endpoints and 13 pinned maps. With synthetic match data, 33 Replay visits and 44 Routes, Formation, Standard and Death scenes passed across 11 eligible maps including estimated Corrode, with depth switching and heat smoothing. Pearl and Sunset remained reference-only. No duplicate reads across these switches. No authenticated or hosted match test.

Live portraits DEGRADED. One decoded and 29 exceeded 256 KiB despite HTTP 200. All small links matched full-size URLs. Gekko also exceeded 512 pixels. Keep initials until compliant artwork or separately approved size changes and retest. The Edge overlay check used controlled portrait bytes for 30 URLs and live maps and metadata, 46 distinct requests. A separate 33-selection component check verified initials and retry after 429 and oversize responses. Preserve G14 and current release holds. Local source recovery and browser checks in D:/Temp/EchoCore-public-1916/.

## Live public portraits · HANDOFF-PUBLIC-ASSETS-002

2026-12-29T20:23:59-08:00 to 2026-12-29T20:27:37-08:00 · celeste-eureka d8b134e with HANDOFF-PUBLIC-ASSETS-001. Owner maintenance for REQ-VISION-48-745. [Source changes](../docs/echocore/spark/changes-public-assets-002.json) remove the 256 KiB portrait rejection and the 512-pixel check that also excluded Gekko. Require a PNG signature, 13-byte IHDR and valid positive square dimensions. Keep URL and directory checks, map byte and dimension limits, digests, metadata limits, request policy, cache, deduplication and retry. Reviewed all six management files without changes. No schema, API, environment, grant, phase or release change.

Local public images HEALTHY for catalog 13.11.00.6022148. Edge 159.0.4402.78 decoded 30/30 live portraits and 13/13 live pinned maps in node frontend/overlay-check.mjs. All 46 requests including metadata were distinct. A separate controlled AgentIcon check across 33 selections verified initials and successful retries for HTTP 429 and invalid PNGs. Two valid portrait regressions failed against the prior byte check. All 302 frontend tests, Prettier, production build and scripts.validate passed after correction. Vite warned about ignored lucide-react directives and the Chart chunk size. Retest on catalog or loader changes. No authenticated match or hosted checks. Preserve release holds. Private local evidence and source recovery in D:/Temp/EchoCore-public-2023/.
