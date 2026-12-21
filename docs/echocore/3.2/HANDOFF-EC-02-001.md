# HANDOFF-EC-02-001 · EchoCore 3.2

Stage 1 · Local implementation authorized at 2026-12-20T14:44:15-08:00 on celeste-eureka, 4bd51beae4b36b1f97ed4ef8f20f6349519353de. PLANNED → IN_PROGRESS. All 618 EC-01 inputs including the approved plan and specification bytes matched the [accepted predecessor](HANDOFF-EC-01-001.md) manifest. Reuse the four EC-00 gates on their verified commit. Scope covers entry, purpose checks, onboarding, workspace migration and recovery. Preserve historical records and separate release holds. No remote operations or later package work.

[Progress](Progress.md) · [Changed files](changes-002.json) · [New files and checks](verification-002.json) · [Graph](../../../EchoCore-Engineering-Specs/Delivery-Graph.json) · [Package card](../../../EchoCore-Engineering-Specs/Delivery-and-Acceptance.md#step-2)

## ADR-EC-02 · Identity and reconstruction

Keep API v1 and schema 017. Request the EchoCore representation on the existing session, device and access management routes. EchoCore requires the server-checked purpose, separate role, lifetime and matching browser session. A continuity marker detects a cookie switch and grants no access by itself. The unversioned transport retains its original response fields. The backend accepts existing unambiguous purpose-bound project codes. Untagged and former evaluation credentials require deliberate reissue. The compatibility reader translates old client inputs into explicit new purpose tags. No relabeling of an old digest. Replacement creates an independent owner and revokes the previous code and sessions in one transaction. Never transfer private work to the replacement. Evaluation grants cannot unlock local study. No change to provider access, authentication secrets, RLS, policy, hosting, deployment, model status, automatic synchronization, generation or runtime dependencies.

| Reconstruction decision | Implementation and comparison |
|---|---|
| Composition | Centered identity and one primary action, distinct administrator path, optional device terms, shared match context and ordered Selection, Analysis and Coach Briefing destinations. |
| Replaced presentation | Retired the old entry, login form, sidebar, shell routing and old consent switch from the operational tree. Shell.tsx retains only table and plot primitives. The original image stays independently recoverable. |
| Preserved capabilities | Access-code transport, administrator password, expiry, purpose, revocation, private device worker, immutable selections, encrypted cache, video bookmarks, older reports, notifications and job recovery. |
| Reuse and extension | Existing auth and transaction layer, EC-01 tokens, brand, dialogs and appearance, scopes, telemetry, reports, device partitions and one updates controller. The static design study is excluded from the application build. |
| New frontend | Entry coordinates mutually exclusive role trees. Navigation owns public fragments and bounded in-memory return frames. Session changes cancel outstanding requests. Only appearance uses preference storage. Selection and briefing retain compatible edits. A replay can reuse its last position within the current selection. |
| Migration | Old fragments resolve before workspace rendering. Unrecognized paths return to selection or settings. The analysis manager retains #analysis. The cold lab route offers re-selection. An explicit paused device reference can use the existing timing comparison. Prior exercises are read-only and absent from the outline when empty. The old scratch editor, scenario writes and diagnostic probe are outside the new route tree. |
| Visual and interaction | Verify keyboard and touch, focus return, narrow and wide layouts, native navigation, session boundaries, theme changes and the positive, partial, retry, empty, denied, loading and recovery paths. Keep sensitive rows masked and captures private. |
| Removal | Retain the independent predecessor archive and legacy analytical readers. Check the active link inventory, absence of the sidebar and former entry, and rollback source integrity. Remaining analytical presentations belong to their assigned packages. No EC-03, EC-04 or EC-11 implementation claim. |

## VERIFY-EC-02 · Coverage

| Trace | Checks |
|---|---|
| REQ-VISION-45-002, REQ-VISION-45-303 | Two identities, exact purposes, duplicate and obsolete credentials, replacement revocation, cross-code isolation, device denial, role transitions and durable restore. |
| REQ-VISION-45-102 | Consent only in tab memory, tied to the verified session, device namespace, pinned terms, purpose and license cutoff. Five-minute grants renew separately from the existing one-day maximum cache. Withdrawal stops private processing and deletes the scoped encrypted contents. Re-prompt on a new document. |
| REQ-VISION-45-104, REQ-VISION-45-156 | Workspace and section links, keyboard and touch equivalents, retained selection, Back and Forward, expansion, focus and one feed. |
| REQ-VISION-45-151 | No scenario library or version editor in primary navigation. Retain earlier compatible readers and scoped report output. |
| REQ-VISION-45-347 · E2E-EC-02-R | Operational entry, protected role trees and eight-size browser comparison using the production bundle with loopback services. |

## BM-EC-02-001 · Reproduction

Use the approved Python 3.12.8 SDK, Node 22.12.0 and isolated PostgreSQL 017. With the local cluster available run scripts.validate and pytest with the loopback audit hook from benchmarks.integration. Keep pytest separate from Edge. Run npm.cmd --prefix frontend test and npm.cmd --prefix frontend run build, then node --experimental-strip-types --test tests/worker_relay.mjs. Check ports 5173 and 8042 before scripts.startup. Run python -B -m benchmarks.integration entry with ENTRY_MODE full and ENTRY_RESULTS pointing to a new private checkpoint subdirectory. Run python -B -m benchmarks.integration isolation integration coach. Use UTF-8 for the runner. No provider calls. Browser interception reconstructs the Git tree response from the pinned manifest and supplies the original cached license and three CSV blobs, checked by size and Git blob identity. This is a real-data offline check. No live provider availability claim.

The historical management review retains MASTER_PLAN.md, AGENTS.md, PROGRESS.md, DECISIONS.md, KNOWN_ISSUES.md and BENCHMARKS.md unchanged. Use the versioned EchoCore records for decisions, failures, benchmarks and transitions. The historical graph remains 72/78 across ten phases. EC-00 is a separate gate. Stage 1 remains open for EC-04. Release BLOCKED by ISSUE-008 and VERIFY-037. Preserve 47 prediction holds, the 7P.C1 veto and unverified capacity. VERIFY-RELEASE NOT_RUN.

## Recovery and rollback

Use python -B -m scripts.echocore_entry for this source set and its matching build. The exclusive --create option writes handoff001.zip, member and archive SHA-256 sidecars, verifies CRCs and restores to an empty restore-001 in the specified private checkpoint. Never overwrite a predecessor. Compare names and every byte before use. Keep settings, the database, browser profiles, private evidence, models, caches and credentials separate. Restore from the lock on the same toolchain. Do not restore old sessions or private data from archives.

For rollback drain or checkpoint affected jobs and invalidate incompatible sessions. Revoke newly issued incompatible purposes and retire obsolete credentials before enabling the earlier code reader. Restore the complete EC-01 entry and matching backend from EchoCore-EC01-20261220-1301/handoff001.zip, keeping schema 017 and all current revocations. Recheck current grants, expiry, origin, administrator isolation, eligible results and appearance before resuming. No deployment or database down migration. The protected EC-00 predecessor remains unchanged.

## VERIFY-EC-02 · Local decision

IN_PROGRESS → IN_REVIEW. Unit Test, Integration Test, E2E Test and Real-data Validation PASS on the covered inputs. Model Validation NOT_APPLICABLE to access and navigation. Coach Evaluation NOT_RUN. No study or predictive claim. HEALTHY for the tested local paths at the recorded build hashes. Hosted health UNKNOWN. Retest changed inputs, purpose rules or grants before reuse. Keep release blocked.

| Run | Observed result and evidence |
|---|---|
| Python | Targeted 38 passed. Full run took 431.37 seconds, with 394 passed, 12 failed and three warnings. Ten checks encountered change-record drift and two encountered a packaging mismatch during concurrent edits. After freezing the inventory, all 69 checks in the eight affected and related suites passed in 52.63 seconds. All 406 cases covered across runs. Retain pytest.txt and retest.txt separately. |
| Frontend and routing | 78 tests in 18 files, four relay tests, TypeScript, Vite production build and source validation passed. 25 assets totaling 1,257,260 bytes, 125 deployment inputs. Source checks cover the two graphs, 30 specification pins, links, build output, sensitive strings and allowlist. |
| E2E-EC-02 and E2E-EC-02-R | Edge 159.0.4402.72. Ten passing tests from matrix and two from routes2 cover the twelve entry journeys. All 30 ordered destinations, invalid links, empty Research History, idle expiry, role changes, cross-tab termination, one updates feed, keyboard return, touch, Back, Forward, reload and denied reads. No participant administration calls. No private source requests before consent or on denial. Appearance changed without an extra request. |
| Real inputs | The device worker loaded 817 historical series from five locally served pinned inputs. Four access checks included explicit renewal. Withdrawal removed directory choices and left zero rows in the tested encrypted store. The independent results sample stayed at 3/5 and 5/5 through rotation. Earlier numerical and model gates remain unchanged. |
| Retained workflows | compat3 passed all five journeys including resuming a partial job, replay with ten lanes, scope isolation, citations, A4 and Letter print previews (69,269 and 69,228 bytes), authorized PDF, administration and light and dark revocation. One local acknowledgment measured 2,454 ms after 234 ms in compat2. Worst measured hover was 27.10 ms in light and 26.00 ms in dark. These are local observations only. |
| Startup | 6.17 seconds elapsed. API 5.15625 CPU seconds and 116,805,632 peak combined bytes. Vite 9.40625 CPU seconds and 270,249,984 peak combined bytes. No pending job or other database client at shutdown. Local PostgreSQL returned to its initial stopped state. |

### ISSUE-EC-02 · Resolved attempts

Preserve the private run logs. The initial login invalidated its own tab through a second broadcast channel. Using one channel per tab fixed this and the two-tab test confirmed the other tab closes its workspace. Run the harness in UTF-8 to preserve reporter output. Early browser assertions matched both a role control and an option, or both hidden and visible scope controls. Retest the exact accessible action and visible scope. Review corrected duplicated labels, pressed contrast, localized date hints and short-screen consent scrolling. The first inventory expected 29 links. Comparing the full list found all 30 expected destinations. The offline guard then detected the public video player's script request. The final test intercepts that exact request, verifies the fallback and continues to reject any other external request. No external player or provider was contacted. Keep the full matrix and failed attempts alongside the final scoped passes.

### Evidence and safe stop

Private checkpoint directory D:/ValorantIntelligenceData/checkpoints/EchoCore-EC02-20261220-1444. Matrix contains 104 masked Edge captures and per-size results. Use routes2 for the 16 settled empty and partial views. Review all eight sizes in verification-002.json. Keep screenshots and the evidence001.sha256 inventory private. The previous authentic PyCharm capture remains at EchoCore-EC01-20261220-1301/private/EC-01-PyCharm.png. No new IDE capture or IDE claim for EC-02.

Source inventory covers 618 prior files and 20 additions. The change ledger covers 20 changed predecessor inputs. The overlay pin and progress record are also updated. Stop at this package. The owner can review the complete uncommitted EC-01 and EC-02 set for a manual commit and push on celeste-eureka. Do not include private evidence. No Preview, Production or external configuration change. EC-04 remains separately authorized work only.

**2026-12-20T15:26:12-08:00 · IN_REVIEW → COMPLETED** · EC-02 accepted locally. EchoCore 2/12 (16.67%). Stage 1 remains open. Use the independent SHA-256 sidecars and the restored 638-file tree for recovery.
