# Phase 2 completion report

**HANDOFF-2F-001 · December 13, 2026 · 17/58 sub-phases (29.31%) · 3/10 phases**

Phase 2 passed its visitor workflow locally and on the [protected development Preview](https://match-room-0d-vswghpcn-ning17.vercel.app). A visitor signed in with an access code, submitted a frozen analysis, closed every page, returned to saved results and opened the notification history. The protected browser made zero requests during each closure. The application still serves the earlier reference workload and local historical evidence. Phase 3 remains unstarted.

## Completed work

| Stage | Delivery | Verification |
|---|---|---|
| 2A | Independent code and administrator sessions, labeled code issuance and revocation, exact-origin checks on changes, secure cookies and shared appearance controls | Rotated session identifiers, role separation, expired and revoked credentials, both expiry windows, repeated failures, keyboard sign-in and first paint. ADR-038 and BM-2A-001 |
| 2B | Central backend credential lookup, redaction, restricted transactions and provider status | Tested absent configuration, reflected values, logs, cache and DB observations, transport and output scans. Public Valorant-API returned build 13.11.00.6022148 in 361 bytes. ADR-039 and BM-2B-001 |
| 2C | Owner-scoped immutable samples, dependency records, bounded processing, heartbeat and lease fencing, cancellation and retries | Verified duplicate submission, two global claims and one per code, stale rejection, step failure, retained results and resumable completion. ADR-040 and BM-2C-001 |
| 2D | Immediate signed dispatch after commit, outstanding ticket suppression and one-minute independent recovery | Protected Cron recovered both a lost dispatch and an expired lease. Replayed and expired signatures were rejected. Local SQL stand-ins were tested separately. ADR-041 and BM-2D-001 |
| 2E | Monthly reservations, reconciliation, private resource monitoring and controls, public pause reasons | Concurrent requests could not allocate the same capacity. Tested expiry, overrun, restoration, UTC rollover, CPU and database thresholds and historical dashboard reconciliation. ADR-042 and BM-2E-001 |
| 2F | Owner revision cursors, single update feed, progress by match and map, keyboard-accessible history, one-time popup claims and read receipts | Verified pagination past 50 changes, transactional rollback, reconnect, multiple tabs, focus return, history across reload and completed and partial scopes. ADR-043 and BM-2F-001 |

The [verification guide](phase-2.md) covers the Windows setup, private administrator file locations, API usage, test sequence, resource assumptions and recovery. The [management register](../PROGRESS.md) records each handoff. [Evidence hashes](phase-2.json) refer to private captures on D:. The [benchmark register](../BENCHMARKS.md) separates local process measurements, hosted worker observations and provider readings.

## Final regression

- The PyCharm Python 3.12.8 environment passed 100 pytest cases in 65.49 s. Ruff passed and uv checked 125 installed packages. Two existing dependency deprecation warnings remain in the AnyIO pytest plugin and FastAPI TestClient.
- Three Vitest tests, the TypeScript and Vite build and 13 Edge scenarios passed. The local startup probe measured 2.456 s wall time. Including launcher children, API and Vite used 1.844 and 0.859 CPU seconds and respective summed peak working sets of 113,078,272 and 114,577,408 bytes.
- The production-format static build measured 263,072 bytes locally. The allowlist contained 36 inputs. No source maps, private values or restricted source files appeared in the checked artifacts. The deployed Python task root measured 59,284,189 bytes in sfo1. The inspection found no restricted modules. Supabase advisors reported no warning or critical finding in the final checks.
- The original five hosted inputs, original worker capture, approved plan hashes and frozen capacity calculation matched. Source archives preserve the earlier documentation and all prior phase evidence. No approved planning text was edited.

### Browser acceptance

| Route and surface | Conditions | Observed result |
|---|---|---|
| / access and administrator login | Edge, 360 and 1366 px, Dark and Light | Exact tokens, dark default on a light system, invalid or blocked storage handling, saved System choice, visible focus, keyboard errors and expiry. Login screenshots matched after palette round trips. Text pairs met 4.5 to 1. |
| / service availability and administrator resources | Dark desktop and Light narrow, live System changes | Service states, 4,320-second reserve, limits and private monitoring rendered. No provider editor appeared. Only the appearance string was stored. |
| / historical observations | Local real Cloud9 GC sample, both themes, narrow layout | Nine historical options, ten-player evidence, before and after states, round and playback position survived theme switches. No additional analytical request was required. |
| / advanced job and history | Local and protected Edge in both themes, desktop and 360 px | Four saved VCT steps remained unchanged. The table scrolled locally. Keyboard opening, mark read, Escape and focus return passed. Local checks included a live palette switch inside the dialog. |
| / partial processing | Real VCT source with unavailable utility, offline and two tabs | Missing dependencies remained explicit. Completion produced one popup across the tabs. A separate one-of-three sample was classified as partial and retained the one real result. |

These tests cover the current Phase 2 surfaces. The complete application review of later charts, maps and other views remains assigned to their delivery phases and Phase 8.

## Data and hosted measurements

- One local run of the existing GRID planner processed three Cloud9 maps with 61 verified rounds. It took 6.781 elapsed seconds and 5.734 process CPU seconds, with peak sampled RSS of 232,083,456 bytes. No restricted GRID event or derivative was uploaded.
- The eligible VCT Reference snapshot fa192307 returned three matches each for LOUD and Team Vitality, four distinct series and 297 rounds. The local probe took 0.092 s wall and 0.016 s process CPU. A separate protected ledger run committed four cached steps in 0.874539 worker seconds, consumed 0.027337 process CPU seconds and released all holds.
- The final protected build dpl_HX9FmG2Gkm2x7QV99NeDX6Wt6Mvz acknowledged the advanced submission in 0.6585 s. A new session observed completion after 11.8849 s, including wait time. Detail was 3,782 bytes and an unchanged feed response was 67 bytes. The original reference job restored 736 rounds after 12.083 s without a page. A second closure preserved all four advanced steps. The browser reported zero errors.
- The earlier sync workflow reverified all 12 stored summaries with 4,503 response bytes in 9.031 s. The two-team, two-module local and hosted scope comparison matched. Its protected response was 11,838 bytes in 1.094 s. The measured handler process CPU was 43.215 ms.
- On the final build a deliberately rolled-back dispatch recovered in 53.252552 s. The expired second claim recovered in 52.532477 s. The first checkpoint in the lease test ran locally against the development database. The resumed Preview step transferred zero additional source bytes. Both jobs returned 736 rounds with persistent notifications and no outstanding holds.

## Scope, limitations and recovery

The implementation extends backend/auth.py, jobs.py, providers.py and app.py, the existing analytics planner and streaming reader, and the frontend reference and historical views. New services in backend/advanced.py, credentials.py, resources.py and updates.py share the original role and transaction model. The React controls live in Access, Integrations, Resources and Activity with common theme and room styles. The numbered SQL migrations are 009–015, with a separate protected dispatch upgrade. See the [service guide](phase-2.md) for rollback order.

Authenticated Vercel Preview, Supabase development, application sessions and signed internal operations were verified. Valorant-API was a live public request. GRID Starter and VCT Reference are historical sources. GRID Open Access and Cito used contract transports because ordinary credentials were absent. Loopfeed, ordinary account quotas, other patch prices and live exports remain conditional under VERIFY-002, VERIFY-005, VERIFY-006 and VERIFY-007. AI and authenticated video discovery remain disabled for their later phases. These tests do not establish live match coverage.

The earlier 41-second all-project CPU figure was used solely to reproduce the historical calculation. A current Vercel dashboard reading is unavailable through the connected usage interfaces. The protected administrator can supply the aggregate reading privately through the usage form. Preserve the full 30% reserve and compare recent usage before making new capacity claims. No purchase or additional hosting provider was used.

Checkpoints HANDOFF-2A-001 through HANDOFF-2F-001 are source archives with SHA-256 sidecars under D:/ValorantIntelligenceData/checkpoints. Run python -m scripts.verify_phase2 at this handoff to recheck archives and captures. Databases, dependencies, private settings and licensed caches remain separate. Keep the previous protected deployment dpl_BRtMzkHwrbSC7RCKuDjdgSrSjBpe available for recovery. No Git push or production deployment occurred. Do not start Phase 3 without separate authorization.
