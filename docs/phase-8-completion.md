# Phase 8 completion under amended P8.1

**7/7 accepted · 72/78 overall (92.31%) · 9/10 phases complete · release held**

On December 16, 2026 the owner approved PHASE-8-ACCEPTANCE-002 and amended only WP-8F. This record supersedes the 8F acceptance condition in [W8](../MASTER_PLAN.md#phase-8), [O2](../MASTER_PLAN.md#review-10) and the [previous P8.1 decision](phase-8-acceptance.md). The original decision and ISSUE-008 remain in the prior checkpoint and the [cumulative register](phase-8-amendment.json). The [current trace](phase-8-trace.csv) preserves the six earlier decisions and all prerequisites.

## HANDOFF-8F-002 · COMPLETED

8A, 8B, 8C, 8D, 8E and 8G were already accepted. BM-8F-002 accepts the protected rehearsal, migration safety, recovery and security evidence. The review used the same code, roles, schema 017, grant and protected builds as [the original campaign](phase-8.md#reproduction-and-rollback). No operational changes or new hosted tests.

| Required evidence | Accepted result |
|---|---|
| Protected Preview and isolation | 105 deployment inputs matched. Role boundaries, expiry and revocation were exercised. All eight temporary codes were revoked. |
| Migration and rollback | Failed migration 017 preserved version 16. Installation and restoration preserved 66 policies and the committed result. The predecessor retained the session, four-step result, registry and appearance. |
| Interrupted transfer | Offline staging rejected the partial candidate and recovered its complete digest after resumption. No live deployment interruption was claimed. |
| Recovery integrity | The approved 544-file predecessor matched the workspace. The final image retains the approved application and evidence inputs. |

## Release conditions

Independent judge access is **unverified**. ISSUE-008, VERIFY-037 and E2E-67 move to the final release gate. Protected access establishes internal behavior only. After separate authorization, apply O2 to the exact proposed URL at 9C before submission. Verify free code-only access without a platform login, bypass or local dependency, including renewal, cold and cached journeys, reporting and disconnected operation. Retain the 9D and 9E continuity checks. Until verified, release remains blocked and Production health remains unknown.

All 47 [prediction decisions](phase-8-release.csv) remain withheld. Monthly hosted capacity remains unverified. The optional coach study remains NOT_RUN. No claim of coaching effectiveness. Preserve all source cutoffs, grants and recovery restrictions. The original protected build and local UI difference remain documented in the [prior review](phase-8.md#integration-and-isolation).

## Recovery

PHASE-8-FINAL-003 is the final Phase 8 source image. Verify its private SHA-256 sidecar, member inventory, CRCs, fresh restore and management records with the approved SDK and `python -B -m scripts.phase8_final` on the matching image. Retain both predecessors. Recheck eligibility, costs and revocations before restoring any service. Phase 9 remains unauthorized.
