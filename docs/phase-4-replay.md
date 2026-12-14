# 4E · Interactive replay · blocked at O1

**ISSUE-003 · REQ-REPLAY-001 · REQ-REVIEW-006 · E2E-63.** Full local series traversal passed. VCT Reference comparison and missing-layer behavior passed on both targets. Hosted ten-player replay, calibrated historical overlays, independent judge access and complete workload capacity remain unverified. Hold 4F and 4G. Keep the earlier directory, observation viewer and snapshot APIs.

## Use and boundary

Select a historical series in Team Explorer. If needed run Advanced Analysis from Data Center. Open Match Center → Match Replay. Choose the team, historical series, map and round. Use Play, Pause, speed, event buttons, the window timeline or the arrow keys, Home and End on the seek slider. Open a participant for before, at and after evidence. Open the linked observation and round views for source, action and objective context. The Major Events route uses the same time index. Authenticated VCT users can review the selected round and its evidence without invented controls or players.

GET /api/v1/matches/{matchId}/replay/windows checks code ownership, immutable membership, current grant and map. Each event retains source time, precision, feed order and independent field clocks. Signed cursors bind owner, snapshot, partition fingerprints, page query and expiry. At most 100 events and 512 KiB per response. The browser keeps the displayed page and at most one adjacent page during playback. Seeking and changing sample abort obsolete reads. Retry seeks to the interrupted index. Playback pauses at breaks and intervals over three seconds. Simultaneous events retain deterministic order with a minimum 16 ms step for rendering. The plot shows exact event-state XY on equal axes. No smoothing or implied walkability. Participant selection preserves signed observations separately. Possession is distinct from use. The last Spike action remains labeled as a historical event.

One private working set reuses validated native and action partitions for up to 60 seconds with a 32 MiB serialized admission limit. Check source version, grant, owner and content fingerprints before reuse. Evict expired entries on access. The client receives no whole-series object. No migration or new download. No new standing authorization or training, export or inference use.

## Local verification

One cached Cloud9 series covered three maps, 61 rounds and 5,389 ordered events with ten historical IDs and ten lanes at every event. All 53,890 reported coordinate pairs agreed with the input frames. 2,192 cast, 1,879 damage, 440 elimination and 191 Spike markers. Counts are event classes, with no recall guarantee. There were 841 between-event gaps above three seconds. Peak round 161 events. Independent event keys, order, clocks, positions and roster matched across 78 API pages. Four concurrent repeated reads of the first and last dense-round windows agreed. Client and server checks covered tampering, changed limits, replay across cursors, coincident timestamps, stale fields, interrupted delivery, delayed responses, team and map changes and recovery.

The full in-process pass took 8.491 s elapsed, 8.016 s process CPU, sampled RSS up to 189,378,560 bytes. Median page 95.68 ms, maximum 167.28 ms. Total body 16,061,361 bytes, peak 308,648 bytes. Edge traversed all 78 windows, including every map and round, in 16.183 s with six play cycles. JS heap samples at start and after each map were 31,665,229 / 28,761,800 / 32,514,983 / 28,610,570 bytes. This measures navigation and replay controls, not continuous wall-clock playback of an entire series.

## Protected integration

[Input and capture hashes](phase-4-replay.json) · build dpl_DvBbmAtTVQmgpGZiTDaZtticzVsH. 58 allowlisted files, 488,042 input bytes, 153,240-byte ZIP, function estimate 38,694,954 bytes. Earlier build dpl_C7tTG8yPbkkk39Ke6B2Tho4KcLZe failed before promotion because the allowlist omitted replay.css. Added an explicit entry and a relative-import regression. The corrected build dpl_8AUJDx1ScAZDaUaGop3WLNjZsvmC verified the changed consumers. The historical native harness matched two panels. Used the existing scoped observation harness and preserved the original. Observations, tracks, profiles and lifecycle passed six viewport/theme combinations per consumer. Only the replay status presentation changed after that run.

Same approved VCT sample and mask. Three API reads per target after login. Wrong-scope and admin requests denied. Anonymous deployment access protected. Six keyboard, desktop, phone and appearance combinations per target, contrast above 14.9 on sampled cells. No quality reload for theme changes. Summary fallback only.

| Target | Wall ms min / median / max | Mean process ms | Sampled RSS bytes | Body bytes | Browser action / post-read ms | Polls |
| --- | --- | --- | --- | --- | --- | --- |
| Local | 10.341 / 10.431 / 10.859 | 5.208 | 88,268,800 | 639 | 90 / 6 | 4 |
| Preview | 382.771 / 421.093 / 426.339 | 9.004 | 84,283,392 | 639 | 891 / 7 | 3 |

Local database 13,227,699 → 13,244,083 bytes. Scope relation +16,384 including +8,192 indexes. Preview database 14,194,355 bytes unchanged with one additional scope. Search cursor allocation unchanged. Measurements cover the run interval. Process CPU is subject to clock resolution and platform overhead. No account Active CPU, production egress or deployed footprint claim. At 1,000 identical fallback reads only, the linear projection is 9.004 process seconds and 639,000 response bytes. A local full-series body is much larger. Applying the fallback cost to hosted playback would be invalid. Preserve [budgets, reserve and upgrade comparison](phase-4-eligibility.md).

## Regression and reproduction

Full checkpoint run · 161 Python passed in 112.27 s with two dependency deprecations. Three Vitest passed. 35 of 36 Edge passed initially. A seek to the final frame could retain step-forward guidance. The current frame now determines boundary and end messages independently from play state. All three replay Edge cases passed on the corrected build, including full traversal and missing-layer verification. Four targeted Python tests including the added packaging guard passed. TypeScript, Vite and Ruff passed. [PyCharm diagnostics](jetbrains-evidence/4E.json) are separate. No manual IDE evidence claimed.

On the matching restored tree with the original private evidence store, use the approved SDK. Verify the archive and the [management procedure](phase-4-management.md). Run python -B -m scripts.verify_replay for pinned evidence. Its success means the local series and fallback are verified with the hosted veto in force. Use python -B -m benchmarks.full_replay and npm.cmd --prefix frontend run e2e -- replay.spec.ts to remeasure changed local behavior. Only after confirming authorization and build, benchmarks.replay local, preview, browser and observations refresh the corresponding checks. Leave archived hashes intact.

The Starter and supplement grants exclude reconstructable hosted data. Open Access metadata does not establish event rights. VCT permits round masks and approved comparisons only. Obtain a lawful full-series source with ten participants and protected cloud processing, storage and replay rights. Verify grant expiry, ingress, isolated access, first/last and dense windows, full pagination, interrupted delivery, equivalent local measurements, deployment headroom and all affected consumers. Record a new handoff before opening 4F.
