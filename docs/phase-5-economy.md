# 5A · Private judge access and round economy

The [organizer confirmation recorded by the owner](phase-5-authorization.json) clears private judge downloads and project-only local predictive training. It supersedes earlier permission holds for those purposes. The [updated feasibility assessment](phase-4-feasibility.md) retains the original sample limits. The [immutable review matrix](revision-5-trace.csv) joins the [live package ledger](phase-4.json) by WP identifier. The [approved changes](phase-5-contracts.json) are checked in both directions against the locked plan. Phase 4 evidence hashes resolve to the original files or the six byte-preserved snapshots.

## Access and use

Administrators issue a dedicated judge or participant code. Confirm eligibility before private delivery. Existing unscoped and default codes retain visitor privileges. Scope is fixed at issuance, independent of labels. Revoke a code to stop further grants. Each workspace lease lasts at most five minutes, bounded by code and session expiry. A previously downloaded file cannot be remotely recalled. Delete the cache and any permitted local copies on termination. The worker checks the pinned revision, scope and time on use. GRID_DISABLED=1 disables new grants and local use. Stop by February 3, 2027 at 23:00 UTC or earlier termination. No source data or model may be redistributed, processed externally, retained beyond the grant or used commercially.

In Match Center → Match Replay open the device workspace, accept the scope and load the original directory. Choose a series, then **Load on this device**. Select a map, open **Round economy and purchasing history**, choose a team or player and inspect a round. Select Start, Freeze end, Result or an item event to load the replay at its supporting index. Tactical analysis and kill and death evidence remain available in the same workspace. The selected device series is independent of the server summary selection.

The worker extracts direct fields on the existing streamed pass. Economy version 1 keys each boundary by series, map, round and event. Start, freeze end and result are separate. Missing values and duplicate boundaries suppress dependent totals. Only five identified participants can supply a team total. The signed credit difference is freeze-end balance minus the opening balance. Transactions, explicit recorded prices, balances and inventory have separate evidence. A matching item name cannot establish retained identity. The tested file contains 127 pickups and 53 drops, with no exhaustive purchase stream or independently matched historical price catalog. Neither spending nor a verified save can be recovered from those counts. An older index is rebuilt from its verified encrypted source when present.

## Targeted verification

[Capture hashes and builds](phase-5-economy.json) · Edge 159.0.4402.55 · single series · six source requests on each target including one event file. A clean visitor was denied before source access. A temporary judge opened the full 5,389-event series, reviewed ten lanes, tactical evidence and all three map ledgers, changed team and player, followed a source boundary, reused the encrypted cache and deleted it. Zero observed request policy violations. The original 4G full playback test was not repeated. An independent Python stream matched 1,830 event and participant keys with credit, loadout and armor fields across 61 rounds. The observed movement count matched. Two focused unit tests also exercised incomplete totals, explicit zero, ambiguous boundaries, pickups, transfers and partial purchases.

| Measurement | Local | Protected Preview |
|---|---:|---:|
| First load through ten displayed lanes, ms | 11,226 | 9,187 |
| Three worker map reads, ms | 30, 19, 22 | 27, 19, 20 |
| Peak ledger response, bytes | 113,476 | 113,476 |
| Direct bodies / encrypted storage, bytes | 7,673,702 / 9,835,182 | 7,673,702 / 9,835,182 |
| Median access check, three probes, ms | 6.528 | 152.908 |
| Maximum API RSS, bytes | 87,400,448 | 85,172,224 |
| Browser and automation process tree CPU, seconds | 37.469 | 33.125 |
| Summed browser tree RSS, bytes | 1,095,643,136 | 1,072,005,120 |

The tree includes Edge, automation and shared memory. It does not represent a function's RSS. Preview process CPU was 2.855–3.504 ms per isolated grant check. No platform Active CPU claim. The access body was 289 bytes. Revocation returned 401 in both environments. Unauthenticated Preview returned 302 before the application. The first local browser check stopped at an appearance selector. The retest targeted the actual brand selector, checked keyboard focus and horizontal containment at 360 and 1366 px in Light, Dark and System. A Windows module naming collision was resolved before build. The 67-file allowlist passed private artifact checks. No migration or new host. No final O2 claim.

## Reproduction and fallback

On the matching restored tree with the checked SDK run `python -B -m scripts.validate`, `python -B -m scripts.verify_economy` and `python -B -m scripts.recovery`. Focused checks use `python -B -m pytest -q tests/test_grid_access.py tests/test_device.py tests/test_access.py::test_admin` and `npm.cmd --prefix frontend test -- economy.test.ts`. The browser and API probes are separate commands, `benchmarks.phase5` with local or preview and `benchmarks.grid_grants` with api or protected. Run only for relevant changes. The browser harness starts and stops its local services. Both harnesses retire temporary codes. Keep the Preview alias protected. Preserve verified historical work and private sidecars. If device processing fails, retain only authorized summaries. Never restore unrestricted device grants when reverting a view.
