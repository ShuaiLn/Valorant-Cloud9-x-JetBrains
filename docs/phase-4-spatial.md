# Catalog coordinates and native state

December 13, 2026 · 4A and 4J · [build and evidence](phase-4-native.json) · [selection](phase-4-feasibility.md)

## Use

Choose a series and map under Data Center → Telemetry quality → Inspect map and observations. A local historical analysis uses the existing Advanced Analysis action and private worker. Select a round to change the native page. Choose an event and expand a participant to see values, field times, source IDs and signed offsets. Previous and next are feed neighbors. Unknown values remain unknown. Round summaries have no native participant records. A version conflict or unavailable source preserves the existing tables.

The catalog view has buttons and keyboard zoom and pan, toggles, numbered callouts and a text equivalent. Zoom and pan never transform historical data. The view shows local reference points only. It has no asserted floor or walkable geometry. No image file is deployed.

## 4A method

Selected Lotus with five inspected instances, 107 rounds and 1,146 recent five-player anchors, the largest inspected volume. Maintain other maps and historical statistics. Basis keys distinguish provider, map UUID, version, patch and plane. Use the existing Valorant-API quota and daily cache for public metadata. Atlas version 13.11.00.6022148 has +Y horizontal and −X vertical. Signed per-axis scales are 0.000072 and −0.000072. Normalized origin (0.454789, 0.917752). These are provider catalog units. The sample's historical Lotus instance on 11.00 does not have that patch. Deny overlay on any mismatch or unverified basis.

Fifteen numeric control candidates, maximum-area noncollinear triangle, thirteen held-out callouts. Compare against the provider scale and origin with a preset 0.000001 normalized round-trip ceiling. Maximum normalized residual 1.67e−16, inverse error 2.45e−12 catalog units. This tests arithmetic. For a separate visual check, inspect the official 1,024-square display icon linked by the catalog before projecting withheld A, B and C Site callouts. All three lay within the independently read extents at one-pixel tolerance. Zero pixels outside the boxes is a coarse alignment check only. It does not establish exact boundaries. See benchmarks/landmarks.py for the pinned checksum and bounds. The 31,156-byte reference was inspected privately under the provider quota. Keep only the digest and measurements after its daily inspection window. Do not redistribute it.

No independent world-to-GRID transform, floor, elevation, navigation polygons, site boundaries, barriers, choke points, edges, mechanics or timing rules established. Keep 7J blocked per map until version-specific grant, paired anchors, inverse checks, ground truth and rules are independently established. Do not snap historical observations to hypothetical paths. No later phase started.

## 4J method

The optional native-1 component runs in the existing shared event pass. It retains nanosecond integer ticks for clocks with up to nine decimal places, original clock, resolution, feed session, event, sequence, ordinal, paused flag and round clock evidence. Elapsed time needs an active boundary. Remaining time and alignment error are unknown without support. Presentation order is separate from feed application. Stop carry on input breaks, clock reversal, pause or gaps over three seconds. Full replacement, patch, null, explicit removal, missing participant, duplicate and contradiction have distinct paths. The lane life number is local to a continuously observed segment. No inferred survival across unknown life. An inventory update does not establish use.

On the first selected cached Lotus series, 23 rounds contained 2,137 in-round events, 115 full records and 2,022 partial records. All 2,137 events had ten distinct participants. Three clock reversals and 326 gaps over three seconds. 1,236 verified, 624 bounded, 274 unknown and three conflicting event order labels. The verifier checks ten lanes at the start, middle and end of every round and prohibits later samples. First extraction 1.0422 s elapsed, 1.0156 CPU s, 142,348,288 bytes sampled RSS and 799,158 bytes compressed series index. Local interruption at line 75 reproduced the ordered partition and legacy counts. Limits include true position freshness, omitted status semantics and switches. No source completeness claim.

GET /api/v1/maps/{mapId}/calibration checks the owned scope, team, module, match and optional patch/source. GET /api/v1/matches/{matchId}/observations also requires the correct map, optionally round and event. HMAC cursors bind owner, query, order and snapshot for ten minutes. Pages have a 100-event maximum and 512 KiB ceiling. Event detail includes adjacent observations and allows a player projection. No migration. Invalid cursors, cross-account access, unsupported projections and false patch matches fail closed.

## O1 evidence

One protected build dpl_9puniWhw4tMj7HavaXqE8TTSuz2Z, 51 inputs, 400,788 bytes, source ZIP 127,795, estimated function 38,675,118. Same approved 4I VCT cohort. Four API requests per route and target. No cold-start or p95 inference.

| Route and environment | Min / median / max ms | Mean process CPU ms | Max sampled RSS bytes | Decoded bytes |
|---|---:|---:|---:|---:|
| Map local | 10.10 / 10.17 / 10.30 | 7.812 | 87,068,672 | 508 |
| Map Preview | 378.25 / 426.38 / 479.97 | 12.813 | 83,996,672 | 520 |
| Round page local | 9.66 / 9.66 / 10.04 | 11.719 | 87,117,824 | 1,443 |
| Round page Preview | 371.49 / 392.39 / 480.15 | 13.289 | 84,000,768 | 1,443 |

SQL database 12,744,371 bytes unchanged locally. Preview 14,030,515 → 14,046,899. Compare protected route roles, wrong patch, wrong scope, two pages, changed query denial and the common map and round digests. Browser first pair 72 / 533 ms, heap samples 30,708,529 / 7,608,555 bytes, two polls per capture. Local browser requested the optional public reference and received 24 points on its selected map. Protected Preview safely withheld them. Keyboard, two widths, all modes and scope changes passed. These measurements verify actual permitted reads and fallbacks. No hosted GRID observations, calibrated player overlays, account capacity, final judge experience or full replay pass. Preserve 4I budgets and expiry.

Run python -B -m scripts.verify_native on the matching archive with the private evidence store. Use tests/test_observations.py and frontend/e2e/observations.spec.ts. Retest on relevant changes. Keep private material separate from the source ZIP. Prior protected 4I build is the rollback point.
