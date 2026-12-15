# Phase 6 implementation record

## PHASE-6-ACCEPTANCE-002 · 15 December 2026

**Accepted 6A–6F.** Overall 49/78 (62.82%), seven phases complete. The [current register](phase-6.json) combines the scoped checks below with the following protected retest. The owner deferred historical external processing and historical exports. Both remain denied. Release, further live testing and Phase 7 are outside this handoff.

**Cause and resolution.** The protected runtime had a configured credential. OpenAI returned HTTP 401 `invalid_api_key` on model discovery before any generation. The previous value differed from the working credential. The application spending gates were closed independently. The owner replaced the shared `OPENAI_API_KEY` before the fresh [protected Preview](https://match-room-0d-vswghpcn-ning17.vercel.app) build. Discovery returned HTTP 200, listed GPT-5.4 nano and reused its result on repeat. Nine targeted checks passed. The temporary diagnostic was removed. No separate Preview credential is used.

**Hosted acceptance.** One temporary code, three synthetic requests and a USD 0.004 ceiling. Scouting, counter-strategy and death review returned four, four and one cited selections respectively. Repeats reused the same jobs. Coach Briefing preserved the saved sections. Each reservation was USD 0.0011392. Preview used 876 input and 112 output tokens, zero cached tokens, USD 0.0003152. With the local run the six requests cost USD 0.0006304 of USD 1 at the rates below. No active, held or unresolved charges. Generation disabled, code revoked, session denied and Preview test ceilings reset.

**Recovery.** Run `python -B -m scripts.validate` and `python -B -m scripts.coach_checkpoint` offline with the project SDK. The checkpoint verifies S4, LOCAL-001, ACCEPTANCE-001, four private captures, the current files and a restored copy. Keep the plan unchanged and retain the earlier archives. The following records describe earlier builds and their then-current holds.

## PHASE-6-ACCEPTANCE-001 · 15 December 2026

Owner approved S4 and PHASE-6-LOCAL-001. [Current register](phase-6.json) supersedes the earlier testing holds for this bounded run. All six packages are implemented. Full acceptance is open at 6A because protected model discovery returned Access denied. O1 keeps dependent completion open. Historical Completion stays 43/78 (55.13%). No release, push, Production deployment or Phase 7. External processing of historical findings and historical exports are deferred under VERIFY-025. The tests used only project-authored synthetic inputs for interpretation and distribution.

**Operation.** In Team Explorer compare the latest five VCT results, then open AI Reports. For original examples check Use a synthetic exercise. This replaces the entire evidence projection. Choose a report type, assemble, open a citation or Coach Briefing Mode, then print or prepare a one-use PDF. Death explanation uses a single fictional event. Real private history stays on device. External actions require separate explicit approval. The model selects cited actions from a controlled list. The backend supplies text and values.

| Evidence | Result |
|---|---|
| Unit tests | 64 frontend tests. Local backend tests cover references, stale versions, conflicting results, shutdown, old-day liability, unknown billing, unauthorized owners and output bounds. |
| Integration tests | 62 distinct Python tests across seven modules. All passed. Migration 016 added eleven RLS tables on the existing Supabase database shared with Production. Anonymous and authenticated public roles lack select access. No existing data migration. Two hosted PDF jobs completed in one attempt each. |
| E2E tests | Two Edge journeys each locally and on [protected Preview](https://match-room-0d-vswghpcn-ning17.vercel.app). Anonymous request returned 302. Both themes and 360/1366 px, keyboard evidence return, saved reports, briefing, death drill, HTML print preview at 768 px, download and administrator controls passed. The initial browser download timeout was resolved by using the [host-scoped automation cookie](https://vercel.com/docs/deployment-protection/methods-to-bypass-deployment-protection/protection-bypass-automation). Spent and expired receipts returned 404. Revoked access returned 401 before expiry. No implicit AI requests. |
| Real-data validation | LOUD and Team Vitality, latest five Results per team. Identical hashes locally and on Preview across 33 findings, 13 priorities, six unique series references and limitations. Historical AI and print requests denied. No event reprocessing. |
| Model validation | Three local live structured responses validated nine selections. Contract checks only. No predictive validation or coaching quality claim. Preview discovery failed with the shared credential configuration and zero paid calls. The root cause is unconfirmed. |
| Coach evaluation | No participant study. VERIFY-036 remains open. |

**Accounting.** User ceiling USD 1 cumulative. One temporary code, a USD 0.004 test ceiling across UTC resets, daily limit three, no automation, 4,096 input and 256 output tokens maximum, store disabled. Each held USD 0.0011392 before dispatch. Scouting used 356/45 input/output tokens, counter 355/45 and death 165/22. No provider cache tokens. At the [GPT-5.4 nano standard rates](https://developers.openai.com/api/docs/models/gpt-5.4-nano) of USD 0.20/0.02/1.25 per million input/cached/output tokens the ledger reconciled USD 0.0003152, excluding account adjustments. Duplicate work reused the pending job and cached result. Fourth distinct request returned 429. No unresolved balance. Local policy restored. Hosted settings disabled, temporary codes revoked and Preview-only approval and ceilings neutralized for future builds. The deployed approval also expires and requires the revoked code. Shared credentials unchanged. Recheck availability before any future authorization because the model is marked deprecated.

**Exports.** Seven-section synthetic counter report including the practice guide. Protected HTML and PDF independently tested in both sizes, four charts with numeric alternatives, no-store, embedded font, in-memory PDFium text, glyph bounds and raster checks. A4 and Letter respectively took 3.901 and 3.854 s through download including polling. HTML measured 7,462 and 7,466 bytes and 9.785 and 9.643 ms of process CPU. Each PDF measured 30,510 bytes and three pages. Worker CPU was 15.610 and 13.539 ms, download CPU 15.486 and 14.008 ms, peak worker RSS 89,423,872 bytes. One observation per size. No temporary document files. Writer and font add 35,288 source bytes. Signed sfo1 inventory measured 78,210,943 unpacked bytes. No isolated hosted cold-start or monthly capacity conclusion. Local guide PDF first call 9.296 ms, A4 warm median 1.042 ms. Prior local numbers below apply only to LOCAL-001. Later-phase checks under VERIFY-035 remain separate.

**Recovery.** With the PyCharm SDK run `python -B -m scripts.validate`, `python -B -m benchmarks.coach_preview` and `python -B -m scripts.coach_checkpoint`. These verify the private captures without live generation. Use the previous local commands below for changed components only. Protected rechecks use `benchmarks.coach_preview` with `reference-preview`, `browser` or `exports` on the fixed alias and an idle worker. Never repeat the paid run. If rollback is needed, drain jobs, keep accounting and migration 016 and restore the prior protected alias target in the register. Next action is a Preview-only credential/access correction and targeted hosted retest under fresh authority. Preserve the shared Production setting.

---

Owner accepted the spatial and density supplement on 2026-12-15. HANDOFF-5G-001-S4 includes all 421 tracked files at 36e112f and the inherited price catalog. Restored and compared 422 entries, checked the sidecar, frontend and package allowlist. SHA-256 8c04185653acaa667dcd87f2936e2ab4de1c8afc7930a44835d6d4173be219ca. Preserve the 145/210 optional approximate pairs, zero verified, and display-only Gaussian rendering.

## Local work authorized on 2026-12-15

WP-6A starts from accepted 2A, 2B, 3A and 5G. Implement in dependency order with subsequent local integration against the preceding contracts. WP-6B uses 2E and 6A. WP-6C uses 5E–5G and 6A–6B. WP-6D uses 4G, 5C–5G and 6C. WP-6E uses 6C–6D. WP-6F follows the authorized HTML projection. Outstanding acceptance checks carry forward without completion credit. Owner prohibited changes to master plans. Use this implementation overlay for current status. No paid generation, live checks, deployment, push or Phase 7. No transfer, storage on server or export of private device findings.

## PHASE-6-LOCAL-001 · 15 December 2026

Local implementation and acceptance evidence for WP-6A through WP-6F share a single recoverable source image. See [package hashes and holds](phase-6.json). Historical Completion is 43/78. The unchanged Revision 5.0 header in the six records identifies the last accepted build. The owner authorized Phase 6 locally and prohibited editing the master plans. The register tracks new work without promoting any pending stage. Current Health is limited to the observations below. Hosted health for this revision is BLOCKED. Preserve every earlier release hold, including VERIFY-008, VERIFY-010, VERIFY-025, VERIFY-033 and VERIFY-034.

### Local operation

Use the existing local PostgreSQL service and the PyCharm SDK. Additive migration 016 was applied only to the dedicated local cluster. The private schema stores internal policy, revision audit, UTC accounting, report and section references, ordered priorities, validated action choices and expiring receipts. It does not store keys, provider payloads, source copies or PDF bytes. Visitor state uses the existing owner and RLS checks. Use the ordinary server launch for deterministic operation. For the existing optional configuration run `python -B -m scripts.coach_local` with the approved interpreter. This reuses the explicit model loader without running the provider probe. No cost or model test is triggered on launch.

1. In Administrator Settings open Model & spending. Use the manual model ID or the discovered choices. A connection test reads the project model list and caches the result for ten minutes. Leave this action unused until a live check is authorized. Only the previously verified structured model is accepted. The dedicated test path, usage, emergency stop, optimistic settings writes and report cache controls use the existing administrator session. No credential fields. A policy change releases queued monetary holds. A dispatched request can still incur cost.
2. In Team Explorer select a VCT Reference Results sample. In AI Reports choose the report type, sample and preparation focus. Assemble, inspect individual series totals and counterexamples, toggle Coach Briefing Mode and open a full finding. Reopen a version after restoring the sample. A scope change, unknown evidence ID, unsupported input, conflicting result, changed digest, expired version or loss of source access restricts the corresponding operation. The bounded server projection supports team and side results. It cannot supply individual death, utility, economy or roster details.
3. For private history use authorized on-device selection and the scouting notebook. Opened compact histories provide the existing player, utility, economy, equipment, patterns and composition analyses. The coaching tab uses independent samples, observed recurrence and qualified comparisons. Death Analysis offers a local explanation with event navigation. No definitive cause, movement inference or calibrated trade opportunity is implied. Private report views remain subject to consent and cache lifetime. The server cannot receive these histories. Export and external AI remain unavailable for them.
4. Select the original practice guide during assembly to exercise printing. Review included sections, choose A4 or Letter and open the authorized HTML view or prepare a PDF. Omitted match evidence cannot enter the guide. If the selected report has no permitted sections, the server refuses the export. Receipts are access-code bound, single use and valid for five minutes. Copies already printed or downloaded cannot be recalled. The renderer can be isolated with `COACH_PDF_DISABLED=1`. HTML remains available when independently eligible.

### Controls and failover

The backend uses the existing OpenAI environment configuration. The global and per-code daily USD variables in [.env.example](../.env.example) cap monetary authority independently. Positive settings additionally require a reviewed, unexpired server-only `COACH_AI_APPROVAL` record conforming to `Pricing` in [the policy service](../backend/ai.py), a verified model, a recent connection check, explicit enablement, evidence permission and a valid request. There is no default price, third-party transfer grant or generation budget. Automatic admission requires separate policy permission. No recurring generation task was scheduled. Keep the synthetic reservation spent. Review [model discovery](https://developers.openai.com/api/reference/resources/models/methods/list), [structured responses](https://developers.openai.com/api/docs/guides/structured-outputs), [rates](https://developers.openai.com/api/docs/pricing) and [data controls](https://developers.openai.com/api/docs/guides/your-data) before separate owner approval.

Paid work uses the existing fenced job service and CPU reservations. Integer nanodollar holds cover the input ceiling and maximum output. Defaults are two global concurrent requests, one per code, ten daily per code and 2,000 output tokens. The provider receives only authorized typed facts. A validated response selects evidence-bound coaching actions. The backend resolves wording and numbers. Free-form provider text is rejected. Unknown billing retains its hold across UTC rollover for manual review. Never force a retry or delete an unresolved ledger. No current historical source qualifies. A successful project account report and an eligible non-GRID death example remain unverified.

The PDF worker validates a bounded projection and records its digest. A fresh download repeats authorization, rebuilds in memory and checks the exact bytes. The writer includes an embedded subset of DejaVu Sans and the [license](../backend/print-font.json). Unsupported text fails closed. No remote assets. Only the original English guide has real print permission. Historical charts were exercised with a synthetic grant. No distribution permission for historical maps, media or telemetry has been established.

For rollback, stop new report submissions, disable paid work, drain active leases and preserve the ledger. Restore S4 source against the backward-compatible additive schema. Do not run a destructive migration on existing records. Repeat only affected checks after any change to permissions, prices, provider configuration, schema or runtime.

### Evidence and current limits

| Evidence type | Local result and boundary |
|---|---|
| Unit Test | PASS for scoped logic. Invalid references, model text, pricing, ranking, grant expiry, cumulative omission, token accounting and outage cases. Frontend 64 tests in 14 files. |
| Integration Test | PASS for local database, queue and simulated provider contracts. 12 Phase 6 Python cases plus 54 affected regressions. Separate app connections verified the reservation lock. Rollback-only billing simulations included duplicate reuse, unknown usage and shutdown. No actual generations, holds or charges. |
| E2E Test | PASS for two Edge journeys on the compiled local app. Team Explorer, cached versions after reload, keyboard citations, priority navigation, light and dark at 360 and 1366 px, intermediate reflow, A4 and Letter HTML print, one-use PDF and administrator role controls. Browser checks used a temporary local access code and test-only administrator session, filtered the directory to avoid GRID and local roster expansion, and made no generation request. E2E-49, E2E-50 and E2E-65 have local evidence only. |
| Real-data Validation | PASS for the existing 12-series VCT Reference projection and a direct independent round count. Reused the signed-off spatial screens. No new GRID acquisition or new full device journey. |
| Model Validation | NOT_RUN. No paid inference or Phase 7 model work. Provider simulations prove contract behavior only. |
| Coach Evaluation | NOT_RUN. For E2E-66 use the approved 8D.C1 protocol with consent, counterbalanced disjoint tasks and an independent key. Score evidence retrieval, comparison with limitations, contingency and refusal of unsupported prediction separately. Record elapsed time, mistakes, help and failures anonymously. No impact claim or outreach. |

PyCharm error inspections flagged test replacements of imported functions. Tests now isolate the environment and module bindings explicitly. The follow-up inspection returned no errors for the changed test, report service, report UI and checkpoint utility. No database connection was added. The initial concurrent build and browser pass ran out of workstation memory. Use the compiled client, one test worker and sequential execution. The final Edge runs also verified the job refresh fix after an idle queue.

| Local writer | First ms | Warm median ms | Average CPU ms | Output bytes | Pages |
|---|---:|---:|---:|---:|---:|
| A4 HTML | 0.034 | 0.013 | Below timer resolution | 3,021 | Browser pagination |
| A4 PDF | 4.494 | 1.094 | 1.238 | 15,969 | 1 |
| Letter HTML | 0.035 | 0.013 | Below timer resolution | 3,025 | Browser pagination |
| Letter PDF | 1.212 | 1.188 | 1.238 | 15,971 | 1 |

Local Python 3.12, 101 iterations per format. The first A4 PDF includes the lazy import. Writer plus subset adds 35,203 source bytes. Peak process working set was 81,768,448 bytes, initial PDF RSS increase 143,360 bytes and temporary writer bytes zero. PDFium independently extracted the text and rendered both pages in memory. Edge print preview produced 71,704 and 71,667 bytes. This is the full authorized three-section guide. Real historical export, largest hosted report, function cold start and hosted resource fit are still blocked. Keep VERIFY-014 through VERIFY-016 and VERIFY-035 through VERIFY-036 open where applicable.

### Reproduction and recovery

Run sequentially in PowerShell after checking the SDK, existing local database and free development ports. PDFium 4.30.0 is isolated in the private D: verification cache. No renderer package was added to runtime dependencies.

~~~powershell
$py = 'D:\envs\env\Scripts\python.exe'
$env:OPENBLAS_NUM_THREADS = '1'
& $py -B -m pytest -q tests/test_coach.py tests/test_advanced.py
& $py -B -m pytest -q tests/test_jobs.py tests/test_updates.py tests/test_resource_budget.py tests/test_phase3_dashboard.py tests/test_production_auth.py tests/test_access.py tests/test_provider_check.py tests/test_scope_integration.py
npm.cmd --prefix frontend test -- --maxWorkers=1
npm.cmd --prefix frontend run build
& $py -B -m benchmarks.coach_browser
& $py -B -m benchmarks.coach_pdf
& $py -B -m scripts.validate
& $py -B -m scripts.coach_checkpoint
~~~

The last command verifies the immutable S4 archive, unchanged plan, six input inventories, 78-package historical projection, private ZIP sidecar, restored bytes and working tree. Local recovery is separate from acceptance. Next owner decisions concern permission for grouped protected verification, project model checks, approved rates and budgets, and source-specific processing and export grants. Continue to deny generation and release pending those decisions.
