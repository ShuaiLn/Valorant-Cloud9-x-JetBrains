# Environment-aware worker rollout

The repository contains schema 017, the FastAPI changes and a replacement for the existing `phase0-dispatch` Edge Function. Only loopback PostgreSQL has been upgraded. On 2026-12-15 the authorized Supabase project reported 016, 37 jobs, no pending jobs, no outstanding relay tickets, no reserved or sent AI requests and one active minute schedule owned by postgres. Recheck these counts before changing anything. The shared database and relay affect both environments. Coordinate a maintenance window and obtain Production approval before cutover. No change to the approved plan, access policy or generation authority.

## Routing contract

- Every job uses `private.jobs`. The database stamps the environment from the login and the transaction's server-selected APP_ENV. A mismatched or old hosted login has no job access. The independent environment policy intersects owner and internal policies. It also protects steps, notifications, usage, receipts, AI settings, interpretations and sync acknowledgements. Request keys and active AI fingerprints deduplicate within each environment. Existing hosted records retain Preview attribution from the single original dispatcher. Local job history stays local. Existing outbox entries retain Preview as their destination.
- The database wakes the relay only for eligible work. Each environment has one outstanding ticket. Its signed fields are purpose, version, environment, authorized origin, Unix time and UUID. Only the Edge Function can exchange a relay ticket for a worker signature. It must present the same configured origin. No client URL, cookies or body are forwarded. Requests use a fixed path, no redirects, a 65 s relay timeout and the existing 75 s pg_net timeout. The API checks host, environment, HMAC and freshness and redeems the forwarded ticket with the nonce insert before claiming. Changing or disabling a route invalidates unredeemed deliveries. A lost wakeup recovers through the minute schedule after the 60 s ticket lifetime.
- New versioned processors, including any later authorized prediction or simulation work, must enqueue through an authenticated transaction, reserve capacity there, call `jobs.dispatch()` after commit and use the existing claim, heartbeat, compute, fenced finish, reconciliation and continuation path. No processor chooses a destination. Predictions and simulations have no new implementation or permission. Keep external side effects idempotent. A lost provider response keeps its unknown billing hold.
- Two simultaneous claims globally and one per code apply across the project. The monthly resource ledger, AI UTC totals, outstanding charges, cumulative limits and public content-addressed VCT cache remain shared. The current environment label identifies the caller. Job attempts, AI policy changes and writes to live reservations are scoped. A released reservation can make either environment eligible again. No extra Cron job, project or provider is required.
- Local VCT synchronization retains its leased outbox because the sender owns the local source. Compare, upsert, retry and acknowledgement are destination-specific. Local feed refresh and private historical processing remain local. The HTTP receiver verifies the signed environment, canonical origin, path, nonce, time and payload before accepting the existing bounded VCT summary. No raw historical transfer.

## Prepare the existing services

1. Check Supabase project `vswghpcnggjehzbrrtgg` and Vercel project `valorant-cloud9-x-jet-brains` under `ning17`. Keep Preview protected at `https://match-room-0d-vswghpcn-ning17.vercel.app`. Confirm that Vercel's Production `VERCEL_PROJECT_PRODUCTION_URL` is `valorant-cloud9-x-jet-brains.vercel.app` before using the example below. Use the actual canonical project domain if it has changed. Both origins must be distinct lower-case HTTPS origins with no path, slash, port, credentials or wildcard.
2. Take a private database backup and save existing protected build and function references. Use a trusted psql session from the repository root with a password prompt, never a password in a command. On this workstation launch it with the following PowerShell command.

~~~powershell
& 'D:\ValorantIntelligenceData\pgsql\bin\psql.exe' -X -W 'host=aws-1-us-west-2.pooler.supabase.com port=5432 dbname=postgres user=postgres.vswghpcnggjehzbrrtgg sslmode=require'
~~~

3. Stage two restricted logins once. In psql run the following, using different strong passwords at the hidden prompts. The new roles inherit match_app rights, share the original connection allowance and have no bypass privilege.

~~~sql
\set ON_ERROR_STOP on
\i database/worker_roles.sql
\password match_app_preview
\password match_app_production
ALTER ROLE match_app_preview LOGIN;
ALTER ROLE match_app_production LOGIN;
~~~

4. Generate two independent random signing values of at least 32 random bytes each, encoded as hex. Store them via Supabase Vault's private interface and the corresponding Vercel server settings below. Preserve the old Vault entry for recovery. Keep deployment protection credentials separate. Do not install a database admin URL, a service role key or a protection bypass in the deployed application.

| Configuration | Preview | Production |
|---|---|---|
| Vercel APP_ENV | preview | production |
| Origin selection | APP_BASE_URL set to protected alias | Derived from VERCEL_PROJECT_PRODUCTION_URL |
| DATABASE_URL pooler username | match_app_preview.vswghpcnggjehzbrrtgg | match_app_production.vswghpcnggjehzbrrtgg |
| Vault secret matching DISPATCH_SIGNING_SECRET | match_dispatch_preview | match_dispatch_production |
| Edge Function origin secret | WORKER_PREVIEW_ORIGIN | WORKER_PRODUCTION_ORIGIN |
| Edge automation bypass secret | WORKER_PREVIEW_BYPASS required | WORKER_PRODUCTION_BYPASS only if protected |

5. Keep the existing TLS transaction pooler host, port 6543, database postgres and sslmode=require, with the corresponding URL-encoded role password. Preserve existing authentication settings. Keep COACH_AI_APPROVAL unset, OPENAI_GLOBAL_DAILY_BUDGET_USD and OPENAI_PER_CODE_DAILY_BUDGET_USD at zero in both scopes and the administrator generation switch off. Leave the shared backend provider credential alone. Never expose secrets through public frontend variables. Set both Edge origin values separately in Supabase and use the protected project's automation bypass for Preview. The built-in SUPABASE_DB_URL stays with Edge.
6. Optional local sender only. In the private D: environment, choose SYNC_DESTINATION as preview or production and configure the matching WORKER_*_ORIGIN. Use a distinct SYNC_SIGNING_SECRET on each hosted receiver. On the local sender use SYNC_SIGNING_SECRET for Preview and SYNC_PRODUCTION_SIGNING_SECRET for Production. Set SYNC_PREVIEW_PROTECTION for protected Preview and SYNC_PRODUCTION_PROTECTION only if required. Keep SYNC_ENABLED at zero until approved. Switching destinations preserves the other backlog. For private Preview tooling update the ignored .env.preview.local restricted URL, dispatch signing key and WORKER_PREVIEW_BYPASS after rollout. Do not rerun legacy provisioning or old v1 dispatch probes.

Before deploying, run `& 'D:\envs\env\Scripts\python.exe' -B -m scripts.worker_login` in an interactive PowerShell terminal at the project root. Paste each proposed full DATABASE_URL into its hidden prompt. The tool makes read-only connections to the pinned pooler and checks both login identities. Require two PASS results and use those same values for the corresponding Vercel scopes. Never put the URLs in shell arguments. A credential change requires a fresh build for that environment.

## Coordinated cutover after approval

Prepare matching builds first. Pause new admissions on both old builds and the local sync sender. Drain active workers, including any expired leases through the original recovery schedule. Verify pending job provenance. The installer refuses active delivery and ambiguous pending work. Only if every pending job is verified as original Preview work may the same admin session run `SET worker.legacy_preview_confirmed='yes';` before installation. If provenance is mixed, stop and reconcile by trusted records. Never guess or clear the queue.

In the same psql session run the following. The installer checks the original alias and 001–016 history, applies both SQL files in one transaction and records version 17. Do not run 017 alone on Supabase.

~~~sql
\set preview_origin 'https://match-room-0d-vswghpcn-ning17.vercel.app'
\set production_origin 'https://valorant-cloud9-x-jet-brains.vercel.app'
\i database/worker_install.psql
~~~

Both routes must show disabled. Compare the counts with the backup. Replace the existing Supabase function named `phase0-dispatch` using both `index.ts` and `relay.ts` from `supabase/functions/phase0-dispatch/`. Keep JWT verification off for this function alone. Its signed ticket is mandatory. Preserve the existing `dispatch-pending-analysis` schedule. Deploy the matching Vercel backend to protected Preview, verify its alias and run the following check through its restricted database login in a separate session. Repeat with production substituted for preview when that build is separately authorized. Check that session_user and the returned environment match before enabling.

~~~sql
BEGIN;
SET LOCAL match.environment='preview';
SELECT session_user,private.worker_environment();
ROLLBACK;
~~~

Enable only the ready route as postgres. Verify Preview before any Production activation. Existing jobs are picked up by Cron. Old builds cannot process 017 jobs, so keep admissions paused for any environment awaiting replacement.

~~~sql
\set lane preview
\set origin :preview_origin
\i database/worker_enable.psql
~~~

After Production approval, deployment and login verification, use the same session with `\set lane production`, then `\set origin :production_origin` and `\i database/worker_enable.psql`. Retire the old direct match_app login with `ALTER ROLE match_app NOLOGIN;` once all approved consumers use scoped logins. Retain the role and inherited grants.

## Acceptance and recovery

For each environment use an authorized test code and a fresh UUID with POST /api/v1/jobs and the existing browser session. Submit the same request_key twice. Require the same ID, one completed two-step VCT job, one terminal notification and no active reservation. With the same code the other environment must return 404 for detail and cancel. The same key there must produce a different ID. An unsigned POST to /api/v1/internal/jobs/dispatch with the opposite X-Dispatch-Environment must return 401 when it reaches FastAPI. Never copy valid tokens across hosts. Keep live paid generation and restricted transfers off.

For the missed-signal check on an isolated maintenance window, disable the selected route before submitting a test job. Confirm its attempts stay at zero, restore that route via the enable script and observe Cron finish the job with no browser. Do not interrupt unrelated work. Check only safe metadata as postgres.

~~~sql
SELECT environment,enabled,origin FROM private.worker_routes;
SELECT environment,forwarded,clock_timestamp()-created AS age FROM private.worker_tickets;
SELECT j.environment,j.id,j.state,j.attempts,j.step,
       (SELECT count(*) FROM private.usage u WHERE u.job=j.id) AS charged_attempts,
       EXISTS(SELECT FROM private.reservations r WHERE r.job=j.id) AS held
FROM private.jobs j ORDER BY j.created DESC LIMIT 10;
SELECT status_code,timed_out FROM net._http_response ORDER BY id DESC LIMIT 10;
~~~

On failure run `UPDATE private.worker_routes SET enabled=false WHERE environment='preview';` with the affected environment, pause its admissions and let leases expire. Check alias, TLS login, independent signing values, protection grant and relay version. Fix only the affected configuration or restore an 017-compatible build, re-enable and allow Cron to recover. Never remap a failed route or replay an uncertain AI charge. Before commit use ROLLBACK. After hosted commit retain the partitioned schema and recover forward. The guarded 017.down.sql supports a local rollback only before any second destination data exists. Do not downgrade shared history to a single queue.

## Offline verification

With local 017 applied, use the approved SDK and Node 24. The routing fixture runs real PostgreSQL policies and functions with transaction-local simulated hosted roles, synthetic Vault entries, Cron and HTTP capture. The Edge handler runs against mocked fetch. These checks do not establish deployed network or quota health.

~~~powershell
$py = 'D:\envs\env\Scripts\python.exe'
$env:COACH_AI_APPROVAL = ''
$env:OPENAI_GLOBAL_DAILY_BUDGET_USD = '0'
$env:OPENAI_PER_CODE_DAILY_BUDGET_USD = '0'
$env:SYNC_ENABLED = '0'
& $py -B -m pytest -q tests/test_worker_routing.py tests/test_sync.py tests/test_jobs.py tests/test_resource_budget.py tests/test_advanced.py tests/test_updates.py tests/test_production_auth.py tests/test_dispatch_sql.py tests/test_isolation.py tests/test_coach.py::test_ledger tests/test_coach.py::test_concurrent_reservation_guard tests/test_coach.py::test_cumulative_and_uncertain_costs
node --test tests/worker_relay.mjs
& $py -B -m scripts.validate
~~~
