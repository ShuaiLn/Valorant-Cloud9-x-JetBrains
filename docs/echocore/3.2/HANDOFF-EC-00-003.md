# HANDOFF-EC-00-003

20 December 2026 Pacific · Revision 3.2 · REQ-VISION-45-000 and REQ-VISION-45-301 · ADR-EC-00 · VERIFY-EC-00

[Progress](Progress.md) · [Dated observation](readiness-003.json) · [Prior attempt](HANDOFF-EC-00-002.md) · [Authority](../../../UIUX%20plan.md#step-0)

## Decision

EC-00 COMPLETED. The owner confirmed the push and authorized verification only. No hard prerequisites. All four gates passed at 12:50:36 Pacific. Current health is HEALTHY for the checked development and protected Preview paths. Stop here. EC-01 requires fresh owner authorization. VERIFY-RELEASE remains NOT_RUN.

| Gate | Evidence |
|---|---|
| DEV PASS | Verified ShuaiLn/Valorant-Cloud9-x-JetBrains. Local and remote celeste-eureka both identify `4bd51beae4b36b1f97ed4ef8f20f6349519353de`. Main `f3bf2ed9ec706d19c5b4a0c7bb416da6b8afa58b` is an ancestor, 0 behind and 7 ahead. Clean tracked tree in the isolated worktree. Before recording results, 552 tracked and 37 untracked files matched the previous private archive byte for byte. 8,115 ignored files excluded. All 30 manifest entries matched. |
| CONFIG PASS | Vercel Git source, repository, project, branch, protection and persistent alias matched. Production alias still resolves to the main Git build `dpl_CFKRHiuZS7Bx4cxqJ9FsJ7g9vxgN`. The predecessor `dpl_BaqmNXQC455uw1a8WJUaSRQVwg8j` remains READY. Effective binding verified via deployment metadata and the owner designation. The integration omits a separate branch settings field. Root vercel.json builds frontend/dist. Ignore rules and 105 deployment inputs match the tested tree. |
| ISOLATION PASS | Read-only scope inspection found 25 entries, one encrypted Preview-only branch override and separate database, application environment, signing and dispatch scopes. No configuration changes this attempt. Same-origin logout returned 200. Foreign-origin logout returned 403 both before and after login. The visitor session survived the denied logout. Both roles received host-only Secure, HttpOnly, SameSite=Strict cookies. Revocation invalidated the session and the previously allowed read. |
| PREVIEW PASS | Owner Git deployment `dpl_7cHVvKeo4pBkSkat18U2zVXKKMdS` READY at the exact development SHA. The protected branch alias recorded in the observation matched before and after testing. Anonymous root 302, protected HTML 200, health 200 ready and signed-out session 401 with no-store. The application reported Preview. No error or fatal groups returned by the deployment-scoped 15-minute runtime log query. |

## Authenticated verification

From 12:48:02 to 12:48:12 Pacific, 20 HTTP checks passed on the fixed branch origin with redirects disabled. The [observation](readiness-003.json) records status, elapsed milliseconds and decoded response bytes only for the requests. Health took 1,781 ms and visitor login took 328 ms. No server resource or capacity claim.

Administrator login and resource read returned 200. Issued one temporary generic visitor code through the protected Preview API. Visitor login, session and device access returned 200. The private workspace stayed disabled. The same administrator resource returned 401 to the visitor. Revocation returned 200, then session and device access each returned 401. Administrator logout returned 200 and the following session check returned 401. Aggregate cleanup confirmed one revoked test entry, zero active test entries and zero associated sessions. No code, identifier, cookie, response body or private setting retained in the evidence.

The scoped database login fix resolved the earlier startup 500. The branch-specific APP_BASE_URL from attempt 002 resolved the independent same-origin 403 on this build. The worker deployment and signing path stayed separate. No dispatch, provider job, schema change, permission change, Production request, push or deployment.

## Scope and regression

- Hosted PostgreSQL metadata confirmed migrations 001 through 017, 47 RLS tables, 67 policies including 18 restrictive policies, five non-null routed environment columns and the invoker identity guard. The Preview login inherits only the NOLOGIN parent, has a six-connection cap and lacks elevated rights, Production membership, private schema creation, Vault usage and route or ticket table access. Two distinct origins remain configured. The enabled Preview route still points to the fixed worker.
- Isolation uses scoped roles, policies and separate session digests on shared infrastructure. Existing access-code compatibility is preserved. Cross-environment read and write denials were exercised in the matching rollback-only local 017 harness. Hosted tests covered real Preview permissions and revocation. Production checks used metadata only.
- Python 3.12.8 validation and independent graph checks passed for 78 packages and the validator accepted the legacy projection. The 63 readiness tests passed with one warning, covering E2E-EC-00-A/B including negative cases. The offline checker returned four PASS results. Reuse the byte-matched unit, integration and local E2E results from attempt 002, including 158 pytest, 70 Vitest, four relay and three Edge checks plus the TypeScript/Vite build. Counts overlap. No new UI or browser capture.
- Local source, history, deployment and compiled asset scans passed. All nine protected JS and CSS files matched the tested local output byte for byte (1,143,434 bytes). The served HTML referenced the expected bundle and passed the server-setting scan. No private inputs added to the deployment.
- Six-file no-change review against main covered MASTER_PLAN.md, AGENTS.md, PROGRESS.md, DECISIONS.md, KNOWN_ISSUES.md and BENCHMARKS.md. Preserve historical decisions, benchmark scope, release holds, ISSUE-008, VERIFY-037 and the 47 forecast holds. No new ADR, issue or benchmark needed.

## Recovery and stop

Only the local execution overlay changed. Added this handoff and readiness-003.json and updated Progress.md. No removal or commit. The private checkpoint EchoCore-EC00-20261220-1246 contains handoff003.zip, SHA-256 sidecars and a fresh restore. Restore into a separate empty directory and verify bytes before use. The verified predecessor EchoCore-EC00-20261220-1224 retains handoff002.zip and the original merge input. To roll back only this record, restore the prior overlay there. No deployment or database rollback needed.

Recheck the saved decision from the isolated worktree with the approved SDK using `python -B -m scripts.echocore_readiness docs/echocore/3.2/readiness-003.json`. It is an offline check. New deployment, branch, routing, scope or permission changes require fresh evidence before reuse. No EC-00 blocker or owner push remains.
