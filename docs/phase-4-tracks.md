# Position coverage and game event tracks

December 13, 2026 · [manifest](phase-4-tracks.json) · [PyCharm](jetbrains-evidence/4BK.json). Reproduce on the matching recovery tree with scripts.verify_tracks, tests/test_tracks.py and the tracks and density Playwright specs. Use the private cache and original account controls. No new setting, migration or hosted private index.

In Data Center → Telemetry quality choose a match, map and round. Movement lists raw coordinates and event timestamps with player, team, phase and sampling controls. The zoomable time strip shows samples and empty bins. Heatmap lists source cells in 500-unit increments with fixed intensity bands. Coordinates alone cannot determine a floor. Uncalibrated spatial markers and estimated routes are withheld. Combat events shows action roles, evidence and field snapshots. Spike timeline distinguishes recorded starts, stops, checkpoints and terminal actions. Open the observation list to inspect the source sequence.

## 4B

The /api/v1/analysis/{scopeId}/movement and /heatmaps reads inherit immutable selection checks, signed cursor expiry and 512 KiB cap. Use the nearest sample to each bin center, breaking ties by earlier tick then ordinal. Weight accepted bins by their duration capped at one second, clipping a short final bin and an observed death. Display time requested for the roster separately from sampled seconds. Unknown clocks, discontinuities, pauses, conflicting positions and unverified life restrict the affected outputs. Unknown exposure stays unknown. Opening requires a point within one second of the active anchor. Later first observations are distinct. Keep undocumented pre-plant phase thresholds unknown.

Haven had the largest inspected map by player rows, 36,250 across 38 rounds. Of the measured living observations 11,947 entered the raw table at both precisions. Across eligible clocks the one-second grid had 225 occupied cells and 2,159.590 sampled seconds. At 500 ms it had 226 and 1,567.547. Both normalized to 1.00. Totals change with the observation window. The private dense round contained 2,179 samples. The first 25-row response used 19,474 bytes. The browser showed 77 empty roster-time bins, keyboard zoom and pan took 42–61 ms through two animation frames. Lotus had 5,355 points. One-second and half-second counts were 1,601 and 2,026 occupied bins. These observations describe sampling, without claiming continuous occupancy.

All 32 observed patch labels in the authorized historical map inventory lacked an exact 13.11 catalog match. No verified historical source-to-floor transform. Calibrated Canvas density, layered markers, dashed associations and multi-sample normalization have synthetic coverage only. The real raw cell analysis, temporal pan and zoom and missing-map behavior are separate evidence. No floor overlay, region visit, physical speed or direction claim. Require an exact patch, independent paired landmarks and floor evidence before enabling a spatial consumer. The displayed synthetic fixture is confined to automated tests.

## 4K

The /api/v1/matches/{matchId}/combat and /spike reads join the private facts-1 action partition by source event and game. Shared historical extraction records explicit target damage, actor attribution, elimination deltas, assist category and game objectives. Reconstruct the feed order against player frames. Separate first opposing damage and opening elimination. Tied or contradictory openers are withheld. Censor incomplete clutch transitions, preserve victim identities and use verified order and team relationships for trade links. Missing source and outcome evidence remains unknown.

The measured Lotus-containing series matched 440 legacy eliminations and independently counted 1,879 damage actions. There were 1,848 positive target deltas, leaving 31 without an amount. Observed 43 plant completions, 54 defuse starts, 54 stops, 18 checkpoint actions, 17 defuse completions and five detonations. No conversion of a stop to a cancellation, checkpoint to percentage or win to objective completion. Assist-only, conflicting carriers and terminal outcomes use synthetic edge cases. Unobserved pickup, transfer, site, control loss and progress cannot establish possession, retake or elapsed progress. One new extraction pass 3.223 s wall, 2.922 CPU s, 159,694,848 bytes sampled RSS, 132,699-byte action partition. Warm combined read 0.237 s and 0.219 CPU s.

## Protected checks

Protected Preview dpl_3UH4AZ2oy14Ej3Q77vbwzD12QvgW. Prior 4A/4J build retained. 53 approved files, 429,589 input bytes, 136,120 ZIP bytes, 38,682,143 estimated function bytes. Same VCT reference and field mask. Three authenticated API runs per route per target. Exact parity for the available coverage and missing-layer reasons. The VCT projection has no permitted movement, damage or objective action records. Only the real denial and fallback were verified on Preview. No hosted historical overlay or game-event execution claim.

| Route | Local median ms | Preview median ms | Preview min–max ms | Mean Preview process CPU ms | Decoded bytes |
|---|---:|---:|---:|---:|---:|
| Movement | 11.20 | 452.69 | 387.28–494.03 | 10.85 | 559 |
| Heatmap | 9.83 | 422.01 | 389.88–524.52 | 11.07 | 559 |
| Combat | 9.76 | 393.38 | 371.03–461.29 | 10.56 | 557 |
| Spike | 22.26 | 403.92 | 379.92–404.78 | 10.75 | 556 |

SQL local unchanged at 12,768,947 bytes. Preview grew 14,046,899 → 14,079,667. Maximum sampled RSS 88,125,440 / 84,369,408 bytes. Edge heap samples 30,808,187 / 9,140,649 bytes and two polls per capture. Post-response checks 6–8 / 13–15 ms at the first matched run. Both widths, all three themes and stale selection changes exercised. Preserve the separate 4I operating limits, unknown platform totals and capacity restriction. No production action.

The 153-test Python run took 203.75 s versus 112.46 s for 147 tests in the prior build. These runs have unequal work and concurrent development load. In a focused 1,200-record test a narrower decoder used 0.797 vs 1.188 CPU s, but the 5,212-envelope alternating pass took 0.998 vs 0.972 s elapsed with equal action records. No consistent runtime benefit established. Retain the compatible decoder and track the broader regression time independently.

An independent integer-distance calculation matched the identities of all selected samples on the dense round (183 at 1 s and 273 at 500 ms). The first integration run passed 28 of 29 Edge cases. A broad test selector matched both new and archived panels. The active harness now scopes the lookup to its observation heading. All six affected and adjacent scenarios passed on rerun, including calibrated synthetic layers. Original 4A and 4J evidence remains frozen.
