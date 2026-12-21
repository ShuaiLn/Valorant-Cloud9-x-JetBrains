# EchoCore Revision 3.2 development readiness

HANDOFF-EC-00-001 · 20 December 2026 Pacific · VERIFY-EC-00 · REQ-VISION-45-000 and REQ-VISION-45-301

[Progress](Progress.md) · [Evidence and source pins](readiness-001.json) · [Controlling plan](../../../UIUX%20plan.md#step-0) · [Delivery graph](../../../EchoCore-Engineering-Specs/Delivery-Graph.json) · [Trace](../../../EchoCore-Engineering-Specs/EchoCore-Requirements-Traceability.md)

## Decision and retest

EC-00 is blocked. Do not push this checkout as it stands. EC-01 remains planned. Its composition, design, migration and removal checks have no result. No application, API v1, database, grant, worker or configuration change was applied.

| Check | Observation on the actual target | Retest |
|---|---|---|
| DEV · FAIL | Isolated tracking worktree started clean at `318498849cf3`. Validator reported Plan drift. Four commits only on main and five only on development prevent a fast-forward. | Owner reviews the private reconciliation below. Verify its accepted result, ancestry and branch baseline. |
| CONFIG · PASS | Vercel Git link matched ShuaiLn/Valorant-Cloud9-x-JetBrains. Active Production alias, Git source and four recent Production builds all identify main. Current SHA matches `f3bf2ed9ec70`. A prior ready rollback candidate is recorded. | Recheck the effective routing and identities on a new observation. The integration returned effective deployments, without a separate branch-settings field. |
| ISOLATION · FAIL | Branch code expects the former database login and lacks 017. It rejects a synthetic scoped Preview role at startup. Session and dispatch checks on that target remain blocked. | Use 017-compatible code. Verify the intended Preview origin and dispatch binding under the existing protection. Repeat the scoped role, origin, session and denial checks on matching inputs. |
| PREVIEW · FAIL | Git build READY at the development SHA. The protected branch alias served the shell but health and session both returned HTTP 500. No application login, authenticated read or authenticated denial could be verified. | After review and route alignment, the owner pushes the reconciled development branch. Match the automatic build, persistent alias, protection and SHA, then test login, permitted read, denied action and unchanged Production. |

**ADR-EC-00** preserves both histories. No merge, push, deployment, change to main, credential edit or release action. The failed target remains in place. A successful local test cannot cure a failed hosted check.

## Branch review and recovery

The original worktree had 545 tracked, 32 untracked planning inputs and 8,165 ignored files. There were no modified tracked files. The repository origin matched before the two named heads were fetched. No prior local development tip existed. See the record for both full SHAs and trees, common base, plan, revision manifest and patch digests. The only common changed path is `MASTER_PLAN.md`. Development added 42 lines to the old plan. Its complete amended content is already present byte-for-byte in `MASTER_PLAN (1).md`.

The private directory under the existing D drive checkpoints is `EchoCore-EC00-20261220-0145`. It holds exclusive original and development ZIPs (577 and 446 source members), their SHA-256 sidecars, inventories, independent restores and the separate ignored mark. Checked unique safe paths, exact inventories, CRC and every restored byte. No database, credential, cache or screenshot in either source archive. The review patch and its dry run remain outside Git.

The proposed `review.patch` changes 141 paths relative to the untouched development SHA. It takes the 545 tracked main inputs, including all six management records, while preserving the duplicate draft and the three demo files. All 32 planning inputs remain byte-identical. The first outside-repository trial changed line endings and failed byte comparison. The corrected trial used process-local `core.autocrlf=false` and passed all comparisons. Use only `review-lf` and `review.sha256` for inspection. The 581-member review inventory precedes dependency installation, generated output and the separate private price seed. This is a proposed file reconciliation. It does not join the two commit histories.

To review without applying anything, run from the isolated development worktree.

```powershell
$root = 'D:\ValorantIntelligenceData\checkpoints\EchoCore-EC00-20261220-0145'
git rev-list --left-right --count origin/main...origin/celeste-eureka
git diff --stat origin/celeste-eureka origin/main
git rev-parse 'HEAD:MASTER_PLAN.md' 'HEAD:MASTER_PLAN (1).md'
Get-FileHash "$root/review.patch"
git apply --stat "$root/review.patch"
git apply --check --whitespace=nowarn "$root/review.patch"
```

Rollback requires no branch reset. Keep the original worktree and both pinned tips. If recovery is needed, use a new empty private folder, verify the matching ZIP and inventory against their sidecars and recheck claims before use. Keep credentials, scoped roles, caches, quotas and data separate. Never use the old branch to downgrade the 017 database.

## Protected routing and security

Verified automatic Git builds, the repository-root Vercel configuration, the Preview build event for frontend installation, ignore rules, frontend output and API rewrite. Only the unrelated development/phase-5 branch is excluded in vercel.json. The two most recent successful development deployments report the same branch alias. It still targets the latest successful development build after the subsequent main build. No failed deployment was induced. Production and development identities were checked again at 02:01 Pacific. No Production requests were used for smoke tests.

Anonymous access redirected (302). Authenticated Vercel fetch on the branch alias returned 200 for the page and 500 for both `/api/v1/health` and `/api/v1/auth/session`. A grouped log query limited to this deployment returned six matches for the restricted-login guard. No raw logs retained. The fixed origin in the 017 runbook and Preview loader points to a different, unpinned build. Never send its credentials to the branch alias. Do not re-enable the parent login. Confirm compatible origins before the next owner build. Any Preview configuration correction needs separate authorization.

Metadata-only review covered 24 environment entries. Application environment, database and signing settings have distinct Preview and Production entries. Base origin, session secret and access pepper have shared scope. Production derives its canonical origin and a separate session namespace. The client uses same-origin API v1 without a separate authentication callback. No direct database or Vite-prefixed variable was present. No values were inspected. The isolated 017 harness proved separate job visibility, opposite-environment cancellation denial, session rejection, stale commit fencing and route-specific relay behavior. The shared hosted database was not queried directly.

## Measurements and test evidence

Windows, approved Python 3.12.8, Node 22.12.0, npm 10.9.0, Edge 159.0.4402.55. Local database already at migration 017. Started the existing loopback cluster and stopped it after the checks. Browser tests followed pytest. Synthetic isolation used transaction rollback. No model, forecast, study, export or hosted availability claim follows.

| Scope | Result |
|---|---|
| Original specs | Both offline verification scripts passed. 124 trace items, 32 readiness combinations, 46 methods, 2,054 score vectors and contract checks. Validator packages were installed only into the separate private target after an offline cache miss. |
| Actual branch | 64 Vitest passes, successful TypeScript and Vite build, 17 startup, unsafe-setting and packaging tests passed. Historical validator failed on the approved plan hash. The old 016 suite was not run against a 017 database. |
| EC-00 decision | 46 pytest passes and Ruff clean. E2E-EC-00-A/B exercise success without release, omissions, stale refs, wrong project, branch, environment or alias, protection, failed reads, failed denials and server errors. These are decision tests. The live record exits 1. |
| Private review candidate | 78 unique work packages, dependencies and ten phase counts confirmed, 72 complete. Legacy projection passed. Frontend build and 70 Vitest checks passed. Four relay tests passed. Python first run took 131.81 s with 325 passes and two missing-seed failures. Both passed in 1.52 s after copying the original ignored catalog privately and checking its digest. No threshold, fixture or source change. |
| Local startup | 2.245 s, 972 response bytes. Including launcher children, API CPU 1.656 s and peak working sets 116,609,024 bytes. Vite CPU 5.734 s and peak working sets 350,171,136 bytes. |
| Browser | Seven local Edge checks passed in 1.1 minutes across integration, reporting, administration, revocation, Lab and study views. Signed-out desktop dark 1366×768, mobile light admin and denied 390×844 were captured and visually inspected separately. Zero horizontal overflow, external calls, uncaught errors or requests on theme/form changes. Invalid access returned 401. Private files are baseline-dark.png, baseline-light-admin.png and baseline-denied.png. These are existing interfaces. |
| Security | 1,226 Git objects scanned for restricted paths and key patterns. No matches. Both builds had zero source maps and no detected server setting names or key patterns. Branch had 93 allowlisted inputs, six client files and 1,084,469 bytes. Review had 105 inputs, ten client files and 1,144,377 bytes. No planning, test or demo input in either package. |

### Reproduction

Run the following on the development checkout. The last two commands reproduce the current failures. The checker compares a dated observation with local refs. It performs no network operation or promotion. Revalidate the current heads and hosted evidence before adding a later observation.

```powershell
$py = 'D:\envs\env\Scripts\python.exe'
& $py -B EchoCore-Engineering-Specs/verify_revision32.py
& $py -B -m pytest -q tests/test_echocore_readiness.py tests/test_package.py tests/test_production_auth.py::test_production_startup tests/test_production_auth.py::test_production_rejects_unsafe_settings
npm.cmd --prefix frontend test
npm.cmd --prefix frontend run build
& $py -B -m scripts.validate
& $py -B -m scripts.echocore_readiness docs/echocore/3.2/readiness-001.json
```

For the review image use the same local SDK and 017 loopback database, matching Git object store and the private catalog, offline npm ci in frontend, the same build and frontend tests, scripts.validate, pytest -q, node --experimental-strip-types --test tests/worker_relay.mjs, scripts.startup with both ports free, then python -B -m benchmarks.integration per the Phase 8 local procedure. The two Python warnings and ignored Lucide module directives did not stop the build. No current grant or resource limit changed.
