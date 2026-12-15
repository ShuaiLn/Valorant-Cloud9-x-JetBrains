# GRID integration and heatmap verification

14 December 2026 · HANDOFF-5G-001-S2 · Parent HANDOFF-5G-001-S1

The supplement connects the existing Phase 4 and 5 browser workflows to Team Explorer. Historical Completion remains 43 of 78. The approved plan, matrix, review evidence, prior archives and database schema are unchanged. No Git push, deployment, paid service, predictive work, generation or later phase was performed.

## Using the shared sample

1. Sign in with an authorized code. Open **Team Explorer**, review the GRID Starter terms, confirm eligibility and load the private directory. Visitor codes have no device grant. Withdrawing consent closes the worker and drops the in-memory sample. Use **Delete device cache** to erase that code's encrypted storage.
2. Choose the team and optional opponent. Inspect a dated roster, select an exact map or include specific series in each team's list. Alternatively use Latest Actual or Latest Complete and a count. Apply the selection once. Team Explorer retains the original feature presets, independent module samples, intersection mode and bounded search. Starting side filters eligible maps. The heatmap side control filters individual rounds.
3. Open **Match Replay** or **Tactical Map**. The focused series loads automatically. Use the selected-series, map and round controls to change focus. Replay, event, death, position, player, opponent, economy and composition views share the applicable scope. The evidence controls open the recorded round and event. Existing independent scouting filters can further narrow the sample. Overview lists the selected historical results. VOD and server calculations continue to use eligible server projections. Unavailable future views expose no new actions.
4. **Data Center** reports the GRID stream separately from server coverage. Exact field counts have player-event denominators, with missing entries, event categories, map and patch evidence, gaps, conflicts and feature eligibility. Zero events cannot prove exhaustive observation. Permission restrictions, pending consent, unverified links, missing fields, partial coverage, unavailable capabilities and unprocessed series have distinct states.
5. **Analysis Manager** can process the selected series, cancel and resume. Processing completion counts indexed inputs across batches. A separate count shows histories still in memory. Resuming skips completed inputs even after eviction. Inspect actual field coverage separately. The existing authenticated job queue, recovery, notifications, retry and transactional server budgets remain in place. The VCT Reference workload is under Diagnostics. There is no second quick-selection form.

## Identity, access and resource limits

The device joins the pinned series, valid games and active rosters by provider keys. A pinned native identity takes priority. For external candidates the device applies the existing fusion requirements for a unique timestamp, ordered maps, both team identities and at least four distinct matching roster names per team. This comparison runs on the device. VCT roster evidence comes from an eligible projection or the matching local, read-only reference snapshot. The latter supplied 12 of 12 sampled rosters. A round-only hosted projection cannot establish roster identity. Missing or ambiguous links remain separate. The user can select the authorized GRID history directly in Team Explorer. The application sends no private series, filters, player identifiers, positions or analysis payloads to the backend. A mixed selection sends only the eligible public team and generic sample settings. Private source-specific filters cannot be submitted with a mixed server request.

The existing consent, revision, integrity, audience, five-minute access window and earliest license cutoff still apply. The original direct source remains authoritative. The worker pages the directory and derives coverage, spatial observations, economy, death and scouting evidence during the same normalized pass. Existing S1 encrypted rounds can supply missing projections. Repeated evidence pages reuse the last compatible calculation. The cache admits one full encrypted replay per origin and code for at most 24 hours under the 96 MiB cap. Compact histories cover up to ten series in memory. A separate 32 MiB ceiling bounds compressed position histories. The existing 18-request and 32 MiB transfer caps remain in effect. Analytical replies are limited to 512 KiB. The worker limits loaded position entries and caches scoped calculation results. Changing between indexed series for heatmaps does not replace the encrypted replay. Reopening an evicted full replay or economy ledger may require its pinned source again. A cancelled partial decode can reuse verified compressed bytes. Private evidence stays outside the repository.

## Spatial evidence and sampling

The live device, local movement and local action grids floor original XY coordinates to half-open 200-unit cells, including negative coordinates. The original one-second, 500-unit Profile is retained only for the frozen evidence tests and before-and-after benchmark. No live worker instantiates it. Density is an independent share of time or recorded samples per group. Comparison panels use the same extent and legend. Smoothing is a radial fade confined to each supported cell. It assigns no mass to unobserved neighbors. The raw table, ordered evidence and precise source links remain available. The chart displays up to 4,096 highest-density cells with the full paged table retained.

The cached raw scan covered 270 player-map rows on 27 Haven maps. Two players on the same Haven 13.04 map reproduce the reported **53 seconds from 1,215.328 seconds**. The reported duration alone cannot identify which player was tested. The original live windows had 1,016 events per player, all with XY. Median interval was 295 ms and the 95th percentile was 5,209 ms. Only 28 of those events per player explicitly reported alive as true. Most records were deltas. After bounded state recovery, 155 or 156 additional events had recent positive evidence, 60 or 62 had negative evidence, and 771 or 772 had unknown living state. One coincident conflict per player was excluded. A fresh field stamp cannot prove that source coordinates were updated by the game. Missing observations cannot establish inactivity.

| Window | Contributing player samples for the two cases | Estimated seconds | Occupied cells at 200 units |
|---|---:|---:|---:|
| Original 1 s at 500 units | 53 / 53 | 53 / 53 | 28 / 26 at original resolution |
| 1 s with conflict exclusion | 53 / 53 | 52.522 / 52.388 | 31 / 35 |
| **500 ms default** | **74 / 74** | **37.000 / 36.888** | **30 / 35** |
| 250 ms | 105 / 104 | 26.25 / 26.00 | 32 / 35 |
| 100 ms | 132 / 131 | 13.20 / 13.10 | 33 / 35 |

The default retains more distinct source samples while bounding the credited interval to half a second. It gives roughly 3% estimated exposure in these cases. A smaller window does not create additional observed time. For each player and round the worker picks the nearest qualifying observation to the midpoint, clips at recorded death and phase boundaries, skips conflicts and leaves unsupported windows empty. The exact-alive layer excludes bounded readings. The all-state observation layer retains valid reported XY regardless of life evidence and assigns no exposure. The two cases retain 145 and 144 distinct qualifying observations before binning. Continuous time alive remains unknown.

The two-map comparison covered 20 player-map rows. The four windows contributed 1,083, 1,520, 2,031 and 2,355 samples respectively. The two shared decoder runs took about 2.64 and 2.50 s. In those runs baseline profile accumulation took 13.91 and 10.26 ms and track extraction took 6.62 and 7.32 ms. These partial stages do different work. They do not establish an end-to-end speedup.

## Map compatibility

The current [Valorant-API map reference](https://valorant-api.com/) is optional. The browser resolves the matching UUID and catalog metadata, validates signed axes, offsets, bounds and nondegenerate controls and keeps unmatched artwork separate. Public catalog or media failures preserve the raw display. No artwork is packaged. The catalog reference itself is current and cannot establish historical geometry or asset redistribution rights.

The existing affine implementation on the cached Haven 13.11.00.6022148 catalog used 11 controls and 10 holdouts. Its arithmetic residual was 2.48 × 10⁻¹⁶ normalized units and inverse residual was 3.97 × 10⁻¹² catalog units. The catalog convention is +Y right and −X down. The [S1 independent spatial screen](phase-5-supplement.md) checked axis order, signs, scale and offsets using spawn and planter observations across 48 map-patch combinations. None met the version, paired-landmark, units and floor requirements. True alignment accuracy remains unknown. The confirmed overlay path passed controlled fixtures only. **No historical tactical overlay is certified.** Raw XY remains the applicable historical view. No routes, wall traversal, verified floor occupancy, effects or causal conclusions follow from these cells.

## Verification

The approved SDK passed 13 targeted Python tests. Six Vitest files passed 31 tests. Regression checks cover unequal team samples and resuming a 12-series queue after compact history eviction. TypeScript, Vite, Ruff, artifact exclusions and the 78-package and legacy validators passed. The Python run emitted two dependency deprecation warnings. Vite emitted existing Lucide directive warnings. The private package check covered 80 allowed source files and five built files.

Both browser runs used an ephemeral judge code, then retired it. The local run used the local service. The protected run loaded the compiled local static files in Edge with the designated protected Preview API. No new hosted backend or frontend was deployed. The unauthenticated Preview returned 302. Vercel project discovery failed and the initial live GitHub transport timed out. Test interception supplied the authorized private cached manifest and original pinned inputs at their expected source URLs. The worker verified the license and blob hashes. This exercises real historical data and browser processing without establishing fresh network availability. Optional art delivery was intermittent. An earlier cold-start fallback received HTTP 422 from the older Preview API. Reusing the teams route for preset discovery resolved it. The final checks count unexpected API failures as errors.

| Edge 159.0.4402.55 | Local | Local bundle with protected API |
|---|---:|---:|
| First ten replay lanes, ms | 2,995 | 2,914 |
| Navigation to first density canvas, ms | 143 | 141 |
| Sampled main-page heap, bytes | 51,097,256 | 18,192,301 |
| First encrypted index and directory, bytes | 8,757,896 | 8,757,896 |
| Largest measured worker reply, bytes | 231,116 | 231,116 |
| Event files read across three series | 3 | 3 |
| Historical player samples / cells | 144 / 35 | 144 / 35 |
| Appearance and width checks / minimum measured contrast | 6 / 14.96 | 6 / 14.96 |
| Page errors / request-policy violations | 0 / 0 | 0 / 0 |

The checks used 360 and 1,366 pixels in Light, Dark and System appearance. They exercised keyboard focus, page width, exact selection, replay lanes, map and round persistence, Data Center, diagnostics, smoothing, zoom and pan, a linked event, scouting, renewed consent, encrypted reuse, cancellation during processing, retry, two compatible selected series, comparative density, switching without a fourth event read and deletion. Heap values are individual page samples. They exclude worker peaks and provider CPU. The [S1 measurements](phase-5-supplement.md) on another series recorded 9,892,375 encrypted bytes and 9,151 / 8,639 ms to replay. The different inputs, transport and build prevent a valid paired latency or memory claim.

## Recovery and reproduction

Use the project SDK at D:/envs/env/Scripts/python.exe. Run `-B -m scripts.validate` and `-B -m scripts.scope_checkpoint`. Add `--evidence` while authorized private captures are available. The checker verifies the parent, sidecars, inventory, source hashes, exact current files and a fresh temporary extraction. The source-only private checkpoint is D:/ValorantIntelligenceData/checkpoints/HANDOFF-5G-001-S2.zip. Keep its adjacent SHA-256 file. Restore into a new private directory with the protected parent archive accessible. Never restore expired derivatives. The [manifest](phase-5-integration.json) records the S2 trace, input digest and private capture digests. It serves as the supplement to the immutable plan.

For authorized targeted reproduction, use `-B -m benchmarks.scope_sampling` on the same offline inventory, then `node frontend/scope-sampling.mjs`. Preserve captured files before fresh measurements. Run the six frontend tests for device scope, supplement, evidence, scouting, economy and activity and `npm.cmd --prefix frontend run build`. The local PostgreSQL cluster must be available. The browser checks are `-B -m benchmarks.scope_browser` and, only on the approved protected target, `-B -m benchmarks.scope_browser preview`. Tests use the cached pinned blobs under D: and the existing explicit Preview loader. Keep current health separate from historical completion. The previous release holds remain in force. Stop at this supplement.
