# Heatmap and replay maintenance

14 December 2026 · Local Phase 5 maintenance after the authentication fix. Historical Completion stays at 43/78. This change preserves S2, the approved plan, earlier results and the release holds. No later phase, network acquisition campaign, production change, deploy or push.

## Review a map

Use an authorized judge or participant code, accept the GRID terms and apply Team Explorer once. Use the device workspace in Match Replay, Tactical Map, Team Intelligence, Player Intelligence or Opponent Intelligence. A match row opens its selected replay. Expand **Heatmap and round evidence** where collapsed. Change the focused series or map above the chart. Use **Analysis Manager** for additional selected series. The heatmap reads already indexed observations.

Select a metric, team, participant, agent, round side, round number and phase. Buy time is excluded by default. Uncheck **Exclude buy phase** to include verified freeze windows or select Buy alone. Equipment and ability restrictions apply to the same event. Inventory can establish possession without use. Round starts and plant markers provide optional context from the filtered roster and phases before action filtering. They mark recorded XY at freeze end and plant completion. They cannot establish a spawn center, site boundary or surveyed landmark.

Use **Compare with** to choose a second team or the same team with different filters. Choose another indexed series and map in the comparison panel, or **Combine indexed** for the same map and confirmed patch. Each panel keeps its own denominator. The same map and confirmed version share an extent and intensity scale. Different versions or maps have separate coordinate frames and cannot be subtracted spatially. Scope membership, retention, player identities and the worker limits can leave a panel empty. A team without a qualifying sample receives no substitute series.

The raw grid uses half-open 50, 100, 200, 300, 400 or 500 source-unit cells with mathematical floor, including for negative coordinates. The default is 200. Raw shares use discrete bands. Gaussian density evaluates a weighted kernel at each displayed cell center, with standard deviation one third of the chosen cutoff radius (1–6 cell widths) on a bounded 320-square display raster. The legend uses the highest displayed intensity across the panels. Linear, square-root and logarithmic transforms, opacity, smoothing, zoom and pan are visual settings. A smooth field can extend beyond a supported cell and cross a wall. Only underlying raw cells have evidence links. The live chart retains the top 4,096 cells and up to 512 optional reference markers per panel with truncation disclosed. The evidence tables retain paged raw totals, observations, attributed actions and replay links. Use Tab to reach the canvas, arrows to pan and the table buttons to inspect cells and events.

## Evidence and timing

The [GRID event description](https://docs.grid.gg/public/documentation/api-documentation/in-game-data/series-events) distinguishes partial and full resulting states. Inspection of the pinned event stream found repeated exact XY values on partial updates without an alive flag. In the inspected Haven player-map example the game and round player fields supplied the same available life readings. Actor or target duplicates are never counted as extra samples. Damage updates can contain positive health alone, zero or a negative remainder. Neither XY presence nor a cast establishes life.

* Positions always require a finite pair explicitly reported on that event. Repeated coordinates can be stale. No interpolation, velocity extrapolation or inference from a later snapshot.
* The spatial projection separates explicit alive, a recent positive flag, fresh or recent positive health, death and unknown. Positive health can support a bounded estimate even if the flag is omitted. It cannot override a known death in the current segment. A new explicit positive life flag can open a new life. Null, invalid or nonpositive health stops positive support. Full states replace prior state. Gaps over three seconds break carry. The maximum age of evidence is three seconds from its own timestamp. Replay keeps the original stamped fields separately from the spatial state. Reported XY can be inspected even with unverified life.
* Exposure and occupancy use one eligible position per player per 100, 250, 500 or 1,000 ms window, nearest the midpoint, earlier first on ties. A repeated timestamp with contradictory positions is withheld. Opposed life states cannot support living density. Phase windows split at freeze end and known plant completion. Weights are clipped at the start and expiry of support, negative transitions and phase end. A contribution estimates a sampled interval. Continuous occupancy and continuous alive duration remain unknown. A roster denominator includes dead and unknown time. Invalid boundaries, pauses, sequence breaks, reversals or conflicting sessions exclude affected player-rounds from the device grid. Missing windows stay empty.
* Occupancy counts supported windows equally. Exposure weights by seconds. Visit frequency counts distinct player-rounds with an eligible observation in a cell, once per cell. It cannot resolve an exit and re-entry across a gap. Reported XY counts distinct player timestamps with no time credit. Opposing kills use killer XY, deaths use victim XY, casts and positive damage events use actor XY, and plant completions use planter XY. Concurrent events remain distinct when consistent. These event layers do not require a positive living estimate. The count with usable locations is shown against eligible recorded events. Missing events cannot be counted.
* Device replay, movement and all intelligence routes use the same normalized evidence. Local native movement and replay use a common life tracker over native partitions. Local ability and equipment views keep event-state, prior-frame and landing evidence separate. The legacy diagnostic replay has millisecond XY only. It can show a deduplicated raw page density without alive support or duration. Round-only sources still have no spatial layer. The original 500-unit benchmark profile stays isolated.

## Map verification

The private inventory includes 210 distinct map and patch keys. None match the inspected catalog version for their map. The archived, integrity-checked [historical screen](phase-5-supplement.md) covers the following 48 keys. Each has catalog metadata. **None** have a verified historical floor and independently paired landmarks. The other 162 keys have no cached original-stream test in this study. They inherit no alignment from another version. The table covers the full indexed map list.

| Map | Indexed keys | Patches exercised on original events |
|---|---:|---|
| Abyss | 13 | 13.05 |
| Ascent | 18 | 10.10, 11.00, 12.09, 13.05 |
| Bind | 17 | 11.00, 12.04 |
| Breeze | 11 | 12.02, 12.09 |
| Corrode | 9 | 11.00, 12.02, 12.04 |
| Fracture | 14 | 10.07, 12.06, 12.09 |
| Haven | 30 | 11.00, 12.02, 12.04, 12.07, 12.08, 12.09, 12.11, 13.02, 13.04 |
| Icebox | 10 | 10.07, 10.10, 11.00 |
| Lotus | 26 | 11.00, 12.08, 12.09, 12.11, 13.01, 13.02, 13.05 |
| Pearl | 24 | 12.07, 12.09, 12.11 |
| Split | 26 | 10.10, 12.04, 12.06, 12.07, 12.09, 13.02 |
| Summit | 2 | 13.01, 13.02 |
| Sunset | 10 | 10.10, 11.00, 13.04 |

The [public catalog](https://developer.riotgames.com/docs/valorant) and [Valorant-API](https://valorant-api.com/) cannot establish historical GRID alignment alone. The reviewed registration list is intentionally empty. Raw XY uses X right and Y up. The optional current catalog image is separate. No art is packaged. Device heatmaps and replay require matching source revision, map identity, observed patch, catalog version, verified units and single-plane floor coverage, authorized artwork with a pinned SHA-256, at least three noncollinear controls, independent holdouts, signed axes, forward and inverse residuals within 0.000001 normalized units and in-bounds coordinates. A future candidate needs separately documented historical evidence and rights before registration. The automated successful alignment case uses a synthetic fixture only. Actual artwork overlays remain withheld on every indexed version.

## Local verification

The latest local checks passed 21 Python tests, 50 frontend tests, TypeScript, Vite, Ruff, both plan projections and Git whitespace checks. The dependency deprecation and Lucide build warnings persist. Edge 159.0.4402.55 exercised the four shared analytical routes and Match Replay, position layers, gaps, metric and appearance controls, keyboard access, direct evidence navigation, cross-series filters, cancellation and resume, encrypted reuse and deletion. Six checks covered 360 and 1,366 pixels in Light, Dark and System themes. Minimum sampled control contrast was 14.96. No page errors or request policy violations were recorded.

The private local run read three cached event files for three series. Switching indexed series required no additional event input. The first replay took 9,684 ms and navigation to the first density canvas took 564 ms under concurrent audit load. Measured encrypted usage was 8,817,377 bytes and the largest worker reply was 246,075 bytes. These are individual local observations. The existing health ledger still vetoes release for 4B, 4E and 5G across local, Preview and judge targets. No release gates were changed.

The coverage panel lists up to twelve runs of empty player windows, including round, participant and signed times relative to freeze end. The total count covers all runs. An invalidation later in the same timestamp suppresses the disputed living sample. Event-specific XY remains independently inspectable.

## Local measurements and reproduction

With PyCharm SDK D:/envs/env/Scripts/python.exe, run `-B -m benchmarks.heatmap_inventory` and `node frontend/heatmap-audit.mjs` from the root. The latter uses the baseline implementation at Git object f586877 and checks the pinned license and blobs before decoding. It tests all eligible cached series, both teams, four window sizes, round sides, buy inclusion, appearance-independent counts and action coverage. Supply a one-based cached-series ordinal for aggregate details. No raw inputs, position history or credentials are written by this audit.

Across 50 series, 124 games and 248 team-map samples the default live windows contained 1,551,710 player-events with XY, 34,305 explicit positive life readings, 115,493 positive-health-supported readings and 1,141,221 unknown life readings. A total of 2,370 player-rounds were excluded. Estimated sampled time changed from 46,066.835 to 59,980.803 seconds against the same 1,805,708.820 requested player-seconds (2.55% to 3.32%, pooled). The final same-timestamp exclusion removed 21.599 seconds from the intermediate estimate. This is a cache measurement, independent of the Production screenshot. Of 89,216 recorded opposing kills, deaths, casts and completed plants, 89,214 had usable XY. Kill and death are separate perspectives on an event. These results measure support, with no claim about unrecorded movement or recall.

Run `-B -m pytest -q tests/test_device.py tests/test_tracks.py tests/test_profiles.py tests/test_replay.py tests/test_scope_integration.py tests/test_spatial_support.py`, `npm.cmd --prefix frontend test`, `npm.cmd --prefix frontend run build`, then `-B -m benchmarks.scope_browser` on the local service with the existing private inputs. Run `-B -m scripts.validate` for the current and archived plan projection. Keep earlier byte-for-byte checkpoints tied to their own trees.

The worker retains the consent, audience, pinned revision, original-source integrity, five-minute access grant, 18-request and 32 MiB transfer limits, one encrypted 96 MiB vault, ten compressed histories within 32 MiB, 300,000 position entries and 512 KiB analytical replies. Replay windows remain capped at 100 events. The versioned track index rebuilds from verified compressed bytes when available. Cache reads and derived writes respect the earliest input expiry. Local tests use an ephemeral judge and intercept the original source URLs with private cached bytes. Live network delivery, hosted performance, Preview and Production remain unverified. No authorization for a subsequent phase is implied.
