# Phase 3 verification

Use the SDK, isolated PostgreSQL database, cache paths and Playwright setup in [README](../README.md). Run scripts.validate, scripts.verify_phase2 and scripts.phase3_checkpoint with that interpreter. The last check audits the supplement, Phase 3 archives, current source inventory and Preview allowlist. Run the older scripts.provider_checkpoint comparison only against its own restored tree. Verify the adjacent SHA-256 file and extract into an empty folder. Restore secrets, the single-use reservation, database and licensed caches separately. Do not regenerate archived benchmarks.

## 3A · Application shell

From the project root run npm.cmd --prefix frontend test, npm.cmd --prefix frontend run build and npm.cmd --prefix frontend run e2e sequentially. Use the visitor code privately. Tab to the workspace links or expand Navigation on smaller screens. Escape closes the menu. Analysis Manager contains saved jobs, the original submission controls and reference rounds. Match Center opens permitted historical evidence. Focus a state value to inspect timing. Other destinations identify pending work. Administrator Settings requires the separate existing session.

Edge on /#data and /#analysis at 1366 and 360 px in both themes preserved the route and selection, returned to login on session expiry and showed no horizontal page overflow. The keyboard journey opened service status, switched routes and changed appearance without losing focus. The regression suite checks login contrast, dialog focus, D: history, replay, worker continuation and session isolation. Only appearance is saved in localStorage. Cito metadata showed one Sensitive record for Production and Preview with no branch override and no Development target. Vercel deployment protection covers Preview. No environment values were decrypted.

## 3B · Team Explorer

Open /#explorer. Search by team or provider, inspect a dated roster, then choose a series or map if needed. Use Apply selection to freeze changes. Expand Search continues a partial scan in a child scope. A different scope leaves previous jobs unchanged. The context shows the first preset and the full identifier and applied filters expand below it. The editor stays in memory during navigation. Teams come from separate provider namespaces. Do not assume an older record is current.

Region matches an explicit event token. Season is the UTC year. Side selects maps by starting side. Player, composition and role select participating maps. Roles use the current agent catalog. Equipment requires an observed inventory entry, ability requires a cast. These filters select maps, not a player's individual rounds. Missing fields cannot establish a match. Cito and GRID series-level rows cannot qualify for a map-specific statistic without matching evidence. The hosted reference snapshot lacks rosters. Starter stays on D:.

Run pytest on tests/test_phase3_selection.py, tests/test_scopes.py and tests/test_advanced.py, then Playwright on explorer.spec.ts and shell.spec.ts. LOUD and Team Vitality returned 3/5 and 5/5 in both themes at 1366 and 360 px. Reversed dates left the prior selection intact. The keyboard continuation test exposed the button using a controlled availability flag and called the actual continuation endpoint. Backend tests exercise cursor bounds, cancellation, filtering and job isolation independently.

## 3C · Comparison

On Overview use Compare latest five for the eligible VCT Reference example, or apply your own Team Explorer sample. Use the sample preset selector when several modules are active. GET /api/v1/analysis/{scope}/overview accepts a module from that frozen request. Open Team Intelligence to switch the comparison to a radar with the same table. Use the underlying source links for each date. Round and map percentages sum eligible wins and totals. The series rate requires an unfiltered complete result. Direct meetings use unique source IDs from the union. Players use known kill and death counts. Missing denominators remain explicit. The loadout indicator uses five observed loadouts at the end of freeze time. No buy recommendation or cost reconstruction is involved.

The [VCT dataset](https://vct-reference.com/dataset) supplies winning side observations. The existing 12-series projection includes no player or economy blocks. Local Starter observations include map scores, players and freeze-time economy. Side for regulation rounds follows the starting side and regulation switch. Unverified overtime sides are omitted from side denominators. Current series use the last checked provider revision. A changed or conflicting result cannot contribute a win.

Run pytest on tests/test_phase3_dashboard.py and Playwright on dashboard.spec.ts. Real Cloud9 and VCT samples, unequal denominators, zero deaths, conflicts, evidence links and two direct meetings passed. Edge rendered the example in 7,062 ms including sign-in. Dark and Light on /#overview and /#team retained table text at 1366 and 360 px. The rendered radar changed on Light and matched the original image after returning to Dark.

## 3D · Data Center and Analysis Manager

Review field coverage, exclusions and resource readings on /#data. Processing is tracked independently from snapshot coverage. Open /#analysis and choose Run Advanced Analysis to submit the displayed scope. Quick analysis resolves a separate selection. Cancel job retains completed steps. Retry unfinished work uses the original snapshot. Restore job selection reopens that snapshot. Budget pauses stop periodic polling. Use Check progress or return focus to obtain the next revision. The existing administrator page owns private usage and limits.

Cito is on demand. Scheduled refresh can use GRID but skips Cito. Before a network attempt the existing private data source table reserves monthly slots under lock. Application ceilings of 350 local and 31 Preview attempts per UTC month leave headroom within the 500 allowance. They cannot account for unrelated activity, different billing periods or provider credit weights. Avoid deep history. Concurrent administrator checks share one 24-hour guard. A repeated test reports cached health. No credentials or provider response bodies enter those counters.

Run pytest on test_phase3_quota, test_providers, test_advanced, test_resource_budget and test_updates in tests. Run Playwright on activity.spec.ts and manager.spec.ts. The VCT sample produces six distinct saved steps with a visible shortfall. Data Center and Analysis Manager use the same scope. Edge at 360 and 1366 px covers both themes, real partial results and controlled pause, cancellation and retry state changes over saved evidence. Transaction tests exercise actual cancellation, failures, leases, retries and budget controls separately.

## 3E · Independent video

Open VOD & Highlights from a selected scope or open /#vod directly. The player starts with a selected match or offers the public 2024 Seoul final. The [official broadcast](https://www.youtube.com/watch?v=paXOFTp3Hx0) and five separate map uploads are editorial references. The [VCT dataset](https://vct-reference.com/dataset) supplies public match context. Changing videos resets the playhead. Changing appearance keeps the same player. Highlights are per match, remain available across routes and clear on reload or sign-out. A submitted HTTPS watch link must pass the same checks as a search candidate.

Only a requested video page or video preset triggers lookup. The local server can load the existing private video configuration through `& $py -m scripts.phase3_local` in place of main.py. The standard launcher and Preview support known public links without a discovery credential. Public fixture verification uses channel, both teams, event, UTC publication date, map number where present and public status. This conservative rule may omit legitimate delayed publications or regional broadcasts. Unresolved private identities stay local. Caches keep limited results for up to a day per process. A PostgreSQL counter caps uncached lookups at 40 per UTC day per database. One lookup can involve search, batch details and a bounded retry. This counter does not measure the provider's actual unit balance.

Video, embedding and timestamp availability are independent. Only explicit, ordered, in-duration publisher chapters associated with the map enable event controls. Never derive a VOD position from a match clock. Use the [YouTube IFrame API](https://developers.google.com/youtube/iframe_api_reference) and direct timestamp links. When an embed fails, the original publisher link and Return to analytics remain usable. Follow the [developer policies](https://developers.google.com/youtube/terms/developer-policies). No video files, OCR, frame processing or provider secrets belong in evidence.

Run the normal suite in an isolated PowerShell session after the setup in README. Run the local server tests and browser suite one at a time.

```powershell
& $py -m ruff check .
& $py -m pytest -q
npm.cmd --prefix frontend test
npm.cmd --prefix frontend run build
& $py -m scripts.startup
npm.cmd --prefix frontend run e2e
& $py -m scripts.validate
& $py -m scripts.phase3_checkpoint
```

The default video test simulates player unavailability and separately supplies a controlled chapter to check the seek argument and link. To verify live playback without a metadata call, in a separate session set MATCH_LIVE_VIDEO to player and MATCH_VIDEO_MAP to 1, then run `npm.cmd --prefix frontend run e2e -- video.spec.ts --grep "independent playback"`. The player must advance past five seconds, seek back, and advance again. Set MATCH_VIDEO_SEEK to 60 to diagnose long seeks. These offsets test transport only. MATCH_LIVE_VIDEO set to 1 uses the private local launcher and can spend metadata quota. Keep normal regression offline from the player.

## Protected Preview and recovery

Use only the designated protected [Preview](https://match-room-0d-vswghpcn-ning17.vercel.app). Follow [the protected harness guide](preview.md). The opt-in `& $py -m benchmarks.phase3` checks protection, role boundaries, the resource reserve, release inventory, public playlist, cache and sync status and the two-team evidence fingerprint. Omit the Cito flag on ordinary runs. The administrator probe was already verified and consumes allowance when uncached. The visitor denial check does not call the provider. The optional `& $py -m benchmarks.hosted browser` submits real Preview jobs, closes the pages and verifies recovery, comparison, notifications and player links. Its automation header stays on the designated origin and external player traffic is blocked in that run. Use the local player check for live media.

Read [the report](phase-3-report.md) and [aggregate captures and hashes](phase-3.json) before repeating external work. Use the adjacent SHA-256 file for the source archive in D:/ValorantIntelligenceData/checkpoints. The final verifier checks three private aggregate recordings, the release source fingerprint, the six documents, earlier archives and the current source bytes. Keep the D: evidence files, approved data, database, private credentials and prior one-use reservation separate. A source restore alone cannot restore licensed data or credentials. Do not use --create on an existing checkpoint.
