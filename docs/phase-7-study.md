# Phase 7 expanded study and protected verification

> Historical evidence under the original advanced specification. See [current P7.1 decisions](phase-7-practical.md) for scope, verification and resumption.

PHASE-7-STUDY-002 · 2026-12-15 Pacific · schema 017 · [Original local checkpoint](phase-7.md) · [Machine-readable register](phase-7.json)

## Coverage and evidence

The first T5 campaign selected three cached results per team from four team requests. Two memberships overlapped. Its ten independent series described a feasibility sample. Preserve all ten and their test assignments separately. The original 476-member source image passed byte verification before this work.

The pinned directory has 857 series, 817 with 1,983 completed session-valid maps, 113 cached event streams, 50 cached stream and ability pairs and 23 normalized result, utility and elimination sets. The 817 have distinct event hashes. Checks require chronological game numbers and dates, valid winners and margins, stable opposing IDs and complete map groups. Removing the original ten left 807. No additional historical downloads were needed for map or match features.

The cache-first selection retained 103 event streams outside T5, then filled 121 time strata by deterministic within-stratum hashing with seed 7104. Planner materialization reused all five components for 13 and added the missing components in 211 bounded passes. The worker and existing normalization masks remain unchanged. The 224 series yielded 11,245 verified rounds and 369,036 recorded abilities before partition purges. 366,310 had a matching player and timestamp with one coordinate value. This statistic alone establishes neither an origin at release nor a landing. Feature extraction uses separate cuts, rejects simultaneous ambiguous cast pairs and keeps missing events as breaks.

The shared series split orders actual starts, groups tied or overlapping intervals and removes the last day before each later fold. The last observed round is used where available. The metadata-only end proxy is the last map start with a one-day guard at partition boundaries. There is no independently verified final timestamp for every metadata-only series. Thirteen series were purged, three of them from the event sample. The final folds are 562 / 110 / 122 for map and series tasks, 142 / 36 / 43 for event tasks. Holdouts remain disjoint. The cache-first selection and chronological distribution differ from a representative random sample.

Use only the local project grant for the pinned Starter and ability revisions. The earlier recorded cutoff and revocation conditions apply to every private pack. Deferred supplementary training permissions remain unresolved for Chiro, Cito, VCT Reference, other GRID products and other feeds. They contributed no training rows. Preserve existing provenance and the separate historical display permissions.

## Model evidence

All numbers below are local research diagnostics. The positive class is a deterministic team orientation for map and series, the historical slot for round states, and the prior losing team for recovery. Orientation is independent of winners. Earlier completed maps provide pooled margins, win rates and Elo-style ratings. A following map witnesses completion for between-series updates. Training histories freeze before development. The final map of each other series is omitted from those priors. Current-series features use only completed maps. Opening balances require ten unique, valid balances and team membership established before the opening snapshot. A balance decrease cannot identify a purchase. All 7,147 training examples of that indicator are positive. No spending classifier was fitted.

Two regularization settings and four temperatures were compared on development data. The registry retains the fitted preprocessing, coefficients, feature order, permissions, input and code hashes, chronological training checks and reliability bins. Logistic coefficients were scored through the platform's portable scorer. Baselines use identical test rows and compare against training frequency and a smaller model. The smaller features are the rating gap for maps and series, alive difference for round states, streak, margin and round for recovery, and recovery features without balances for opening credit. 500 series bootstrap replicates provide the intervals.

| Task | Eligible series / observations | Test rows | Accuracy | Log loss vs frequency / simpler | Brier vs frequency / simpler | ECE | 95% loss interval | µs/row |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Map | 794 / 1,926 | 296 | 62.16% | .65370 vs .69271 / .66616 | .23076 vs .24978 / .23661 | .04749 | .6104–.7022 | 6.27 |
| Match | 794 / 794 | 122 | 57.38% | .65536 vs .69197 / .65554 | .23237 vs .24941 / .23172 | .04420 | .6131–.7055 | 3.90 |
| Historical round | 221 / 135,849 | 26,842 | 76.48% | .47425 vs .69312 / .50197 | .15681 vs .24999 / .16805 | .00694 | .4592–.4893 | 4.05 |
| Recovery after loss | 221 / 10,566 | 2,073 | 60.73% | .64013 vs .66841 / .66316 | .22533 vs .23773 / .23524 | .02448 | .6264–.6540 | 4.98 |
| Recovery with opening cash | 221 / 10,455 | 2,041 | 63.40% | .62698 vs .66888 / .64154 | .21924 vs .23796 / .22596 | .01824 | .6124–.6425 | 5.82 |

Recovery improves probability loss even though training frequency has slightly higher classification accuracy, 61.12%. Match fails the observation floor and simpler Brier comparison. All tested patches were unseen in fitting. Map ECE was .0312 on 152 unseen-team maps, .0584 on 145 attacker-start maps and .1803 on 25 maps with both lineups previously seen. Opening-credit ECE was .0765 on the two-series previously seen lineup slice. Recorded active participants are used for post-hoc slices only. Initial side never substitutes for current round side. Player role, region, roster availability at decision time, adaptation and independently reviewed labels remain incomplete.

Independent 10%, 30% and 50% field masking retained 133 / 13 / 3 test maps, 17,604 / 6,465 / 1,692 round states, 923 / 127 / 12 recovery states and 591 / 26 / 0 opening-credit states. Incomplete inputs abstain. Population size, aggregate loss and ECE alone cannot release a model. All 47 task predictions remain withheld. Local participants can see updated coverage in the existing validation cards. Generic and hosted users see no private counts.

### Recorded ability study

The first expansion used 227,007 / 51,174 / 63,373 adjacent recorded pairs. Prefix usage adjustment improved loss but missed calibration with .12542 ECE. That test is closed. A separate utility evaluation reused the 142 training and 36 development series and froze a new 36-series utility test from previously uninspected event streams in the metadata test partition, seed 7105. The original feasibility, expanded event and calibration test samples do not overlap. Map metadata on the new utility holdout had already contributed to the map test. No utility test records entered fitting or calibration. The utility task has 214 independent series and 326,934 pairs. A positive unseen bucket, smoothed transition table, running map counts and development-only temperature selection yielded the following results.

| Next recorded ability on 48,753 test pairs | Accuracy | Top 3 | Log loss | Brier | ECE |
|---|---:|---:|---:|---:|---:|
| Training frequency | 9.65% | 18.06% | 4.21045 | .97566 | .00060 |
| First order | 15.00% | 27.91% | 3.98159 | .94879 | .01812 |
| Uncalibrated adjustment | 15.07% | 33.23% | 3.36865 | .95468 | .12073 |
| Calibrated adjustment | 14.97% | 32.59% | 3.23214 | .93458 | .04784 |

The paired 95% log loss difference against first order was −.796 to −.705. Accuracy difference spanned −.83 to +.81 percentage points. 37 targets were unseen. Delay MAE over 48,711 supported pairs was 2.829 s against 2.883 s. The nominal 80% interval covered 79.20%. Across 2,078 contiguous chains scored one observed prefix at a time, normalized edit distance improved from .7467 to .6402 and macro F1 from .0307 to .0537. Exact chain accuracy tied at .192%. Micro F1 declined slightly. These are conditional token metrics. Full sequence forecasts, one-to-one caster matching, known charges, no-use exposure, interactions, deployable locations and effects remain unqualified.

### Trajectory and placement

The native study reuses recorded positions. It selects one eligible cast anchor per player per round with a preceding observation 250–2,000 ms earlier. It samples only recorded endpoints within ±250 ms and uses the actual elapsed interval. Any recorded intervening elimination of that actor excludes the window. Missing authoritative life continuity, floor and graph calibration prevent a verified same-life forecast. There were no qualifying strict paths under the simultaneous live observation rule. These endpoint errors are in source coordinate units. They cannot establish calibrated ADE, FDE, traversability or joint behavior.

| Horizon | Matched / candidate | Mean absolute clock gap | Damped velocity error | Persistence | Linear velocity |
|---|---:|---:|---:|---:|---:|
| 1 s | 6,563 / 18,754 | 110 ms | 269.69 | 277.56 | 337.32 |
| 3 s | 4,894 / 18,714 | 108 ms | 853.10 | 878.83 | 1,133.40 |
| 5 s | 4,560 / 18,658 | 110 ms | 1,269.28 | 1,297.66 | 1,807.10 |
| 10 s | 3,807 / 18,380 | 108 ms | 1,971.33 | 1,996.22 | 3,335.90 |
| 20 s | 3,102 / 17,436 | 111 ms | 2,772.62 | 2,786.63 | 6,318.76 |

The next-caster coordinate estimator requires a matching map and patch with at least 100 training pairs. None of 63,369 test pairs met that requirement. No transfer across unregistered layouts or patches. An ability landing remains unknown. Do not render a placement, path or outcome from these diagnostics.

## Simulation, platform and verification

Use What-If Lab → Lineups and equipment to add multiple abilities per player. In Coordinate ability reservations, set up to twelve requests for the five selected slots. Submitted versions freeze participants, availability, delays, charge demand and seed. Delay offsets are independent uniform user assumptions relative to the shared call. Concurrent requests are checked together. If an actor is down or simultaneous demand exceeds remaining charges, the group consumes nothing and the trial records unavailability. The trace distinguishes incomplete plans from late calls. Paired simulations show readiness and cue differences. The briefing retains the version and trace digest and denies generation or export. These are resource checks only. Actual casts, geometry, cooldowns, contacts and game outcomes are unmodeled.

The independent three-player rehearsal has exact readiness 26.67% under its stated delay assumptions. The 64 / 256 / 1,024 draw runs returned 19 / 71 / 296 ready with median compute 0.811 / 2.992 / 12.371 ms across five trials. Restored sixteen-draw chunks and continuous thirty-two-draw chunks gave identical results at all budgets.

* Unit and integration checks passed across 27 distinct affected Python tests, including two added checks run separately. The earlier 109 Python and 65 frontend results remain historical evidence with overlap. TypeScript and Vite passed. Local Edge passed keyboard use, system and explicit themes, reduced motion, 360 / 768 / 1366 px and paired playback. A premature form submit found by Edge was fixed before upload.
* The sole scoped protected Preview was dpl_8yEZFCN5BwiysjGkzfdFZp4Nmh9L on the existing fixed alias. The original target was dpl_4Z31C4dcEArjwVyUkusRhbyce9UY. The 100-source allowlist and eight frontend files passed local scanning. Protected health and anonymous denial were checked before alias assignment. Signed-in testing then verified hidden model data, empty navigation, owner isolation, duplicate submission, durable runs, windows, paired contrast, briefing and browser behavior. The two 64-draw API runs took 8.734 and 8.625 s including polling. Two temporary access codes were revoked and sessions were rejected. No additional Preview deployment. No Production, credentials, role, schema, sync, paid generation or Git changes on hosted services.
* Real-data validation is scoped to the masks above. Model validation remains incomplete. Coach evaluation was not run. Visualization of calibrated trajectories, tactical annotation review, blinded retrieval, legal game graph, verified counterfactual priors, scenario interpretation and both combat gates remain open. Realtime stays disabled. No release or Phase 8.

## Cost and recovery

The main event expansion transferred 158,001,528 bytes with 1,044.658 measured batch CPU seconds and 1,259.235 elapsed seconds. New utility-only holdout preparation added 40,364,047 bytes, 53.31 CPU seconds and 69.34 elapsed seconds. Existing processed storage rose from 22,502,755 to 143,182,251 bytes, compressed storage from 130,927,209 to 329,292,784. Private Phase 7 packs totaled 15,116,229 bytes after review. Cached expanded model fitting and evaluation used 11.11 CPU seconds, 11.20 elapsed seconds and 453,267,456 peak process bytes. Utility recalibration used 5.22 CPU seconds, 5.32 elapsed seconds and 236,777,472 peak bytes. Its batched probability adjustment took 2.94 µs per pair excluding feature creation. These are local measurements. Hosted Active CPU and monthly totals are unknown. No new service, GPU allocation or paid generation.

Run the following offline commands with the assigned SDK, one numerical thread, existing D: storage and retained signed partitions. The audit and review consume the authenticated results. The supplement checker validates the previous archive and compares the current and restored source bytes. Do not replay the deployment or the live Preview harness. The original checker belongs to its matching tree. Preserve the old and current D: model packs separately from source recovery. Never reconstruct a missing holdout through a fresh fitting run.

~~~powershell
$py = 'D:\envs\env\Scripts\python.exe'
$env:OPENBLAS_NUM_THREADS = '1'
$env:OMP_NUM_THREADS = '1'
& $py -B -m benchmarks.phase7_audit
& $py -B -m benchmarks.phase7_review --task map
& $py -B -m scripts.validate
& $py -B -m scripts.phase7_supplement
~~~

Before any rollback, drain or cancel this build's pending exercises. Keep schema 017 and the environment-specific worker identities. Restore only the matching application generation. The source checkpoint deliberately excludes private evidence, credentials, observed data, database contents and model weights. The private capture and deployed-input digests are recorded in the register. Future work must retain disjoint holdouts, acquire reviewed labels and domain evidence before dependent activation, and complete outstanding functional gates in order.
