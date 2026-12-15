# Historical map compatibility and replay

14 December 2026 · HANDOFF-5G-001-S3 · Local Phase 5 maintenance · VERIFY-033 remains open

## Outcome

No historical player overlay can be certified from the available evidence. The 13 maps have catalog identities and signed scales. No reviewed historical registration pairs a GRID player plane of known units and floor with independent landmarks and authorized, pinned art. The [previous stream measurements](phase-5-supplement.md) found no player Z fields in 2,200,080 player XY entries. Caster Z cannot supply a player floor. The [Lotus image check](phase-4-spatial.md) tests approximate catalog placement only.

| View | Availability across 210 indexed map and patch pairs |
|---|---|
| Verified Overlay | 0 real pairs. Synthetic verification only. |
| Approximate Overlay | 38 pairs on 10 maps. Check **Show Approximate Overlay** in a heatmap or replay. Clear it to return to Raw XY. Matching comparison panels switch together. The choice stays in the view during paging and resets with a different map or patch. |
| Raw XY | Default for all real pairs and the only player view for 172 pairs. These include 162 without a screen, seven with conflicting orientation and three additional layout mismatches. Missing permission, rejected images and invalid extents also keep the view in XY. |

**Separate reference** displays catalog art and callouts alone. Approximate placement has unknown error and floor. It cannot establish precise positions, routes, regions or predictive features. Raw cells, event positions, exposure, evidence links and analytical calibration remain unchanged.

## Historical references and opt-in rules

The [display inventory](../frontend/src/overlay-catalog.json) covers all 13 map identities. A confirmed source revision and observed patch must have their own archived screen with start and plant support, no out-of-bounds samples, preferred signed axes and unit factor, and no intervening recorded layout change. On Summit the start discrepancy reaches about a quarter of the image width. Corrode 11.00 fails both orientation and change checks. Corrode 12.02 and 12.04 and Lotus 11.00 fail the change check. Pearl and Sunset lack a favorable screen.

The [March 2025](https://web.archive.org/web/20250317172833id_/https://valorant-api.com/v1/maps) capture lacked Summit and Corrode and had different Abyss and Breeze callouts. The [July 2026](https://web.archive.org/web/20260715035524id_/https://valorant-api.com/v1/maps) capture differed on Corrode callouts. Signed scales and offsets matched the reviewed build on shared maps. [October](https://web.archive.org/web/20261018195436id_/https://valorant-api.com/v1/maps) and [November](https://web.archive.org/web/20261111080538id_/https://valorant-api.com/v1/maps) matched the public maps payload byte for byte. Archive dates alone cannot identify builds.

Archived [Lotus](https://web.archive.org/web/20250616191216id_/https://media.valorant-api.com/maps/2fe4ed3a-450a-948b-6d6b-e89a78e680a9/displayicon.png) and [Corrode](https://web.archive.org/web/20260227111308id_/https://media.valorant-api.com/maps/1c18ab1f-420d-0d8b-71d0-77ad3c439115/displayicon.png) images lacked a browser cross-origin grant. [CommunityDragon 12.02](https://explore.communitydragon.org/val/12.02.00.4226954/shootergame/content/ui/ingame/minimap/maps/) also lists versioned minimaps. Neither archive supplied a reviewed pairing of historical art, transform and permission for this app. Keep [Riot’s asset conditions](https://www.riotgames.com/en/legal), current runtime origins and external art only.

For opt-in display use the reviewed [Valorant-API](https://valorant-api.com/) build only. Check UUID, path, signed transform, SHA-256 of canonical geometry and SHA-256 of the PNG. Project horizontal +Y and vertical −X only after these checks. Require complete density and visible context layers or full replay bounds. The older diagnostic uses its labeled page extent. A catalog update requires review.

## Geometry audit

Run `D:/envs/env/Scripts/python.exe -B -m benchmarks.geometry_screen` from the repository root on the authorized local device. It checks the pinned archive digest and joins the existing 48 map-patch screens to all 210 indexed keys offline. It reads no event files. The other 162 keys have metadata alone. All counts are distinct map and patch pairs. “Change” counts indexed keys separated from the inspected 13.11.00.6022148 build by at least one recorded layout change. “Preferred” counts screened keys whose documented orientation had a strictly smaller median spawn discrepancy than the other seven sign and axis combinations.

| Map | Indexed | Change | Screened | Preferred | Other orientation preferred on |
|---|---:|---:|---:|---:|---|
| Abyss | 13 | 7 | 1 | 1 | — |
| Ascent | 18 | 0 | 4 | 4 | — |
| Bind | 17 | 0 | 2 | 2 | — |
| Breeze | 11 | 0 | 2 | 2 | — |
| Corrode | 9 | 9 | 3 | 2 | 11.00 |
| Fracture | 14 | 0 | 3 | 3 | — |
| Haven | 30 | 0 | 9 | 9 | — |
| Icebox | 10 | 0 | 3 | 3 | — |
| Lotus | 26 | 15 | 7 | 7 | — |
| Pearl | 24 | 12 | 3 | 0 | 12.07, 12.09, 12.11 |
| Split | 26 | 0 | 6 | 6 | — |
| Summit | 2 | 0 | 2 | 2 | — |
| Sunset | 10 | 0 | 3 | 0 | 10.10, 11.00, 13.04 |
| **Total** | **210** | **43** | **48** | **41** | **7** |

The [screened patch list](heatmap-evidence.md) and [original measurements](phase-5-supplement.md) remain unchanged. Four screened keys cross known changes. Every screen favored a decimal factor of one over 0.01, 0.1, 10 and 100. No tested spawn or plant fell outside the normalized image. Spawn centers have unknown error, and the planter need not stand at the site label. Even the lowest discrepancy does not verify units, orientation, precise geometry or a floor. No alternative was fitted to those events.

The [change list](../frontend/src/map-changes.json) records affirmative evidence only. Riot documents changes to Abyss mid and B and Pearl B in [11.08](https://playvalorant.com/en-us/news/game-updates/valorant-patch-notes-11-08/), a Breeze rebuild in [12.00](https://playvalorant.com/en-us/news/game-updates/valorant-patch-notes-12-00/), a shifted Vines jump on Lotus in [12.05](https://playvalorant.com/en-us/news/game-updates/valorant-patch-notes-12-05/) and revised Corrode routes in [13.08](https://playvalorant.com/en-us/news/game-updates/valorant-patch-notes-13-08/). This is a partial list. Rotation alone cannot establish a change or continuity. A zero in the Change column leaves compatibility unknown.

## Additional conditions for Verified Overlay

1. Match the permitted GRID Starter revision, map identity and observed historical patch. Local views can reuse confirmation only from the same retained and selected device series and game while consent is active. A score-verified summary alone cannot confirm a patch.
2. Require one reviewed registration for that source, map UUID and historical patch. It needs documented art rights, a pinned image SHA-256, units, verified single-plane coverage, three or more noncollinear controls and disjoint holdouts. Never construct a registration from the sample being displayed.
3. Across builds also require an independently recorded historical layout with its own evidence, build, digest and canonical geometry. Compare UUID, map path, both signed multipliers and offsets, sorted callout coordinates and the exact image digest. Reject known layout changes in either direction. Equal version strings cannot replace the landmark and floor checks. Re-encoded artwork, changed transforms and unsupported axis conventions remain in raw XY.
4. Fit the largest-area control triangle. Require the documented orientation, forward and scaled inverse errors within 0.000001 normalized units for the fitted and catalog transforms, and in-bounds controls and holdouts. Use the checked catalog transform for the image, exact positions and grid corners. Validate complete density extents and the full replay bounds before camera fitting. A bad hash, unavailable asset, truncated grid or invalid extent prevents the overlay.
5. Artwork and agent icons use bounded public HTTPS reads, credential omission, no referrer, redirect refusal, the existing 20-request ceiling and shared in-memory bytes. A missing portrait falls back to agent initials. Source samples, access codes and match identifiers never enter asset URLs. The GRID worker, vault, scope checks, consent, expiry and response budgets are unchanged.

## Operating the replay

Select the position layer, trail length and optional player to follow. Choose a badge to inspect the player. Team color and shape identify the sides. The small circle or square remains at the reported coordinate when a label moves. Leader lines connect labels only. Dashed borders indicate reconstructed life support and faded icons show dead or unknown state. The position table retains full names, field offsets and coordinates. Earlier observations fade with age. Trails stop at gaps, missing exact XY, conflicts, nonpositive life support, reset, pause or discontinuity. They contain no interpolated points or connecting route. Sequential paging carries at most 40 prior frames of trail inputs. The legacy millisecond page lacks life support and omits trails.

Use first, previous, next and last event, elimination navigation, event seek, speed, zoom and follow. Focus the replay region to use Space, Left, Right, Home and End. Pauses and gaps require a manual step. A missing follow point returns to overview until a qualifying observation arrives. The device worker calculates framing once per normalized round alongside its replay index. Native replay derives the same extent while assembling a round. The older diagnostic view uses page extent.

For raw XY, use one vote per distinct coordinate. With ten or more locations, trim the outer tenth on each axis to estimate a central span. Fit the camera to points within two additional spans of those bounds. Retain all locations for **Full XY extent**. Both panels of a comparable heatmap share the same frame. Camera changes leave evidence, exposure, coverage and event ordering unchanged. Extremely distant but valid observations can be outside the fitted view.

## Targeted checks

Use the approved SDK with `-B -m pytest -q tests/test_replay.py -k "not cursor" tests/test_spatial_support.py` for the local fixtures without a fresh scope or historical run. Keep the original replay tests byte-identical to the archived evidence. The new camera regression lives in `tests/test_spatial_support.py`. From the frontend directory run `./node_modules/.bin/vitest.cmd run src/spatial.test.ts src/heatmap.test.ts src/device-scope.test.ts`. Run `node frontend/spatial-check.mjs` from the root. The Edge check substitutes one test registration in an in-memory test bundle and intercepts every request. No runtime registration override or fixture is shipped. It verifies device and source-grid canvases, replay, changed artwork, catalog callouts, coincident players, gaps, paging, keyboard access, tracking and six theme/viewport combinations.

The browser fixture also tests approximate opt-in, comparison, accessible uncertainty, paging, invalid bounds, image failure and reset on reload. The optional `node frontend/overlay-check.mjs` checks the public catalog and ten image pins without GRID input. It used 13 requests in Edge.

Use `npm.cmd --prefix frontend run build`, `-B -m scripts.validate` and `-B -m scripts.overlay_checkpoint` with the approved SDK for Python. S3 extends the S2 inventory with the subsequent local maintenance. Creation checks the build, allowlist and private values. Verification checks the sidecar, file inventory, workspace and independent restore. Keep all earlier archives and release holds. No new historical decoding, hosted application verification or release clearance.
