# GRID lifecycle and workspace entry

Owner-authorized local correction on celeste-eureka, started 25 December 2026 at 18:42 Pacific on clean 908ece8. Follows HANDOFF-EC-ANALYSIS-001, GRID-SOURCE-001 and PREPARATION-001. API v1, schema 020, pinned GRID Starter revision and existing evaluation grant. Scope covers consent continuity, renewal, directory and Worker recovery, Selection startup, route guards and browser regression. Keep hosted review separate.

## Observed causes and decision

The backend already sets a Secure HttpOnly SameSite Strict cookie with an eight-hour participant maximum. The frontend retained consent only until pagehide, used the earliest cache or grant deadline as a destructive reset and attempted renewal only in a visible, idle tab during the last 30 seconds. Renewal and visibility-check failures could end access on a transient transport error. The navigation hook initially resolved the previous fragment before a workspace existed.

Retain the server limits. Store only a versioned SHA-256 consent receipt in origin-local storage, bound to the authenticated session, namespace, audience, source revision and cutoff. A fresh device check is mandatory before any cache read. No session binding, code, grant material, private selection or report is persisted by this change. Consent is invalidated on withdrawal, sign-out and denial. Local storage restrictions can require consent again after a reload.

Renew in the foreground with 90 seconds of headroom. Keep the acknowledged grant through transient failures until its real deadline. Preserve existing boundary renewal during long preparation. Recheck after visibility and connectivity changes. Suppress background keepalive. Close an expired reader and discard its products while retaining selection intent for a new authorized reader. The recovery owner fences stale results, prevents overlap and permits at most two attempts within three minutes. Respect earlier command, request and grant deadlines. Never retry a quota denial automatically in the same operation.

Check the pinned directory on connect and local index availability on resume and every 30 seconds when visible and idle. A missing Worker response has a 12-second health timeout. Decryption and verification occur at read. Restore missing directory objects individually. Rebuild incomplete round indexes from retained source bytes if possible. Preserve the existing namespace purge on authenticated decryption failure. Rebuild the authorized selection using the same preparation and projection readers. Avoid treating a search, filter or Findings failure as a directory outage. Keep the recovery action in Notifications after dismissal. The 4 px line measures directory paging and decoder progress where available. Unknown work uses a motion-safe indeterminate state. Start Analysis keeps its own progress.

Initialize the participant router at Selection before mounting any workspace. Replace invalid Analysis or Briefing entries in place. Validate committed membership independently of route projections. Commit membership synchronously before Start changes the hash. Recover saved report samples from Settings / AI Intelligence & Reports when there is no workspace, then enter Briefing. Authentication and Administrator entry remain separate.

## Unavoidable limits

A legitimate session or access-code expiry, revocation, changed identity, license change, withdrawal or missing browser cookie can require sign-in or fresh consent. The participant idle limit remains 30 minutes. The backend grants at most five minutes of device access and one day of encrypted retention subject to earlier authorization limits. The license ends no later than 3 February 2027 at 15:00 Pacific. Offline operation cannot extend a grant. Missing verified inputs still require authorized source availability and quota. Private cache keys, grant material and approval are never exported.

## Reproduction

Use the reviewed D-drive Python 3.12.8 SDK, local PostgreSQL, existing frontend dependencies and D-drive grid-browsers cache. Run npm.cmd --prefix frontend test, npm.cmd --prefix frontend run build, and python -B -m benchmarks.integration with grid33 separately from the Edge suites. The production bundle uses loopback API, temporary isolated roles and pinned local files through intercepted source responses. The lifecycle case restarts Chromium with an isolated temporary profile, shortens real grant validity, interrupts network replies, terminates Workers, damages test storage and checks restoration, denial, sign-out, motion and history. No live provider probe.

## Changes and compatibility

[Versioned source checksums](changes-grid-lifecycle-001.json) compare the clean 908ece8 workspace with the correction. The validator applies this transition before the Analysis, GRID source and earlier records. Keep the prior pins and historical evidence intact.

| Area | Files |
|---|---|
| Session and consent | state/session.ts, state/consent.ts, authentication/SignIn.tsx, authentication/Grant.tsx |
| Routing, progress and preparation | app/Entry.tsx, app/Participant.tsx, app/GridProgress.tsx, app/shell.css, navigation/routes.ts, selection/state.ts, selection/Selection.tsx |
| Recovery and saved samples | frontend/src/device-worker.ts, services/device.ts, services/transport.ts, services/Notifications.tsx, workspace/Briefing.tsx |
| Checks | entry.test.ts, frontend/e2e/deviceJourney.ts, gridLifecycle.ts, grid33.spec.ts, briefing33.spec.ts, acceptance33.spec.ts |
| Packaging and review | .vercelignore, scripts/package.py, scripts/echocore_pins.py, UIUX plan.md, EchoCore-Engineering-Specs/Endpoint-Matrix.md and Progress.md, this handoff and change record |

Frontend paths are relative to frontend/src/echocore unless marked. Browser test paths use frontend/e2e. No server API, database, schema, credentials, environment, provider configuration or package dependencies changed. The additive device health command reads local key availability. Limit automatic repairs to two starts per minute in a document. Explicit reload remains available. A missing optional economy projection stays with its consumer.

Reviewed AGENTS, MASTER_PLAN, DECISIONS, KNOWN_ISSUES, BENCHMARKS and PROGRESS together. No changes to historical acceptance, assignments, decisions, release holds or prior measurements. Local verification below is scoped to this correction. Historical 72/78, EC-00 plus 12/12 and correction acceptance 9/9 unchanged.

## Development findings

- The packaging test initially rejected two newly imported modules. Both explicit allowlists now include them. The import check passed on retest. The previous checksum verifier flagged the changed Analysis inputs until the new pinned overlay was added.
- The first Edge preparation pass failed four server entries because the hash arrived before membership was visible. Retry could also run before a replacement Worker was ready. Commit synchronously, disable private Start and Retry while restoring, and retain the authorized draft. All five focused retests passed.
- The first mobile measurement found the general progress rule capped the line at 144 px. Override only the GRID line. A second test attempt double-handled a source response through overlapping browser routes. Move the cold-start assertion into the existing source interceptor. The corrected test measured 390 by 4 px at the viewport origin under reduced motion.

## Verification results

| Check | Local result |
|---|---|
| Unit Test | PASS. Vitest 187 tests in 29 files. Consent isolation, blocked persistence, route classification, selection, Worker contracts, preparation, Findings and spatial regressions included. |
| Integration Test | PASS. 42 distinct Python tests across access, grid_access, device, production_auth, phase3_selection, replay and findings after the packaging fix. Two dependency deprecation warnings. Run python -B -m pytest -q --tb=no on the corresponding tests/test_*.py modules before browser testing. |
| TypeScript and production build | PASS. npm.cmd --prefix frontend run build includes tsc --noEmit. Vite warned about ignored Lucide directives and the existing 540.45 kB chart chunk. |
| E2E Test, Edge preparation and acceptance | PASS. All 13 tests in preparation33 and acceptance33 passed together. Includes stopped Worker Retry, stale response, delayed commit, service outage, cancellation, withdrawal, five series and a corrupt encrypted index on reload. |
| E2E Test, session and access | PASS. Chromium production-bundle journey including browser process restart, missed grant renewal, reconnect after two failed session checks, complete and missing directory objects, expiry, corruption, stopped Worker, missing round page, duplicate Reload, dismissal, notification history, revocation response and sign-out during recovery. Invalid route observer saw neither the Replay heading nor the empty-selection message. |
| E2E Test, Briefing | PASS. briefing33 restored a recent scoped sample, exercised authorized print and PDF, checked an independent tab starts on Selection, and verified draft isolation after restoration. |
| Real-data Validation | PASS at local device and UI scope. Pinned local GRID bytes and independently assembled map labels. Cold and warm browser checks use controlled responses, including adverse transport cases. No new analytical accuracy claim. |
| Model Validation and Coach Evaluation | NOT_APPLICABLE to this lifecycle change. No model or coach study run. |
| Packaging | PASS. scripts.validate and independent graph check. 78 packages, 72 completed, phase sizes 5/6/6/5/12/9/6/16/7/6 and 13 ordered EchoCore nodes. Both allowlists agree on 192 inputs. 27 built files, zero maps and zero configured exposure-pattern findings. |

Five-series Edge measurement on loopback, 1366 by 768, included initial sign-in and browser automation. The cold journey took 24,622 ms and fetched 5,818,918 compressed event bytes. Detail feedback p95 was 31 ms across 22 openings. Median playback was 60 FPS and p95 frame duration 16.7 ms. Map switching reached eight event requests with 3,132,859 repeated bytes under the existing one-series storage policy. Sampled Worker JS heap ranged from 49 to 86 MiB. This is a local observation only.


The remaining five Edge journeys passed in foundations33 and settings33. They covered historical playback with synchronized spatial inspection, independent histories, Briefing and Back, appearance and local data controls, and notification receipt and restore. The final cold and warm grid33 runs passed in Chromium, WebKit and Firefox, including the existing independent Findings failures, stale responses and recovery. Each cold journey made 15 controlled source requests including two intentionally failed roster pairs and one successful event file. The second tab made zero source requests. Only Chromium exercised full browser process restart. Across the targeted runs 23 distinct browser cases passed. The eight additional private cohort cases were outside this targeted regression.

## HANDOFF-EC-GRID-LIFECYCLE-001

Local tests ended 25 December 2026 at 19:09 Pacific. PostgreSQL started for verification was stopped. The harness revoked temporary test codes. The interrupted Playwright source-route test left one temporary profile on the private D drive. Automatic approval review blocked recursive cleanup. Exclude it from source recovery and distribution. The isolated restart test cleaned up on successful runs.

Source recovery uses scripts.echocore_findings.recover in the private EC12 namespace, the 908ece8 source allowlist plus the three new frontend files and two handoff files, totaling 817. Verify the private SHA-256 sidecar, CRCs, unique safe paths and byte-equivalent fresh restore before reuse. Restore compatible source and reader together. Retain grant checks before any private read. No outstanding job or shared operation.

Exercised local behavior HEALTHY. Hosted behavior and live source availability UNKNOWN. No push, merge, deployment, Production action or provider change. Release BLOCKED pending owner-controlled target review and independent access verification.
