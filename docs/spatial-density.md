# Historical map coverage and density

15 December 2026 · Local Phase 5 maintenance · VERIFY-033 remains open

## Using the view

In Match Center → Match Replay, Tactical Map, Team Intelligence, Player Intelligence or Opponent Intelligence, use the authorized device selection. Open **Heatmap and round evidence** where collapsed. **Gaussian density (KDE)** is the default. Choose **Show Approximate Overlay** for a compatible tactical map. Switching it off restores source XY. Approximate placement is optional, local to the view and independent of consent. It cannot qualify a floor, route, region, distance or predictive feature. A separate catalog reference carries no player positions.

Choose **Compare with** and adjust the second participant or team. Both panels share a peak, tone curve, opacity and camera controls. On the same confirmed map and version they also share framing, bandwidth and overlay choice. Each sample retains its own denominator. Different maps or versions have independent spatial frames. Do not subtract their locations.

Focus a density canvas to zoom with the wheel or + and −. Drag or use arrows to pan. Home resets the view. Fullscreen retains the legend, reference status and exit control. Replay has its own fullscreen control. Zoom in with Overview selected to drag or use the focused map's arrow keys. On the replay region the original playback shortcuts still apply.

Use **Raw grid**, **Evidence markers** and the start and plant controls to investigate individual cells. A click or hover reads the source cell, including its original share and evidence type. Smoothed pixels outside a cell have no observation link. **Full XY extent** includes distant observations in the raw view. A replay position outside the image stays in the evidence table. **Auto appearance** restores automatic display settings.

## Coverage

The [S3 baseline](spatial-compatibility.md) has 48 archived screens and 38 eligible references. The additional screen used 63 selected series, 65,936,132 compressed bytes, for 123 previously untested pairs without a recorded layout break. All 123 yielded round starts and plants. Of these, 107 favored the reviewed orientation. All 171 screened pairs favored the catalog unit factor and had no out-of-image start or plant observations. Other player observations and the corners of occupied cells can still cross the image boundary.

| Map | Indexed | Approximate | Blocked by layout | Other orientation conflicts |
|---|---:|---:|---:|---:|
| Abyss | 13 | 6 | 7 | 0 |
| Ascent | 18 | 18 | 0 | 0 |
| Bind | 17 | 17 | 0 | 0 |
| Breeze | 11 | 11 | 0 | 0 |
| Corrode | 9 | 0 | 9 | 0 |
| Fracture | 14 | 14 | 0 | 0 |
| Haven | 30 | 30 | 0 | 0 |
| Icebox | 10 | 10 | 0 | 0 |
| Lotus | 26 | 11 | 15 | 0 |
| Pearl | 24 | 0 | 12 | 12 |
| Split | 26 | 26 | 0 | 0 |
| Summit | 2 | 2 | 0 | 0 |
| Sunset | 10 | 0 | 0 | 10 |
| **Total** | **210** | **145** | **43** | **22** |

**Verified Overlay remains at zero.** The original independent controls and holdouts, floor, units, residual tolerances, source revision, patch, artwork permission, geometry, image digest and full-extent checks still apply. No registration was added. Normalized historical cells cannot be transformed a second time. The [display catalog](../frontend/src/overlay-catalog.json) lists eligible patches and conflicting screens. Each view also checks source, observed patch, asset identity, build, geometry and image digest. A missing or failed check leaves the player view in Raw XY. The reviewed build is 13.11.00.6022148. Images remain external and subject to the existing request, size, origin and attribution rules.

The layout veto covers changes to Abyss and Pearl in [11.08](https://playvalorant.com/en-us/news/game-updates/valorant-patch-notes-11-08/), Lotus in [12.05](https://playvalorant.com/en-us/news/game-updates/valorant-patch-notes-12-05/) and Corrode in [13.08](https://playvalorant.com/en-us/news/game-updates/valorant-patch-notes-13-08/). The [12.00 Breeze break](https://playvalorant.com/en-us/news/game-updates/valorant-patch-notes-12-00/) precedes its indexed samples. Four of the 43 blocked pairs already had screens. The other 39 were assessed against the change list without new event downloads. Additional event samples alone cannot supply authorized matching historical art. Absence of a recorded change leaves historical equivalence uncertain.

All 12 screened Pearl and ten Sunset patches favor another orientation by the median round-start discrepancy. As a separate diagnostic, the median distance from observed plant locations to the closest catalog site label favored the documented axes on 11 of those Pearl patches and six Sunset patches. The two tests disagree and site labels have unknown errors. Corrode 11.00 also has a start conflict, counted under layout only. No axis was fitted or flipped. Summit retains the large start discrepancy described in S3.

## Display rules

* Approximate density uses the signed, unbounded affine transform only to locate cell corners and intersect the image. Partially visible cells keep their true centers. The canvas clips the raw rectangles, markers and field. Fully outside cells contribute no pixels. Their array indices, weights, totals and links remain intact. Incomplete grids and incomplete selected marker layers fail closed.
* As a display limit, allow no wholly outside entries below five cells, one for five through nine and up to a tenth thereafter, rounded down. The omitted mass must also stay within the larger of one average cell or 10% of the displayed weight. Check visible context points separately against the count limit. Conflicting comparable panels fall back together.
* Native and device replay use the existing full-round distinct XY set. Nested extrema bound the number of outside locations to at most the smaller of eight and one tenth of distinct locations, rounded down. Corner outliers can count twice. The older diagnostic uses the labeled page extent. A partial modern page cannot establish a full-round exception. Camera fitting never grants an overlay.
* The bounded 512 × 512 Gaussian raster uses the original binned shares, with a three-standard-deviation cutoff tapered to zero at the edge. Automatic bandwidth depends on projected cell width and effective occupied-cell count, computed from squared weights across displayed panels. Sparse samples receive wider kernels. The automatic curve uses a shared logarithmic transform with stronger compression for denser samples. Color and alpha vary continuously, with zero opacity at zero contribution. Legend ticks account for the nonlinear transform. Manual radius, scale and opacity remain available. The weighted peak is a display intensity. It gives no additional sampled time or confidence, and smoothing can cross walls and unsupported areas.
* The [analytical rules](heatmap-evidence.md), observed XY, sample windows, evidence limits, event indexes, life-state uncertainty, comparison filters, access checks and cache expiry are unchanged.

## Reproduction

Use the checked PyCharm SDK from the repository root. Keep the private D: cache and the original S3 archive separate. The new screen selects by remaining pair coverage, then compressed bytes and series ID. It reuses the pinned roster, valid session, round-boundary checks, streaming decoder and start/plant calculations. It stores only the additional screen inputs in the private processed cache. The first run used batches of at most 12 series. The repeatable command uses four per batch within the same 120 CPU second, 300 elapsed second, 96 MiB write and 24 MiB transfer ceilings. No model execution or ability supplement acquisition.

~~~powershell
$py = 'D:\envs\env\Scripts\python.exe'
& $py -B -m benchmarks.overlay_screen
& $py -B -m pytest -q tests/test_spatial_support.py tests/test_replay.py tests/test_tracks.py tests/test_profiles.py tests/test_scope_integration.py tests/test_device.py
npm.cmd --prefix frontend test
npm.cmd --prefix frontend run build
node frontend/spatial-check.mjs
node frontend/overlay-check.mjs
npm.cmd --prefix frontend run e2e -- tracks.spec.ts -g "synthetic calibrated density"
& $py -B -m benchmarks.scope_browser
& $py -B -m scripts.validate
~~~

The combined check reuses 63 additional and 50 archived partitions and verifies the new diagnostic digest and the reviewed decisions. GRID acquisition defaults off. Use `--plan` for a manifest-only plan and `--acquire` only for authorized missing original inputs. Public catalog metadata can refresh. The public Edge check verified ten image and geometry pins in 13 requests. The isolated browser fixture checks twelve theme and width combinations, strict and approximate placement, clipping, optional diagnostics, continuous alpha, shared scales, zoom, pan, fullscreen, hash rejection and paged replay. The local integration check uses a temporary judge, three cached series and the real application. Earlier checkpoints remain tied to their original trees. No hosted check, release approval, push, deployment or phase change.
