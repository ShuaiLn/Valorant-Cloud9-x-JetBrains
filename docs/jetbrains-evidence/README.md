# JetBrains development record

## EC-01 · December 20, 2026

[PyCharm editor capture](screenshots/EC-01-PyCharm.png) shows the deployment inventory test and the same-size PNG substitution test in [test_echocore_design.py](../../tests/test_echocore_design.py). The capture is limited to the editor and gutter. The IDE file inspection returned no reported problems. The [handoff](../echocore/3.2/HANDOFF-EC-01-001.md) records the separate command-line test outcomes. Keep the capture local and outside Git, deployments and source recovery.

## 4H · December 13, 2026

PyCharm's project module lookup identified the Valorant Python module. IDE inspections of the recovery checker, health evaluator, validator and tests are recorded in [the sanitized response](4H.json). Only diagnostic locations, severity and descriptions are retained. Run Code → Inspect Code on the files in that report, using the project profile. The inferred mixed value types in the verdict dictionary made the in-place boolean operator ambiguous. An explicit boolean expression now combines package completion with the scope verdict. The CLI result no longer shadows the local report. Four IDE findings in health.py dropped to two weak optional-value warnings. Independent CLI tests cover failure, stale history and successful retests. See BM-4H-001. No performance effect claimed.

## 4I · December 13, 2026

The [PyCharm inspection responses](4I.json) concern ambiguous numeric types in interval summaries, optional state in the field masks and the feasibility accumulator. Repeat Code → Inspect Code on the four recorded files using the project profile. Diagnostics changed from 18 to 15 in backend/telemetry.py and 2 to 0 in benchmarks/feasibility.py after clarifying inferred types. Analytics retained three diagnostics and Quality.tsx had zero in these runs. The raw findings remain visible. No throughput improvement is implied by a type change.

The [integrated pytest runner](4I-runner.json) checked a specific risk in the telemetry service. Sparse updates for a living player must retain a four-second gap and yield one exact match across five eligible anchors. Open tests/test_telemetry.py, use the gutter beside test_gap_and_alive_denominators and select Run. The IDE ran this isolated synthetic test successfully, with two warnings. Review the two assertions and compare against analytics.quality.time_coverage. Full regression and resource figures in BM-4I-001 are terminal measurements.

PyCharm listed no configured database connection. No connection or credential was added. The SQL storage measurements used the existing application benchmark. For manual debugging, place a breakpoint at the return from time_coverage, Debug the same test, inspect the player samples and gap list in Variables, then select the calling test in Frames and step to its assertions. Profile this same test with the Python profiler if available and export only aggregate function times. Use Run with Coverage for tests/test_telemetry.py and capture the percentages for analytics/quality.py. Keep any real-data inspection out of screenshots.

## Reproduction and manual captures

Use the existing project SDK. Keep real observations, private environment values, connection details, browser sessions and restricted identifiers out of captures. Use only synthetic records in visible inspectors. Retain cropped reports, date, file version, expected and observed outcome, limitations and regression evidence. Do not send restricted code or data to an external AI service.

1. In tests/test_revision.py use the gutter on test_release_propagation, select Debug, set a breakpoint at the health verdict return and inspect the test call stack, blocked, findings and veto. Step through the simulated failure and retest. Use Run with Coverage on the same file and export a summary for scripts/health.py.
2. Use Profile on a local synthetic telemetry test configuration when available. Compare the same input with the same SDK before and after a change. Save function totals and wall times separately.
3. In Database, select the local development PostgreSQL data source if already configured by its owner. Open a read-only console and run SELECT count(*) FROM private.health. Inspect the query plan with Explain. Exclude connection details from captures.
4. In the HTTP Client run GET http://127.0.0.1:8042/api/v1/health against the running local server. Record status and timing only. For dataset inspection open the Variables pane on synthetic coverage rows in a test, use View as DataFrame when supported and inspect missingness separately from zero.
5. Use Refactor → Rename preview for a local symbol and review usages before applying a justified change. Use only already-authorized IDE assistance. No additional AI calls are part of these steps.

These manual captures are outstanding. IDE inspections and ordinary terminal tests have separate evidence.

## 4A and 4J · December 13, 2026

[IDE diagnostics](4AJ.json) cover catalog calibration, event history and the new Canvas screen. Use Code → Inspect Code on the named files. The mixed response dictionary confused the Python inspector about page lists. The observation handler's explicit dictionary annotation reduced seven findings to two. Giving field labels a tuple type and removing a name collision reduced six frame findings to two. Renaming the landmark selector variables reduced ten to eight. Remaining findings are retained. No performance gain claimed. The terminal regression covers transforms, deltas and cursor continuity. For a manual debugger capture set a breakpoint at the inverse check in fit and debug test_landmarks_and_wrong_plane from the gutter. Inspect determinant, basis, target and caller. Use the synthetic test only.

## 4B and 4K · December 13, 2026

[PyCharm inspections](4BK.json) identified ambiguous page types. Annotating the mixed response, typing sample rows and avoiding a shadowed event label changed diagnostics from six to zero for backend/tracks.py, 17 to 15 for movement, and seven to six for the game ledger. Reproduce with Code → Inspect Code on those paths. Debug test_density_comparable_with_extra_samples_and_death in the gutter of tests/test_tracks.py. Stop at weight calculation and inspect the 600 ms final living bin. Terminal benchmarks remain separate. No IDE profiling result claimed.

## 4C and 4D · December 13, 2026

[PyCharm inspections](4CD.json) identified optional previous-frame access and shadowed names. Defining a safe empty frame and distinguishing action keys and version constants reduced analytics findings from seven to three and API findings from six to four. Reproduce with Code → Inspect Code. Use the gutter to debug test_kit_and_landing and examine matched and missing supplemental links without exporting private rows. Use test_point_evidence for a safe synthetic capture. Timing and regression evidence in the profile record comes from terminal runs.

## 4L

[PyCharm inspections](4L.json) highlighted untyped timing inputs and shadowed readings. Typed the interval union and renamed the accumulator. Eight findings became six in analytics/lifecycle.py. Remaining optional field warnings are guarded by slice checks. Reproduce with Code → Inspect Code on the three listed files. Debug test_lifecycle from the PyCharm gutter. Break on the overlap check in reduce_effects, inspect the expired slice and watch linked. Save only synthetic examples. See the lifecycle report for separate command-line tests.

## 4E

[PyCharm inspections](4E.json) reported an apparently unreachable possession branch and uncertain coordinate bounds. Explicit inventory guards and typed bounds reduced five findings to one optional-access warning. Code → Inspect Code on analytics/replay.py reproduces the current pass. Inspect tests/test_replay.py with the integrated test runner. Right-click test_boundaries → Debug, break on measured and inspect source and at for coincident and expired fields. Use the same synthetic test for a sanitized screenshot and Run with Coverage. Profile test_dense_window to inspect split cost. No IDE benchmark, database connection, screenshot, paid AI or new coverage capture claimed. The terminal benchmarks and Edge results are separate.

## 4E on-device and 4F

Use Code → Inspect Code on the paths in [device checks](4E-device.json) and [snapshot checks](4F.json). The worker and moment selector had no reported findings. The backend still has optional argument diagnostics. In the PyCharm gutter debug tests/test_moments.py test_tied_and_missing and stop at allowed in moment. Inspect the adjacent indexes and cut flag when times tie. Keep real records out of screenshots. API and browser timings were measured separately in the terminal.

## 4G

[PyCharm inspection results](4G.json) cover trade classification, cached player summaries, the death panel and worker. Use Code → Inspect Code on the named files. The original optional life-state sum and overlapping variable names prompted explicit boolean counting, an annotated previous state and separate event and player names. A second inspection of analytics/deaths.py had zero findings, down from four. The Device component retains two caught exception warnings and an ignored event-handler promise warning. Handler errors are displayed within the component. The [regression record](../phase-4-deaths.md) is separate from this IDE evidence.

Manual follow-up in PyCharm uses the synthetic test_trade_direction_and_incomplete gutter in tests/test_deaths.py. Choose Debug, set a breakpoint on the cut check in assess, step through the five-second boundary and inspect gap, follow, tied and attempts. Save only a cropped synthetic-value screenshot. Use Run with Coverage from the same test, then Profile if installed. Compare the complete and interrupted paths in the caller tree. The integrated runner, profiler and screenshots for this case remain manual. Keep private match rows, machine details and credentials out of exports.
