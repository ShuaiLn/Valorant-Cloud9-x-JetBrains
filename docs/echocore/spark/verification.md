# SP-00 verification record

HANDOFF-SP-00-001 · [Audit and G1](SP-00.md) · [Machine-readable evidence](evidence.json)

Run from the repository root unless marked frontend. PowerShell abbreviations below use `$py = 'D:\envs\env\Scripts\python.exe'` and `$d = 'D:\Temp\Spark-SP00-20261226-2147'`. Private probe scripts and raw browser traces stay there. PYTHONUTF8=1, PYTHONDONTWRITEBYTECODE=1, TEMP and TMP under $d, npm offline, D-drive caches. No new dependencies. Only the dedicated loopback cluster was started. Ports 5173, 8042 and 55439 were free before service work. Existing Node, Python and Edge processes were preserved. pytest finished before browser tests. All times below are local diagnostics for the same reference image.

## Commands and results

| Command | Exit | Outcome |
|---|---:|---|
| `git branch --show-current`, `git rev-parse HEAD`, `git status --short`, `git diff --stat`, `git diff --cached --stat`, `git ls-files` | 0 | PASS. See audit for physical image. |
| `& $py -B "$d\freeze.py"` | 0 | PASS. Exclusive source archive, DOCX and plan pins, fresh restore. |
| `& $py -B -c "from scripts.local import run,PG,ROOT;run('pg_ctl','-D',PG,'-l',ROOT/'logs/postgres.log','-w','start')"` and `& $py -B -m scripts.local check` | 0 | PASS. Existing local cluster, no setup or migrations. |
| `uv pip check --python D:\envs\env\Scripts\python.exe` | 0 | PASS. 125 installed packages compatible. |
| `& $py -B -m scripts.validate` | 0 | PASS. Current 78 and legacy projection. |
| `& $py -B -m ruff check . --statistics` | 1 | FAIL. 509 existing diagnostics. Largest counts C408 241, UP007 159, I001 38, RUF017 15 and FURB167 15. Four B023 and other rules remain. No fix applied. No frontend lint script defined. |
| `& $py -B -m pytest -q tests/test_spatial_support.py tests/test_replay.py tests/test_production_auth.py --tb=no` | 0 | PASS. 33 passed, two warnings. |
| `& $py -B -m pytest -q --tb=no` | 0 | PASS. 452 passed, two warnings, 98.33 s pytest time. Includes targeted set, Worker, storage, scopes, clocks, analytics, reports, authentication and isolation. Warning text was not retained. |
| frontend · `npm.cmd ls --all --offline` | 0 | PASS. Dependency tree. |
| frontend · `.\node_modules\.bin\tsc.cmd --noEmit` | 0 | PASS. Initial Windows subprocess wrapper exited 1 before spawning this command. Retried inside frontend. |
| frontend · `.\node_modules\.bin\vitest.cmd run src/echocore/findings/reference.test.ts src/echocore/intelligence/model.test.ts src/echocore/spatial.test.ts src/echocore/replay.test.ts src/scouting.test.ts` | 0 | PASS. 46 tests, five files. |
| frontend · `npm.cmd test` | 0 | PASS. 187 tests, 29 files including the targeted set. |
| frontend · `npm.cmd run build` | 0 | PASS. Production output 27 files, 1,672,395 bytes. Chunk warning, Chart 540,450 bytes. |
| frontend · `.\node_modules\.bin\playwright.cmd test --list` | 0 | PASS. 103 tests, 33 specs. One default Edge channel. grid33 launches dedicated engines. |
| `& $py -B -m scripts.startup` | 0 | PASS. Vite proxy and API ready in 1.538 s. Launcher-inclusive API CPU 1.094 s, peak working sets summed 117,227,520 B. Vite 1.047 s and 143,163,392 B. One launch, no throughput inference. |
| `& $py -B "$d\metadata.py"` | 0 | PASS. 78 unique, dependencies ordered, 72 completed. Counts 5/6/6/5/12/9/6/16/7/6. 13 ordered EC nodes. scripts.package.sources checked 192 allowlisted paths. No source maps or configured exposure-pattern hits in the checked JS, CSS and HTML. No new dependencies. |
| `& $py -B -m benchmarks.integration grid33` | 0 | PASS. 12/12, 162.67 s, including eight authorized cohorts. |
| `& $py -B -m benchmarks.integration preparation33` | 0 | PASS. 12/12, 64.86 s. Cancellation, stale responses, interrupted Worker, partial cache, failed source and Retry. |
| `& $py -B -m benchmarks.integration foundations33 settings33 briefing33` | 0 | PASS. 14/14, 82.38 s. Includes both roles, zoom-equivalent CSS, contrast, motion, mixed histories, timeline and briefing. |
| `& $py -B -m benchmarks.integration findings33 acceptance33` | 0 | PASS. 3/3, 78.79 s. Includes local project evidence and multi-series returns. |
| `& $py -B -m benchmarks.integration spatial32 replay32 selection32 evidence32 activity32` | 1 | FAIL. 1 passed, 6 failed, 200.09 s. ACTIVITY_RESULTS set to a fresh private D-drive checkpoint. See below. |
| `& $py -B "$d\supplement.py"` also runs frontend `node --input-type=module` on each of e2e/analysisStates.mjs, intelligenceVisual.mjs and simulationVisual.mjs via stdin | 0 each Node run | PASS. Only the two hard-coded capture destinations redirected to $d in memory. Synthetic Edge fixtures. Child browser suite failure above reported independently. |
| `& $py -B "$d\boundary.py"` | 0 | PASS. Separate temporary identities and denial matrix below. |
| frontend · `node "$d\parity.cjs"` and `node "$d\match.cjs"` | 0 each | PASS. Local in-memory reader probes below. |
| `& $py -B -m scripts.local stop` | 0 | PASS. Dedicated PostgreSQL stopped at 22:13 Pacific. Temporary access identities released by harness cleanup. |

The harness uses built frontend/dist on loopback, the real FastAPI application, temporary purpose-specific test identities and offline provider interception. No fabricated browser login. grid33 uses PLAYWRIGHT_BROWSERS_PATH=D:\ValorantIntelligenceData\cache\grid-browsers. The current 41 tests passed. The 3.2 compatibility group ran in addition. **42 passed and six failed among 48 listed cases executed.** No cumulative count includes separate probes.

### Pre-existing failures and omitted commands

| File and assertion | Observed result and impact |
|---|---|
| activity32.spec.ts:29 | FAIL. Compare latest five unavailable at the old entry point. Job workflow beyond this control unverified here. |
| evidence32.spec.ts:22, two cases | FAIL. Neither single nor replacement case reached the expected first Cell evidence table button after the old deep link. The separate controlled observable-round case passed. Do not infer that both cell returns are sound from newer playback alone. |
| replay32.spec.ts:139 | FAIL. Old .ec-bar .appearance select timed out. Current appearance is exposed through settings. |
| selection32.spec.ts:58 | FAIL. Old data-team keyboard selector timed out. Current team picker uses different row locators. |
| spatial32.spec.ts:102 | FAIL. Expected a native Heatmap metric value of deaths. Current checks use a picker button. The old assertion is still unresolved. |

These failures occurred before any application change. The current suites demonstrate alternatives, without proving equivalence of the retired assertions. Raw failure contexts stay private under D-drive cache/browser-results-1798351272458085900. No test was edited.

The aggregate `npm.cmd run e2e` is NOT_RUN. The default Playwright server does not establish the temporary evaluation, project, management and HTTPS fixtures, and some specs read persistent private codes or require live media. Running the whole unscoped command would mix incompatible contracts and could allow external traffic. The equivalent current specs ran through their supported harness. The remaining **55** cases are classified below. The remaining 59 owner AT definitions and all 29 owner VR decisions remain NOT_RUN at their respective later gates.

* NOT_APPLICABLE to the current entry contract, 12 entry cases. This suite includes direct Replay before a workspace and Compare latest five. See entry.spec.ts and the current replacement coverage above.
* NOT_APPLICABLE to the active shell or dedicated legacy workflow, 41 cases across access, activity, coach, dashboard, density, explorer, history, integration, isolation, lab, lifecycle, manager, observations, profiles, quality, replay, shell, study and tracks. For example, density uses the former team combobox and Data Center. Frozen checks and legacy code-file consumers were not substituted for the current harness. Distinct unexecuted behaviors receive no verification credit.
* BLOCKED for this scope, two video cases. No live source validation or provider probes. Native Safari BLOCKED on Windows. Real phone and low-power hardware NOT_RUN. No hosted test, model generation, real study, capacity workload or archived checkpoint run.

## AT-BASE independent comparisons

1. The private single-series fixture is the first scoped sample used by deviceJourney. Pinned local compressed source and manifest, independent game-label construction, real Worker, no upload. match.cjs compared both ordered games through the legacy string and additive paired-score paths in selection/model.resultRow. Same ordered names, rounds won, title, label and score. Synthetic incomplete pairs stayed empty.
2. tests/test_observations.py::test_real_resume_and_legacy compared interrupted extraction and Planner materialization for quality, results, frames and kills. test_real_scoped_pages_and_denial checked wrong scope, cross-owner and contiguous event reads. tests/test_echocore_activity.py compared the same committed job through old and revisioned readers, preserving the match after cancellation and Retry. These are distinct samples.
3. parity.cjs used the production TypeScript readers bundled in memory, 30 signed timestamp vectors with 0–9 fraction digits and independent epoch seconds, two order comparisons, seven changed replay identity or mask fields, five changed run stamps and five changed link fields. Existing track tests split life, gaps and clock reversal. Full downstream projection parity remains BLOCKED.
4. boundary.py used a separate local summary fixture for report and practice-copy testing. GRID is ineligible for this export. The harness used the actual application, database, cache reuse and rendered one-use links. It prevented external dispatch. Scope failure was injected at reports.load_scope and policy denial at cache.permitted. Grant withdrawal was a real update to a temporary code. Each mutation used a fresh rendered receipt and the original owner session. Results are HTTP status values.

| Condition | Saved read | Briefing link | Print | Export POST | Existing download |
|---|---:|---:|---:|---:|---:|
| Eligible control | 200 | 200 | 200 | 202 | 200 |
| Other code and purpose | 404 | 404 | 404 | 404 | 404 |
| Unavailable scope | 404 | 404 | 404 | 404 | 404 |
| Policy disabled | 403 | 403 | 403 | 403 | 403 |
| Code revoked | 401 | 401 | 401 | 401 | 401 |

Foreign-origin assembly returned 403. In a fresh Chromium context loss.cjs checked the evaluation receipt and one vault, then an intercepted second-origin test document saw neither, wrote and restored its own sentinel, and left the first sentinel unchanged. Sign-out cleared the receipt. A different summary code signed in and refreshed without inheriting Replay or consent. Origin storage isolation used browser enforcement on a synthetic second document. The API denial used TestClient. No second hosted deployment was tested.

## Browser and visual baseline

Real headless engines on Windows, production bundle, same local API over temporary loopback TLS, fresh browser contexts, synthetic outages and delayed responses, real cached historical files. No Safari or physical-device claim. Browser controls used mouse and keyboard, touch-capable emulation for summary, reduced motion for narrow captures, saved light for summary and default dark for GRID. Current Edge tests supplement with keyboard, contrast, appearance and zoom-equivalent layout checks. Device power state and independent frame-by-frame paint measurements were unavailable.

| Private command, from root | Exit | Outcome |
|---|---:|---|
| `& $py -B "$d\visual.py" chromium firefox webkit` | 1 | Chromium and Firefox PASS. WebKit FAIL waiting for restored directory in settings following controlled outage. |
| `& $py -B "$d\visual2.py" webkit` | 0 | PASS with repository 45 s expectation and 25 s action windows and explicit wait for the bar to clear. |
| `& $py -B "$d\summary.py" chromium firefox webkit` | 1 (inferred) | Chromium and Firefox PASS. WebKit FAIL at Start or dashboard readiness under the first 10 s capture timeout. The original shell session closed before its printed status was retrieved. Inferred exit 1 follows the retained per-engine failure and wrapper logic. |
| `& $py -B "$d\summary2.py" webkit` | 0 | PASS with separate before/after Start captures, 25 s actions and 45 s chart wait. The first timeout remains recorded. |
| `& $py -B "$d\loss.py" chromium firefox webkit` | 1 | Chromium and Firefox PASS. WebKit FAIL, no observed recovery bar within 25 s after termination followed by a synthetic messageerror. |
| `& $py -B "$d\loss2.py" webkit` | 0 | PASS for a different fault. Dispatching an error before termination reached the recovery bar and replayed the same match. This does not clear the first sequence. |
| `& $py -B "$d\review.py"`, `& $py -B "$d\reconcile.py"` | 0 | PASS for file dimensions, inventory, source anchors, aggregate trace and capture integrity. |

Screenshots live only in **D:\Temp\Spark-SP00-20261226-2147**. capture-pins.json indexes private files and results.json traces. evidence.json gives the manifest digest and counts. 182 browser PNGs from completed journeys, five from failed attempts and three isolated synthetic PNGs, 190 total. A capture records a state, never a full test verdict. Captures may include restricted results. Do not copy them into source, deployment packages, chat or public reports.

| Engine | Device and Analysis | Summary Dashboard | Recovery |
|---|---|---|---|
| Chromium 160.0.8195.19 | chromium-1798351102068 | summary-chromium-1798351212980 | loss-chromium-1798351887609 |
| Firefox 162.0 | firefox-1798351131399 | summary-firefox-1798351221883 | loss-firefox-1798351900702 |
| WebKit 27.2 | webkit-1798351774463 | summary-webkit-1798351820686 | loss-webkit-1798351986189 |

The three earlier WebKit directories are retained and marked FAIL in evidence.json. Browser build revisions 1259, 1586 and 2405 respectively. Edge channel used for the repository's standard suites. Installed msedge.exe version 159.0.4402.78, checked from file metadata.

* Device runs contain retry.png, selection.png, start.png and warm-WIDTH.png at 1920×1080, 1440×900, 1366×768, 1280×720, 1024×768, 768×1024, 390×844 and 360×800. For widths 1440 and 390 use WIDTH-replay, Spatial, Spatial-inspector, Heatmap, Heatmap-inspector, findings, overview, team, composition, utility, operator and economy PNGs. Each intelligence tab has a companion -content.png. The active tab matched the requested category, and all 36 content samples reported ready. That state says nothing about the eligibility of individual metrics.
* Summary directories contain selection, dashboard-1440, dashboard-390, dashboard-844, dashboard-360, briefing, back and refresh PNGs. Portrait and rotated 844×390 are emulated. Recovery directories contain narrow retry, selection, start, recovery and resumed PNGs. Synthetic analysis-check-1440.png, analysis-check-360.png and ec09-mobile.png are separate component captures.
* Layout inspection used document bounds, selected state, control visibility, dialog counts, focus tags, captured DOM changes and private PNG dimensions. No sampled positive page overflow. Direct visual inspection of synthetic analysis-check-360 shows the sticky Team · Valley area covering part of the performance heading at the sampled scroll position, with the next tab only partially visible. At 1440 the sticky strip crosses chart text in this scrolled fixture. This is a component-level concern. No complete pixel or accessibility audit of the authenticated screens, unmasked source-art comparison, or native zoom certification. Firmware, GPU and power measurements remain outside these observations.

### Cold, warm and loss timeline

Single observations in milliseconds from document performance origin. MutationObserver tracked DOM changes, including transient states. These values include automation and fixture delays and do not establish first-contentful-paint or performance budgets.

| Engine | Cold checking / Selection marker / Replay | Replay reload checking / Selection marker / settled | Detailed route reload settled |
|---|---|---|---|
| Chromium | 171 / 936 / 4772 | 29 / 369 / 539 | 545 |
| Firefox | 153 / 722 / 6111 | 81 / 444 / 744 | 708 |
| WebKit | 262 / 1585 / 10858 | 121 / 619 / 1213 | 1153 |

| Actual predecessor transition | Amendment comparison |
|---|---|
| Cold #analysis/replay → access check → sign-in → opening shell → #selection and consent for evaluation. A summary user reaches Selection without GRID consent. Warm reload rechecks the session. No early Replay observed. | 1143–1147. Selection already governs document entry. Access placeholders precede the first workspace. No claim that every first frame or invalid fragment has been checked. |
| Start opens one preparation dialog. Device reaches #analysis/replay, summary reaches #analysis/overview. Tab changes preserve the Replay hash. Full reload from Replay, #analysis/team or Briefing reached #selection. Back restored the live summary chart. A contextless hash attempt returned to #selection. | 1143–1148. Same-document history differs from document restoration. Named references validate event identity. The full internal-link matrix belongs to later gates. |
| Cold device runs used 15 intercepted source requests, seven Blob requests and one event file each. Warm grid33 tab used zero source requests. Initial directory failures displayed a dismissible notice and Reload GRID with zero open dialogs. Start progress was independent. | 1123–1135. Existing bar and checked receipt are reusable. The generic progress label and notice differ from stage-specific ownership and the required two-action dialog. |
| Chromium gridLifecycle exercised genuine process restart, missed renewal, lost round and directory keys, expired and corrupted entries, duplicate Reload, dismiss/reopen, reconnect, simulated denial and sign-out. The separate loss probes delayed the next access response, recorded the bar, then checked paired replay identity and no additional event transfer on the successful paths. | 1136–1142. A successful same-match return cannot prove every cursor, filter, outstanding hold and competing response was retained. WebKit termination-first remains unresolved. |
| No exact Device access ended or Camera & Layers titles in sampled active UI. Reconnect GRID, Renew access, Position key, follow and Fit still exist. Replay, Spatial and Heatmap were opened directly and UI bounds recorded. | 1149–1161. Check individual legacy parts and every entry mode before declaring removals. The automatic renderer still depends on permitted artwork and compatibility. |

Per complete main device journey the initial session check returned 401 and nine intercepted source requests returned deliberate 503s. Chromium logged four console errors and 14 request failures including aborted reads. Firefox logged three CORS errors and three failed interceptions. WebKit logged ten console errors and three blocked requests. Each reported zero deviceJourney boundary violations and zero uncaught page exceptions. The summary runs each blocked two outside requests. Additional console counts were three, two and one respectively, with one local failed request in Chromium. Error categories were sanitized in memory. Exact payloads, URLs and credentials were excluded. These negative observations are retained. No attribution of all console failures to application code or to a live provider.

### Definition of Done

| Class | Status | Evidence and limits |
|---|---|---|
| Unit Test | PASS | 187 Vitest, targeted numerical probes and unit coverage in full Python run. |
| Integration Test | PASS | 452 Python across the suite, local startup, existing data and API, old/additive comparisons and denial matrix. |
| E2E Test | FAIL | 41 current tests passed. Six compatibility failures and the unresolved termination-first sequence remain. |
| Real-data Validation | PASS | Bounded local source, ordering, score and restored identity checks only. No comprehensive analytical, hosted or capacity qualification. |
| Model Validation | NOT_APPLICABLE | No model implementation or inference change authorized. |
| Coach Evaluation | NOT_APPLICABLE | No study or impact claim within SP-00. |

The baseline documents actual behavior before feature work. Signed owner review, complete all-projection lineage, physical backup erasure evidence and a clean regression disposition are unavailable. [G1 remains closed](SP-00.md).

## HANDOFF-SP-00-002 · remediation evidence

This supplement preserves the preceding run and supersedes its open findings only where tested. Commands use the same SDK, offline package cache and repository root as 001 with `$d = 'D:\Temp\Spark-SP00-002-2237'` and `$old = 'D:\Temp\Spark-SP00-20261226-2147'`. Windows loopback only. The original delivery archive, source checksums and capture pins were verified before changes. The [reassessment](SP-00.md#handoff-sp-00-002) controls G1.

### Source reconciliation

`& $py -B "$d/plan.py"`, `& $py -B "$d/source.py"` and the line-adjusted `& $py -B "$d/plan-final.py"` each exited 0. The initial strict single-owner parser flagged 619 twice and seven multi-owner visual rows. Expanding the explicit shared register at lines 1511–1514 and splitting comma-separated owners reconciles them without changing the inputs. The unadjusted source-line lookup correctly failed after the first edit. [inventory.csv](inventory.csv) remains the frozen 001 map. On the corrected tree add one to the two observations.ts anchors (241 and 381, 38 uses) and subtract one from device-worker.ts lines 440, 462 and 795 (14 uses). All anchors then resolve. No 001 verdict was rewritten.

| Check | Observed |
|---|---|
| Owner reference | 389,557 bytes, 2,069 lines, SHA-256 `4c272a1f69554ef9aaaafa033d6468ddfbd5827fb387bc0f2a9b0e3c7a1b529a` |
| Physical plan | 389,512 bytes, 2,069 LF, zero CR, final LF, no BOM or trailing horizontal whitespace. SHA-256 `6e5b465c9a97ff207c8e834258815750a1468e0f331d7d9fc40e2ea98a197ba0`. Both 001 archives and restored files match these bytes. |
| Search and limits | Git history across local refs and local Spark-named source candidates in the workspace and parent, owner downloads, documents, desktop, supplied attachments and D-drive audit/checkpoint locations yielded no matching independent Markdown. BOM alone gives 389,515 bytes, full CRLF 391,581 and removing the last LF 389,511. None resolves the discrepancy. Mixed changes, including semantic edits, cannot be excluded. No byte-level diff, 475-row unchanged claim or original amendment equivalence can be certified without the reference and predecessor bytes. |
| Original requirements | DOCX SHA-256 `6c6bc78f8a85f78303389a13a405f7bf2dae1584884cd7b1210af8f54ac2edac`. ZIP CRC, 798 body and 166 cell paragraphs, 10 tables, 166 cells and 29 drawing references. All S01–S29 image relationships resolve to their named PNGs. This corroborates D only. |
| Matrix and assignments | All 526 IDs, input, type, intent, oracle, AT mapping, decision, owner and line compared to 001. Group 48 covers 637–1161, plus group 47 item 619. All 17 roadmap assignments and shared stages reconciled. 438 F, 88 K, 27 coverage groups total 526. 26 second-level and 69 third-level headings, 66 tables with consistent widths, 203 UI actions with matching oracles and tests, closed fence and end marker. |
| AM and acceptance | All 41 additions 1121–1161 partition by assigned phase. Ten revised rows 657, 663–664, 671, 675, 677, 712, 716, 758, 1062. Checked 19 transition references, 60 AT definitions including negatives and reciprocal primary-row mapping, 29 VR links and all 23 C-A–C-W decisions against IDs, phases and cases. C-S and C-W supplement primary decisions. These are internal consistency checks. No new AT, VR or cross-version acceptance inferred. |

### Worker recovery

On the unchanged 001 bundle, `& $py -B "$d/browser.py" grid.cjs terminate-first error-first message repeat silent` exited 0. The launcher used isolated evaluation sessions over local HTTPS with deviceJourney's pinned offline interception. Each mode used a new context, then a new page in the same context. Cold acquired one authorized event file, warm acquired zero. No run fabricated an authenticated session. Worker loss was injected. Clocks are browser monotonic milliseconds from fault to visible Replay and Findings with progress gone, cold / warm. Evidence is in the fifteen engine-mode JSON files. `& $py -B "$d/summary.py"` exited 0 and checked each replacement against the individual events.

| Fault ordering | Chromium | Firefox | WebKit |
|---|---:|---:|---:|
| terminate then messageerror | 571 / 564 | 847 / 892 | 14,091 / 40,992 |
| messageerror then terminate | 590 / 549 | 907 / 892 | 1,415 / 1,428 |
| terminate alone | 39,613 / 13,349 | 38,875 / 41,891 | 39,489 / 41,117 |
| messageerror alone | 404 / 397 | 949 / 868 | 1,779 / 1,566 |
| triplicate signal to same reader | 579 / 535 | 874 / 780 | 1,521 / 1,387 |
| next reader fault in same run | 576 / 597 | 861 / 808 | 1,367 / 1,462 |

**30/30 scenarios and 36 replacement sequences PASS.** All replacements observed progress, one new connect per lost owner and the same route. The fixture paired the active series and map after recovery. No extra event transfers, boundary violations or uncaught page errors in the primary samples. No attempt to exhaust retries. Original loss.cjs registered a 25-second default wait for the bar and delayed the next access response. Its WebKit failure stays in 001. This time both listeners were registered before connect, yet WebKit delivered zero synthetic events after termination. Chromium and Firefox each delivered one. WebKit delivered the first message before termination in the reverse case. Three same-owner signals reached the observer three times in Chromium and Firefox and once in WebKit. Every engine started just one replacement. In WebKit termination-first the bar appeared at 12,512 and 39,556 ms. The latter reproduces a miss under the old observation window. The independent health check triggered recovery without another synthetic event.

In frontend/src/echocore/services/device.ts, Client owns the pending map, first frame, generation and stopped flag. Lines 112–206 match the pending stamp, reject expired replies, ignore closed faults, send cancelRun and reject outstanding promises at teardown. invalidate clears scope and advances the generation. restore at 437–490 aborts switching and retires the client before reacquisition. Two recoveries within a minute are allowed before the unavailable state. check at 624–705 polls a visible idle authorized reader every 30 seconds with a 12-second timeout and a one-second scheduling tick. The catch requires the same current reader. New clients restart their generation. Identity fencing also depends on the client instance, operation and transport.sameRun. Worker cancellation and invalidation clear stale work in device-worker.ts. 001 parity and preparation33 cover stale stamps and delayed completions separately. The original 25-second observation was insufficient for silent loss. No production scheduling, retry count or progress policy changed. G3–G5 still own future recovery guarantees.

### REQ-VISION-48-640 and 644 · analytical lineage

All paths below are relative to frontend/src unless specified. Synthetic arithmetic and source-backed runs are kept separate. `node "$d/lineage.cjs"` from frontend exited 0 when characterizing the old omission. `node "$d/producer.cjs"` exited 1 with both expected preservation assertions failing. `node "$d/producer-after.cjs"` exited 1 on the remaining action omission. `node "$d/producer-final.cjs"` exited 0 on an untruncated rerun after an output pipe closed early. [Durable synthetic check](checks/lineage.cjs) ran from frontend with `node ../docs/echocore/spark/checks/lineage.cjs`, exit 0. The check bundles the real producers and extracts the Worker retention function with synthetic state. It does not simulate a full browser eviction or measure capacity.

| Producer → transformation → consumer | Independent expected result and actual evidence | Before → after |
|---|---|---|
| device-index.clock → ordered source → Replay | parity.cjs recomputed signed epoch seconds and padded fractions at 0–9 digits, 30 matches including negative seconds. Seven scope, mask, source and identity substitutions rejected. replay.test.ts checks large epochs, ties, interruptions and incomplete pages. Real interrupted and Planner readers in tests/test_observations.py compared frames, kills and scope denial. | PASS → PASS for these paths |
| observed.observe → findings/observations.collect → merge | Fixed four-event 1969 and 2026 rounds, identical observation types and ordering. At −31,535,999,000,000,000 ns the cast must keep ordinal 12 and raw1. Before, the negative round had three marks with undefined offsets and zero facts. After, both have offsets 0, 1, 2 and lineup, Spike and Utility facts. The original source arrays compare unchanged. Conflicting cast remains excluded and clean becomes false. | FAIL → PASS |
| collect → rank with mixed signs | The added reference.test.ts case independently expects 0, 1, 2 seconds from −1,000,000,001, −1 and 999,999,999 ns. It failed before correction with three undefined offsets. Fixed signed decimal acceptance at observation and offset reads. The −1 ns fact survives with ordinal 11. Five malformed forms still excluded. No tick rounding or score formula change. | FAIL → PASS |
| merge → rank → inspect | Four synthetic rounds plus duplicate, two series, same local event name and repeated equal ticks. Expected order B/e1, A/occ2, A/e1, A/occ3 by signed start, tick and ordinal. Two positive units, three eligible, one contrary e2. Missing primary produces no substituted moment. All matched. | PASS → PASS |
| analyze → pages → unpack → Intelligence | Attack subset excludes Defense, one of two wins and one prior series. Five balances total 500 and 2,500, an incomplete sum remains null. Two follow-up samples give 0, 2, 2 positives. Null survival and clutch, censored team kills, gap flag, XY, cast reference and displayed millisecond time preserved. Display truncation is separate from the integer evidence ordering. Page round trip equal, model.test.ts also rejects missing and reordered parts. | PASS → PASS |
| observe → device-worker.retainEvidence → findings → model.analyze → Ledger tab 7 | Before compact eviction a plant at index 2 resolved raw2. The old function retained its mark but replaced actions with an empty array. Ledger.tsx:321–341 could report no actions. The retained in-memory input now keeps label, index and phase. Synthetic full and compact action projections including the event are equal. Unchanged assignments, pending exclusion, version checks, byte gate and invalidation. No extra persistent cache. | FAIL → PASS on isolated function |
| Spatial, Replay, scouting, Operator, Utility and Economy | spatial.test.ts reconciles seven entries in four of ten rounds, missing coverage, breaks and inverse picks. scouting.test.ts separates casts, outcomes, ties, overlapping clusters and censored windows. model.test.ts exercises availability, player axes and history. 001 match.cjs and its rerun agree on ordered labels for two real games. No fresh real-world equivalence proof of every downstream statistical output. | PASS → PASS on bounded checks |
| Uncovered paths | The compact path still drops response arrays after annotation. A retained fact is insufficient proof of every original response or uncertainty field. No independent full-chain real eviction and return, every historical source/consumer combination, or all masks and exclusion denominators. Existing source-index caps may admit fewer entries when action references are present. No claim of feasibility. Future custody, similarity, geometry and recovery products belong to their owner gates. | BLOCKED → BLOCKED for all-projection assurance |

### REQ-VISION-48-641 · cutoff and restoration

`& $py -B "$d/server.py"` exited 0 for the assertions on denial, one-use and teardown. The physical counts below independently fail the purge criterion. Loopback FastAPI, disposable summary identities, practice report, local committed job and no external dispatch. No GRID export. Original boundary.json remains the independent cross-code, scope, policy and grant comparison. New probes use auth.revoke or move the disposable code's expiry into the past. Simulated restore duplicates the temporary derivative manifest, sections and any briefing rows under a new report identifier owned by the same fixture. Neither credentials nor backup images were copied. No restored owner grant was forged.

| Scenario | Saved, briefing, print, new export, existing download | Physical result |
|---|---|---|
| 001 live and cross-owner, changed scope and changed policy | Live reads 200, export 202 and first download 200. Cross-owner and injected missing scope all 404. Injected policy denial all 403. | Authorization intersection PASS for tested inputs only. |
| Revoke or expire, then reinsert stale report derivative | All five 401 for each cutoff and again for each reinserted report. Download is the already issued original URL. | FAIL. Before and after cutoff each owner had one scope, one report, one version, 15 sections, two receipts and two rendered bodies. Counts doubled for report, version and sections only on simulated reinsert. |
| Live owner, expired receipt and expired version clone | Expired download 404. Expired-version read, briefing, print and export all 404. Original live report still 200. Successful first receipt cannot be reused. | FAIL for immediate removal of the rendered derivative. The receipt remains. The fixture generated zero separate briefing rows. A separate seeded link test below covers physical retention. |
| Fixture cleanup | Test-only code deletion cascaded to zero in every measured table for all three cases. | PASS for teardown only. No inference of purge during revoke or automatic expiry. |

A separate `& $py -B "$d/brief.py"` exited 1. This controlled storage test seeded one synthetic briefing linkage against an actual temporary report section before each cutoff. Its URL returned 401 after revocation and expiry. One of one link rows persisted in both fixtures until teardown, then zero. This verifies storage behavior separately from what the practice report generated.

auth.checked_session and reports.saved enforce denial. backend/auth.py:388–395 marks the code revoked and deletes sessions. That differs from deleting the code. database/008.up.sql and 016.up.sql link derivatives to owner deletion, restrict mutations and separate immutable spend history. Report lifetime seven days and receipt at most five minutes do not extend permission after loss. No automatic scoped descendant cleanup was found on the tested path. Evidence-and-Storage.md:104–115,129 requires descendant purge on loss and protects unrelated work. Deleting identities or relaxing database grants to force a pass would endanger unrelated retention and audit history. This needs a scoped lifecycle and recovery correction beyond the narrow parser and observation changes.

Device tests used isolated browser contexts with a temporary evaluation identity. Only counts, timing and booleans were retained. `& $py -B "$d/browser.py" extra.cjs chromium firefox webkit` exited 0. All started with 55 encrypted records including 43 round keys. After inserting an expired inert sentinel the count rose to 56 and returned to 55 after scan. Withdrawal via Settings terminated the reader, invoked clear, terminated the clearing Worker and left zero records through reload. No automatic opening of Replay, Findings or Intelligence. Existing gridLifecycle.ts also covers corrupt entries and actual profile restart. Worker termination establishes loss of a usable reader. It does not attest physical heap zeroization.

For Chromium and Firefox, `& $py -B "$d/cut.py" ENGINE MODE` exited 1 for each of revoke and expire. Initial WebKit revoke exited 2 when login appeared before cleanup was sampled. The separate event-synchronized `& $py -B "$d/fenced.py" webkit MODE` waited for termination itself and exited 1 for each mode. Across all six, after the actual server cutoff and an injected online event, login returned, Worker termination was observed and reload exposed no Replay or Findings and no open command. **Access denial PASS, physical purge FAIL**. All 55 records including 43 round keys remained at reload in each run. Temporary contexts were closed. No production cache, other identity or genuine backup was touched.

state/session.ts ends the session on 401 or 403. services/device.ts closes its client on unmount. Explicit withdrawal obtains a scoped grant to clear, while a denied session cannot use /device/access. A session failure alone cannot distinguish an expired session from a revoked underlying code. Clearing every namespace or treating any interrupted session as owner revocation would discard other authorized work. Preserve the denial boundary and require an owner-specific cleanup path, verified across valid session renewal, multiple tabs, offline return and unrelated codes. Genuine backup expiry, key erasure, restored access checks and hosted cleanup remain BLOCKED. The source archive verifies code recovery only.


### Six compatibility failures

The frozen 3.2 run and its failures stay intact. UIUX plan.md:47–67 requires new composition and equivalent authorized behavior. Lines 641–674 define entry and heatmap routing, 755–762 cell evidence and jobs, and 1864 Appearance. Spark line 1489 asks for inspection. Later Spark IDs below identify preservation and successor coverage only. A failed locator does not prove the rest of its test passed.

On Chromium `& $py -B "$d/browser.py" legacy.cjs 0 1 2` exited 1. The summary keyboard route passed. Both evidence paths reached the current Heatmap cells and the Death metric. The diagnostic tried to seek before confirming Recorded moment and stopped at a dialog. Correcting the diagnostic to use the explicit Open replay action, `& $py -B "$d/browser.py" legacy2.cjs 1 2` exited 0 on the rebuilt bundle. Both restored focus after Escape, opened the exact zero-based seek index derived from the displayed occurrence, switched themes and preserved that index. Zero page errors and boundary violations. No old spec was edited, skipped or translated into a passing result.

| Case under frontend/e2e | Expected versus observed, stop and producer | Contract and disposition |
|---|---|---|
| activity32:8 reopen committed work, compare readers, cancel, deny stale evidence and return | Line 29 expects Compare latest five then a 3/5 scope. No matching node after summary entry. navigation/routes.ts:30–42 puts Analysis Manager in Settings. Current selection requires deliberate choices. The summary probe completed through team selection, maps, Done, Start Analysis and Dashboard. | D for shortcut, UIUX 644, 762 and 680, 687–689. Preserve the job contract. tests/test_echocore_activity.py covers committed job and stale readers. Exact old browser cancel/return sequence NOT_RUN past the stop. |
| evidence32:9 device-only evidence and exact return | Line 22 expects a tbody button under Cell evidence. The #tactical/heatmaps alias still routes correctly in navigation/routes.ts:54–65. Zero matching old regions. spatial/Field.tsx:388,692–713,735 uses Cell inspection, table and a moment link. | D for container, UIUX 674, 755 and 715, 757, 1148. Exact current single-series return PASS via navigation/Evidence.tsx:230–245,328–346. One event file throughout. Old later death-group journey remains uncredited. |
| evidence32:9 replacing replay preserves scoped compact evidence | Same line 22, two-series setup. Old Selected series combobox and lazy 1→2 event transfer expectations also predate the current preparation and score picker. selection/Context.tsx:244–295 now opens Matches and maps. | D for region and transfer assumptions, 666–667, 757 and 1148. Current 2→3→4 transfers on explicit A→B→A full Replay switches. Active pair checked, same first cell text, Escape focus and exact seek PASS. One full encrypted slot and eager analysis explain why switch counts differ. No inference of full compact parity or future budget clearance. |
| replay32:8 authorized replay, inspection and continuity | Line 139 expects .ec-bar .appearance select. No such control. Settings exposes Appearance as a button and listbox. settings33:38–56 covers keyboard choice. | D for location and native selector, UIUX 1864, 1111 and 1113. Both current probes selected Light and Dark without an additional event file or seek change. No claim about every later 3.2 screenshot. |
| selection32:7 selection, frozen samples, context and responsive editing | Line 58 expects data-team with the provider ID. selection/Directory.tsx:113–117 uses .ec-teamrow, row index and a scoped click handler. No data-team nodes. | D for ID selector, 680, 686–689, 1113. Actual keyboard activation of both summary teams returned focus to the correct slot and reached Dashboard after explicit confirmation. foundations33:273–300 covers current filters and focus. The obsolete automatic-ready assertion earns no credit. |
| spatial32:8 spatial observations and returns | Line 102 checks a native value deaths after clicking Death Heatmap. Field.tsx:392 uses Picker, line 735 sets the key. The actual element was BUTTON. | D for native form value, 757–761 and 1113. Displayed Deaths, selected Estimated exposure time, then followed real evidence in both cases. foundations33:654–699 covers keyboard return, preserved index and filters. Earlier controlled observable-round case still independent. |

### Visual investigation

`& $py -B "$d/synthetic.py"` and `& $py -B "$d/keyboard.py"` each exited 0. They instrumented the existing intelligenceVisual.mjs in memory for Edge. The original synthetic Team/Valley score is 62 px tall. Captures under $d and its keyboard subdirectory are synthetic only. Real deviceJourney layouts were measured through extra.cjs on Chromium, Firefox and WebKit. Widths 1440 and 360, height 900 CSS px. No new private match screenshot was exported. Geometry arrays contain top, bottom, whether the element owned the center hit and whether a sticky control owned it.

* At 360 with the radar centered, the synthetic trend summary occupied y=66–112 behind the score at 60–122. Chromium in the app measured 69–116 under 60–129. Firefox also covered its center, WebKit did not. At 1440 Chromium covered the heading center. In Firefox and WebKit the heading had scrolled above the viewport.
* Aligning the radar to the top at 1440 put the adjacent first factor button under navigation in all three engines. Direct alignment of the heading and first focus of the factor restored reachable targets. For example Chromium moved the button from 114–158 under a bar ending at 144 to 304–348. Refocusing an already focused button after scrolling elsewhere did not force it back onscreen. The Edge synthetic Tab test from the previous control gave four focused, center-hit targets across the two widths. No measured horizontal overflow.
* intelligence/Intelligence.tsx:47–75 measures score and local navigation, writes scroll padding and observes resizing. Plots.tsx:147,183–205 places the trend and factor controls separately from the radar. This is reproducible partial occlusion at particular scroll positions, low severity in tested paths. No persistent score-to-tab collision or unreachable essential control established. Check targeting and keyboard scroll at SP-07 and SP-14 under 1111, 1113 and AT-ACCESS. No layout change or visual gate credit.

### Ruff and inherited policy

[Every diagnostic](ruff.csv) is keyed by file, location, rule, component, origin, review severity, runtime effect, security impact and gate disposition. File ownership denotes the source component. No individual maintainer inferred. `& $py -B -m ruff check . --output-format=json --output-file "$d/ruff.json"` exited 1. Repeating with ruff-after.json and ruff-final.json also exited 1. All three files have SHA-256 `342a80c9705cc096957c0c55b7d534913b50cef4d95670c3734608bf6b10e8ea`. `& $py -B "$d/lint.py"` exited 0 and checked every implicated file against 001. All 509 pre-existing, zero new, 21 rules. 190 specifications, 99 benchmarks, 82 tests, 64 backend, 55 analytics and 19 scripts.

| Review | Rules and counts | Practical assessment |
|---|---|---|
| Medium | RUF017 15, B023 4, S102 1 | Repeated list copies may add cost. prefixes.py:74 captures orientation variables but consumes diff synchronously at 77 and 93. checks/verify.py:29 executes generated Python after local equality checks. The generator must remain trusted. No untrusted runtime execution demonstrated. |
| Low, inspected | RUF059 3, BLE001 2, B008 1, PLW1510 1 | Unused offline bindings. Both catalog CLI catch sites report failure and exit 1. management.py:16 declares FastAPI Depends, resolved per request. lab_preview.py:94 calls check_returncode after redaction. No auth bypass or swallowed success established. |
| Low, housekeeping | C408 241, UP007 159, I001 38, FURB167 15, RUF007 8, C401 7, SIM905 6, RUF015 2, C413 1, FURB163 1, SIM102 1, PERF102 1, RUF100 1, UP017 1 | Readability, modernization or local efficiency. No independent numerical or security failure attributable to the listed messages. |

The configured Ruff command fails. AGENTS local verification mandates scripts.validate. The current plan lines 1833–1846 list verification commands and 1857 requires prior regression review. No independent clean-Ruff SP-00 exit condition was found. These diagnostics remain debt with no demonstrated mandatory blocker at those sites. No configuration changes, broad suppressions or repository autofix. `& $py -B -m ruff check docs/echocore/spark/checks/worker.py scripts/echocore_pins.py` exited 0.

### Regression on the corrected image

Reused 001 command wrappers in the new private directory only. Child exit codes below control. The two remediations affect input representation and the existing in-memory action list. Worker ownership, ranking, eligibility rules, retention ceilings and analytical methods unchanged. No new network source. Reproduction requires the existing approved fixture cache and an available local cluster. Run pytest separately from browser checks. Use a fresh private directory on D for TEMP and TMP, the local SDK and the previously configured browser cache.

| Command from root unless marked frontend | Exit | Result |
|---|---:|---|
| frontend · `.\node_modules\.bin\vitest.cmd run src/echocore/findings/reference.test.ts` | 1 → 0 | New test initially failed, eight passed. All nine passed after the signed predicate change. |
| `uv pip check --python D:\envs\env\Scripts\python.exe`, frontend · `npm.cmd ls --all --offline` | 0 each | PASS. No changed dependency or mismatch. |
| `& $py -B -m scripts.validate` | 1 → 0 | Initial analysis input drift identified observations.ts. The new versioned change record verifies corrected inputs and their 001 predecessors. 78 plus frozen projection passed. |
| `& $py -B -m ruff check . --statistics` | 1 | FAIL, unchanged 509. |
| `& $py -B -m pytest -q tests/test_spatial_support.py tests/test_replay.py tests/test_production_auth.py --tb=no` | 0 | PASS, 33 and two warnings. |
| `& $py -B -m pytest -q --tb=no` | 0 | 452 passed and two warnings during correction. Final-tree result below. |
| frontend · `.\node_modules\.bin\tsc.cmd --noEmit` | 0 | PASS. |
| frontend · `.\node_modules\.bin\vitest.cmd run src/echocore/findings/reference.test.ts src/echocore/intelligence/model.test.ts src/echocore/spatial.test.ts src/echocore/replay.test.ts src/scouting.test.ts` | 0 | PASS, 47. |
| frontend · `npm.cmd test` | 0 | PASS, 188 tests in 29 files, including the added regression. |
| frontend · `npm.cmd run build` and `.\node_modules\.bin\playwright.cmd test --list` | 0 each | PASS. Chunk warning remains. 103 cases in 33 files. Retain 001 classifications for the 55 outside this scoped harness. |
| `& $py -B -m scripts.startup`, `& $py -B "$d/metadata.py"` | 0 each | PASS. 1.569 s local start. 27 built files, 1,672,366 bytes, no source maps or configured exposure matches. Same fixture digest. Graph 72/78, 13 EC nodes, 192 allowlisted paths. |
| `& $py -B -m benchmarks.integration grid33` | 0 | PASS, 12, 220.94 s. Includes current Chromium, Firefox and WebKit. |
| `& $py -B -m benchmarks.integration preparation33` | 0 | PASS, 12, 91.40 s. |
| `& $py -B -m benchmarks.integration foundations33 settings33 briefing33` | 0 | PASS, 14, 104.03 s. |
| `& $py -B -m benchmarks.integration findings33 acceptance33` | 0 | PASS, 3, 113.56 s. |
| frontend · `node "$old/match.cjs"`, `node "$old/parity.cjs"` | 0 each | PASS, two ordered game comparisons and all clock, identity, page and stamp controls. |
| `& $py -B -m benchmarks.integration spatial32 replay32 selection32 evidence32 activity32` | 1 | FAIL, one passed and the same six failed at the same lines in 214.65 s. Private output under D:/ValorantIntelligenceData/cache/browser-results-1798355014031958500. Setup via compatibility.py supplied a fresh ACTIVITY_RESULTS directory. |
| `& $py -B "$d/pins.py"` | 0 | PASS. Six isolated hash substitutions rejected across both prior records, the new record and each current frontend input. No source change during fault injection. |

| `& $py -B -m pytest -q --tb=no` after both application changes and browser suites | 0 | PASS, 452 in 105.95 s. PytestRemovedIn10Warning and StarletteDeprecationWarning. |
| `& $py -B -m docs.echocore.spark.checks.worker terminate-first` | 0 | PASS, six cold and warm retests. Fault to ready in ms, cold / warm. chromium 393 / 392, firefox 637 / 635, webkit 40122 / 40358. |
| `& $py -B -m scripts.local stop` | 0 | Dedicated test cluster only. |
| `git diff --check`, `& $py -B -m scripts.validate`, `& $py -B "$d/freeze.py"`, `& $py -B "$d/deliver.py" verify` | 0 each | Final consistency and source-only recovery. Verify separate delivery.sha256, CRCs and exact 827-member restore. |

The [standalone fault test](checks/worker.cjs) uses [the local launcher](checks/worker.py). With the same authorized offline fixtures and no mode argument it runs all five sequences. The retained 30-case results are from the original diagnostic on 001. The last row for terminate-first above covers the rebuilt application only. The new test waits for replacement and a usable result within the existing 75-second bound. It checks progress, event transfer count, route, ownership and health signal when delivery is absent. No delayed response is required.

| Definition of Done evidence class | 002 | Scope |
|---|---|---|
| Unit Test | PASS | Current 188 Vitest and bounded producer assertions. |
| Integration Test | FAIL | 452 repository tests passed. Additional physical purge checks failed on server and browser. |
| E2E Test | FAIL | 41 current cases passed. Six frozen failures retained. Supplemental recovery and stale derivative findings assessed independently. |
| Real-data Validation | BLOCKED | Authorized local identity, ordered score, historical reader and observation comparisons passed within the sampled scope. Independent all-projection coverage incomplete. |
| Model Validation | NOT_APPLICABLE | No new model, fit or inference claim. |
| Coach Evaluation | NOT_APPLICABLE | No study, external outreach or coaching claim. |

No new failure appeared in the repeated repository suites beyond the documented six and existing Ruff diagnostics. New negative probes exposed real baseline gaps. No completeness claim for the 55 unexecuted browser cases, untested visual matrix, genuine backup operations or external services. The current review of AGENTS.md, MASTER_PLAN.md, PROGRESS.md, DECISIONS.md, KNOWN_ISSUES.md and BENCHMARKS.md requires no change to the historical records. The active handoff is in EchoCore-Engineering-Specs/Progress.md. Private 002 delivery.json pins all source-only members and the matching ledger. The manifest's original fields retain 001 meaning. Read remediation002 for the new build, private evidence digests and current verdict.

## HANDOFF-SP-00-003

### Authority and chain of custody

The owner authorized only the SP-00 repairs, diagnostics, tests and evidence. Work began 2026-12-26T23:21:44-08:00 in Z:\Works\Computer Science\Valorant-celeste-eureka on celeste-eureka at 6baee49cd4b99252c736a136cbe5001f1e092470. The prior 827-member source image and its extracted copy verified before editing. The predecessor ZIP SHA-256 is c6601dbe4f49e94e51ac9b30319fe4e5dfc5cbf3fe526808f5795843a0a3e97d. The previous 001 and 002 evidence remains historical. Use [003 source transitions](changes-sp00-003.json) for current application hashes. The verification log below records development failures separately from the final runs. No GRID acquisition, provider calls, installed services, hosted changes, schema migration beyond local 020 initialization or release activity.

**Owner decision, 27 December 2026 · PASS.** During this handoff the owner explicitly accepted the existing local EchoCore 2.0 Spark Revision 3.5.1 as the authoritative implementation baseline, acknowledged and accepted the 45-byte discrepancy, instructed that investigation stop immediately and removed that discrepancy as a G1 blocker. Authoritative identity is 389,512 bytes, 2,069 lines, 526 requirements and SHA-256 6e5b465c9a97ff207c8e834258815750a1468e0f331d7d9fc40e2ea98a197ba0. No plan edit, equivalence inference or change to any other gate. The 002 provenance finding is historical. No further source comparison is requested.

Local plan and Word checks passed. The unchanged DOCX digest is 6c6bc78f8a85f78303389a13a405f7bf2dae1584884cd7b1210af8f54ac2edac. Verified 798 direct paragraphs, 10 tables, 166 cells and 29 linked drawings. Matched 526 distinct identities, original row oracles and acceptance assignments, 17 roadmap entries, the four assignments of 619, 60 acceptance cases, 23 conflict resolutions, 203 UI rows, 41 amendments, ten revised rows and 19 transition rows. Source anchors were evaluated in the pinned predecessor to preserve their line numbers. Lines 125–133, 1489 and 1737 govern this evaluation. 

### 640 and 644 analytical verification

All rows below refer to existing consumers. P denotes [projections.cjs](checks/projections.cjs), L denotes the preserved [lineage.cjs](checks/lineage.cjs), S denotes [retention.py](checks/retention.py). Frontend paths are under frontend/src. A Worker port carries structured clones. Compact evidence uses UTF-8 JSON in memory. Persistent rounds, ledgers and tracks use the existing encrypted vault. Historical input references are resolved against the active series, map, team, version and scope. The tests do not authorize restricted exports or measure CAP-01.

| Projection and path | Independent oracle and observation | Result |
|---|---|---|
| Replay, device-index.clock → moments.ordered → device-worker.view → echocore/replay/index.scale and validatePage | P reverses five 1969 events and expects 0, ¼, ½, ¾, 1. Session reset sorts after the first session even with an earlier tick. Tied ticks retain ordinals 11 and 52. parity.cjs checks 30 signed vectors plus page, run and named reference substitutions. tests/test_observations.py covers actual interrupted readers. | PASS |
| Spatial Analysis, device-worker.open path → device-tactics.buildTrack → compressed track cache → spatial/samples.compact and route readers | P expects offsets 0 through 4 billion ns by 1 billion, exact indices and event IDs after JSON transport. A missing display samples field formerly erased point identities. Session change and conflicting precision/order invalidate the track. A carried coordinate is excluded while confirmed false life is retained. echocore/spatial.test.ts verifies 7 entries, 4 qualifying rounds, 10 comparable rounds and broken paths. | PASS |
| Heatmap, buildTrack → summarize → anchor and cell detail → heat-plane | P checks four observations for each of five selected players and ties every emitted sample to the matching event, time, map and round. heatmap.test.ts checks distinct observation and exposure units, unknown life and time gaps, same-tick conflicts and negative cells. | PASS |
| Findings, observed.observe → findings/observations.collect and annotate → merge and rank → runtime.read | L checks the retained 002 negative tick fix. One duplicated round contributes once. Four distinct examples remain in signed order across A and B, including equal clocks and a repeated local ID. Three opportunities, two positives and one contrary unit. reference.test.ts covers 32 masks, unknown support, independent score/order and tie handling. | PASS |
| Evidence, marks and facts → intelligence/model.inspect and moment → paged detail and Worker moment lookup | L checks support and contrary references and removal of the primary mark. P verifies occurrence identity by series, map, round, index and source ID with ordinal, sequence, session, full time, integer tick and precision on cast, Operator and Spike anchors. The short display time remains available. Missing optional metadata on legacy inputs remains unknown. | PASS |
| Team Intelligence, model.analyze → factors and rate → pages/unpack → Ledger | L checks two Attack rounds with one win, a null team sum, censored kills, unknown survival and clutch. model.test.ts checks discontinuities, stale owners, interrupted reads, compressed rankings and incomplete tactical annotations. | PASS |
| Match Overview, scouting.style → analyze.overview → unpack | P verifies 2 rounds in one series, 1/2 wins, zero exclusions for wins, 2 excluded advantages and null Operator win rate. Missing support never becomes a measured zero. | PASS |
| Agent Composition, lineup and agents → scouting.composition → analyze.groups | P keeps two eligible team maps, rejects one missing agent and excludes future history. scouting.test.ts checks ambiguous and mirror compositions. | PASS |
| Operator, observe direct damage attribution and opIndex → lives.op → player detail | P checks exactly one Operator use and 37 damage on A1 at obs2. No inferred custody. scouting.test.ts covers zero deaths, role ties and withheld ranks. | PASS |
| Utility, observe and follow → casts and responses → collect → windows and related marks | L expects 0, 2 and 2 qualifying outcomes in two-cast windows. P retains the cast witness and a response to the opposing cast linked to obs3 after eviction. scouting.test.ts checks the ten-second boundary, missing segments, ties and censored responses. | PASS |
| Economy, economy.capture → round ledger → timeline and model balances → UI | P independently totals five 100-credit observations, then five confirmed zeros, change −500, unknown spent and a win. Duplicate freeze makes the snapshot unknown. E1 and its full timestamp survive. Two ordered rounds distinguish 0 from null and a 500-credit change. economy.test.ts and simulation.test.ts cover receipts, loadouts and eligibility. | PASS |
| Spike Intelligence, observe.actions → retainEvidence → analyze → action event | Both L and P retain the 002 correction. L resolves the original raw2 plant. P checks obs3, original signed time, ordinal and index after serialization and the restore-order eviction. | PASS |
| Historical comparison, simulation/history.snapshot → bindOutcomes → retrieval and analyze.trend | Initializing the maximum to zero lost pre-epoch cutoffs. A truth check also discarded epoch zero. P expects −1000 ms, zero and unknown after rebinding, then retrieves only P and Z, excluding same-time and own-series controls. Trend B then A excludes future C and a nonexistent map fails. Metric formulas unchanged. | PASS |
| Reports, backend/reports.build → assemble → report_versions, report_sections and briefing_items → saved and brief | S independently checks every ordinal, class, support plus contrary citation and metric reference against the returned sections, then checks saved section equality. tests/test_coach.py exercises real assembly, synthetic separation, versioning, projection and denial. No GRID observations enter this practice export. | PASS |
| Exports, printing.reviewed and export → jobs and coach_work.finish → export_receipts → render and download | S verifies actual PDF bytes once, repeat denial, expired receipt removal and preservation of the report. test_document and test_priority_and_print_denial check paper and policy behavior. API v1 retains the legacy array reader and the bound review reader. Source fields outside the permitted projection remain excluded. | PASS |
| Compact retention and restoration, keepSeries and rememberTracks → retainEvidence → findings → analyze → pages and unpack | P executes the production functions with isolated maps and one observed series plus empty slots. With rows restored before tracks it failed at “restore-order eviction dropped the series”. Copying eligible evidence before either eviction fixes the loss. All contributions, response witnesses and full analytical projections match across JSON restoration. Raw response arrays serve scouting.report from full scouting rows only. Compact Findings consumes their annotated facts, including related IDs. No replay of a compact summary as a full round. | PASS |

These results cover deterministic regression cases for the listed projections. Real-data evidence is limited to approved local sample and reader comparisons. Exhaustive historical field parity, every population and a real full-scale eviction study remain unverified. No new statistical method, spatial inference, future custody analysis or capacity conclusion follows.

### 641 retention contract and corrective boundary

MASTER_PLAN.md line 540, Evidence-and-Storage.md lines 104–115 and grid-lifecycle.md lines 9–19 require immediate denial, fencing and invalidation on confirmed loss. Permitted physical purge or quarantine may run as maintenance, including on restore. The earliest applicable deadline governs. A renewable device lease of at most five minutes is distinct from a maximum 24-hour encrypted item lifetime and the earlier code or source cutoff. The participant session lasts at most eight hours with a 30-minute idle limit. The license ends no later than 2027-02-03 15:00 Pacific. A temporary network or Worker fault does not revoke a grant.

- Browser state/session.ts clears the session and consent and requests deletion of the matched vault. services/device.ts aborts operations, closes the Worker and clears in-memory maps on definitive denial or withdrawal. Device checks also handle the final cutoff. state/retention.ts hashes the database name for cleanup only. It records pending removal before calling IndexedDB.deleteDatabase and retries interrupted work on startup and before reuse. It stores no key material or raw namespace. The storage event surface is a generic pending signal. deleteDatabase serializes against queued transactions. The Worker closes on versionchange and cancels further operations. An offline, suspended or closed device cannot receive instantaneous remote revocation. A pre-003 vault with neither a cleanup marker nor an available authenticated namespace cannot be identified safely from a bare 401. Do not erase other vaults by inference.
- Backend auth.owner_write checks authority under a transaction-scoped lock then restores owner RLS before yielding. The exclusive lock also covers code edits, replacement, revocation and maintenance. jobs.claim excludes ended identities. jobs.finish rechecks the owner before committing, settles recorded usage on cancellation and rejects stale leases. Scope, scenario, report, AI and export writers retain their existing contracts. The renderer commits a digest only for a live version and unconsumed receipt. Download rechecks version and code after rendering.
- Correction to 002 terminology. Schema 016 carried through 020 stores a rendered hash and receipt metadata. printing.render produces PDF bytes in memory. No persistent PDF body or separate application temporary file was found. A receipt is single use and at most five minutes. Expired or consumed references are maintenance targets. The server cannot claw back already delivered bytes.
- The application role lacks the required DELETE permissions. [scripts/retention.py](../../../scripts/retention.py) is a single-owner local maintenance entry point under the existing operator role. It uses the existing local loader, requires a matching loopback cluster, verifies schema and lane and rejects cross-owner cascades. For a disposable or separately authorized operation supply one internal owner UUID on standard input to the approved interpreter with -B -m scripts.retention. Never put it in a log or a URL. Re-evaluate deadlines and authority on every retry. The operation keeps usage, spend history, opaque job identity and necessary accounting holds. It removes stale links, sections, interpretations, receipts, job contents and unreferenced results. It detaches history links to expired predecessors. Live identities retain independently eligible content. An explicit policy denial removes affected non-synthetic VCT report versions. A narrower UI selection changes eligibility, without implying that every still-authorized source must be destroyed.
- No privileged runtime grant or scheduled task was installed. The local transaction is callable. Operational scheduling, delivery of a trusted revocation list for offline restores, and genuine backup expiry remain unverified. A restore must stay isolated until current policy, revocation and expiry are reconciled independently of the archived code rows, maintenance succeeds and denials plus unrelated positive controls pass. A failed transaction or inconsistent ownership keeps the restore quarantined. Synthetic logical row restoration does not attest to a provider snapshot, device backup, WAL or storage-media erasure.

### Retention regression matrix

Every production-bundle cutoff below began with 55 encrypted records, including 43 round records. Entries show records before → after → after reload and milliseconds to confirmed removal. Times for revoke and expiry start at the browser's online signal after the backend change. Grant removal starts at the first reload after a process-local grant change. Withdrawal starts before clicking confirmation. These are observed end-to-end detection and cleanup intervals, not deletion SLAs. The old six 002 runs each retained 55 records. [Launcher](checks/cutoff.py) and [browser assertions](checks/cutoff.cjs) use HTTPS loopback on 5174 and a port-only substitution in the existing journey helper. All source responses are intercepted from the authorized local fixture cache. Temporary codes, fresh browser contexts, actual engines. No real backup was opened.

| Cutoff | Chromium | Firefox | WebKit | Finding |
|---|---|---|---|---|
| Revoke | 55 → 0 → 0, 57 ms | 55 → 0 → 0, 104 ms | 55 → 0 → 0, 201 ms | PASS. Sign-in required, Worker terminated, no protected UI or open on restart. |
| Code expires in database | 55 → 0 → 0, 69 ms | 55 → 0 → 0, 99 ms | 55 → 0 → 0, 275 ms | PASS. Same denial and no restored derivatives. |
| Evaluation permission removed | 55 → 0 → 0, 415 ms | 55 → 0 → 0, 498 ms | 55 → 0 → 0, 822 ms | PASS. Test-only policy change, real server disabled response twice, no new Worker. |
| Withdraw consent | 55 → 0 → 0, 75 ms | 55 → 0 → 0, 65 ms | 55 → 0 → 0, 67 ms | PASS. On restart no stored consent or live Worker, terms required. |

[Storage isolation](checks/isolated.cjs) uses the production cleanup module in three engines with synthetic IndexedDB rows and intercepted documents on two loopback origins. Under offline conditions A and B both remained 1 before explicit removal. With queued writes and repeated removal A and B became 0 and 1. The second origin stayed 1 and 1. Injected deletion failure signalled twice, retained 1 and 1, prevented reopening A and retried successfully after reload. A late A denial preserved active B. PASS for this storage-level test. It uses synthetic namespace tags. Actual code authorization is tested separately in S and the application journeys.

| Local PostgreSQL 020 fixture | Before and after maintenance | Result |
|---|---|---|
| A revoked, B independently authorized | A went from 1 scope, 1 report, 1 version, 15 sections, 1 seeded briefing reference and 2 receipts to zero in all six tables in 13.41 ms. B retained 1, 1, 1, 15, 1, 0 and read its report. | PASS |
| A expired, B independently authorized | Same count vectors. Maintenance took 12.83 ms. | PASS |
| Expired and consumed receipts only | 2 → 0. Scope, version, all sections and briefing preserved. | PASS |
| VCT permission removed on A's maintenance run | Protected read denied. A retained its scope only. Other identity's report survived. | PASS |
| Expired predecessor with a live synthetic successor | 2 versions → 1, live prior pointer null. Expired sections, links and receipts gone. | PASS |
| Inconsistent restored ownership | Injected cross-code prior link caused transaction rejection. Both owner's rows remained isolated. | PASS |
| Race and repeat | Same-owner authority lock excluded the conflicting lock and allowed B. Two concurrent cleaners followed by the operator entry point left A at zero and B intact. | PASS |
| Pending render | A third receipt expired before the attempted hash commit. Job FAILED, no hash stored. Purge left only the eligible unconsumed receipt, which downloaded successfully. | PASS |

Revoke and expire each denied saved report, briefing and download with 401. A post-cutoff submission was denied. A leased job committed no checkpoint and reported cancellation. Repeated settlement with a stale token failed. One shared result survived for B, the independent A result disappeared. Explicit transaction rollback preserved all six counts for retry. For each cutoff the suite restored exactly the six-table vector in an isolated transaction from an in-memory logical fixture, kept the current code decision, reran purge before commit and checked denial again. PASS for synthetic restore. No full production backup, snapshot, operator schedule or backup retention log was examined. Genuine operational backup compliance is BLOCKED. Scope/role and origin intersection also retain the 001 boundary fixture and the current test_echocore_entry, test_phase8, test_production_auth and test_worker_routing cases. There is no new multiple-grant data model.

### Reproduction and regression

The approved interpreter is D:/envs/env/Scripts/python.exe (3.12.8). Set TEMP and TMP to an unused private D:/Temp/Spark-SP00-… directory, use the existing browser cache and offline frontend dependencies. The private run root is D:/Temp/Spark-SP00-003-2321. The preserved launcher scripts isolated.py and signed.py use the existing local setup, a new restricted PostgreSQL data directory, port 55473, migrations to 020, 24 published local reference entries and a verified cluster path. signed.py lets the backend load its normal local signature verifier for the already signed practice index. All database connections still target the disposable cluster. No fixture was re-signed.

The [repository launcher](checks/disposable.py) provides the same commands under python -B -m docs.echocore.spark.checks.disposable followed by setup, pytest, retention, cutoff ENGINE MODE, worker, integration GROUP or stop. Use setup only in a new private directory. Keep browser and pytest runs sequential. Stop the disposable instance after the last check. The original commands below identify actual runs. The repository launcher's retention operation was independently rerun. Frontend commands run in frontend, other commands at the project root. In this table python is the reviewed SDK, D is the private run root and OLD is D:/Temp/Spark-SP00-20261226-2147.

| Command | Exit | Evidence |
|---|---:|---|
| python -B D/isolated.py setup | 0 | Fresh local database and existing offline fixture. |
| npm.cmd ls --all --offline | 0 | PASS. Matched 62 installed lock entries and 36 applicable Python dependencies in metadata.py. |
| .\node_modules\.bin\tsc.cmd --noEmit | 0 | PASS |
| npm.cmd test | 0 | PASS. 188 tests in 29 files. Additional standalone assertions below are separate. |
| npm.cmd run build | 0 | PASS. Final production bundle, 27 files, no source maps or package exposure pattern hits. Existing bundler warnings retained. |
| python -B D/signed.py pytest -q --tb=no | 0 | PASS. 452 passed in 171.35 s. Existing pytest and Starlette deprecation warnings. |
| python -B -m scripts.validate and python -B D/metadata.py | 0 each | PASS. 78 packages plus legacy projection, 72 completed, 13 EC nodes, 193 allowlisted paths. Same private fixture digests. |
| python -B D/pins.py | 0 | PASS. 20 isolated digest substitutions rejected without editing historical pins. |
| python -B -m ruff check . --output-format=json --output-file D/ruff5.json | 1 | FAIL. Same 509 previous path, rule and message tuples. Retain [historical classifications](ruff.csv). |
| node OLD/parity.cjs and node OLD/match.cjs | 0 each | PASS. 30 clock vectors, 2 order comparisons, 7 page, 5 run and 5 named reference substitutions, two ordered fixture field matches. |
| node ../docs/echocore/spark/checks/lineage.cjs and node ../docs/echocore/spark/checks/projections.cjs | 0 each | PASS. L and P above. |
| node ../docs/echocore/spark/checks/isolated.cjs | 0 | PASS. Three browser storage tests. |
| python -B D/isolated.py module docs.echocore.spark.checks.retention and python -B -m docs.echocore.spark.checks.disposable retention | 0 each | PASS. Eight isolated server scenarios in the final launcher run. |
| python -B D/isolated.py module docs.echocore.spark.checks.cutoff ENGINE MODE | 0 each | PASS. Each of chromium, firefox, webkit × revoke, expire, policy, consent. |
| python -B D/isolated.py module benchmarks.integration grid33 | 0 | PASS. 12 cases in 180.27 seconds. |
| python -B D/isolated.py module benchmarks.integration preparation33 | 0 | PASS. 12 cases in 70.31 seconds. |
| python -B D/isolated.py module benchmarks.integration foundations33 settings33 briefing33 | 0 | PASS. 14 cases in 85.29 seconds. |
| python -B D/isolated.py module benchmarks.integration findings33 acceptance33 | 0 | PASS. 3 cases in 89.94 seconds. |
| python -B D/isolated.py module docs.echocore.spark.checks.worker | 0 | PASS. 30 cases in 598 seconds including six termination-first. |

### Failed attempts, retest and retained limitations

- The initial frontend type check and build exited 2 on a nullable cleanup handle. Later checks exited 2 when legacy Economy moments lacked new source fields. Optional source metadata and the matched-namespace path corrected both. One intermediate validator exit 1 caught a source pin during editing. The overlay was regenerated from the verified 002 inputs and the new bytes. No earlier pin changed.
- The first disposable pytest run exited 1 with 390 passed, 45 failed and 17 errors. Participant RLS hid the internal code and a restricted compatibility login could not take an UPDATE-dependent row lock. Owner checks now run before returning the scoped cursor, with shared and exclusive advisory fences. The second run exited 1 with 449 passed and three signed practice failures. The disposable signing secret could not validate the frozen practice index. Using the existing local backend signature loader with the same isolated database passed all 452. No fixture, signature or trust check was replaced.
- The first preparation33 run passed 7 and failed 5 while the old write guard was loaded. The first foundations33/settings33/briefing33 run passed 13 and failed 1 at settings33:216. Explicit deletion without a connected Worker now uses a fresh, session-bound grant. Both private wrappers exited 2 on child failure. The next four groups passed 12, 12, 14 and 3. Worker launch was deferred twice on superseded bundles, wrapper exit 3, NOT_RUN. The table above records final rebuilt runs. No additional timeout or assertion relaxation.
- Before correction P exited 1 on the missing compact series when restored rows preceded tracks. The signed-history tests additionally assert negative, epoch-zero and missing cutoffs and exclusion of a simultaneous series. Previously implemented signed fact and Spike retention corrections stayed in place.
- An intermediate private helper filename shadowed Python's operator module and interrupted four attempted launches before browser assertions. Renamed and rerun. The first successful consent removals reached zero but three supplemental scripts expected a settings button after reload and timed out, exit 2. Reopening actually requires the consent dialog. The final test requires the explicit accept button, absent consent receipt, no Worker and zero records with the same wait bound. A new Ruff SIM102 in the pending receipt guard was corrected. No change to the archived Ruff or legacy browser classifications.
- On resumption the temporary cluster had stopped, leaving a stale PID file. The initial stop returned 2. The recorded process was absent, pg_ctl status returned 3 and pg_isready returned 2. After verifying the private path and free port, only that cluster was reopened. Recovery and the schema-checked disposable stop returned 0, the PID file disappeared and a redundant stop returned 2. No ordinary cluster or real backup was touched.
- Retained visual captures remain in D:/Temp/Spark-SP00-20261226-2147 and the prior private locations indexed above. No replacement screenshots were needed for these data checks. No rerun of the six legacy selector failures, external services, genuine backup deletion or capacity tests. Production, Preview and the ordinary local database were outside this run.

| Evidence class | 003 | Scope |
|---|---|---|
| Unit Test | PASS | 188 Vitest cases, new P and preserved L. |
| Integration Test | PASS | 452 repository tests and separate isolated server regressions. |
| E2E Test | PASS | 41 current scenarios, 30 Worker and 12 browser cutoffs. Legacy compatibility FAIL separately. |
| Real-data Validation | BLOCKED | Bounded authorized local reader comparisons passed. No operational backup verification or full-population equivalence claim. |
| Model Validation | NOT_APPLICABLE | No model change or quality claim. |
| Coach Evaluation | NOT_APPLICABLE | No study or benefit claim. |

The historical management review of AGENTS.md, MASTER_PLAN.md, PROGRESS.md, DECISIONS.md, KNOWN_ISSUES.md and BENCHMARKS.md found no required change to the frozen programme. Use EchoCore-Engineering-Specs/Progress.md for this implementation handoff. Changed source paths and digests appear under remediation003.sourceSHA256 in evidence.json. Final reports and ledger are pinned by the separate delivery.json to avoid a recursive digest. Recovery uses the explicit 836-member allowlist, ZIP CRC, safe unique relative paths, SHA-256 sidecar and a byte-for-byte extraction into a fresh private directory.
