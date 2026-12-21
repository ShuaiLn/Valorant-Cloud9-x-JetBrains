# EchoCore | Delivery ledger · Revision 3.3

21 December 2026 · celeste-eureka · 06389c0 · API v1 · schema 019 · Post-C8 local implementation

**EC-00 completed separately · EC-07 last accepted · 6/12 (50%) · corrections 9/9 · EC-05 NOT STARTED**

[Original implementation history](../docs/echocore/3.2/Progress.md) · [Last original package handoff](../docs/echocore/3.2/HANDOFF-EC-07-001.md) · [3.3 changes](EchoCore-Revision-3.3-Change-Report.md) · [Correction plan](EchoCore-Pre-EC-05-Correction-Plan.md)

**Owner Preview review pending.** [C8 accepted locally](../docs/echocore/3.3/workspace.md) · [Foundation and catalog evidence](../docs/echocore/3.3/foundations.md). The separate [Post-C8 UI/UX plan](Post-C8-UIUX-Correction-Plan.md) was implemented locally under owner authorization. EC-05 requires subsequent owner resumption. Release blocked.

## Original package decisions and current prerequisites

COMPLETED records the 3.2 decision on its named image only. The prerequisite column describes the 3.3 graph. Preserve all earlier attempts including EC-00-001 and 002.

| Package | Stage | Status | Prerequisites before stage grouping | Verification |
|---|---|---|---|---|
| EC-00 | 0 | [COMPLETED](../docs/echocore/3.2/HANDOFF-EC-00-003.md) | DEV + CONFIG + ISOLATION + PREVIEW (§0.4) | VERIFY-EC-00 |
| EC-01 | 1 | [COMPLETED](../docs/echocore/3.2/HANDOFF-EC-01-001.md) | EC-00 | VERIFY-EC-01 |
| EC-02 | 1 | [COMPLETED](../docs/echocore/3.2/HANDOFF-EC-02-001.md) | EC-01 | VERIFY-EC-02 |
| EC-04 | 1 | [COMPLETED](../docs/echocore/3.2/HANDOFF-EC-04-001.md) | EC-02 | VERIFY-EC-04 |
| EC-03 | 2 | [COMPLETED](../docs/echocore/3.2/HANDOFF-EC-03-001.md) | EC-02, EC-04 | VERIFY-EC-03 |
| EC-06 | 2 | [COMPLETED](../docs/echocore/3.2/HANDOFF-EC-06-001.md) | EC-03, EC-04 | VERIFY-EC-06 |
| EC-07 | 3 | [COMPLETED](../docs/echocore/3.2/HANDOFF-EC-07-001.md) | EC-06 | VERIFY-EC-07 |
| EC-05 | 3 | PLANNED | EC-03, EC-04, EC-07, C8, Post-C8 corrections and owner resumption | VERIFY-EC-05 |
| EC-08 | 3 | PLANNED | EC-05, EC-06 | VERIFY-EC-08 |
| EC-09 | 3 | PLANNED | EC-06, EC-04, EC-08 | VERIFY-EC-09 |
| EC-10 | 4 | PLANNED | EC-08, EC-09, EC-07 | VERIFY-EC-10 |
| EC-11 | 5 | PLANNED | EC-02, EC-04, EC-10 | VERIFY-EC-11 |
| EC-12 | 5 | PLANNED | EC-10, EC-11 | VERIFY-EC-12 |

## Revised compliance · separate from original acceptance

The submitted Preview screenshots show presentation gaps. Local implementation inspection supports the correction scope. The historical EC-07 local paths were HEALTHY for that build. C8 local checks HEALTHY and visual review PASS for corrected paths. See the [reconstruction decisions](../docs/echocore/3.3/workspace.md). Preview and Production health UNKNOWN. Later packages and EC-12 reconciliation remain OPEN. Release BLOCKED. Preserve independent access, prediction, grant, resource and measurement holds.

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
| 7 | EC-05 | REQ-VISION-45-350 | E2E-EC-05-R | NOT_RUN | NOT_RUN | NOT_RUN |
| 8 | EC-08 | REQ-VISION-45-353 | E2E-EC-08-R | NOT_RUN | NOT_RUN | NOT_RUN |
| 9 | EC-09 | REQ-VISION-45-354 | E2E-EC-09-R | NOT_RUN | NOT_RUN | NOT_RUN |
| 10 | EC-10 | REQ-VISION-45-355 | E2E-EC-10-R | NOT_RUN | NOT_RUN | NOT_RUN |
| 11 | EC-11 | REQ-VISION-45-356 | E2E-EC-11-R | NOT_RUN | NOT_RUN | NOT_RUN |
| 12 | EC-12 | REQ-VISION-45-357 | E2E-EC-12-R | NOT_RUN | NOT_RUN | NOT_RUN |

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
