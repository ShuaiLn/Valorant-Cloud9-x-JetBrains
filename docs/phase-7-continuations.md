# Phase 7 · Continuations, tactical evidence and rehearsal

> Historical evidence under the original advanced specification. See [current P7.1 decisions](phase-7-practical.md) for scope, verification and resumption.

PHASE-7-CONTINUATIONS-004 · Local supplement to [the accepted gates](phase-7-gates.md) · [Register](phase-7.json)

The owner confirmed PHASE-7-GATES-003, 7A and 7F. The other fourteen packages remain open. The approved dependency graph, historical acceptance and all 47 prediction denials stand. No model or probability has been promoted.

## Decision to stop further experiments

The signed inventory already establishes 807 candidate match outcomes, including 13 outside the original folds. The pre-match target needs at least 193 new distinct eligible outcomes even before further exclusions. No second perspective, decision window, repeated series or different task can supply one. Existing grants, seals and the earlier deferral of other providers stand. No provider probe, acquisition, retraining, model publication or change to a split was needed.

Two new hypotheses could be checked in one development pass with existing local features and the frozen transition and map models. This comparison used only training and development groups for scoring and history. The existing signed input bundle was authenticated in full. No test labels entered development, no held-out event shards were requested and no new independent evaluation is claimed.

### Utility sequence

The cut is the first recorded ability of a round. Predict **all remaining tokens** of the recorded round, across both teams, without receiving the number of later tokens or their identities. Keep only round records with strictly ordered casts and no missing entries. A round with a single recorded token contributes an empty suffix. Exclude ties and gaps rather than joining segments. Presence of complete recorded tokens cannot certify that every cast in play was captured. The benchmark has no valid no-use, caster, charge, timing or placement target.

The original 142 training series supplied 4,344 eligible sequences and a median length of 33. On 36 development series the evaluation covered 982 sequences with 30,428 suffix tokens. It excluded 715 interrupted rounds, counted 44 unknown targets as errors and retained 82 rounds without usable previous context. Every prior-round lookup resets by series, map instance, map name and patch. The candidate combines earlier rounds' relative event positions with capped transition lift and repetition discounts. Both the candidate and first-order comparison use a past-only length estimate capped at 64. The copy baseline takes the latest earlier eligible sequence starting with the same token, otherwise the latest eligible sequence. Both fall back to first order when map history is empty.

| Whole-suffix metric | First order | Previous round | Position and transitions |
|---|---:|---:|---:|
| Exact | 0% | 0% | 0% |
| Normalized edit distance ↓ | .90487 | **.76425** | .78028 |
| Ordered token F1 ↑ | .10400 | **.38577** | .36913 |
| Adjacent pair F1 ↑ | .04123 | **.17227** | .16529 |
| Absolute length error ↓ | 5.930 | 7.504 | 5.930 |

Ordered token F1 uses the longest common subsequence. Pair F1 counts overlapping adjacent pairs with multiplicity, including the first transition from the known token. Both are descriptive and separate from time-matched player and ability F1. Normalized edit distance uses the longer sequence as denominator. One thousand paired series resamples gave a 95% percentile interval for the candidate's edit difference of −.1342 to −.1153 against first order and **+.0115 to +.0217 against copying**. The simpler prior-round method remains the strongest order reference here. Stop this candidate. The previous next-token figures condition on future observations as they arrive and are a different experiment.

### Map calibration

Averaging the frozen prediction with the complemented prediction after reversing teams enforces order consistency. The seven signed feature differences reverse. The unsigned number of maps completed stays fixed. Each eligible map still counts once. No parameters were fit. A repeated team or map can occur in several diagnostic groups, so group totals are not additive.

| Development slice | Maps | Frozen ECE | Symmetric ECE |
|---|---:|---:|---:|
| All 110 series | 256 | .056826 | .050044 |
| Attacker start | 128 | .09903 | .04301 |
| Defender start | 128 | .07984 | .08530 |
| First map | 110 | .10487 | .06884 |
| Later map | 146 | .04150 | .05052 |
| At least one team absent from training | 131 | .10533 | .09266 |
| Patch absent from training | 245 | .05775 | .05731 |

Mean log loss moved from .62744 to .62697 and Brier from .21948 to .21915. The paired series 95% interval for the Brier difference was −.00114 to +.00052. Overall ECE exceeds .05 before rounding. Defender starts and several map slices deteriorated. Preserve the original model and stop the adjustment. Domain checks on development rows cannot establish independent transfer.

## Local features

* **Historical utility rehearsal.** The existing authorized device worker selects one recorded example per covered team-round in the Team Explorer selection. A sequence needs distinct teammates, increasing timestamps and event indices, known abilities, a common recorded segment and a common phase. It spans at most eight successive team casts and 20 seconds. The Lab shows a denominator and up to 20 examples within the existing 512 KiB ceiling. Opening a step visits its original replay event. An edit shifts a suffix in quarter seconds. Invalid order, ties and overflow suppress edited timing. The user can compare the count by a chosen cutoff. The edit is temporary, stays on device and never supplies model inputs, rules, scenario storage or observed values.
* **Manual reservation sensitivity.** After completion the authenticated simulation read computes exact joint schedule counts under the saved uniform cue and independent uniform offsets. Conditioning on the last response avoids counting ties twice. The panel reports completion by a cutoff with responses within one second, plus the effect of fixing each offset separately to zero and its maximum. Paired runs report the exact difference and whether the ordering reverses across cutoffs. Invalid charges or inactive participants suppress sensitivity and paired rankings. Existing random draws, checkpoints, stored results and bootstrap comparison are unchanged. These are manual resource and timing checks. No historical cast implies a legal alternative.
* **Retrieval and annotations.** Recorded candidates require a permitted prior series, valid observation and availability clocks and matching context. Manual queries use their own decision time without inventing an observation. An invalid or disputed observation interrupts movement and pressure windows. Ambiguous first sites retain candidates and suppress timing. Defender, flank and multi-player predicates retain evidence requirements. The review scorer accepts paired sheets with distinct reviewer IDs, matching cuts, vocabulary, sample and declared blinding. It retains disagreements, reports eligible samples, abstentions, top ranks, per-class precision, recall, macro and micro F1 and separate overlapping labels. The software cannot attest to reviewer independence. All review inputs exercised here are test fixtures.

## Remaining gates and conditions for resuming

These are evidence and dependency holds. The table also identifies unfinished implementation. Reopen only the affected work when its prerequisite materially changes. Do not repeat existing searches, failed fits, previous Preview tests or IDE work.

| Package | Missing evidence or dependency | Remaining work when available |
|---|---|---|
| 7B | Independent label and subgroup review, supported round-state domains | Verify a released timeline and signed swings against reviewed events |
| 7C | Attributed purchases with legal alternatives, price coverage and unseen-team evaluation | Validate buy ranking, recovery and drift at supported cuts |
| 7D | Additional independent outcomes, fresh validation, stable roster and season evidence | Reassess calibration, style stability and composition comparisons |
| 7E | Accepted 7B, 7C and 7D | Validate combined ranked collections and recurring patterns. Keep observed ranking separate |
| 7G | Compatible clocks, layouts and roles plus blinded relevance judgments | Validate the past-only index, role matching, editor transfer and nDCG against chronology |
| 7H | 7G and independently reviewed versioned zone labels | Score classification on real eligible sheets and expose supported class details |
| 7I | 7H and supported tactical outcomes | Qualify distributions and adaptation separately |
| 7J | Reviewed patch-specific floor, registration, legal paths and mechanics | Register verified navigation, run route and action audits and enable only qualified precision |
| 7K | 7I, 7J and continuous synchronized life evidence | Check trajectories, region transfer and joint modes on fresh observations |
| 7L | 7I, 7J and verified caster, charge, follow-up and linked landing records | Validate time, sequence, interaction and placement heads independently |
| 7M | 7K, 7L and legal joint priors with reviewed continuations | Validate simulation, censorship, convergence and sensitivity against held-out continuations |
| 7N | 7M and supported movement and interaction alternatives | Integrate qualified routes and joint playback and verify historical comparisons |
| 7O | 7N, validated scenario references and separate authorization where applicable | Verify interpretation, report restrictions and withdrawal. Keep generation off |
| 7P | 7K, 7L and 7M plus matched independent evidence | Compare eligible extensions within budget. Retain independent encounter and terminal holds |

## Verification and resources

| Scope | Evidence |
|---|---|
| Python | 42 affected checks across five files. The first pass had 41 passes and a legacy manual-query failure. After correcting the timestamp rule both affected retrieval tests passed unchanged in intent, with additional missing-stamp coverage |
| Frontend | 67 tests across 15 files passed, including censoring, bounded windows, timing order and immutability. TypeScript and Vite passed with the existing Lucide directive warnings |
| Browser | Local 017 participant journey passed in 13.4 s, including offset sensitivity, denial, access, reconnect and history. Isolated fixture component passed with keyboard, original event link, reset, invalid edit, both themes and 360/768/1366 px. No real device sequence journey or hosted retest claimed |
| Real data | Signed development diagnostic above. No new independent, coach or adjudication study. Predictions withheld |
| Cost | 3.328 CPU seconds, 3.421 elapsed seconds, 211,812,352 bytes peak working set for the development job. Mean decoding and stream preparation for all three methods together was 604 µs per eligible sequence. One new 5,393-byte signed diagnostic pack. 539 packs totaling 15,410,972 bytes remain private |
| Rehearsal cost | 25 local timing calculations with 12 requests, 20 cue choices and maximum jitter gave median .879 ms and maximum 1.063 ms. No network transfer, new draw budget or paid calls for these calculations |

Use the existing local SDK and private storage. The benchmark command returns the signed cached report on this workstation. The source archive excludes all packs, event streams, settings and credentials. The approved plan, schema 017, grants and accepted package pins remain unchanged. Drain any pending exercises before restoring a prior application image. No additional deployment or hosted parity claim. The local smart shutdown wait timed out while the checking process was still connected. After that process exited, pg_ctl status confirmed the cluster stopped. Production, generation, sync and Phase 8 remain outside this work.

~~~powershell
$py = 'D:\envs\env\Scripts\python.exe'
& $py -B -m benchmarks.continuation_review
& $py -B -m scripts.validate
& $py -B -m scripts.phase7_continuations
~~~
