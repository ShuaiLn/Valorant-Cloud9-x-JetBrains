# Protected Phase 0 Preview

Verified on December 12, 2026 (Pacific time). The [Preview](https://match-room-0d-vswghpcn-ning17.vercel.app) points to `dpl_J8zwBiseGun1s21NZHoiN37TDvrL`. The initial production deployment remains untouched. This runbook covers only Vercel project valorant-cloud9-x-jet-brains and Supabase project vswghpcnggjehzbrrtgg. Never send the deployment protection header to other origins.

## Local and hosted boundaries

The ignored project-root .env.preview.local stores the owner-local admin session-pooler URL, the restricted application transaction-pooler URL, private test code and internal settings. It is loaded explicitly by scripts.preview, scripts.reference --preview, benchmarks.runtime --preview, benchmarks.hosted, benchmarks.preview_matrix and benchmarks.preview_usage. They do not replace the local development file on D:. Ordinary development continues to read the D: file. Never use Vercel environment pull over this file. No test needs an administrator password in an argument or log.

Use the owner account to open the protected alias, then enter MATCH_PREVIEW_CODE privately. This seven-day test code is separate from the local developer code. The Preview has no GRID endpoints. The [VCT Reference dataset](https://vct-reference.com/dataset) provides actual series timestamps, maps and ordered rounds. The UI has a seven-day series window and a paginated round control. Round time and position are unavailable. The [public catalog version](https://valorant-api.com/v1/version) does not establish historical patches.

## Provisioning record

1. Confirm project identity and inspect the private schema and migration history before applying anything. The Supabase MCP migration sequence is phase0_preview_bootstrap, phase0_schema_001 through phase0_schema_003, phase0_preview_workload, phase0_preview_dispatch and phase0_scoped_policies. Sources are database/preview_bootstrap.sql, the three numbered up scripts with corresponding inserts into private.migrations, database/preview_workload.sql, database/preview.sql with the exact Preview alias substituted, and database/preview_policies.sql. Already applied. Do not replay these against an existing installation.
2. From this folder run the existing PyCharm Python with `-B -m scripts.preview verify` to check the private file. Initial `scripts.preview provision` accepts the two original administrator URLs in DATABASE_URL and DATABASE_DIRECT_URL. It retains a private initial backup on D:, creates independent random values, updates DATABASE_URL to match_app on port 6543, maps the administrative URL to DIRECT_DATABASE_URL on port 5432 and binds a SCRAM verifier. The original DATABASE_DIRECT_URL entry stays local. Only the internal signing value named match_dispatch goes into [Vault](https://supabase.com/docs/guides/database/vault). No provider key goes into a database table.
3. Only APP_ENV, APP_BASE_URL, DATABASE_URL, SESSION_SECRET, ACCESS_CODE_PEPPER and DISPATCH_SIGNING_SECRET belong in Vercel Preview configuration. The last four are sensitive. Production and Development targets remain untouched. Never send the administration URLs or the test code to Vercel. The function accepts only a restricted match_app login, with a small reusable connection pool in front of the Supabase transaction pooler. One SFO function region is pinned in vercel.json.
4. Deployment protection remains enabled. Both the local test harness and the private dispatch function derive a separate [automation header](https://vercel.com/docs/deployment-protection/methods-to-bypass-deployment-protection/protection-bypass-automation) from the internal signing material, using the dedicated context in scripts.preview.protection. Register this value through the project's protection automation API without printing it. Rotation must coordinate registration, Vault, the local file and Preview environment, followed by a replacement Preview and revocation of the prior automation grant.
5. The managed [pg_net](https://supabase.com/docs/guides/database/extensions/pg_net) queue grants broad SQL reads by default. The dispatcher places only an expiring signed nonce there. The project's phase0-dispatch Edge Function uses its built-in database connection to consume one ticket. It sends the protection header to the fixed Preview alias in memory. JWT verification is disabled for this one function because it verifies signed, expiring, single-use database tickets. FastAPI verifies the signature and rejects nonce reuse independently. No user-provided URL is forwarded. [Cron](https://supabase.com/docs/guides/cron) checks once per minute. An idle run sends no HTTP request.
6. Seed only eligible VCT data with `-m scripts.reference --preview` when the queue is idle. The live database is already seeded. Package with `-m scripts.package` after a frontend build, then run `-m scripts.artifacts`. Deploy only the checked allowlist as a Preview. Confirm the target, project ID and Ready state before pointing the dedicated Preview alias at it. Never alias the production URL or push to main as a deployment method.

## Verification

Run each command from the repository root. Keep the cloud queue idle between scenarios. Testing consumes free-tier requests.

```powershell
$py = 'D:\envs\env\Scripts\python.exe'
& $py -B -m scripts.preview verify
& $py -B -m benchmarks.runtime --preview
& $py -B -m benchmarks.hosted check
& $py -B -m benchmarks.hosted browser
& $py -B -m benchmarks.hosted recovery
& $py -B -m benchmarks.preview_matrix
& $py -B -m benchmarks.hosted_report
& $py -B -m scripts.validate
```

The runtime harness makes four identical submissions and checks twenty polls and twenty series windows. The browser test closes its page and restores the result. Recovery deliberately rolls back one test signal after persisting a job. For the lease test a real step is computed locally using the Preview database and live provider. An expired second claim then forces the deployed worker to finish from the checkpoint. These tests never disable a shared scheduler. Raw logs stay under D:/ValorantIntelligenceData/benchmarks. See [the measurements](../BENCHMARKS.md).

### Historical capacity evidence

Use `-B -m benchmarks.account_capacity` offline with the frozen [dashboard](dashboard.json), [local GRID](capacity.json), [Preview](hosted.json) and [worker](worker.json) files. The input fingerprint protects the December 12 conclusions. Reproduce the historical report before regenerating newer traces. Running `benchmarks.hosted_report` selects the latest complete evidence and writes new hosted files. Keep the archived copy for comparison. A read-only worker recheck with `-B -m benchmarks.preview_usage` saves a separate private record under D:/ValorantIntelligenceData/benchmarks. The [account report](account-capacity.md) describes the calculation.

## Rollback

First stop test submissions and confirm no active jobs. Unschedule only dispatch-pending-analysis, revoke the test codes and automation grant, and remove the isolated Preview alias and relay if retiring the test. Remove only the six designated Preview variables. Take a backup before any schema reversal. Restore the prior dispatch function, remove private.consume_dispatch, relay_tickets, preview_origin and reference_workloads before using the numbered down migrations in reverse order in this isolated database only. Remove the dedicated role only after clearing its grants and remaining connections. Preserve the original local cluster and source archive.
